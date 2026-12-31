import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, Send, User } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout.jsx';
import AuthField from '../components/auth/AuthField.jsx';
import ConfigNotice from '../components/auth/ConfigNotice.jsx';
import GlowButton from '../components/ui/GlowButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { authErrorMessage, authRedirectUrl, safeRedirect } from '../lib/auth.js';
import { fieldErrors, signupSchema } from '../lib/schemas.js';

export default function Signup() {
  const { signUp, resendConfirmation, user, loading, configured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fromLocation = location.state?.from;
  const from = fromLocation
    ? safeRedirect(
        `${fromLocation.pathname || ''}${fromLocation.search || ''}${fromLocation.hash || ''}`,
        '/customize',
      )
    : '/customize';

  const [values, setValues] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [pendingEmail, setPendingEmail] = useState(null);
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState('');
  const [resendError, setResendError] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!loading && user && !pendingEmail) navigate(from, { replace: true });
  }, [user, loading, pendingEmail, from, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setTimeout(() => setCooldown((current) => Math.max(0, current - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const handleChange = (field) => (event) => {
    const { value } = event.target;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
    if (serverError) setServerError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const parsed = signupSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }

    setErrors({});
    setServerError('');
    setSubmitting(true);

    const { fullName, email, password } = parsed.data;
    const { data, error } = await signUp({
      email,
      password,
      fullName: fullName || undefined,
      emailRedirectTo: authRedirectUrl(),
    });

    setSubmitting(false);

    if (error) {
      setServerError(authErrorMessage(error));
      return;
    }

    if (data?.session) {
      navigate(from, { replace: true });
      return;
    }

    setPendingEmail(email);
  };

  const handleResend = async () => {
    if (!pendingEmail || resending || cooldown > 0) return;

    setResending(true);
    setResendError('');
    setResendMessage('');

    const { error } = await resendConfirmation(pendingEmail, authRedirectUrl());
    setResending(false);

    if (error) {
      setResendError(authErrorMessage(error));
      return;
    }

    setResendMessage('Sent again. Check your inbox and spam folder.');
    setCooldown(30);
  };

  const resetPending = () => {
    setPendingEmail(null);
    setResendMessage('');
    setResendError('');
    setCooldown(0);
  };

  const busy = submitting || loading;

  if (pendingEmail) {
    return (
      <AuthLayout
        eyebrow="One last chill step"
        title="Check your"
        accent="inbox."
        description={
          <>
            We sent a confirmation link to{' '}
            <span className="font-semibold text-espresso">{pendingEmail}</span>. Open it to wake up
            your account, then sign in and start building.
          </>
        }
        footer={
          <p className="text-center text-sm text-espresso/55">
            Wrong address?{' '}
            <button
              type="button"
              onClick={resetPending}
              className="font-semibold text-espresso underline-offset-4 transition hover:text-berry hover:underline"
            >
              Use a different email
            </button>
          </p>
        }
      >
        <div className="rounded-[1.75rem] border border-espresso/10 bg-white/60 p-6 text-center">
          <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-full bg-berry text-cream shadow-pill-berry">
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-ping rounded-full bg-berry/25"
            />
            <Mail className="relative h-7 w-7" aria-hidden="true" />
          </span>

          <p className="mt-5 text-sm leading-relaxed text-espresso/60">
            The link can take a minute to arrive. If it is hiding, peek in spam or promotions.
          </p>

          {resendMessage ? (
            <p role="status" className="mt-4 text-xs font-semibold text-moss-500">
              {resendMessage}
            </p>
          ) : null}
          {resendError ? (
            <p role="alert" className="mt-4 text-xs font-semibold text-red-600">
              {resendError}
            </p>
          ) : null}

          <div className="mt-6 flex flex-col gap-3">
            <GlowButton
              type="button"
              variant="secondary"
              icon={Send}
              onClick={handleResend}
              disabled={resending || cooldown > 0}
              className="w-full"
            >
              {resending
                ? 'Sending…'
                : cooldown > 0
                  ? `Resend in ${cooldown}s`
                  : 'Resend confirmation email'}
            </GlowButton>
            <Link
              to="/login"
              className="text-[11px] font-bold uppercase tracking-[0.2em] text-espresso/50 underline-offset-4 transition hover:text-espresso hover:underline"
            >
              Back to sign in
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      eyebrow="Join the club"
      title="Make it"
      accent="yours."
      description="Create your account to design drinks in 3D, track your orders and scratch open rewards at the bar."
      footer={
        <p className="text-center text-sm text-espresso/55">
          Already have an account?{' '}
          <Link
            to="/login"
            state={location.state}
            className="font-semibold text-espresso underline-offset-4 transition hover:text-berry hover:underline"
          >
            Sign in
          </Link>
        </p>
      }
    >
      {!configured ? <ConfigNotice /> : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-500/25 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-700"
          >
            {serverError}
          </div>
        ) : null}

        <AuthField
          id="signup-name"
          label="Your name"
          type="text"
          icon={User}
          name="name"
          autoComplete="name"
          placeholder="Chaska Sharma"
          hint="optional"
          required={false}
          value={values.fullName}
          onChange={handleChange('fullName')}
          error={errors.fullName}
          disabled={busy}
        />

        <AuthField
          id="signup-email"
          label="Email"
          type="email"
          icon={Mail}
          name="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={handleChange('email')}
          error={errors.email}
          disabled={busy}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <AuthField
            id="signup-password"
            label="Password"
            type="password"
            icon={Lock}
            name="password"
            autoComplete="new-password"
            placeholder="8+ characters"
            hint="letter + number"
            value={values.password}
            onChange={handleChange('password')}
            error={errors.password}
            disabled={busy}
          />

          <AuthField
            id="signup-confirm"
            label="Confirm"
            type="password"
            icon={Lock}
            name="confirm-password"
            autoComplete="new-password"
            placeholder="Repeat password"
            value={values.confirmPassword}
            onChange={handleChange('confirmPassword')}
            error={errors.confirmPassword}
            disabled={busy}
          />
        </div>

        <GlowButton
          type="submit"
          variant="berry"
          size="lg"
          iconRight={ArrowRight}
          className="mt-2 w-full"
          disabled={busy || !configured}
        >
          {submitting ? 'Creating your account…' : 'Create my account'}
        </GlowButton>
      </form>

      <p className="mt-5 text-center text-[11px] leading-relaxed text-espresso/40">
        We will email you a link to confirm your address. No spam, no warm drinks.
      </p>
    </AuthLayout>
  );
}
