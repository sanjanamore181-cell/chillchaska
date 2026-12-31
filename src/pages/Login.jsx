import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout.jsx';
import AuthField from '../components/auth/AuthField.jsx';
import ConfigNotice from '../components/auth/ConfigNotice.jsx';
import GlowButton from '../components/ui/GlowButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { authErrorMessage, safeRedirect } from '../lib/auth.js';
import { fieldErrors, loginSchema } from '../lib/schemas.js';

export default function Login() {
  const { signIn, user, loading, configured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fromLocation = location.state?.from;
  const from = fromLocation
    ? safeRedirect(
        `${fromLocation.pathname || ''}${fromLocation.search || ''}${fromLocation.hash || ''}`,
        '/customize',
      )
    : '/customize';

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate(from, { replace: true });
  }, [user, loading, from, navigate]);

  const handleChange = (field) => (event) => {
    const { value } = event.target;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
    if (serverError) setServerError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }

    setErrors({});
    setServerError('');
    setSubmitting(true);

    const { error } = await signIn(parsed.data);
    setSubmitting(false);

    if (error) {
      setServerError(authErrorMessage(error));
      return;
    }

    navigate(from, { replace: true });
  };

  const busy = submitting || loading;

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Your glass is"
      accent="waiting."
      description="Sign in to build your pour in 3D, save it to your orders and scratch open a little reward."
      footer={
        <p className="text-center text-sm text-espresso/55">
          New to ChillChaska?{' '}
          <Link
            to="/signup"
            state={location.state}
            className="font-semibold text-espresso underline-offset-4 transition hover:text-berry hover:underline"
          >
            Create an account
          </Link>
        </p>
      }
    >
      {!configured ? <ConfigNotice /> : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {serverError ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-500/25 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-700"
          >
            {serverError}
          </div>
        ) : null}

        <AuthField
          id="login-email"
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

        <AuthField
          id="login-password"
          label="Password"
          type="password"
          icon={Lock}
          name="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={values.password}
          onChange={handleChange('password')}
          error={errors.password}
          disabled={busy}
        />

        <GlowButton
          type="submit"
          variant="berry"
          size="lg"
          iconRight={ArrowRight}
          className="mt-2 w-full"
          disabled={busy || !configured}
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </GlowButton>
      </form>

      <p className="mt-5 text-center text-[11px] leading-relaxed text-espresso/40">
        Protected by Supabase Auth. We never store your password.
      </p>
    </AuthLayout>
  );
}
