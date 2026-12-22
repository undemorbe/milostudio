"use client";

import { useRef, useState, type FormEvent } from "react";
import { archiveConfig, checkArchiveCode } from "@/data/archive";
import { fill } from "@/i18n/text";
import type { Ui } from "@/i18n/types";
import s from "./BlackSquareLock.module.css";

/** Story easter egg, not security: every code is denied until a real puzzle is configured. */
export function BlackSquareLock({ copy }: { copy: Ui["archive"] }) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<"denied" | "granted" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLFormElement>(null);

  const shake = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    panel.current?.animate(
      [0, -8, 8, -8, 8, -4, 4, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 420, easing: "cubic-bezier(0.36, 0.07, 0.19, 0.97)" },
    );
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(code)) {
      setError(fill(copy.digits, { n: archiveConfig.codeLength }));
      input.current?.focus();
      return;
    }
    setError(null);
    const ok = checkArchiveCode(code);
    setResult(ok ? "granted" : "denied");
    if (!ok) {
      setCode("");
      shake();
    }
    input.current?.focus();
  };

  return (
    <form ref={panel} onSubmit={onSubmit} noValidate className={s.lock}>
      <p className={`${s.title} label`}>{copy.title}</p>
      <label htmlFor="archive-code" className="label">
        {copy.code}
      </label>
      <div className={s.row}>
        <input
          ref={input}
          id="archive-code"
          inputMode="numeric"
          pattern="\d{4}"
          autoComplete="off"
          maxLength={archiveConfig.codeLength}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, archiveConfig.codeLength))}
          aria-invalid={!!error}
          aria-describedby="archive-status"
          className={s.input}
          placeholder="····"
        />
        <button type="submit" className="btn" data-tone="red">
          {copy.unlock}
        </button>
      </div>
      <p id="archive-status" role="status" aria-live="polite" className={s.status}>
        {error && <span>{error}</span>}
        {!error && result === "denied" && <span>{copy.denied}</span>}
        {!error && result === "granted" && <span data-ok>{copy.granted}</span>}
      </p>
    </form>
  );
}
