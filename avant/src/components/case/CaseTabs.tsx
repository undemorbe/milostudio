"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { CaseCategory } from "@/data/cases";
import type { Ui } from "@/i18n/types";
import s from "./CaseTabs.module.css";
import { Diptych } from "./Diptych";

export function CaseTabs({ categories, copy }: { categories: CaseCategory[]; copy: Ui["compare"] }) {
  const [active, setActive] = useState(0);
  const base = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent) => {
    const n = categories.length;
    let next = active;
    if (e.key === "ArrowRight") next = (active + 1) % n;
    else if (e.key === "ArrowLeft") next = (active - 1 + n) % n;
    else return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  const cat = categories[active];

  // One deliverable needs no tabs: show it straight.
  if (categories.length === 1) {
    return (
      <div className={s.panel}>
        <Diptych category={cat} copy={copy} />
        <Changes title={copy.changed} list={cat.changes} />
      </div>
    );
  }

  return (
    <div>
      <div role="tablist" aria-label={copy.deliverables} className={s.tabs} onKeyDown={onKey}>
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
            onClick={() => setActive(i)}
            className={`${s.tab} display`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${base}-panel-${cat.id}`} aria-labelledby={`${base}-tab-${cat.id}`} className={s.panel}>
        <Diptych key={cat.id} category={cat} copy={copy} />
        <Changes title={copy.changed} list={cat.changes} />
      </div>
    </div>
  );
}

function Changes({ title, list }: { title: string; list: string[] }) {
  return (
    <div className={s.changes}>
      <h3 className="label">{title}</h3>
      <ol>
        {list.map((ch) => (
          <li key={ch}>{ch}</li>
        ))}
      </ol>
    </div>
  );
}
