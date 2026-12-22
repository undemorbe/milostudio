"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  briefAsText,
  briefFailure,
  DRAFT_KEY,
  EMPTY_BRIEF,
  isWorthKeeping,
  openingValues,
  parseDraft,
  serializeDraft,
  siteField,
  type BriefValues,
} from "@/lib/brief-draft";
import { briefSchema, fieldErrors, LIMITS, SERVICE_OPTIONS, type BriefField, type ServiceOptionId } from "@/lib/validation/brief";
import s from "./CommissionForm.module.css";

type Phase = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; devMock: boolean } | { kind: "failed"; message: string };

/** Suprematist marks for the project options: one basic form per option. */
const SERVICE_SHAPE: Record<ServiceOptionId, "square" | "circle" | "triangle" | "bar"> = {
  redesign: "square",
  build: "triangle",
  app: "bar",
  unsure: "circle",
};

const FIELD_ORDER: BriefField[] = ["services", "businessName", "websiteOrInstagram", "contact", "notes"];

function readDraft(): BriefValues | null {
  try {
    return parseDraft(localStorage.getItem(DRAFT_KEY));
  } catch {
    return null;
  }
}

function storeDraft(values: BriefValues | null) {
  try {
    if (values && isWorthKeeping(values)) localStorage.setItem(DRAFT_KEY, serializeDraft(values));
    else localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* private mode: the form still works, it just won't survive a reload */
  }
}

type Props = {
  initialService?: ServiceOptionId;
  initialSeries?: boolean;
  /** Keep a draft in this browser. Off for the prerendered copy, which must match the server's HTML. */
  keepDraft?: boolean;
};

/** Same brief, validation and API as the main site; laid out as a commission contract. */
export function CommissionForm({ initialService, initialSeries = false, keepDraft = false }: Props) {
  const [draft] = useState(() => (keepDraft ? readDraft() : null));
  const [values, setValues] = useState(() => openingValues(draft, { service: initialService, series: initialSeries }));
  const [showRestored, setShowRestored] = useState(draft !== null);
  const [errors, setErrors] = useState<Partial<Record<BriefField, string>>>({});
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const inflight = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);

  // The form is long and the receipt is short: bring the receipt into view and to screen readers.
  useEffect(() => {
    if (phase.kind === "sent") sentRef.current?.focus();
  }, [phase.kind]);

  useEffect(() => {
    if (keepDraft) storeDraft(values);
  }, [keepDraft, values]);

  const startOver = () => {
    setValues({ ...EMPTY_BRIEF, services: values.services });
    setErrors({});
    setShowRestored(false);
  };

  const set = <K extends keyof BriefValues>(key: K, v: BriefValues[K]) => {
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
        setPhase({ kind: "failed", message: briefFailure(res.status, data.error) });
        return;
      }
      storeDraft(null);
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
  const site = siteField(values.services[0]);

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className={s.form} aria-busy={sending}>
      {showRestored && (
        <p className={s.restored} role="status">
          <span>Welcome back. Your answers from last time are still here.</span>
          <button type="button" onClick={startOver}>
            Start over
          </button>
        </p>
      )}

      <fieldset className={s.fieldset} aria-describedby={errors.services ? "services-error" : undefined}>
        <legend className={s.legend}>
          <span className={`${s.num} display`}>1</span> What do you need?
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

      <Field n={2} id="businessName" label="Business / brand name" error={errors.businessName}>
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

      <Field n={3} id="websiteOrInstagram" label={site.label} optional error={errors.websiteOrInstagram}>
        <input
          id="websiteOrInstagram"
          data-field="websiteOrInstagram"
          name="websiteOrInstagram"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          maxLength={LIMITS.websiteOrInstagram}
          placeholder={site.placeholder}
          value={values.websiteOrInstagram}
          onChange={(e) => set("websiteOrInstagram", e.target.value)}
          aria-invalid={!!errors.websiteOrInstagram}
          aria-describedby={errors.websiteOrInstagram ? "websiteOrInstagram-error" : undefined}
          className={s.input}
        />
      </Field>

      <Field n={4} id="contact" label="How do we reach you?" required error={errors.contact}>
        <input
          id="contact"
          data-field="contact"
          name="contact"
          autoComplete="email"
          autoCapitalize="none"
          maxLength={LIMITS.contact}
          placeholder="Email, phone or @handle"
          value={values.contact}
          onChange={(e) => set("contact", e.target.value)}
          aria-required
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
          placeholder="What should it do? A menu and hours, booking, ordering, a store..."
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
        <div className={s.failed}>
          <p role="alert">{phase.message}</p>
          <CopyBrief text={briefAsText(values)} />
        </div>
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

/** The way out when the form can't deliver: take the brief with you and send it anywhere. */
function CopyBrief({ text }: { text: string }) {
  const [result, setResult] = useState<"copied" | "blocked" | null>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      setResult("blocked");
    }
  };
  return (
    <>
      <button type="button" className="btn" data-tone="line" onClick={copy}>
        {result === "copied" ? "Copied" : "Copy the brief"}
      </button>
      <span className="sr-only" role="status">
        {result === "copied" ? "Brief copied" : ""}
      </span>
      {result === "blocked" && <textarea className={s.copyText} readOnly rows={7} value={text} aria-label="Your brief as text" onFocus={(e) => e.target.select()} />}
    </>
  );
}

function Field({ n, id, label, optional, required, error, children }: { n: number; id: string; label: string; optional?: boolean; required?: boolean; error?: string; children: ReactNode }) {
  return (
    <div className={s.field}>
      <label htmlFor={id} className={s.legend}>
        <span className={`${s.num} display`}>{n}</span> {label} {optional && <span className={s.hint}>optional</span>}
        {required && <span className={s.hint}>required</span>}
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
