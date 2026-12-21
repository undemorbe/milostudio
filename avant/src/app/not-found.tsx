import Link from "next/link";

const room = {
  minHeight: "100svh",
  display: "grid",
  alignContent: "center",
  gap: 24,
  padding: "calc(var(--masthead-h) + 32px) var(--gutter) 72px",
} as const;

export default function NotFound() {
  return (
    <main id="main" style={room}>
      <p className="label">404 · Empty room</p>
      <h1 className="display" style={{ fontSize: "clamp(64px, 14vw, 220px)", fontVariationSettings: '"wdth" 50' }}>
        Wrong block.
      </h1>
      <p className="measure">This wall is bare. Malevich might call it a masterpiece; we call it a broken link.</p>
      <div>
        <Link href="/" className="btn" data-tone="klein">
          Back to the manifesto
        </Link>
      </div>
    </main>
  );
}
