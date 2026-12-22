/** Example: the library app. "Before" is a schematic drawing, "after" is Milo's concept. Reader, dates and copies are samples. */
import { Literata } from "next/font/google";
import { Barcode } from "./Barcode";
import { Device, PhoneSheet } from "./Device";
import s from "./LibraryMockups.module.css";

const literata = Literata({ subsets: ["latin"], variable: "--font-literata", display: "swap", preload: false });

/* ---------- BEFORE ---------- */

function OldTabs() {
  return (
    <div className={s.oldTabs}>
      {["Home", "Search", "Card", "Events", "Contact Us"].map((t) => (
        <span key={t}>{t}</span>
      ))}
    </div>
  );
}

function OldHome() {
  return (
    <Device clock="#fff">
      <div className={s.old}>
        <div className={s.oldBanner}>LIBRARY LOGO</div>
        <div className={s.oldGrid}>
          {["My Account", "Catalog", "Events", "Library Information", "Online Resources", "Mobile Checkout"].map((t) => (
            <span key={t}>
              <i />
              {t}
            </span>
          ))}
        </div>
        <OldTabs />
      </div>
    </Device>
  );
}

function OldSearch() {
  return (
    <Device clock="#fff">
      <div className={s.old}>
        <div className={s.oldBar}>Search Catalog</div>
        {["Moby-Dick", "Moby-Dick, or, The whale", "Moby Dick [videorecording]", "Moby-Dick : a novel"].map((t) => (
          <div key={t} className={s.oldRow}>
            <i />
            <span>
              <b>{t}</b>
              Melville, Herman, 1819-1891
              <em>
                <u>Place hold</u>
                <u>View details</u>
              </em>
            </span>
          </div>
        ))}
        <OldTabs />
      </div>
    </Device>
  );
}

function OldAccount() {
  return (
    <Device clock="#fff">
      <div className={s.old}>
        <div className={s.oldBar}>My Account</div>
        {[
          ["Checked out", 3],
          ["Overdue", 0],
          ["Holds", 2],
          ["Ready for pickup", 1],
          ["Fees", 0],
        ].map(([t, n]) => (
          <div key={t} className={s.oldCount}>
            {t}
            <b>{n}</b>
          </div>
        ))}
        <div className={s.oldButton}>Show Library Card</div>
        <div className={s.oldButton}>Manage accounts</div>
        <div className={s.oldButton}>Sign out</div>
        <OldTabs />
      </div>
    </Device>
  );
}

export function LibraryBefore({ compact = false }: { compact?: boolean }) {
  return <PhoneSheet compact={compact} lead={0} background="#dcd6cc" screens={[<OldHome key="home" />, <OldSearch key="search" />, <OldAccount key="account" />]} />;
}

/* ---------- AFTER ---------- */

/** A cover drawn by the studio for a public-domain title. */
function Cover({ width }: { width: number }) {
  return (
    <svg className={s.cover} width={width} viewBox="0 0 120 180" aria-hidden>
      <path fill="#2f5d4a" d="M0 0h120v180H0z" />
      <circle cx="88" cy="38" r="17" fill="#e8a33d" />
      <path d="M0 118q30-14 60 0t60 0v62H0z" fill="#1d1b1a" />
      <path d="M16 122q4-44 46-44 34 0 40 34 2 10 12 12-30 16-56 10-30-2-42-12z" fill="#ece8e1" />
      <path d="M0 134q30-14 60 0t60 0v46H0z" fill="#1d1b1a" />
      <circle cx="36" cy="106" r="2.6" fill="#1d1b1a" />
      <text x="10" y="30" fill="#ece8e1" fontSize="17" fontWeight="700">
        <tspan x="10">Moby-</tspan>
        <tspan x="10" dy="18">Dick</tspan>
      </text>
      <text x="10" y="168" fill="#ece8e1" fontSize="9">
        Herman Melville
      </text>
    </svg>
  );
}

function Tabs({ on }: { on: string }) {
  return (
    <div className={s.tabs}>
      {["Today", "Search", "Card"].map((t) => (
        <span key={t} data-on={t === on}>
          {t}
        </span>
      ))}
    </div>
  );
}

function Today() {
  return (
    <Device>
      <div className={s.app}>
        <h3>
          Your book
          <br />
          is ready.
        </h3>
        <div className={s.ready}>
          <Cover width={92} />
          <p>
            <b>Moby-Dick</b>
            Jefferson Market
            <br />
            Open until 7 PM
            <span>Held to Jan 2</span>
          </p>
        </div>
        <h4>Due Friday</h4>
        <div className={s.due}>
          <p>
            <b>Passing</b>
            Nella Larsen
          </p>
          <span>Renew</span>
        </div>
        <div className={s.due}>
          <p>
            <b>The Wind in the Willows</b>
            On Leo&apos;s card
          </p>
          <span>Renew</span>
        </div>
        <Tabs on="Today" />
      </div>
    </Device>
  );
}

const COPIES = [
  { branch: "Jefferson Market", note: "Your branch", state: "2 in" },
  { branch: "Hudson Park", note: "11 min walk", state: "1 in" },
  { branch: "Mulberry Street", note: "Back on Jan 5", state: "Out" },
];

function Book() {
  return (
    <Device>
      <div className={s.app}>
        <div className={s.head}>
          <Cover width={118} />
          <p>
            <b>Moby-Dick</b>
            Herman Melville
          </p>
        </div>
        <div className={s.call}>
          On the shelf under
          <b>FIC MELVILLE</b>
        </div>
        <div className={s.copies}>
          {COPIES.map(({ branch, note, state }) => (
            <p key={branch}>
              <span>
                <b>{branch}</b>
                {note}
              </span>
              <strong data-out={state === "Out"}>{state}</strong>
            </p>
          ))}
        </div>
        <div className={s.request}>Hold it for me</div>
        <Tabs on="Search" />
      </div>
    </Device>
  );
}

function Card() {
  return (
    <Device>
      <div className={s.app}>
        <h3>Cards</h3>
        <div className={s.stack}>
          <p data-card="ida">Ida</p>
          <p data-card="leo">Leo</p>
          <div>
            <b>Nora</b>
            <span>3 books out, 1 ready</span>
            <div className={s.scan}>
              <Barcode color="#1d1b1a" height={96} />
              Sample card
            </div>
          </div>
        </div>
        <p className={s.hint}>Tap a name to switch. Everyone&apos;s books stay on Today.</p>
        <Tabs on="Card" />
      </div>
    </Device>
  );
}

export function LibraryAfter({ compact = false }: { compact?: boolean }) {
  return (
    <div className={literata.variable}>
      <PhoneSheet compact={compact} lead={0} background="#e8a33d" screens={[<Today key="today" />, <Book key="book" />, <Card key="card" />]} />
    </div>
  );
}
