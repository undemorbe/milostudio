"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { localePath, type Locale } from "@/i18n/config";
import { fill } from "@/i18n/text";
import type { Ui } from "@/i18n/types";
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
import { briefSchema, fieldProblems, LIMITS, SERVICE_OPTIONS, type BriefField, type FieldProblem, type ServiceOptionId } from "@/lib/validation/brief";
import s from "./CommissionForm.module.css";

type Phase = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; devMock: boolean } | { kind: "failed"; message: string };

/** Suprematist marks for the project options: one basic form per option. */
const SERVICE_SHAPE: Record<ServiceOptionId, "square" | "circle" | "triangle" | "bar"> = {
  redesign: "square",
  build: "triangle",
  app: "bar",
  unsure: "circle",
};

type Form = Ui["form"];
type ShownField = keyof Form["errors"];
type Problems = Partial<Record<BriefField, FieldProblem>>;

const FIELD_ORDER: ShownField[] = ["services", "businessName", "websiteOrInstagram", "contact", "notes"];

/** What is wrong with a field, in the page's language. */
function explain(copy: Form, field: ShownField, problem: FieldProblem | undefined): string | undefined {
  if (!problem) return undefined;
  return fill(copy.errors[field][problem], { max: field === "services" ? SERVICE_OPTIONS.length : LIMITS[field] });
}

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
  locale: Locale;
  copy: Form;
  initialService?: ServiceOptionId;
  initialSeries?: boolean;
  /** Keep a draft in this browser. Off for the prerendered copy, which must match the server's HTML. */
  keepDraft?: boolean;
};

/** Same brief, validation and API as the main site; laid out as a commission contract. */
export function CommissionForm({ locale, copy, initialService, initialSeries = false, keepDraft = false }: Props) {
  const [draft] = useState(() => (keepDraft ? readDraft() : null));
  const [values, setValues] = useState(() => openingValues(draft, { service: initialService, series: initialSeries }));
  const [showRestored, setShowRestored] = useState(draft !== null);
  const [problems, setProblems] = useState<Problems>({});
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
    setProblems({});
    setShowRestored(false);
  };

  const set = <K extends keyof BriefValues>(key: K, v: BriefValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: v }));
    if (problems[key as BriefField]) setProblems((e) => ({ ...e, [key]: undefined }));
  };

  const chooseService = (id: ServiceOptionId) => set("services", [id]);

  const focusFirstError = (found: Problems) => {
    const first = FIELD_ORDER.find((k) => found[k]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (inflight.current) return;
    const parsed = briefSchema.safeParse(values);
    if (!parsed.success) {
      const found = fieldProblems(parsed.error);
      setProblems(found);
      focusFirstError(found);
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
      if (res.status === 422 && data.problems) {
        setProblems(data.problems);
        focusFirstError(data.problems);
        setPhase({ kind: "idle" });
        return;
      }
      if (!res.ok || !data.ok) {
        setPhase({ kind: "failed", message: briefFailure(res.status, data.error, copy.failures) });
        return;
      }
      storeDraft(null);
      setPhase({ kind: "sent", devMock: Boolean(data.devMock) });
    } catch {
      setPhase({ kind: "failed", message: copy.failures.offline });
    } finally {
      inflight.current = false;
    }
  };

  if (phase.kind === "sent") {
    return (
      <div ref={sentRef} tabIndex={-1} className={s.sent} role="status" aria-live="polite">
        <p className="label">{copy.received}</p>
        <p className={`${s.sentTitle} display`}>{copy.sentTitle}</p>
        <p className={s.sentBody}>{copy.sentBody}</p>
        {phase.devMock && <p className={`${s.dev} label`}>{copy.devMode}</p>}
        <div className={s.sentActions}>
          <Link href={localePath(locale, "/active-jobs")} className="btn" data-tone="line">
            {copy.seeCase}
          </Link>
          <Link href={localePath(locale, "/")} className="btn" data-tone="line">
            {copy.back}
          </Link>
        </div>
      </div>
    );
  }

  const sending = phase.kind === "sending";
  const site = siteField(values.services[0], copy.site);
  const errors = Object.fromEntries(FIELD_ORDER.map((f) => [f, explain(copy, f, problems[f])])) as Partial<Record<ShownField, string>>;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className={s.form} aria-busy={sending}>
      {showRestored && (
        <p className={s.restored} role="status">
          <span>{copy.restored}</span>
          <button type="button" onClick={startOver}>
            {copy.startOver}
          </button>
        </p>
      )}

      <fieldset className={s.fieldset} aria-describedby={errors.services ? "services-error" : undefined}>
        <legend className={s.legend}>
          <span className={`${s.num} display`}>1</span> {copy.need}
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
              {copy.services[o.id]}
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
            {copy.feature}
            <span className={s.seriesHint}>{copy.featureHint}</span>
          </span>
        </label>
      </fieldset>

      <Field n={2} id="businessName" label={copy.name} error={errors.businessName}>
        <input
          id="businessName"
          data-field="businessName"
          name="businessName"
          autoComplete="organization"
          maxLength={LIMITS.businessName}
          placeholder={copy.namePlaceholder}
          value={values.businessName}
          onChange={(e) => set("businessName", e.target.value)}
          aria-invalid={!!errors.businessName}
          aria-describedby={errors.businessName ? "businessName-error" : undefined}
          className={s.input}
        />
      </Field>

      <Field n={3} id="websiteOrInstagram" label={site.label} hint={copy.optional} error={errors.websiteOrInstagram}>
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

      <Field n={4} id="contact" label={copy.contact} hint={copy.required} error={errors.contact}>
        <input
          id="contact"
          data-field="contact"
          name="contact"
          autoComplete="email"
          autoCapitalize="none"
          maxLength={LIMITS.contact}
          placeholder={copy.contactPlaceholder}
          value={values.contact}
          onChange={(e) => set("contact", e.target.value)}
          aria-required
          aria-invalid={!!errors.contact}
          aria-describedby={errors.contact ? "contact-error" : undefined}
          className={s.input}
        />
      </Field>

      <Field n={5} id="notes" label={copy.notes} hint={copy.optional} error={errors.notes}>
        <textarea
          id="notes"
          data-field="notes"
          name="notes"
          rows={4}
          maxLength={LIMITS.notes}
          placeholder={copy.notesPlaceholder}
          value={values.notes}
          onChange={(e) => set("notes", e.target.value)}
          aria-invalid={!!errors.notes}
          aria-describedby={errors.notes ? "notes-error" : undefined}
          className={`${s.input} ${s.textarea}`}
        />
      </Field>

      {/* Honeypot: hidden from people and assistive tech */}
      <div aria-hidden className={s.honeypot}>
        <label htmlFor="company">{copy.honeypot}</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" value={values.company} onChange={(e) => set("company", e.target.value)} />
      </div>

      {phase.kind === "failed" && (
        <div className={s.failed}>
          <p role="alert">{phase.message}</p>
          <CopyBrief text={briefAsText(values, copy)} copy={copy} />
        </div>
      )}

      <div className={s.submitRow}>
        <p className={`${s.privacy} label`}>{copy.privacy}</p>
        <button type="submit" disabled={sending} className="btn" data-tone="red">
          {sending ? copy.sending : copy.send}
        </button>
      </div>
    </form>
  );
}

/** The way out when the form can't deliver: take the brief with you and send it anywhere. */
function CopyBrief({ text, copy }: { text: string; copy: Form }) {
  const [result, setResult] = useState<"copied" | "blocked" | null>(null);
  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      setResult("blocked");
    }
  };
  return (
    <>
      <button type="button" className="btn" data-tone="line" onClick={copyText}>
        {result === "copied" ? copy.copied : copy.copy}
      </button>
      <span className="sr-only" role="status">
        {result === "copied" ? copy.copiedStatus : ""}
      </span>
      {result === "blocked" && <textarea className={s.copyText} readOnly rows={7} value={text} aria-label={copy.asText} onFocus={(e) => e.target.select()} />}
    </>
  );
}

function Field({ n, id, label, hint, error, children }: { n: number; id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className={s.field}>
      <label htmlFor={id} className={s.legend}>
        <span className={`${s.num} display`}>{n}</span> {label} {hint && <span className={s.hint}>{hint}</span>}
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
