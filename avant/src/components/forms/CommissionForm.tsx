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
  featureInSeries: boolean;
  company: string;
};

type Phase = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; devMock: boolean } | { kind: "failed"; message: string };

const SERVER_ERRORS: Record<string, string> = {
  "not-configured": "The brief inbox isn't connected yet, so nothing was sent. Please try again later.",
  "delivery-failed": "We couldn't deliver your brief just now. Nothing was lost on your side: try again in a moment.",
  "rate-limited": "That's a few briefs in a row. Wait a few minutes and try again.",
  "payload-too-large": "That's a bit long. Trim the notes and try again.",
};

/** Suprematist marks for the project options: one basic form per option. */
const SERVICE_SHAPE: Record<ServiceOptionId, "square" | "circle" | "triangle"> = {
  redesign: "square",
  build: "triangle",
  unsure: "circle",
};

const FIELD_ORDER: BriefField[] = ["businessName", "websiteOrInstagram", "services", "contact", "notes"];

/** Same brief, validation and API as the main site; laid out as a commission contract. */
export function CommissionForm({ initialService, initialSeries = false }: { initialService?: ServiceOptionId; initialSeries?: boolean }) {
  const [values, setValues] = useState<Values>({
    businessName: "",
    websiteOrInstagram: "",
    services: initialService ? [initialService] : [],
    contact: "",
    notes: "",
    featureInSeries: initialSeries,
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

  const chooseService = (id: ServiceOptionId) => set("services", [id]);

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
        <p className="label">Brief received</p>
        <p className={`${s.sentTitle} display`}>Signed. Sealed.</p>
        <p className={s.sentBody}>We&apos;ll read it, look at what you have and reply with questions and next steps.</p>
        {phase.devMock && <p className={`${s.dev} label`}>Dev mode: Telegram isn&apos;t configured, so this brief was only printed to the server console.</p>}
        <div className={s.sentActions}>
          <Link href="/active-jobs" className="btn" data-tone="line">
            See the redesign case
          </Link>
          <Link href="/" className="btn" data-tone="line">
            Back to the studio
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

      <Field n={2} id="websiteOrInstagram" label="Current site or Instagram" optional error={errors.websiteOrInstagram}>
        <input
          id="websiteOrInstagram"
          data-field="websiteOrInstagram"
          name="websiteOrInstagram"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          maxLength={LIMITS.websiteOrInstagram}
          placeholder="yoursite.com, @yourbrand, or leave empty"
          value={values.websiteOrInstagram}
          onChange={(e) => set("websiteOrInstagram", e.target.value)}
          aria-invalid={!!errors.websiteOrInstagram}
          aria-describedby={errors.websiteOrInstagram ? "websiteOrInstagram-error" : undefined}
          className={s.input}
        />
      </Field>

      <fieldset className={s.fieldset} aria-describedby={errors.services ? "services-error" : undefined}>
        <legend className={s.legend}>
          <span className={`${s.num} display`}>3</span> What do you need?
        </legend>
        <div className={s.services}>
          {SERVICE_OPTIONS.map((o, i) => (
            <label key={o.id} className={s.service} data-invalid={errors.services ? true : undefined}>
              <input
                type="radio"
                name="service"
                value={o.id}
                checked={values.services.includes(o.id)}
                onChange={() => chooseService(o.id)}
                data-field={i === 0 ? "services" : undefined}
                className="sr-only"
              />
              <span className={s.mark} data-shape={SERVICE_SHAPE[o.id]} aria-hidden />
              {o.label}
            </label>
          ))}
        </div>
        {errors.services && (
          <p id="services-error" className={s.error}>
            {errors.services}
          </p>
        )}
        <label className={`${s.service} ${s.series}`}>
          <input
            type="checkbox"
            name="featureInSeries"
            checked={values.featureInSeries}
            onChange={(e) => set("featureInSeries", e.target.checked)}
            className="sr-only"
          />
          <span className={s.mark} data-shape="bar" aria-hidden />
          <span>
            Feature us in the series
            <span className={s.seriesHint}>Your project can become an episode. Optional.</span>
          </span>
        </label>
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
          placeholder="What should the site do? A menu and hours, booking, ordering, a store..."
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
