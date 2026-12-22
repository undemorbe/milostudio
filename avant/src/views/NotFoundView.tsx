import Link from "next/link";
import { localePath } from "@/i18n/config";
import type { Site } from "@/i18n/site";

const room = {
  minHeight: "100svh",
  display: "grid",
  alignContent: "center",
  gap: 24,
  padding: "calc(var(--masthead-h) + 32px) var(--gutter) 72px",
} as const;

export function NotFoundView({ site: { locale, ui } }: { site: Site }) {
  const { notFound, form } = ui;
  return (
    <main id="main" style={room}>
      <p className="label">{notFound.label}</p>
      <h1 className="display" style={{ fontSize: "clamp(64px, 14vw, 220px)" }}>
        {notFound.title}
      </h1>
      <p className="measure">{notFound.body}</p>
      <div>
        <Link href={localePath(locale, "/")} className="btn" data-tone="klein">
          {form.back}
        </Link>
      </div>
    </main>
  );
}
