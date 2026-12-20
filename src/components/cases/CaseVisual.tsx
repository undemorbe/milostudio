"use client";

import Image from "next/image";
import type { ComponentType } from "react";
import type { CaseVisual } from "@/data/cases";
import { DeliMerchAfter, DeliMerchBefore, DeliWebAfter, DeliWebBefore } from "./mockups/DeliMockups";
import { ScaleToFit } from "./mockups/ScaleToFit";

/** Registry of coded mockups. New episodes register theirs here (or use image visuals). */
const MOCKUPS: Record<string, { component: ComponentType<{ compact?: boolean }>; size: [number, number]; compactSize?: [number, number] }> = {
  "deli-web-before": { component: DeliWebBefore, size: [860, 640] },
  "deli-web-after": { component: DeliWebAfter, size: [860, 640], compactSize: [340, 650] },
  "deli-merch-before": { component: DeliMerchBefore, size: [860, 640] },
  "deli-merch-after": { component: DeliMerchAfter, size: [860, 640] },
};

/** Renders a case visual to fill its (positioned) parent. */
export function CaseVisualView({ visual, compact = false }: { visual: CaseVisual; compact?: boolean }) {
  if (visual.kind === "image") {
    return <Image src={visual.src} alt={visual.alt} fill sizes="(min-width: 1024px) 900px, 100vw" className="object-contain" />;
  }
  const entry = MOCKUPS[visual.id];
  if (!entry) return <p className="p-6 text-muted">Missing mockup: {visual.id}</p>;
  const Comp = entry.component;
  const [w, h] = compact && entry.compactSize ? entry.compactSize : entry.size;
  return (
    <div role="img" aria-label={visual.alt} className="absolute inset-0">
      <ScaleToFit width={w} height={h}>
        <Comp compact={compact} />
      </ScaleToFit>
    </div>
  );
}
