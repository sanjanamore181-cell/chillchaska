const AUTH_PATHS = ['/login', '/signup', '/auth'];

export function authErrorMessage(error) {
  if (!error) return 'Something went wrong. Please try again.';

  const code = String(error.code || '').toLowerCase();
  const message = String(error.message || '');
  const lower = message.toLowerCase();

  if (code === 'invalid_credentials' || lower.includes('invalid login credentials')) {
    return 'That email and password do not match. Check them and try again.';
  }
  if (code === 'email_not_confirmed' || lower.includes('email not confirmed')) {
    return 'Your email is not confirmed yet. Open the link we sent you, then sign in.';
  }
  if (
    code === 'user_already_exists' ||
    code === 'email_exists' ||
    lower.includes('already registered') ||
    lower.includes('already been registered')
  ) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (code === 'weak_password' || lower.includes('password should be')) {
    return 'That password is too easy to guess. Use 8+ characters with a letter and a number.';
  }
  if (
    code === 'over_email_send_rate_limit' ||
    code === 'over_request_rate_limit' ||
    lower.includes('rate limit') ||
    Number(error.status) === 429
  ) {
    return 'Too many attempts. Take a breath and try again in a minute.';
  }
  if (code === 'signup_disabled' || lower.includes('signups not allowed')) {
    return 'New sign-ups are paused right now. Please try again later.';
  }
  if (lower.includes('failed to fetch') || lower.includes('networkerror')) {
    return 'We could not reach the bar. Check your connection and try again.';
  }

  return message || 'Something went wrong. Please try again.';
}

export function safeRedirect(value, fallback = '/customize') {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback;
  }
  const isAuthPath = AUTH_PATHS.some(
    (path) => trimmed === path || trimmed.startsWith(`${path}/`) || trimmed.startsWith(`${path}?`),
  );
  return isAuthPath ? fallback : trimmed;
}

export function authRedirectUrl() {
  if (typeof window === 'undefined') return undefined;
  return `${window.location.origin}/auth/callback`;
}

export function getInitials(value) {
  const source = typeof value === 'string' ? value.trim() : '';
  if (!source) return 'CC';

  const namePart = source.includes('@') ? source.split('@')[0].replace(/[._-]+/g, ' ') : source;
  const words = namePart.split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'CC';

  const letters =
    words.length === 1
      ? words[0].slice(0, 2)
      : `${words[0].charAt(0)}${words[words.length - 1].charAt(0)}`;
  return letters.toUpperCase();
}
