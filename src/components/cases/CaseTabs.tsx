"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { CaseCategory } from "@/data/cases";
import { playSfx } from "@/lib/sound/use-sound";
import { BeforeAfter } from "./BeforeAfter";

export function CaseTabs({ categories }: { categories: CaseCategory[] }) {
  const [active, setActive] = useState(0);
  const base = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (i: number) => {
    setActive(i);
    playSfx("tick");
  };
  const onKey = (e: KeyboardEvent) => {
    const n = categories.length;
    let next = active;
    if (e.key === "ArrowRight") next = (active + 1) % n;
    else if (e.key === "ArrowLeft") next = (active - 1 + n) % n;
    else return;
    e.preventDefault();
    select(next);
    tabs.current[next]?.focus();
  };

  const cat = categories[active];
  return (
    <div>
      <div role="tablist" aria-label="Concept deliverables" className="flex gap-1 rounded-lg border border-line bg-canvas/60 p-1" onKeyDown={onKey}>
        {categories.map((c, i) => (
          <button
            key={c.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            role="tab"
            id={`${base}-tab-${c.id}`}
            aria-selected={i === active}
            aria-controls={`${base}-panel-${c.id}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => select(i)}
            className={
              "type-label min-h-11 flex-1 rounded-md px-3 font-semibold transition-colors " +
              (i === active ? "bg-ink text-canvas" : "text-muted hover:text-ink")
            }
          >
            {c.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${base}-panel-${cat.id}`} aria-labelledby={`${base}-tab-${cat.id}`} className="mt-4">
        <BeforeAfter key={cat.id} category={cat} />
        <div className="mt-6">
          <h3 className="type-label text-winter">WHAT CHANGED</h3>
          <ul className="mt-3 space-y-2">
            {cat.changes.map((ch) => (
              <li key={ch} className="flex gap-3 text-[15px] leading-relaxed text-ink/85">
                <span aria-hidden className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-milo" />
                {ch}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
