import s from "./Ribbon.module.css";

/**
 * A tilted "now showing" ribbon, like a strip pasted across a poster.
 * Screen readers get the text once; the looping copy is decorative.
 */
export function Ribbon({ items, tone = "red" }: { items: readonly string[]; tone?: "red" | "klein" }) {
  const run = (
    <>
      {items.map((t, i) => (
        <span key={`${t}-${i}`} className={s.item}>
          {t}
          <span className={s.sep} aria-hidden />
        </span>
      ))}
    </>
  );
  return (
    <div className={s.frame}>
      <div className={s.ribbon} data-tone={tone}>
        <p className="sr-only">{items.join(". ")}</p>
        <div className={`${s.track} label`} aria-hidden>
          <div className={s.run}>{run}</div>
          <div className={s.run}>{run}</div>
        </div>
      </div>
    </div>
  );
}
