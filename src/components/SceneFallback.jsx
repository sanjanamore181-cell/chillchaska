export default function SceneFallback({ fullScreen = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-4 ${fullScreen ? 'h-screen w-full' : 'h-full w-full'}`}
      style={fullScreen ? { background: '#1A1412' } : {}}
    >
      <div className="relative h-24 w-24">
        <span className="absolute inset-0 animate-ping rounded-full bg-berry/10" />
        <span className="absolute inset-2 rounded-full border border-espresso/15 bg-white/55 shadow-soft backdrop-blur" />
        <span className="absolute inset-0 grid place-items-center pb-1 font-serif text-4xl italic text-berry">
          cc
        </span>
      </div>
      <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-espresso/50">
        Chilling the 3D studio…
      </p>
    </div>
  );
}