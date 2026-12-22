/** Example: Arngren. "Before" is a schematic drawing of the crowded page, "after" is Milo's concept in Norwegian. */
import { Familjen_Grotesk } from "next/font/google";
import Image from "next/image";
import { stills } from "@/data/renders";
import { withBasePath } from "@/lib/base-path";
import s from "./ArngrenMockups.module.css";
import { Vehicle, type VehicleId } from "./Vehicles";

const familjen = Familjen_Grotesk({ subsets: ["latin"], display: "swap", preload: false });

/* ---------- BEFORE ---------- */

const CATEGORIES = ["El-sykkel", "El-ATV", "Moped-bil", "El-bil", "RC-tank", "RC-båt", "Drone", "Barnebil", "Verktøy", "Jekk", "Kikkert", "Radio", "Lys", "Kamera", "Batteri"];
const GOODS: { id: VehicleId; name: string; price: string; body: string }[] = [
  { id: "bike", name: "El-fatbike 750w", price: "12.998,-", body: "#d22" },
  { id: "car", name: "El-bil Cross-Rider", price: "fra 89.998,-", body: "#26c" },
  { id: "atv", name: "El-ATV", price: "fra 3998,-", body: "#2a2" },
  { id: "cabin", name: "3-hjuls moped-bil", price: "59.998,-", body: "#e80" },
  { id: "tank", name: "RC Tank", price: "2.998,-", body: "#683" },
  { id: "scooter", name: "El-scooter-sykkel", price: "9.998,-", body: "#c2c" },
  { id: "jack", name: "Luft-jekk 4.2 tonn", price: "fra 998,-", body: "#fc0" },
  { id: "cargo", name: "3-hjuls el-cargobike", price: "16.998,-", body: "#09a" },
];

/** Boxes of uneven size on a loose grid, so neighbors overlap a little. Same drawing every time. */
const BOXES = Array.from({ length: 54 }, (_, i) => ({
  ...GOODS[(i * 5 + Math.floor(i / 6)) % GOODS.length],
  left: 182 + (i % 6) * 168 + ((i * 37) % 23) - 11,
  top: 116 + Math.floor(i / 6) * 154 + ((i * 53) % 37) - 18,
  width: 150 + ((i * 29) % 58),
  height: 132 + ((i * 41) % 52),
  loud: i % 4 === 1,
}));

export function ArngrenBefore({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? s.oldCompact : s.oldWide}>
      <div className={s.old}>
        <div className={s.oldTop}>
          <b>ARNGREN</b>
          <span>Elektriske kjøretøy - RC - Verktøy - Gaver - Kikkerter - Droner - Nyheter!</span>
          <em>Tlf. 09-17</em>
        </div>
        <div className={s.oldList}>
          {Array.from({ length: 82 }, (_, i) => (
            <span key={i}>{CATEGORIES[(i * 4 + Math.floor(i / 15)) % CATEGORIES.length]}</span>
          ))}
        </div>
        {BOXES.map(({ id, name, price, body, loud, ...box }, i) => (
          <div key={i} className={s.oldBox} data-loud={loud} style={box}>
            <u>{name}</u>
            <div>
              <Vehicle id={id} body={body} ink="#222" glass="#dde" />
            </div>
            <b>{price}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- AFTER ---------- */

const MENU = ["Elsykler", "El-ATV", "Mopedbiler", "Elbiler", "Barnebiler", "RC og droner", "Verktøy"];
const LICENSES = ["Uten førerkort", "Fra 16 år", "For barn"];
const CARDS: { id: VehicleId; name: string; note: string; price: string; body: string }[] = [
  { id: "cabin", name: "CabEasy mopedbil", note: "Fra 16 år · 45 km/t", price: "59 998,-", body: "#ff5a1f" },
  { id: "cargo", name: "El-cargobike", note: "Tre hjul", price: "16 998,-", body: "#4d6b57" },
  { id: "scooter", name: "El-scooter-sykkel", note: "To hjul", price: "9 998,-", body: "#f2b632" },
  { id: "atv", name: "El-ATV", note: "Fire hjul", price: "fra 3 998,-", body: "#ff5a1f" },
];

function Search() {
  return (
    <span className={s.search}>
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
        <path d="M12.5 12.5 17 17M14 7.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      Søk etter vare eller varenummer
    </span>
  );
}

function Bike({ className }: { className: string }) {
  const { src, width, height } = stills.fatbike;
  return <Image className={className} src={withBasePath(src)} alt="" width={width} height={height} sizes="800px" />;
}

function HeroText() {
  return (
    <div className={s.heroText}>
      <h3>
        Kjør
        <br />
        elektrisk.
      </h3>
      <p>El-fatbike 750 W. Brede dekk for snø, sand og skogsvei.</p>
      <div className={s.buy}>
        <strong>12 998,-</strong>
        <span>Se sykkelen</span>
      </div>
    </div>
  );
}

function Finder() {
  return (
    <div className={s.finder}>
      <b>Hva har du lov til å kjøre?</b>
      {LICENSES.map((label, i) => (
        <span key={label} data-on={i === 1}>
          {label}
        </span>
      ))}
    </div>
  );
}

export function ArngrenAfter({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className={`${s.new} ${s.newCompact} ${familjen.className}`}>
        <div className={s.bar}>
          <b>Arngren</b>
          <span className={s.burger} />
        </div>
        <Search />
        <HeroText />
        <Bike className={s.bikeCompact} />
        <Finder />
      </div>
    );
  }
  return (
    <div className={`${s.new} ${s.newWide} ${familjen.className}`}>
      <div className={s.bar}>
        <b>Arngren</b>
        <Search />
        <span className={s.call}>Ring oss 09–17, man–fre</span>
        <span className={s.basket}>Kurv</span>
      </div>
      <div className={s.menu}>
        {MENU.map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
      <div className={s.hero}>
        <Bike className={s.bikeWide} />
        <HeroText />
      </div>
      <Finder />
      <div className={s.cards}>
        {CARDS.map(({ id, name, note, price, body }) => (
          <div key={id} className={s.card}>
            <div>
              <Vehicle id={id} body={body} />
            </div>
            <span>{note}</span>
            <b>{name}</b>
            <strong>{price}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
