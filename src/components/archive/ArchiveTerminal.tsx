"use client";

import { useRef, useState, type FormEvent } from "react";
import { archiveConfig, checkArchiveCode } from "@/data/archive";
import { playSfx } from "@/lib/sound/use-sound";

/** Story easter egg, not security: every code is denied until a real puzzle is configured. */
export function ArchiveTerminal() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<"denied" | "granted" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const shake = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    panel.current?.animate(
      [0, -6, 6, -6, 6, -3, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 420, easing: "cubic-bezier(0.36, 0.07, 0.19, 0.97)" },
    );
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(code)) {
      setError(`Enter ${archiveConfig.codeLength} digits.`);
      input.current?.focus();
      return;
    }
    setError(null);
    const ok = checkArchiveCode(code);
    setResult(ok ? "granted" : "denied");
    playSfx(ok ? "chime" : "deny");
    if (!ok) {
      setCode("");
      shake();
    }
    input.current?.focus();
  };

  return (
    <div ref={panel} className="overflow-hidden rounded-lg border border-[#3a2a2a] bg-[#0a0a0b] font-mono shadow-2xl">
      <div className="flex h-9 items-center justify-between border-b border-[#2a1e1e] px-3">
        <span className="type-label text-[#c98b8b]">{archiveConfig.title}</span>
        <span className="type-label text-[#6b5050]">tty/00</span>
      </div>
      <form onSubmit={onSubmit} className="p-5 sm:p-7" noValidate>
        <p className="text-[13px] leading-relaxed text-[#8e95a2]">
          &gt; restricted directory
          <br />
          &gt; {archiveConfig.codeLength}-digit access code required
        </p>
        <label htmlFor="archive-code" className="type-label mt-6 block text-[#c98b8b]">
          ACCESS CODE
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <input
            ref={input}
            id="archive-code"
            inputMode="numeric"
            pattern="\d{4}"
            autoComplete="off"
            maxLength={archiveConfig.codeLength}
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, "").slice(0, archiveConfig.codeLength));
              playSfx("key");
            }}
            aria-invalid={!!error}
            aria-describedby="archive-status"
            className="h-14 w-full rounded-md border border-[#3a2a2a] bg-black px-4 text-center text-[28px] tracking-[0.6em] text-[#f4f5f7] outline-none focus:border-[#c98b8b] sm:w-56"
            placeholder="····"
          />
          <button type="submit" className="btn h-14 border border-[#5a3a3a] bg-[#2a1515] text-[#ffd0d0] hover:bg-[#3a1c1c]">
            Unlock
          </button>
        </div>
        <p id="archive-status" role="status" aria-live="polite" className="mt-5 min-h-6 text-[13px]">
          {error && <span className="text-[#ff9a9a]">{error}</span>}
          {!error && result === "denied" && <span className="text-[#ef4444]">{archiveConfig.deniedMessage}</span>}
          {!error && result === "granted" && <span className="text-live">{archiveConfig.unlockedMessage}</span>}
        </p>
      </form>
    </div>
  );
}
