"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { briefSchema, fieldErrors, LIMITS, SERVICE_OPTIONS, type BriefField, type ServiceOptionId } from "@/lib/validation/brief";
import s from "./CommissionForm.module.css";

type Values = {
  businessName: string;
  websiteOrInstagram: string;
  services: ServiceOptionId[];
  contact: string;
  notes: string;
  company: string;
};

type Phase = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; devMock: boolean } | { kind: "failed"; message: string };

const SERVER_ERRORS: Record<string, string> = {
  "not-configured": "The brief inbox isn't connected yet, so nothing was sent. Please try again later.",
  "delivery-failed": "We couldn't deliver your brief just now. Nothing was lost on your side: try again in a moment.",
  "rate-limited": "That's a few briefs in a row. Wait a few minutes and try again.",
  "payload-too-large": "That's a bit long. Trim the notes and try again.",
};

/** Suprematist marks for the service chips: one basic form per service. */
const SERVICE_SHAPE: Record<ServiceOptionId, "square" | "circle" | "triangle" | "bar"> = {
  website: "square",
  merch: "circle",
  identity: "triangle",
  episode: "bar",
};

const FIELD_ORDER: BriefField[] = ["businessName", "websiteOrInstagram", "services", "contact", "notes"];

/** Same brief, validation and API as the main site; laid out as a commission contract. */
export function CommissionForm({ initialService }: { initialService?: ServiceOptionId }) {
  const [values, setValues] = useState<Values>({
    businessName: "",
    websiteOrInstagram: "",
    services: initialService ? [initialService] : [],
    contact: "",
    notes: "",
    company: "",
  });
  const [errors, setErrors] = useState<Partial<Record<BriefField, string>>>({});
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const inflight = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);

  // The form is long and the receipt is short: bring the receipt into view and to screen readers.
  useEffect(() => {
    if (phase.kind === "sent") sentRef.current?.focus();
  }, [phase.kind]);

  const set = <K extends keyof Values>(key: K, v: Values[K]) => {
    setValues((prev) => ({ ...prev, [key]: v }));
    if (errors[key as BriefField]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const toggleService = (id: ServiceOptionId) =>
    set("services", values.services.includes(id) ? values.services.filter((x) => x !== id) : [...values.services, id]);

  const focusFirstError = (errs: Partial<Record<BriefField, string>>) => {
    const first = FIELD_ORDER.find((k) => errs[k]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (inflight.current) return;
    const parsed = briefSchema.safeParse(values);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      focusFirstError(errs);
      return;
    }
    inflight.current = true;
    setPhase({ kind: "sending" });
    try {
      const res = await fetch("/api/brief", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 422 && data.fields) {
        setErrors(data.fields);
        focusFirstError(data.fields);
        setPhase({ kind: "idle" });
        return;
      }
      if (!res.ok || !data.ok) {
        setPhase({ kind: "failed", message: SERVER_ERRORS[data.error] ?? "Something went wrong and your brief was not sent. Please try again." });
        return;
      }
      setPhase({ kind: "sent", devMock: Boolean(data.devMock) });
    } catch {
      setPhase({ kind: "failed", message: "No connection. Your brief was not sent; your answers are still here." });
    } finally {
      inflight.current = false;
    }
  };

  if (phase.kind === "sent") {
    return (
      <div ref={sentRef} tabIndex={-1} className={s.sent} role="status" aria-live="polite">
        <p className="label">Commission received</p>
        <p className={`${s.sentTitle} display`}>Signed. Sealed.</p>
        <p className={s.sentBody}>We&apos;ll take a look at your brand and get back to you soon.</p>
        {phase.devMock && <p className={`${s.dev} label`}>Dev mode: Telegram isn&apos;t configured, so this brief was only printed to the server console.</p>}
        <div className={s.sentActions}>
          <Link href="/active-jobs" className="btn" data-tone="line">
            See Exhibit Nº01
          </Link>
          <Link href="/" className="btn" data-tone="line">
            Back to the manifesto
          </Link>
        </div>
      </div>
    );
  }

  const sending = phase.kind === "sending";

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className={s.form} aria-busy={sending}>
      <Field n={1} id="businessName" label="Business / brand name" error={errors.businessName}>
        <input
          id="businessName"
          data-field="businessName"
          name="businessName"
          autoComplete="organization"
          maxLength={LIMITS.businessName}
          placeholder="e.g. Shelsky's of Brooklyn"
          value={values.businessName}
          onChange={(e) => set("businessName", e.target.value)}
          aria-invalid={!!errors.businessName}
          aria-describedby={errors.businessName ? "businessName-error" : undefined}
          className={s.input}
        />
      </Field>

      <Field n={2} id="websiteOrInstagram" label="Website or Instagram" error={errors.websiteOrInstagram}>
        <input
          id="websiteOrInstagram"
          data-field="websiteOrInstagram"
          name="websiteOrInstagram"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          maxLength={LIMITS.websiteOrInstagram}
          placeholder="@yourbrand or yoursite.com"
          value={values.websiteOrInstagram}
          onChange={(e) => set("websiteOrInstagram", e.target.value)}
          aria-invalid={!!errors.websiteOrInstagram}
          aria-describedby={errors.websiteOrInstagram ? "websiteOrInstagram-error" : undefined}
          className={s.input}
        />
      </Field>

      <fieldset className={s.fieldset} aria-describedby={errors.services ? "services-error" : undefined}>
        <legend className={s.legend}>
          <span className={`${s.num} display`}>3</span> What do you need? <span className={s.hint}>Pick one or more</span>
        </legend>
        <div className={s.services} data-field="services" tabIndex={-1}>
          {SERVICE_OPTIONS.map((o) => {
            const on = values.services.includes(o.id);
            return (
              <button
                key={o.id}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => toggleService(o.id)}
                className={s.service}
                data-invalid={errors.services ? true : undefined}
              >
                <span className={s.mark} data-shape={SERVICE_SHAPE[o.id]} aria-hidden />
                {o.label}
              </button>
            );
          })}
        </div>
        {errors.services && (
          <p id="services-error" className={s.error}>
            {errors.services}
          </p>
        )}
      </fieldset>

      <Field n={4} id="contact" label="Email or best contact" error={errors.contact}>
        <input
          id="contact"
          data-field="contact"
          name="contact"
          autoComplete="email"
          autoCapitalize="none"
          maxLength={LIMITS.contact}
          placeholder="you@business.com or Instagram handle"
          value={values.contact}
          onChange={(e) => set("contact", e.target.value)}
          aria-invalid={!!errors.contact}
          aria-describedby={errors.contact ? "contact-error" : undefined}
          className={s.input}
        />
      </Field>

      <Field n={5} id="notes" label="Quick notes" optional error={errors.notes}>
        <textarea
          id="notes"
          data-field="notes"
          name="notes"
          rows={4}
          maxLength={LIMITS.notes}
          placeholder="Tell us what's broken or what you're launching..."
          value={values.notes}
          onChange={(e) => set("notes", e.target.value)}
          aria-invalid={!!errors.notes}
          aria-describedby={errors.notes ? "notes-error" : undefined}
          className={`${s.input} ${s.textarea}`}
        />
      </Field>

      {/* Honeypot: hidden from people and assistive tech */}
      <div aria-hidden className={s.honeypot}>
        <label htmlFor="company">Company (leave empty)</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" value={values.company} onChange={(e) => set("company", e.target.value)} />
      </div>

      {phase.kind === "failed" && (
        <p role="alert" className={s.failed}>
          {phase.message}
        </p>
      )}

      <div className={s.submitRow}>
        <p className={`${s.privacy} label`}>We only use this to reply to you.</p>
        <button type="submit" disabled={sending} className="btn" data-tone="red">
          {sending ? "Sending…" : "Sign & send the brief"}
        </button>
      </div>
    </form>
  );
}

function Field({ n, id, label, optional, error, children }: { n: number; id: string; label: string; optional?: boolean; error?: string; children: ReactNode }) {
  return (
    <div className={s.field}>
      <label htmlFor={id} className={s.legend}>
        <span className={`${s.num} display`}>{n}</span> {label} {optional && <span className={s.hint}>optional</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className={s.error}>
          {error}
        </p>
      )}
    </div>
  );
}
