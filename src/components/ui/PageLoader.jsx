import { Snowflake } from 'lucide-react';

export default function PageLoader({ label = 'Chilling your session…', compact = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex w-full flex-col items-center justify-center gap-4 bg-cream text-espresso ${
        compact ? 'py-16' : 'min-h-[68vh] py-24'
      }`}
    >
      <span className="relative grid h-16 w-16 place-items-center rounded-full border border-espresso/15 bg-white/60 text-berry shadow-soft backdrop-blur">
        <span
          aria-hidden="true"
          className="absolute inset-0 animate-ping rounded-full bg-berry/10"
        />
        <Snowflake className="relative h-7 w-7 animate-spin-slow" strokeWidth={1.6} aria-hidden="true" />
      </span>
      <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-espresso/55">{label}</p>
    </div>
  );
}
