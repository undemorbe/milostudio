"use client";

import { Archivo, JetBrains_Mono } from "next/font/google";
import Image from "next/image";
import type { ComponentType } from "react";
import type { CaseVisual, MockupId, VisualNotes } from "@/data/cases";
import s from "./CaseVisual.module.css";
import { ArngrenAfter, ArngrenBefore } from "./mockups/ArngrenMockups";
import { DeliWebAfter, DeliWebBefore } from "./mockups/DeliMockups";
import { KalustyanAfter, KalustyanBefore } from "./mockups/KalustyanMockups";
import { LibraryAfter, LibraryBefore } from "./mockups/LibraryMockups";
import { PeterPanAfter, PeterPanBefore } from "./mockups/PeterPanMockups";
import { ScaleToFit } from "./mockups/ScaleToFit";

/*
 * The Shelsky's concept is Milo's work and keeps its own type (condensed Archivo + JetBrains Mono),
 * whatever the gallery around it looks like. These fonts load only where a mockup renders.
 */
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-mono-jb", display: "swap" });

type Mockup = { component: ComponentType<{ compact?: boolean; notes?: VisualNotes }>; size: [number, number]; compactSize?: [number, number]; cover?: boolean };

/** The examples fill their frame edge to edge: 43:32 when wide, 4:5 when compact. */
const sheet = (component: Mockup["component"]): Mockup => ({ component, size: [1200, 893], compactSize: [400, 500], cover: true });

/** Registry of coded mockups. New episodes register theirs here (or use image visuals). */
const MOCKUPS: Record<MockupId, Mockup> = {
  "deli-web-before": { component: DeliWebBefore, size: [860, 640] },
  "deli-web-after": { component: DeliWebAfter, size: [860, 640], compactSize: [340, 650] },
  "arngren-before": sheet(ArngrenBefore),
  "arngren-after": sheet(ArngrenAfter),
  "kalustyan-before": sheet(KalustyanBefore),
  "kalustyan-after": sheet(KalustyanAfter),
  "peter-pan-before": sheet(PeterPanBefore),
  "peter-pan-after": sheet(PeterPanAfter),
  "library-before": sheet(LibraryBefore),
  "library-after": sheet(LibraryAfter),
};

const fill = { position: "absolute", inset: 0 } as const;

/** Renders a case visual to fill its (positioned) parent. */
export function CaseVisualView({ visual, compact = false }: { visual: CaseVisual; compact?: boolean }) {
  if (visual.kind === "image") {
    return <Image src={visual.src} alt={visual.alt} fill sizes="(min-width: 1024px) 900px, 100vw" style={{ objectFit: "contain" }} />;
  }
  const entry = MOCKUPS[visual.id];
  const Comp = entry.component;
  const [w, h] = compact && entry.compactSize ? entry.compactSize : entry.size;
  return (
    <div role="img" aria-label={visual.alt} className={`${archivo.variable} ${mono.variable}`} style={fill}>
      <ScaleToFit width={w} height={h} cover={entry.cover}>
        <Comp compact={compact} notes={visual.notes} />
      </ScaleToFit>
    </div>
  );
}

/** The wide drawing on wide screens, the compact one on phones. */
export function AdaptiveVisual({ visual }: { visual: CaseVisual }) {
  return (
    <>
      <div className={s.wide}>
        <CaseVisualView visual={visual} />
      </div>
      <div className={s.narrow}>
        <CaseVisualView visual={visual} compact />
      </div>
    </>
  );
}
