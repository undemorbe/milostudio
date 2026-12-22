/** Example: Kalustyan's. "Before" is a schematic drawing of the splash page, "after" is Milo's concept. */
import { Karla, Rozha_One } from "next/font/google";
import Image from "next/image";
import { stills } from "@/data/renders";
import { withBasePath } from "@/lib/base-path";
import s from "./KalustyanMockups.module.css";

const rozha = Rozha_One({ subsets: ["latin"], weight: "400", variable: "--font-rozha", display: "swap", preload: false });
const karla = Karla({ subsets: ["latin"], variable: "--font-karla", display: "swap", preload: false });

/* ---------- BEFORE ---------- */

const DOORS = [
  { label: "INSTITUTIONAL", tone: "linear-gradient(150deg, #b9a27c, #6d5a41)" },
  { label: "RETAIL", tone: "linear-gradient(150deg, #c28b4e, #74381f)" },
];

export function KalustyanBefore({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`${s.old} ${compact ? s.compact : s.wide}`}>
      <div className={s.oldBand}>
        {["#c9961e", "#8a2f1b", "#5f6b36", "#d9c9a5", "#5a1c25", "#a8662d"].map((c) => (
          <span key={c} style={{ background: `radial-gradient(circle at 50% 40%, ${c}, #1a120c 160%)` }} />
        ))}
      </div>
      <p className={s.oldHead}>IF YOU&apos;RE LOOKING FOR</p>
      <div className={s.oldDoors}>
        {DOORS.map(({ label, tone }) => (
          <div key={label}>
            <div className={s.oldPhoto} style={{ background: tone }}>
              photo
            </div>
            <b>{label}</b>
            <u>CLICK HERE</u>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- AFTER ---------- */

/** In the order of the render: four across, three down. */
const BINS = [
  ["Turmeric"],
  ["Cardamom"],
  ["Paprika"],
  ["Peppercorns"],
  ["Basmati", "from $5.99"],
  ["Sumac"],
  ["Moong dal", "$4.99"],
  ["Cinnamon"],
  ["Masoor dal", "$4.99"],
  ["Chickpeas", "$7.99"],
  ["De Puy lentils", "from $6.99"],
  ["Gigante beans", "from $9.99"],
];
const COLUMNS = 4;
const ROWS = 3;

const SHELVES = ["Bitters & syrups", "Cocoa & cacao", "Tea", "Nuts & fruits", "Vinegar"];

function Counter({ columns, rows }: { columns: number; rows: number }) {
  const { src, width, height } = stills.spices;
  const shown = BINS.map(([name, price], i) => ({ name, price, col: i % COLUMNS, row: Math.floor(i / COLUMNS) })).filter((b) => b.col < columns && b.row < rows);
  return (
    <div className={s.counter} style={{ aspectRatio: `${columns} / ${rows}` }}>
      <Image src={withBasePath(src)} alt="" width={width} height={height} sizes="800px" style={{ width: `${(COLUMNS / columns) * 100}%` }} />
      {shown.map(({ name, price, col, row }) => (
        <span key={name} className={s.tag} style={{ left: `${(col / columns) * 100}%`, bottom: `${100 - ((row + 1) / rows) * 100}%` }}>
          <b>{name}</b>
          {price}
        </span>
      ))}
    </div>
  );
}

function Ask() {
  return (
    <div className={s.ask}>
      <h3>What are you cooking?</h3>
      <div className={s.field}>
        <span>Biryani, dal, mole…</span>
        <b>Find it</b>
      </div>
    </div>
  );
}

export function KalustyanAfter({ compact = false }: { compact?: boolean }) {
  const fonts = `${rozha.variable} ${karla.variable}`;
  if (compact) {
    return (
      <div className={`${s.new} ${s.compact} ${fonts}`}>
        <div className={s.bar}>
          <b>Kalustyan&apos;s</b>
          <span>Bag</span>
        </div>
        <Ask />
        <Counter columns={3} rows={2} />
      </div>
    );
  }
  return (
    <div className={`${s.new} ${s.wide} ${fonts}`}>
      <div className={s.bar}>
        <b>Kalustyan&apos;s</b>
        <span>Shop</span>
        <span>Recipes</span>
        <span>Visit</span>
        <span>For restaurants</span>
        <span className={s.bag}>Bag</span>
      </div>
      <div className={s.main}>
        <div className={s.left}>
          <Ask />
          <p className={s.address}>
            <b>123 Lexington Avenue</b>
            New York. Over 70 years at the counter.
          </p>
        </div>
        <Counter columns={COLUMNS} rows={ROWS} />
      </div>
      <div className={s.shelves}>
        <b>More from the shelves</b>
        {SHELVES.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <div className={s.trade}>
        <p>Cooking for two hundred?</p>
        <span>Restaurants and institutions order in bulk, on the same site.</span>
        <b>Open a trade account</b>
      </div>
    </div>
  );
}
