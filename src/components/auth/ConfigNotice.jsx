import { AlertTriangle } from 'lucide-react';

export default function ConfigNotice() {
  return (
    <div
      role="status"
      className="mb-5 flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-100/60 px-4 py-3 text-xs leading-relaxed text-amber-900"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
      <span>
        Accounts are not configured in this build. Add{' '}
        <code className="font-semibold text-amber-950">VITE_SUPABASE_URL</code> and{' '}
        <code className="font-semibold text-amber-950">VITE_SUPABASE_ANON_KEY</code> to{' '}
        <code className="font-semibold text-amber-950">.env</code>, then restart the dev server.
      </span>
    </div>
  );
}
