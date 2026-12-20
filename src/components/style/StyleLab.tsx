"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getStyle, STYLES, type StyleDef } from "@/data/styles";
import { sceneActions, useSceneState } from "@/lib/scene-store";
import { STYLE_PREVIEW_KEY } from "./StyleSync";

/** Internal page for choosing the art direction. Not linked from the site. */
export function StyleLab() {
  const current = useSceneState((s) => s.style);
  const style = getStyle(current);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read persisted preview choice on mount
      setSaved(localStorage.getItem(STYLE_PREVIEW_KEY));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= STYLES.length) sceneActions.setStyle(STYLES[n - 1].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const applySiteWide = () => {
    try {
      localStorage.setItem(STYLE_PREVIEW_KEY, style.id);
      setSaved(style.id);
    } catch {
      /* ignore */
    }
  };
  const reset = () => {
    try {
      localStorage.removeItem(STYLE_PREVIEW_KEY);
    } catch {
      /* ignore */
    }
    setSaved(null);
    sceneActions.setStyle("cozy");
  };

  return (
    <main id="main" className="pointer-events-none relative z-10 flex min-h-[100svh] flex-col justify-between px-4 pb-4 pt-[calc(var(--statusbar-h)+28px)] sm:px-6 lg:px-10">
      <SampleHero style={style} />

      <section aria-label="Choose an art direction" className="pointer-events-auto mt-10 w-full max-w-[1180px] rounded-xl border p-3 backdrop-blur-md sm:p-4" style={{ background: `color-mix(in srgb, ${style.ui.surface} 88%, transparent)`, borderColor: style.ui.line, color: style.ui.ink }}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-3">
          <p className="type-label" style={{ color: style.ui.muted }}>
            STYLE LAB · выберите направление (клавиши 1–{STYLES.length})
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={applySiteWide} className="type-label h-10 rounded-md px-3 font-semibold" style={{ background: style.ui.accent, color: style.ui.accentInk }}>
              {saved === style.id ? "✓ Включено на всём сайте" : "Посмотреть на всём сайте"}
            </button>
            {saved && (
              <button type="button" onClick={reset} className="type-label h-10 rounded-md border px-3" style={{ borderColor: style.ui.line }}>
                Сбросить
              </button>
            )}
            <Link href="/active-jobs" className="type-label flex h-10 items-center rounded-md border px-3" style={{ borderColor: style.ui.line }}>
              Открыть кейс →
            </Link>
          </div>
        </div>
        <div role="radiogroup" aria-label="Art direction" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {STYLES.map((s, i) => {
            const on = s.id === style.id;
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => sceneActions.setStyle(s.id)}
                className="flex min-h-[112px] flex-col rounded-lg border p-3 text-left transition-colors"
                style={{ borderColor: on ? style.ui.accent : style.ui.line, background: on ? `color-mix(in srgb, ${style.ui.accent} 14%, transparent)` : "transparent" }}
              >
                <span className="flex items-center gap-2">
                  <Swatches s={s} />
                  <span className="type-label" style={{ color: style.ui.muted }}>
                    0{i + 1}
                  </span>
                </span>
                <span className="mt-2 text-[15px] font-semibold leading-tight">{s.nameRu}</span>
                <span className="mt-1 text-[12px] leading-snug" style={{ color: style.ui.muted }}>
                  {s.pitch}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}

function Swatches({ s }: { s: StyleDef }) {
  return (
    <span className="flex">
      {[s.ui.canvas, s.ui.ink, s.ui.accent].map((c, i) => (
        <span key={i} className="-ml-1 h-4 w-4 rounded-full border border-black/20 first:ml-0" style={{ background: c }} />
      ))}
    </span>
  );
}

const HEADLINE: Record<StyleDef["ui"]["headline"], React.CSSProperties> = {
  sign: { fontVariationSettings: '"wdth" 62', fontWeight: 800, lineHeight: 0.9 },
  wide: { fontVariationSettings: '"wdth" 125', fontWeight: 300, lineHeight: 1.0, letterSpacing: "-0.02em" },
  slab: { fontVariationSettings: '"wdth" 75', fontWeight: 900, lineHeight: 0.86, transform: "rotate(-4deg)", transformOrigin: "left bottom" },
  mono: { fontFamily: "var(--font-mono-jb)", fontWeight: 600, lineHeight: 0.95, letterSpacing: "-0.04em" },
};

function SampleHero({ style }: { style: StyleDef }) {
  const constructivist = style.id === "constructivist";
  return (
    <div className="pointer-events-auto max-w-[640px]" style={{ color: style.ui.ink }}>
      <p className="type-label" style={{ color: style.ui.muted }}>
        MILO VISUAL LAB {"//"} BROOKLYN, NY · {style.name.toUpperCase()}
      </p>
      <h1
        className={"mt-4 " + (style.ui.headline === "wide" || style.ui.headline === "mono" ? "text-[clamp(48px,8vw,112px)]" : "text-[clamp(60px,11vw,150px)]")}
        style={{ ...HEADLINE[style.ui.headline], textTransform: style.ui.headlineCase === "upper" ? "uppercase" : "none", fontFamily: style.ui.headline === "mono" ? "var(--font-mono-jb)" : "var(--font-archivo)" }}
      >
        {constructivist ? (
          <>
            <span style={{ background: style.ui.accent, color: style.ui.accentInk, padding: "0 .12em" }}>Small</span> ideas.
            <br />
            Big city.
          </>
        ) : (
          <>
            Small ideas.
            <br />
            Big city.
          </>
        )}
      </h1>
      <p className="mt-5 max-w-[36ch] text-[18px] leading-[1.5]" style={{ color: style.ui.ink, opacity: 0.85 }}>
        Rebuilding NYC&apos;s local legends: websites, merch & visual identity. Made in Brooklyn by Milo, 19, one shop at a time.
      </p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <span className="btn" style={{ background: style.ui.accent, color: style.ui.accentInk, borderRadius: constructivist ? 0 : 8 }}>
          Explore the projects
        </span>
        <span className="btn" style={{ border: `1px solid ${style.ui.line}`, color: style.ui.ink, borderRadius: constructivist ? 0 : 8 }}>
          Work with Milo
        </span>
      </div>
    </div>
  );
}
