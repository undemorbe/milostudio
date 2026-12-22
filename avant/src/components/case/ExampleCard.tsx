import Link from "next/link";
import type { Example } from "@/data/examples";
import { AdaptiveVisual } from "./CaseVisual";
import s from "./ExampleCard.module.css";

/** One example: scrolling wipes the old page off the new one. The whole card is the link. `kind` is the translated word. */
export function ExampleCard({ example: e, kind, href }: { example: Example; kind: string; href: string }) {
  return (
    <article className={s.card}>
      <div className={s.frame}>
        <AdaptiveVisual visual={e.after} />
        <div className={s.before}>
          <AdaptiveVisual visual={e.before} />
        </div>
        <span className={s.cut} aria-hidden />
      </div>
      <p className={`${s.kind} label`}>
        {kind} · {e.stack.tools.slice(0, 3).join(", ")}
      </p>
      <h3 className={`${s.name} display`}>
        <Link href={href} className={s.link}>
          {e.business}
        </Link>
      </h3>
      <p className={`${s.title} caption`}>{e.title}</p>
    </article>
  );
}
