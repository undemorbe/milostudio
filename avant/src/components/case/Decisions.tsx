import type { Ui } from "@/i18n/types";
import s from "./Decisions.module.css";

type Props = { decisions: { title: string; body: string }[]; copy: Ui["common"] };

/** Why a concept looks the way it does, as numbered decisions. */
export function Decisions({ decisions, copy }: Props) {
  return (
    <section aria-labelledby="why-title" className={s.why}>
      <h2 id="why-title" className={`${s.whyTitle} display`}>
        {copy.why} <span className={s.wide}>{copy.whyWide}</span>
      </h2>
      <ol className={s.decisions}>
        {decisions.map((d, i) => (
          <li key={d.title} className={s.decision}>
            <span className={`${s.decisionNum} display`} aria-hidden>
              {i + 1}
            </span>
            <h3 className={s.decisionTitle}>{d.title}</h3>
            <p>{d.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
