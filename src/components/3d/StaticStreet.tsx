/**
 * Painted fallback of the same block: shown while the 3D scene loads and
 * permanently when WebGL is unavailable. Pure SVG, no script needed.
 */
const BUILDINGS = [
  { x: 0, w: 210, h: 430, c: "#3f2c28" },
  { x: 210, w: 200, h: 370, c: "#5b3b2d" },
  { x: 410, w: 200, h: 385, c: "#5e4436" },
  { x: 610, w: 230, h: 450, c: "#7d3a2c" },
  { x: 840, w: 240, h: 410, c: "#5b3b2d" },
  { x: 1080, w: 210, h: 365, c: "#5e4436" },
  { x: 1290, w: 230, h: 470, c: "#7d3a2c" },
];

function windows(b: (typeof BUILDINGS)[number], bi: number) {
  const out: { x: number; y: number; lit: boolean }[] = [];
  const cols = Math.floor((b.w - 30) / 58);
  const rows = Math.floor((b.h - 150) / 92);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) out.push({ x: b.x + 24 + c * ((b.w - 48) / Math.max(1, cols - 1)) - 15, y: 700 - b.h + 40 + r * 92, lit: (r * 7 + c * 3 + bi) % 5 < 3 });
  return out;
}

export function StaticStreet() {
  return (
    <svg className="h-full w-full" viewBox="0 0 1520 900" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Illustration of a snowy Brooklyn street at night">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#090e19" />
          <stop offset="0.7" stopColor="#1b2638" />
          <stop offset="1" stopColor="#3a3236" />
        </linearGradient>
        <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a303a" />
          <stop offset="1" stopColor="#12151a" />
        </linearGradient>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#ffd59a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd59a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1520" height="900" fill="url(#sky)" />
      {BUILDINGS.map((b, bi) => (
        <g key={b.x}>
          <rect x={b.x} y={700 - b.h} width={b.w} height={b.h} fill={b.c} />
          <rect x={b.x - 4} y={700 - b.h - 14} width={b.w + 8} height={18} fill="#23201d" />
          <rect x={b.x - 4} y={700 - b.h - 18} width={b.w + 8} height={6} fill="#e9f0f8" />
          {windows(b, bi).map((w, i) => (
            <g key={i}>
              <rect x={w.x} y={w.y} width={30} height={48} fill={w.lit ? "#f2b66d" : "#0d1622"} />
              <rect x={w.x - 3} y={w.y + 48} width={36} height={4} fill="#e9f0f8" />
            </g>
          ))}
        </g>
      ))}
      {/* Storefront and studio windows */}
      <rect x={640} y={590} width={170} height={100} fill="#ffc98a" />
      <rect x={630} y={565} width={190} height={22} fill="#f3ebdd" />
      <rect x={870} y={590} width={180} height={100} fill="#ffd6a0" />
      <rect x={860} y={565} width={200} height={22} fill="#14161a" />
      <ellipse cx={725} cy={720} rx={160} ry={30} fill="url(#glow)" />
      <ellipse cx={960} cy={720} rx={160} ry={30} fill="url(#glow)" />
      {/* Sidewalk, curb, road */}
      <rect y={700} width={1520} height={45} fill="#7a8592" />
      <rect y={700} width={1520} height={10} fill="#e9f0f8" />
      <rect y={745} width={1520} height={6} fill="#8f8577" />
      <rect y={751} width={1520} height={149} fill="url(#road)" />
      {/* Milo, as a tiny silhouette with his three anchors */}
      <g transform="translate(838 610)">
        <rect x={-14} y={56} width={11} height={34} rx={5} fill="#2b3950" />
        <rect x={3} y={56} width={11} height={34} rx={5} fill="#2b3950" />
        <path d="M-22 60 Q-24 22 0 18 Q24 22 22 60 Z" fill="#2c5a44" />
        <circle cx={0} cy={4} r={15} fill="#e8b893" />
        <path d="M-15 0 Q0 -24 15 0 Z" fill="#e9e0cf" />
        <rect x={-16} y={-3} width={32} height={6} rx={3} fill="#e9e0cf" />
        <rect x={-26} y={48} width={14} height={10} rx={2} fill="#6b5a40" />
        <rect x={-15} y={56} width={4} height={6} fill="#3b82f6" />
      </g>
    </svg>
  );
}
