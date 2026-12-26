const PALETTES = [
  { sky: '#E7EFEA', wall: '#F3EDE2', awning: '#075E63', glass: '#BFD9DB', ground: '#D8D2C4' },
  { sky: '#EAF0F5', wall: '#EFE6D8', awning: '#C96F4A', glass: '#BCD4DE', ground: '#D5CDBD' },
  { sky: '#F1EBDD', wall: '#E9E2D2', awning: '#8A7A52', glass: '#C6D8CF', ground: '#D2C9B4' },
  { sky: '#E6EDEF', wall: '#F0E9DA', awning: '#46606B', glass: '#B7D2D8', ground: '#D8D0BE' },
];

function pick(seed: string) {
  let n = 0;
  for (let i = 0; i < seed.length; i += 1) n += seed.charCodeAt(i);
  return PALETTES[n % PALETTES.length];
}

export default function SceneArt({ kind, seed }: { kind: 'shop' | 'garage'; seed: string }) {
  const c = pick(seed);
  if (kind === 'garage') {
    return (
      <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <rect width="400" height="400" fill={c.sky} />
        <rect x="52" y="70" width="296" height="252" rx="6" fill={c.wall} />
        <rect x="72" y="150" width="256" height="172" fill="#9AA5A8" />
        {Array.from({ length: 8 }).map((_, i) => (
          <rect key={i} x="72" y={158 + i * 20} width="256" height="5" fill="#7E8B8F" />
        ))}
        <rect x="52" y="58" width="296" height="14" fill={c.awning} />
        <rect x="292" y="96" width="34" height="44" rx="3" fill={c.glass} />
        <path d="M116 322 L140 292 L206 292 L236 322 Z" fill="#5E6E73" />
        <rect x="132" y="300" width="72" height="14" rx="4" fill={c.glass} />
        <circle cx="150" cy="322" r="12" fill="#39464B" />
        <circle cx="216" cy="322" r="12" fill="#39464B" />
        <rect y="322" width="400" height="78" fill={c.ground} />
        <path d="M70 352 L330 352" stroke="#B9AE97" strokeWidth="4" />
        <path d="M300 338 L312 338 L308 322 L304 322 Z" fill="#F2A93B" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="400" height="400" fill={c.sky} />
      <rect x="56" y="84" width="288" height="238" rx="6" fill={c.wall} />
      <rect x="76" y="104" width="248" height="34" rx="4" fill={c.awning} />
      {Array.from({ length: 6 }).map((_, i) => (
        <path
          key={i}
          d={`M${84 + i * 40} 138 a20 12 0 0 0 40 0 Z`}
          fill={i % 2 === 0 ? c.awning : '#F2EFE6'}
        />
      ))}
      <rect x="80" y="158" width="110" height="164" rx="4" fill={c.glass} />
      <rect x="92" y="170" width="10" height="140" fill="#FFFFFF" opacity="0.45" />
      <rect x="206" y="158" width="58" height="164" rx="4" fill={c.glass} />
      <rect x="278" y="158" width="46" height="164" rx="4" fill="#7C5B43" />
      <circle cx="288" cy="242" r="4" fill="#F2A93B" />
      <rect y="322" width="400" height="78" fill={c.ground} />
      <circle cx="66" cy="300" r="22" fill="#7E957C" />
      <rect x="60" y="318" width="12" height="18" fill="#9C7B5A" />
      <circle cx="340" cy="306" r="16" fill="#8FA584" />
      <rect x="335" y="320" width="10" height="14" fill="#9C7B5A" />
    </svg>
  );
}
