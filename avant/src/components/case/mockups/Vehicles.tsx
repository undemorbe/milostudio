/** Side-view drawings for the Arngren example. All share a 200 x 120 box and stand on y = 110. */
import type { ReactNode } from "react";

type Paint = { body: string; ink: string; glass: string };
export type VehicleId = "cabin" | "cargo" | "scooter" | "atv" | "car" | "tank" | "jack" | "bike";

function Wheel({ x, r, ink, glass }: { x: number; r: number } & Omit<Paint, "body">) {
  return (
    <>
      <circle cx={x} cy={110 - r} r={r} fill={ink} />
      <circle cx={x} cy={110 - r} r={r * 0.52} fill={glass} />
      <circle cx={x} cy={110 - r} r={r * 0.16} fill={ink} />
    </>
  );
}

const DRAWINGS: Record<VehicleId, (p: Paint) => ReactNode> = {
  cabin: ({ body, ink, glass }) => (
    <>
      <path d="M26 96 24 60Q28 18 78 14h42q24 2 40 40l16 8q8 5 7 34z" fill={body} />
      <path d="M38 56q3-28 40-31h12v31zM98 25h20q16 1 29 31H98z" fill={glass} />
      <path d="M94 25v69M102 66h12" stroke={ink} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M26 88h157v8H26z" fill={ink} />
      <circle cx="174" cy="72" r="5.5" fill="#fff3c9" />
      <Wheel x={56} r={16} ink={ink} glass={glass} />
      <Wheel x={150} r={16} ink={ink} glass={glass} />
    </>
  ),
  cargo: ({ body, ink, glass }) => (
    <>
      <path d="M44 88 66 48l26 38H44M66 48h34M60 36h16M92 86l16-54h-14" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M52 34h26" stroke={ink} strokeWidth="8" strokeLinecap="round" />
      <path d="M106 42h80l-8 46h-66z" fill={body} />
      <path d="M109 56h74" stroke={ink} strokeWidth="2.4" opacity=".45" />
      <Wheel x={42} r={23} ink={ink} glass={glass} />
      <Wheel x={146} r={19} ink={ink} glass={glass} />
    </>
  ),
  scooter: ({ body, ink, glass }) => (
    <>
      <path d="M24 78q4-28 38-28h26q6 0 8 12 3 14 12 14h16l14-52h10l8 46q14 4 16 18h-20l-10-8-6 12H92L78 82z" fill={body} />
      <path d="M40 48q10-10 28-8h22q6 1 5 9z" fill={ink} />
      <path d="M146 26 128 18M146 26l6-6" stroke={ink} strokeWidth="5" strokeLinecap="round" />
      <circle cx="153" cy="38" r="6" fill="#fff3c9" />
      <Wheel x={48} r={18} ink={ink} glass={glass} />
      <Wheel x={160} r={18} ink={ink} glass={glass} />
    </>
  ),
  atv: ({ body, ink, glass }) => (
    <>
      <path d="M58 84h84V66H58z" fill={ink} />
      <path d="M16 66q12-20 48-18l28 8 28-16q12-3 24 6 28 2 40 22l-32-4q-20 2-26 22H84Q78 66 58 64z" fill={body} />
      <path d="M58 44q20-12 44 6l-10 6-32-6z" fill={ink} />
      <path d="M20 46h34M148 40h30M130 42l-10-20-12-2" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <Wheel x={46} r={23} ink={ink} glass={glass} />
      <Wheel x={156} r={23} ink={ink} glass={glass} />
    </>
  ),
  car: ({ body, ink, glass }) => (
    <>
      <path d="M12 94V68q1-10 20-12l22-26q4-5 14-5h54q10 0 15 7l17 24 24 5q12 4 12 33z" fill={body} />
      <path d="M46 54 62 36q2-2 7-2h22v20zM98 34h22q6 0 9 4l12 16H98z" fill={glass} />
      <path d="M12 88h178v7H12z" fill={ink} />
      <Wheel x={50} r={17} ink={ink} glass={glass} />
      <Wheel x={152} r={17} ink={ink} glass={glass} />
    </>
  ),
  tank: ({ body, ink, glass }) => (
    <>
      <path d="M112 40h78v8h-78z" fill={ink} />
      <path d="M62 54q2-26 26-26h22q18 0 22 26z" fill={body} />
      <path d="M18 72 34 54h134l16 18z" fill={body} />
      <rect x="14" y="70" width="172" height="40" rx="20" fill={ink} />
      {[36, 68, 100, 132, 164].map((x) => (
        <circle key={x} cx={x} cy="90" r="11" fill={glass} />
      ))}
    </>
  ),
  jack: ({ body, ink }) => (
    <>
      <path d="M56 34h88v10H56zM44 98h112v12H44z" fill={ink} />
      <path d="M62 46q-16 12 0 26-16 12 0 26h76q16-14 0-26 16-14 0-26z" fill={body} />
      <path d="M58 72h84M156 104h34" stroke={ink} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  bike: ({ body, ink, glass }) => (
    <>
      <Wheel x={42} r={29} ink={ink} glass={glass} />
      <Wheel x={158} r={29} ink={ink} glass={glass} />
      <path d="M42 81 76 42h58L92 82zM76 42l16 40M158 81 132 30" fill="none" stroke={body} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M62 32h28M132 30l-14-6M132 30l12-6" stroke={ink} strokeWidth="6" strokeLinecap="round" />
    </>
  ),
};

export function Vehicle({ id, body = "#ff5a1f", ink = "#10212b", glass = "#e9f1f4" }: { id: VehicleId } & Partial<Paint>) {
  return (
    <svg viewBox="0 0 200 120" width="100%" height="100%" aria-hidden>
      {DRAWINGS[id]({ body, ink, glass })}
    </svg>
  );
}
