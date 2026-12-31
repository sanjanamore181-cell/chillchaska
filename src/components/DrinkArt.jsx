import { useId } from 'react';

const GLASS_PATH = 'M76 58 L164 58 L152 262 Q150 280 132 280 L108 280 Q90 280 88 262 Z';

const CATEGORY_ART = {
  milkshake: {
    top: '#F6B4C6',
    bottom: '#9E2A45',
    accent: '#9E2A45',
    foam: true,
    berry: true,
    straw: '#9E2A45',
  },
  mojito: {
    top: '#C4E4B8',
    bottom: '#3D5A3A',
    accent: '#E090A4',
    foam: false,
    mint: true,
    lime: true,
    straw: '#9E2A45',
  },
  cola: {
    top: '#8A4A26',
    bottom: '#24110A',
    accent: '#E090A4',
    foam: false,
    ice: true,
    straw: '#9E2A45',
  },
  'iced-tea': {
    top: '#F0B56C',
    bottom: '#9A4E1E',
    accent: '#F4EFE6',
    foam: false,
    lemon: true,
    ice: true,
    straw: '#F4EFE6',
  },
  coffee: {
    top: '#7A6A55',
    bottom: '#2D1B0E',
    accent: '#D4A574',
    foam: true,
    ice: true,
    cocoa: true,
    straw: '#D4A574',
  },
};

export function GlassArt({
  top = '#F6B4C6',
  bottom = '#9E2A45',
  accent = '#9E2A45',
  straw = '#9E2A45',
  foam = false,
  berry = false,
  mint = false,
  lime = false,
  lemon = false,
  matcha = false,
  boba = false,
  ice = true,
  cocoa = false,
  className = '',
}) {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const liquidId = `liquid-${rawId}`;
  const glassId = `glass-${rawId}`;
  const glowId = `glow-${rawId}`;
  const clipId = `clip-${rawId}`;

  return (
    <svg viewBox="0 0 240 320" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={liquidId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="100%" stopColor={bottom} />
        </linearGradient>
        <linearGradient id={glassId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.6" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.28" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.5" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <clipPath id={clipId}>
          <path d={GLASS_PATH} />
        </clipPath>
      </defs>

      <circle cx="120" cy="146" r="110" fill={`url(#${glowId})`} />
      <ellipse cx="120" cy="294" rx="76" ry="10" fill="#1A1412" opacity="0.16" />

      <g clipPath={`url(#${clipId})`}>
        <rect x="60" y="90" width="120" height="200" fill={`url(#${liquidId})`} />
        <ellipse cx="120" cy="92" rx="52" ry="9" fill={top} />

        <circle cx="101" cy="152" r="3" fill="#ffffff" opacity="0.35" />
        <circle cx="134" cy="188" r="2.4" fill="#ffffff" opacity="0.3" />
        <circle cx="113" cy="224" r="2" fill="#ffffff" opacity="0.28" />

        {ice ? (
          <g opacity="0.55">
            <rect x="93" y="112" width="28" height="28" rx="6" fill="#ffffff" transform="rotate(-12 107 126)" />
            <rect x="122" y="102" width="26" height="26" rx="6" fill="#ffffff" opacity="0.85" transform="rotate(14 135 115)" />
            <rect x="112" y="134" width="22" height="22" rx="5" fill="#ffffff" opacity="0.6" transform="rotate(-6 123 145)" />
          </g>
        ) : null}

        {berry ? (
          <g>
            <circle cx="102" cy="246" r="11" fill="#C22847" />
            <circle cx="126" cy="252" r="10" fill="#A81C3B" />
            <circle cx="116" cy="232" r="9" fill="#D14363" />
            <circle cx="140" cy="238" r="8" fill="#B83253" />
          </g>
        ) : null}

        {boba ? (
          <g fill="#2A1810">
            <circle cx="102" cy="258" r="6" />
            <circle cx="118" cy="262" r="6" />
            <circle cx="134" cy="258" r="6" />
            <circle cx="110" cy="246" r="6" />
            <circle cx="126" cy="246" r="6" />
          </g>
        ) : null}

        {lemon ? (
          <g>
            <circle cx="140" cy="118" r="20" fill="#EFD75C" />
            <circle cx="140" cy="118" r="15" fill="#FBF2B8" />
            <path d="M140 104 L140 132 M126 118 L154 118" stroke="#EFD75C" strokeWidth="2" />
          </g>
        ) : null}

        {lime ? (
          <g>
            <circle cx="96" cy="122" r="17" fill="#9FBF6B" />
            <circle cx="96" cy="122" r="12" fill="#DDEBBE" />
            <path d="M96 111 L96 133 M85 122 L107 122" stroke="#9FBF6B" strokeWidth="2" />
          </g>
        ) : null}

        {cocoa ? (
          <g>
            <ellipse cx="110" cy="108" rx="22" ry="10" fill="#3D2D1F" opacity="0.6" />
            <ellipse cx="122" cy="112" rx="18" ry="8" fill="#5D4A3A" opacity="0.5" />
            <ellipse cx="130" cy="105" rx="14" ry="6" fill="#7A6A55" opacity="0.4" />
          </g>
        ) : null}
      </g>

      <path
        d={GLASS_PATH}
        fill={`url(#${glassId})`}
        stroke="#ffffff"
        strokeOpacity="0.72"
        strokeWidth="2.5"
      />

      {foam ? (
        <g>
          <ellipse cx="120" cy="70" rx="46" ry="14" fill="#FFF7EA" />
          <circle cx="98" cy="62" r="16" fill="#FFF9F0" />
          <circle cx="122" cy="53" r="19" fill="#FFF9F0" />
          <circle cx="146" cy="64" r="15" fill="#FFF9F0" />
          {matcha ? <ellipse cx="122" cy="48" rx="18" ry="5" fill="#6F8A5B" opacity="0.85" /> : null}
          {cocoa ? (
            <ellipse cx="122" cy="48" rx="18" ry="5" fill="#3D2D1F" opacity="0.7" />
          ) : null}
          {berry ? (
            <path
              d="M96 62 Q118 74 144 60"
              stroke="#9E2A45"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
          ) : null}
        </g>
      ) : null}

      <ellipse cx="120" cy="59" rx="44" ry="7" fill="none" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="2" />

      {mint ? (
        <g>
          <ellipse cx="88" cy="64" rx="14" ry="7" fill="#4E6647" transform="rotate(-28 88 64)" />
          <ellipse cx="100" cy="54" rx="12" ry="6" fill="#6F8A63" transform="rotate(12 100 54)" />
          <path d="M90 70 Q96 60 100 52" stroke="#2E3D2B" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      ) : null}

      <g>
        <rect x="95" y="176" width="52" height="19" rx="9.5" fill="#F4EFE6" opacity="0.95" />
        <text
          x="119"
          y="189"
          textAnchor="middle"
          fontFamily="'Instrument Serif', Georgia, serif"
          fontSize="10.5"
          fill="#1A1412"
        >
          ChillChaska
        </text>
        <circle cx="151" cy="185.5" r="2" fill="#9E2A45" />
      </g>

      <g>
        <path d="M140 100 L171 18" stroke={straw} strokeWidth="11" strokeLinecap="round" />
        <path
          d="M143 92 L169 22"
          stroke="#ffffff"
          strokeOpacity="0.55"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path d="M146 86 L157 92" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="4" />
        <path d="M155 64 L166 70" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="4" />
      </g>

      <path
        d="M92 78 Q95 170 102 250"
        stroke="#ffffff"
        strokeOpacity="0.6"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M152 88 Q150 150 144 196"
        stroke="#ffffff"
        strokeOpacity="0.25"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function CategoryArt({ categoryId, className = '' }) {
  const art = CATEGORY_ART[categoryId] ?? CATEGORY_ART.milkshake;
  return <GlassArt {...art} className={className} />;
}

export default GlassArt;