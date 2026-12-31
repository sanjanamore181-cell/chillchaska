const ALL_IDS = ['matcha', 'strawberry', 'milk', 'puree', 'cream', 'ice'];

const ARROWS = [
  {
    id: 'matcha',
    n: '01',
    label: 'Matcha powder',
    chip: { left: '0%', top: '32%' },
    from: [212, 326],
    ctrl: [196, 168],
    to: [338, 108],
  },
  {
    id: 'strawberry',
    n: '02',
    label: 'Strawberry',
    chip: { right: '0%', top: '34%' },
    from: [792, 344],
    ctrl: [806, 192],
    to: [662, 150],
  },
  {
    id: 'milk',
    n: '03',
    label: 'Milk splash',
    chip: { left: '0%', top: '50%' },
    from: [230, 482],
    ctrl: [278, 334],
    to: [488, 226],
  },
  {
    id: 'puree',
    n: '04',
    label: 'Strawberry puree',
    chip: { right: '0%', top: '53%' },
    from: [786, 504],
    ctrl: [772, 388],
    to: [692, 288],
  },
  {
    id: 'cream',
    n: '05',
    label: 'Cream foam',
    chip: { left: '0%', top: '71%' },
    from: [226, 646],
    ctrl: [186, 462],
    to: [326, 266],
  },
  {
    id: 'ice',
    n: '06',
    label: 'Ice',
    chip: { right: '0%', top: '73%' },
    from: [800, 664],
    ctrl: [818, 494],
    to: [604, 318],
  },
];

function arrowHead(ctrl, to) {
  const angle = Math.atan2(to[1] - ctrl[1], to[0] - ctrl[0]);
  const length = 16;
  const spread = 0.52;
  return [
    [to[0] - length * Math.cos(angle - spread), to[1] - length * Math.sin(angle - spread)],
    [to[0] - length * Math.cos(angle + spread), to[1] - length * Math.sin(angle + spread)],
  ];
}

export default function ExplodedLabels({ visible }) {
  const shown = new Set(visible ?? ALL_IDS);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 select-none" aria-hidden="true">
      <svg
        viewBox="0 0 1000 900"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full overflow-visible"
      >
        {ARROWS.map((item) => {
          const active = shown.has(item.id);
          const [headA, headB] = arrowHead(item.ctrl, item.to);
          return (
            <g
              key={item.id}
              className={`transition-opacity duration-500 ${active ? 'opacity-100' : 'opacity-0'}`}
            >
              <path
                d={`M ${item.from[0]} ${item.from[1]} Q ${item.ctrl[0]} ${item.ctrl[1]} ${item.to[0]} ${item.to[1]}`}
                fill="none"
                stroke="#1A1412"
                strokeOpacity="0.45"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d={`M ${headA[0]} ${headA[1]} L ${item.to[0]} ${item.to[1]} L ${headB[0]} ${headB[1]}`}
                fill="none"
                stroke="#1A1412"
                strokeOpacity="0.6"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx={item.to[0]} cy={item.to[1]} r="6" fill="#9E2A45" />
            </g>
          );
        })}
      </svg>

      {ARROWS.map((item) => {
        const active = shown.has(item.id);
        return (
          <div
            key={item.id}
            style={{ ...item.chip, ...(active ? {} : { opacity: 0 }) }}
            className={`absolute flex items-center gap-1.5 rounded-full border border-espresso/10 bg-cream-50/90 px-2 py-1 shadow-soft backdrop-blur-md transition-all duration-500 sm:gap-2 sm:px-3 sm:py-1.5 ${
              active ? 'translate-y-0' : 'translate-y-2'
            }`}
          >
            <span className="font-serif text-[11px] italic leading-none text-berry sm:text-sm">
              {item.n}
            </span>
            <span className="whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.12em] text-espresso sm:text-[10px] sm:tracking-[0.16em]">
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export { ALL_IDS };
