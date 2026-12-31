const items = [
  'Cold. Creamy. Better.',
  'Milkshakes',
  'Mojitos',
  'Cola',
  'Iced Tea',
  'ChillChaska',
  '#lovejana',
];

export default function Marquee() {
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-espresso/10 bg-espresso py-4 text-cream sm:py-5">
      <div className="flex w-max animate-marquee pause-on-hover items-center">
        {row.map((item, index) => (
          <span key={`${item}-${index}`} className="flex items-center">
            {index % 2 === 0 ? (
              <span className="whitespace-nowrap px-6 font-serif text-2xl italic leading-none sm:px-10 sm:text-3xl">
                {item}
              </span>
            ) : (
              <span className="whitespace-nowrap px-6 text-[10px] font-bold uppercase tracking-[0.3em] text-cream/55 sm:px-10 sm:text-xs">
                {item}
              </span>
            )}
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-berry-300" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}
