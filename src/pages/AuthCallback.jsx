import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, LinkIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { safeRedirect } from '../lib/auth.js';
import PageLoader from '../components/ui/PageLoader.jsx';

function readHashParams() {
  if (typeof window === 'undefined') return new URLSearchParams();
  return new URLSearchParams(window.location.hash.replace(/^#/, ''));
}

function friendlyLinkError(description) {
  const lower = String(description || '').toLowerCase();
  if (lower.includes('expired')) {
    return 'This confirmation link has expired or was already used. Sign in, or create a fresh account to get a new link.';
  }
  if (lower.includes('denied') || lower.includes('invalid')) {
    return 'This link is no longer valid. Request a fresh confirmation email from the sign-up page.';
  }
  return 'We could not verify that link. Head back to sign in and try again.';
}

export default function AuthCallback() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const hashParams = useMemo(() => readHashParams(), []);

  const errorDescription =
    searchParams.get('error_description') ||
    hashParams.get('error_description') ||
    hashParams.get('error') ||
    '';
  const next = safeRedirect(searchParams.get('next'), '/customize');

  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (loading || errorDescription) return;
    if (user) navigate(next, { replace: true });
  }, [user, loading, errorDescription, next, navigate]);

  useEffect(() => {
    if (loading || user || errorDescription) return undefined;
    const timer = window.setTimeout(() => setTimedOut(true), 3500);
    return () => window.clearTimeout(timer);
  }, [loading, user, errorDescription]);

  const showError = Boolean(errorDescription) || (!loading && !user && timedOut);

  if (showError) {
    const message = errorDescription
      ? friendlyLinkError(errorDescription)
      : 'We could not find an active sign-in link. It may have already been used.';

    return (
      <div className="relative isolate flex min-h-[70vh] items-center justify-center overflow-hidden bg-cream px-5 pb-16 pt-32 text-espresso">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-24 top-1/4 h-[24rem] w-[24rem] rounded-full bg-berry-100/80 blur-[120px]" />
          <div className="absolute -right-20 bottom-10 h-[22rem] w-[22rem] rounded-full bg-moss-100/80 blur-[120px]" />
          <div className="noise-overlay absolute inset-0" />
        </div>

        <div className="glass-light relative w-full max-w-md overflow-hidden rounded-[2rem] p-7 text-center sm:p-9">
          <span className="relative mx-auto grid h-14 w-14 place-items-center rounded-full bg-berry-100 text-berry">
            <LinkIcon className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="relative mt-5 font-serif text-[2.2rem] leading-[0.95] tracking-[-0.02em] text-espresso">
            That link went <em className="italic text-berry">flat.</em>
          </h1>
          <p className="relative mt-3.5 text-sm leading-relaxed text-espresso/60">{message}</p>
          <Link
            to="/login"
            className="group relative mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-berry px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.18em] text-cream shadow-pill-berry transition hover:bg-berry-700"
          >
            Back to sign in
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    );
  }

  return <PageLoader label={loading ? 'Chilling your session…' : 'Finishing your pour…'} />;
}
