"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { sceneActions } from "@/lib/scene-store";
import { playSfx } from "@/lib/sound/use-sound";
import { briefSchema, fieldErrors, LIMITS, SERVICE_OPTIONS, type BriefField, type ServiceOptionId } from "@/lib/validation/brief";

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

export function ClientBriefForm({ initialService }: { initialService?: ServiceOptionId }) {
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

  const set = <K extends keyof Values>(key: K, v: Values[K]) => {
    setValues((prev) => ({ ...prev, [key]: v }));
    if (errors[key as BriefField]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const toggleService = (id: ServiceOptionId) => {
    playSfx("tick");
    set("services", values.services.includes(id) ? values.services.filter((s) => s !== id) : [...values.services, id]);
  };

  const focusFirstError = (errs: Partial<Record<BriefField, string>>) => {
    const first = (["businessName", "websiteOrInstagram", "services", "contact", "notes"] as BriefField[]).find((k) => errs[k]);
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
      playSfx("deny");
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
        playSfx("deny");
        return;
      }
      setPhase({ kind: "sent", devMock: Boolean(data.devMock) });
      playSfx("send");
      sceneActions.wave();
    } catch {
      setPhase({ kind: "failed", message: "No connection. Your brief was not sent; your answers are still here." });
    } finally {
      inflight.current = false;
    }
  };

  if (phase.kind === "sent") {
    return (
      <div className="panel p-6 sm:p-8" role="status" aria-live="polite">
        <span className="tag">BRIEF RECEIVED</span>
        <p className="type-sign mt-5 text-[clamp(36px,6vw,56px)]">Brief received.</p>
        <p className="mt-3 max-w-[44ch] text-[17px] leading-relaxed text-ink/85">We&apos;ll take a look at your brand and get back to you soon.</p>
        {phase.devMock && (
          <p className="type-label mt-5 rounded-md border border-dashed border-window/60 p-3 text-window">
            DEV MODE: Telegram isn&apos;t configured, so this brief was only printed to the server console.
          </p>
        )}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href="/active-jobs" className="btn btn-ghost">
            See episode #01
          </Link>
          <Link href="/" className="btn btn-ghost">
            Back to the street
          </Link>
        </div>
      </div>
    );
  }

  const sending = phase.kind === "sending";
  const fieldClass = (k: BriefField) =>
    "mt-2 block w-full rounded-lg border bg-canvas/70 px-4 py-3 text-[16px] text-ink placeholder:text-muted/70 outline-none transition-colors focus:border-milo " +
    (errors[k] ? "border-error" : "border-line-strong");

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="panel overflow-hidden" aria-busy={sending}>
      <div className="window-bar">
        <span className="type-label text-muted">02_CLIENT_BRIEF.form</span>
        <span className="type-label text-muted">~2 MIN</span>
      </div>
      <div className="space-y-6 p-5 sm:p-7">
        <Field id="businessName" label="Business / Brand name" error={errors.businessName}>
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
            className={fieldClass("businessName")}
          />
        </Field>

        <Field id="websiteOrInstagram" label="Website or Instagram" error={errors.websiteOrInstagram}>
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
            className={fieldClass("websiteOrInstagram")}
          />
        </Field>

        <fieldset aria-describedby={errors.services ? "services-error" : undefined}>
          <legend className="text-[15px] font-semibold">What do you need?</legend>
          <p className="type-label mt-1 text-muted">Pick one or more</p>
          <div className="mt-3 flex flex-wrap gap-2" data-field="services" tabIndex={-1}>
            {SERVICE_OPTIONS.map((s) => {
              const on = values.services.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => toggleService(s.id)}
                  className={
                    "flex min-h-11 items-center gap-2 rounded-full border px-4 text-[14px] transition-colors " +
                    (on ? "border-milo bg-milo text-white" : errors.services ? "border-error text-ink" : "border-line-strong text-ink hover:border-winter")
                  }
                >
                  <span aria-hidden className="type-label">{on ? "✓" : "+"}</span>
                  {s.label}
                </button>
              );
            })}
          </div>
          {errors.services && (
            <p id="services-error" className="mt-2 text-[13px] text-[#ff9a9a]">
              {errors.services}
            </p>
          )}
        </fieldset>

        <Field id="contact" label="Email or best contact" error={errors.contact}>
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
            className={fieldClass("contact")}
          />
        </Field>

        <Field id="notes" label="Quick notes" optional error={errors.notes}>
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
            className={fieldClass("notes") + " resize-y"}
          />
        </Field>

        {/* Honeypot: hidden from people and assistive tech */}
        <div aria-hidden className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
          <label htmlFor="company">Company (leave empty)</label>
          <input id="company" name="company" tabIndex={-1} autoComplete="off" value={values.company} onChange={(e) => set("company", e.target.value)} />
        </div>

        {phase.kind === "failed" && (
          <p role="alert" className="rounded-md border border-error/40 bg-error/10 p-3 text-[14px] text-[#ffb4b4]">
            {phase.message}
          </p>
        )}

        <div className="flex flex-col-reverse items-stretch gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="type-label text-muted">We only use this to reply to you.</p>
          <button type="submit" disabled={sending} className="btn btn-primary min-w-[190px]">
            {sending ? "Sending…" : "Send brief →"}
          </button>
        </div>
      </div>
    </form>
  );
}

function Field({ id, label, optional, error, children }: { id: string; label: string; optional?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="text-[15px] font-semibold">
        {label} {optional && <span className="type-label font-normal text-muted">(optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-[13px] text-[#ff9a9a]">
          {error}
        </p>
      )}
    </div>
  );
}
