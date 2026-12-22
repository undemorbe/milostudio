import type { ReactNode } from "react";
import s from "./Device.module.css";

/** A phone, 340 x 720. `clock` takes the color of the status bar text. */
export function Device({ children, clock = "#111" }: { children: ReactNode; clock?: string }) {
  return (
    <div className={s.device}>
      <div className={s.screen}>
        <div className={s.status} style={{ color: clock }}>
          <span>9:41</span>
          <svg width="24" height="12" viewBox="0 0 24 12" aria-hidden>
            <rect x=".5" y=".5" width="20" height="11" rx="3.5" fill="none" stroke="currentColor" />
            <rect x="2.5" y="2.5" width="14" height="7" rx="1.8" fill="currentColor" />
            <path d="M22 4v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </div>
        <span className={s.island} />
        {children}
      </div>
    </div>
  );
}

/** Three phones on a wide sheet, or a single one running off the bottom of a narrow sheet. */
export function PhoneSheet({ screens, lead, compact, background }: { screens: ReactNode[]; lead: number; compact: boolean; background: string }) {
  return (
    <div className={compact ? s.sheetCompact : s.sheet} style={{ background }}>
      {compact ? screens[lead] : screens.map((screen, i) => <div key={i}>{screen}</div>)}
    </div>
  );
}
