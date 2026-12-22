/** Bars of uneven width; a drawing of a barcode, it encodes nothing. */
const BARS = Array.from({ length: 52 }, (_, i) => ({ x: i * 5 + ((i * 5) % 3) * 0.5, width: 1.4 + ((i * 7) % 4) * 0.7 }));

export function Barcode({ color, height = 64 }: { color: string; height?: number }) {
  return (
    <svg viewBox={`0 0 260 ${height}`} width="100%" height={height} preserveAspectRatio="none" aria-hidden>
      {BARS.map((bar) => (
        <rect key={bar.x} {...bar} height={height} fill={color} />
      ))}
    </svg>
  );
}
