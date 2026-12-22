import s from "./PaletteChips.module.css";

const SHAPES = ["square", "circle", "bar", "square", "circle"] as const;

/** A case's palette as a little suprematist composition. `id` names the heading. */
export function PaletteChips({ id, title, palette }: { id: string; title: string; palette: { name: string; hex: string }[] }) {
  return (
    <section aria-labelledby={id} className={s.palette}>
      <h2 id={id} className="label">
        {title}
      </h2>
      <ul className={s.chips}>
        {palette.map((p, i) => (
          <li key={p.hex} className={s.chip} data-shape={SHAPES[i % SHAPES.length]}>
            <span className={s.swatch} style={{ background: p.hex }} aria-hidden />
            <span className={s.chipName}>{p.name}</span>
            <span className={`${s.chipHex} label`}>{p.hex}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
