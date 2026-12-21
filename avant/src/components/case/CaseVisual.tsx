"use client";

import { Archivo, JetBrains_Mono } from "next/font/google";
import Image from "next/image";
import type { ComponentType } from "react";
import type { CaseVisual } from "@/data/cases";
import { DeliMerchAfter, DeliMerchBefore, DeliWebAfter, DeliWebBefore } from "./mockups/DeliMockups";
import { ScaleToFit } from "./mockups/ScaleToFit";

/*
 * The Shelsky's concept is Milo's work and keeps its own type (condensed Archivo + JetBrains Mono),
 * whatever the gallery around it looks like. These fonts load only where a mockup renders.
 */
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-mono-jb", display: "swap" });

/** Registry of coded mockups. New episodes register theirs here (or use image visuals). */
const MOCKUPS: Record<string, { component: ComponentType<{ compact?: boolean }>; size: [number, number]; compactSize?: [number, number] }> = {
  "deli-web-before": { component: DeliWebBefore, size: [860, 640] },
  "deli-web-after": { component: DeliWebAfter, size: [860, 640], compactSize: [340, 650] },
  "deli-merch-before": { component: DeliMerchBefore, size: [860, 640] },
  "deli-merch-after": { component: DeliMerchAfter, size: [860, 640] },
};

const fill = { position: "absolute", inset: 0 } as const;

/** Renders a case visual to fill its (positioned) parent. */
export function CaseVisualView({ visual, compact = false }: { visual: CaseVisual; compact?: boolean }) {
  if (visual.kind === "image") {
    return <Image src={visual.src} alt={visual.alt} fill sizes="(min-width: 1024px) 900px, 100vw" style={{ objectFit: "contain" }} />;
  }
  const entry = MOCKUPS[visual.id];
  if (!entry) return <p style={{ padding: 24 }}>Missing mockup: {visual.id}</p>;
  const Comp = entry.component;
  const [w, h] = compact && entry.compactSize ? entry.compactSize : entry.size;
  return (
    <div role="img" aria-label={visual.alt} className={`${archivo.variable} ${mono.variable}`} style={fill}>
      <ScaleToFit width={w} height={h}>
        <Comp compact={compact} />
      </ScaleToFit>
    </div>
  );
}
