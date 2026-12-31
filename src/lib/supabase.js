import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';

// Only the public Supabase URL and anon/publishable key may reach the client.
// Never add server secrets as VITE_ variables.
const envSchema = z.object({
  VITE_SUPABASE_URL: z.string().trim().url(),
  VITE_SUPABASE_ANON_KEY: z.string().trim().min(20),
});

const rawEnv = {
  VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL ?? '',
  VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY ?? '',
};

const parsed = envSchema.safeParse(rawEnv);

export const isSupabaseConfigured = parsed.success;

export const supabase = parsed.success
  ? createClient(parsed.data.VITE_SUPABASE_URL, parsed.data.VITE_SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
