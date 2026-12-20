"use client";

import Link from "next/link";
import type { FolderItem } from "@/data/navigation";
import { sceneActions, type HotspotId } from "@/lib/scene-store";
import { playSfx } from "@/lib/sound/use-sound";

const hotspotFor: Partial<Record<FolderItem["id"], HotspotId>> = {
  "active-jobs": "storefront",
  "client-brief": "studio",
  archive: "cellar",
};

function FolderGlyph({ kind, locked }: { kind: FolderItem["kind"]; locked?: boolean }) {
  if (kind === "file") {
    return (
      <svg viewBox="0 0 40 40" className="h-10 w-10 shrink-0" aria-hidden>
        <path d="M10 5h14l7 7v23H10z" fill="#e9e0cf" />
        <path d="M24 5v7h7" fill="#cfc4ae" />
        <path d="M14 18h13M14 22h13M14 26h9" stroke="#8a8170" strokeWidth="1.6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10 shrink-0" aria-hidden>
      <path d="M4 10.5c0-1.4 1.1-2.5 2.5-2.5h9l3 3.5h15c1.4 0 2.5 1.1 2.5 2.5V31c0 1.4-1.1 2.5-2.5 2.5h-27A2.5 2.5 0 0 1 4 31z" fill={locked ? "#353a45" : "#2a4f8f"} />
      <path d="M4 15h32v16c0 1.4-1.1 2.5-2.5 2.5h-27A2.5 2.5 0 0 1 4 31z" fill={locked ? "#434957" : "#3b82f6"} />
      {locked && (
        <g transform="translate(15 17)" fill="none" stroke="#f4f5f7" strokeWidth="1.6">
          <rect x="0.8" y="5" width="8.4" height="6.5" rx="1.2" fill="#f4f5f7" stroke="none" />
          <path d="M2.6 5V3.4a2.4 2.4 0 0 1 4.8 0V5" />
        </g>
      )}
    </svg>
  );
}

export function FolderCard({ item }: { item: FolderItem }) {
  const hotspot = hotspotFor[item.id];
  const highlight = (on: boolean) => {
    if (hotspot) sceneActions.setHovered(on ? hotspot : null);
    if (on) playSfx("tick");
  };

  return (
    <Link
      href={item.href}
      onPointerEnter={() => highlight(true)}
      onPointerLeave={() => highlight(false)}
      onFocus={() => highlight(true)}
      onBlur={() => highlight(false)}
      onClick={() => playSfx("open")}
      className={
        "group panel flex min-h-[68px] items-center gap-3 p-3 transition-[border-color,transform] duration-200 ease-[var(--ease-out-soft)] hover:-translate-y-0.5 hover:border-milo/70 focus-visible:border-milo"
      }
    >
      <FolderGlyph kind={item.kind} locked={item.locked} />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">
          <span className="text-[15px] sm:hidden">{item.mobileLabel}</span>
          <span className="type-label hidden sm:inline">{item.label}</span>
        </span>
        <span className="mt-0.5 block truncate text-[13px] text-muted">{item.hint}</span>
      </span>
      <span className="tag" data-tone={item.locked ? "muted" : item.id === "readme" ? "muted" : undefined}>
        {item.badge}
      </span>
    </Link>
  );
}
