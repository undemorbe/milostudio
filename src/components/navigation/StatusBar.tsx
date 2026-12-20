"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { siteConfig } from "@/data/site-config";
import { useSound } from "@/lib/sound/use-sound";

function useNewYorkTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: siteConfig.timezone,
      hour: "numeric",
      minute: "2-digit",
    });
    const update = () => setTime(fmt.format(new Date()));
    update();
    const id = setInterval(update, 15_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

function SoundToggle() {
  const { enabled, toggle } = useSound();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      className="type-label flex h-11 items-center gap-2 px-2 text-muted hover:text-ink"
      title={enabled ? "Turn sound off" : "Turn on music and sounds"}
    >
      <span aria-hidden className="flex h-3 items-end gap-[2px]">
        {[5, 9, 6, 11].map((h, i) => (
          <span
            key={i}
            className="w-[2px] rounded-full bg-current transition-[height] duration-300"
            style={{ height: enabled ? h : 3 }}
          />
        ))}
      </span>
      <span>{enabled ? "SOUND ON" : "SOUND OFF"}</span>
    </button>
  );
}

export function StatusBar() {
  const time = useNewYorkTime();
  return (
    <header className="fixed inset-x-0 top-0 z-40 h-[var(--statusbar-h)] border-b border-line/70 bg-canvas/70 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-3 sm:px-5">
        <Link href="/" className="type-label flex h-11 items-center gap-2 font-semibold text-ink" aria-label="Milo Visual Lab, home">
          <span aria-hidden className="inline-block h-[9px] w-[9px] rounded-[2px] bg-milo" />
          {siteConfig.name}
        </Link>
        <div className="flex items-center gap-1 sm:gap-4">
          <SoundToggle />
          <p className="type-label hidden items-center gap-2 text-muted sm:flex">
            <span className="live-dot" aria-hidden />
            <span>
              {siteConfig.location} · {siteConfig.availability}
            </span>
          </p>
          <span className="live-dot sm:hidden" aria-label={`${siteConfig.location}, ${siteConfig.availability}`} role="img" />
          {time && (
            <time className="type-label hidden tabular-nums text-muted md:inline" aria-label={`Local time in New York: ${time}`}>
              NYC {time}
            </time>
          )}
        </div>
      </div>
    </header>
  );
}
