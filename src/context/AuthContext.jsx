import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase.js';

const AuthContext = createContext(null);

const NOT_CONFIGURED = {
  code: 'not_configured',
  message: 'Accounts are not configured for this build yet. Add the Supabase keys to .env and restart.',
};

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return undefined;
    }

    let active = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setSession(data?.session ?? null);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
      setLoading(false);
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    if (!supabase) return { data: null, error: NOT_CONFIGURED };
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      return { data, error };
    } catch {
      return { data: null, error: { message: 'We could not reach the bar. Check your connection and try again.' } };
    }
  }, []);

  const signUp = useCallback(async ({ email, password, fullName, emailRedirectTo }) => {
    if (!supabase) return { data: null, error: NOT_CONFIGURED };
    try {
      const metadata = fullName ? { full_name: fullName } : undefined;
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: metadata, emailRedirectTo },
      });
      return { data, error };
    } catch {
      return { data: null, error: { message: 'We could not reach the bar. Check your connection and try again.' } };
    }
  }, []);

  const resendConfirmation = useCallback(async (email, emailRedirectTo) => {
    if (!supabase) return { data: null, error: NOT_CONFIGURED };
    try {
      const { data, error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo },
      });
      return { data, error };
    } catch {
      return { data: null, error: { message: 'We could not reach the bar. Check your connection and try again.' } };
    }
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return { error: NOT_CONFIGURED };
    try {
      const { error } = await supabase.auth.signOut();
      return { error };
    } catch {
      return { error: { message: 'We could not reach the bar. Check your connection and try again.' } };
    }
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      configured: isSupabaseConfigured,
      signIn,
      signUp,
      resendConfirmation,
      signOut,
    }),
    [session, loading, signIn, signUp, resendConfirmation, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>.');
  }
  return context;
}
