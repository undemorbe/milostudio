/** Example: Peter Pan Bus Lines app. "Before" is a schematic drawing, "after" is Milo's concept. Trips and fares are samples. */
import { Barcode } from "./Barcode";
import { Device, PhoneSheet } from "./Device";
import s from "./PeterPanMockups.module.css";

/* ---------- BEFORE ---------- */

function OldBar({ title }: { title: string }) {
  return <div className={s.oldBar}>{title}</div>;
}

function OldTabs() {
  return (
    <div className={s.oldTabs}>
      {["Book", "Tracker", "Trips", "More"].map((t) => (
        <span key={t}>{t}</span>
      ))}
    </div>
  );
}

function OldForm() {
  return (
    <Device clock="#fff">
      <div className={s.old}>
        <OldBar title="Book a trip" />
        <div className={s.oldRadios}>
          {["One way", "Roundtrip", "Open"].map((r, i) => (
            <span key={r} data-on={i === 0}>
              {r}
            </span>
          ))}
        </div>
        {["Departing from", "Going to", "Departure date", "Passengers"].map((f) => (
          <div key={f} className={s.oldField}>
            {f}
          </div>
        ))}
        <div className={s.oldSearch}>SEARCH</div>
        <div className={s.oldFoot}>© All rights reserved</div>
        <OldTabs />
      </div>
    </Device>
  );
}

function OldCalendar() {
  return (
    <Device clock="#fff">
      <div className={s.old}>
        <OldBar title="Select date" />
        <div className={s.oldMonth}>January 2027</div>
        <div className={s.oldDays}>
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
            <b key={i}>{d}</b>
          ))}
          {/* January 1, 2027 is a Friday. */}
          {Array.from({ length: 36 }, (_, i) => (
            <span key={i} data-on={i === 13}>
              {i > 4 ? i - 4 : ""}
            </span>
          ))}
        </div>
        <div className={s.oldSearch}>CONTINUE TO PAYMENT</div>
        <div className={s.oldFoot}>© All rights reserved</div>
        <OldTabs />
      </div>
    </Device>
  );
}

function OldTracker() {
  return (
    <Device clock="#fff">
      <div className={s.old}>
        <OldBar title="Bus tracker" />
        {["Boston - New York", "New York - Boston", "Hartford - New York", "New York - Hartford", "Hartford - Philadelphia", "Philadelphia - Hartford"].map((r, i) => (
          <div key={r} className={s.oldRow}>
            <span>
              <b>Schedule {4021 + i * 6}</b>
              {r}
            </span>
            <u>See Map</u>
          </div>
        ))}
        <OldTabs />
      </div>
    </Device>
  );
}

export function PeterPanBefore({ compact = false }: { compact?: boolean }) {
  return <PhoneSheet compact={compact} lead={1} background="#d5d8d2" screens={[<OldForm key="form" />, <OldCalendar key="calendar" />, <OldTracker key="tracker" />]} />;
}

/* ---------- AFTER ---------- */

const DAYS = [
  ["Thursday", "7"],
  ["Friday", "8"],
  ["Saturday", "9"],
];
const BUSES = [
  ["8:00 AM", "12:20 PM", "$34"],
  ["10:30 AM", "2:50 PM", "$29"],
  ["1:00 PM", "5:25 PM", "$29"],
];

function Plan() {
  return (
    <Device>
      <div className={s.app}>
        <h3>Where to?</h3>
        <div className={s.route}>
          <span className={s.line} />
          <p>
            <b>New York</b>
            Port Authority
          </p>
          <p>
            <b>Boston</b>
            South Station
          </p>
        </div>
        <div className={s.month}>
          <b>January</b>
          <span>Whole month</span>
        </div>
        <div className={s.days}>
          {DAYS.map(([day, n]) => (
            <span key={n} data-on={n === "8"}>
              {day}
              <b>{n}</b>
            </span>
          ))}
        </div>
        <div className={s.buses}>
          {BUSES.map(([from, to, fare]) => (
            <p key={from}>
              <b>{from}</b>
              <span>{to}</span>
              <strong>{fare}</strong>
            </p>
          ))}
        </div>
      </div>
    </Device>
  );
}

function Check() {
  return (
    <Device>
      <div className={s.app}>
        <p className={s.step}>Check before you pay</p>
        <div className={s.date}>
          <span>Friday</span>
          <b>Jan 8</b>
          <u>Change the day</u>
        </div>
        <div className={s.route}>
          <span className={s.line} />
          <p>
            <b>10:30 AM</b>
            New York, Port Authority
          </p>
          <p>
            <b>2:50 PM</b>
            Boston, South Station
          </p>
        </div>
        <div className={s.facts}>
          <p>
            Seat <b>7A, window</b>
          </p>
          <p>
            Booking fee <b>$0</b>
          </p>
        </div>
        <div className={s.pay}>Friday it is. Pay $29</div>
      </div>
    </Device>
  );
}

function Live() {
  return (
    <Device clock="#fff3c9">
      <div className={`${s.app} ${s.night}`}>
        <svg className={s.road} viewBox="0 0 320 400" aria-hidden>
          <defs>
            <linearGradient id="pp-beam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff3c9" stopOpacity=".85" />
              <stop offset="1" stopColor="#fff3c9" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M-20 330Q120 330 150 240T340 60M60 420 100 120-20 60M210 420l30-420" fill="none" stroke="#15432d" strokeWidth="16" />
          <path d="M96-10v110q0 60 60 90t62 100v130" fill="none" stroke="#0b7a3b" strokeWidth="22" />
          <path d="M96 108 40 250h140z" fill="url(#pp-beam)" transform="rotate(-24 96 108)" />
          <rect x="80" y="54" width="32" height="64" rx="8" fill="#fff3c9" />
          <path d="M85 108h22M85 66h22" stroke="#0a2a1b" strokeWidth="5" strokeLinecap="round" />
          <circle cx="218" cy="300" r="15" fill="#0a2a1b" stroke="#fff3c9" strokeWidth="6" />
        </svg>
        <div className={s.eta}>
          <b>6 min</b>
          Your bus is on time
        </div>
        <div className={s.pass}>
          <p>
            <span>
              Gate<b>72</b>
            </span>
            <span>
              Seat<b>7A</b>
            </span>
            <span>
              Boston<b>2:50</b>
            </span>
          </p>
          <Barcode color="#0a2a1b" />
        </div>
      </div>
    </Device>
  );
}

export function PeterPanAfter({ compact = false }: { compact?: boolean }) {
  return <PhoneSheet compact={compact} lead={1} background="#0b7a3b" screens={[<Plan key="plan" />, <Check key="check" />, <Live key="live" />]} />;
}
