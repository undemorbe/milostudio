/**
 * Episode #01 mockups, built in code so they stay sharp and editable.
 * "Before" panels are a generic illustration of an older small-business site/packaging,
 * deliberately unbranded. "After" panels are Milo's speculative concept.
 */
import type { ReactNode } from "react";

const C = {
  paper: "#F3EBDD",
  navy: "#1D2A44",
  red: "#B3362B",
  lox: "#E8846B",
  dill: "#5E7A4F",
  ink: "#1a1714",
};

const sign = { fontFamily: "var(--font-archivo)", fontVariationSettings: '"wdth" 62', fontWeight: 800, textTransform: "uppercase" as const, lineHeight: 0.92 };
const mono = { fontFamily: "var(--font-mono-jb)" };

function Phone({ children, tilt = 0, bg = "#fff" }: { children: ReactNode; tilt?: number; bg?: string }) {
  return (
    <div
      style={{ width: 300, height: 610, borderRadius: 44, padding: 10, background: "#0e0f12", transform: `rotate(${tilt}deg)`, boxShadow: "0 40px 80px -30px rgba(0,0,0,.8), inset 0 0 0 1.5px #2a2d33" }}
    >
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 35, overflow: "hidden", background: bg }}>
        <div style={{ position: "absolute", top: 9, left: "50%", width: 90, height: 24, marginLeft: -45, borderRadius: 20, background: "#0e0f12", zIndex: 5 }} />
        {children}
      </div>
    </div>
  );
}

export function Bagel({ size = 120, color = C.navy, fill = "none" }: { size?: number; color?: string; fill?: string }) {
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 120 86" aria-hidden>
      <path d="M8 46c0-20 23-36 52-36s52 16 52 36-23 34-52 34S8 66 8 46z" fill={fill} stroke={color} strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M40 44c3-7 11-11 20-11s17 4 20 11c-4 5-11 8-20 8s-16-3-20-8z" fill={fill === "none" ? "none" : C.paper} stroke={color} strokeWidth="3" />
      <path d="M14 52c8 12 25 20 46 20s38-8 46-20" fill="none" stroke={color} strokeWidth="2.4" strokeDasharray="1 7" strokeLinecap="round" />
      {[
        [30, 26],
        [45, 20],
        [72, 19],
        [88, 25],
        [97, 38],
        [22, 37],
        [60, 22],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="2.6" ry="1.4" transform={`rotate(${i * 25} ${x} ${y})`} fill={color} />
      ))}
    </svg>
  );
}

/* ---------- WEBSITE: BEFORE (generic illustration) ---------- */
export function DeliWebBefore() {
  return (
    <div style={{ width: 860, height: 640, display: "flex", alignItems: "center", justifyContent: "center", gap: 48 }}>
      <Phone tilt={-2} bg="#f4f4f4">
        <div style={{ fontFamily: "Times New Roman, serif", color: "#222", fontSize: 11, height: "100%", overflow: "hidden" }}>
          <div style={{ background: "linear-gradient(#6b7e99,#3e4e66)", color: "#fff", padding: "44px 10px 10px", textAlign: "center" }}>
            <div style={{ fontSize: 17, fontWeight: 700, fontStyle: "italic", textShadow: "1px 1px 0 #000" }}>~ Welcome to Our Deli!! ~</div>
            <div style={{ fontSize: 8, marginTop: 4 }}>Home | About Us | Menu | Catering | Contact | Links | Guestbook</div>
          </div>
          <div style={{ margin: 10, height: 150, background: "#cfcfcf", position: "relative", display: "flex", alignItems: "center", justifyContent: "center", color: "#777", fontFamily: "Arial", fontSize: 10 }}>
            <span style={{ position: "absolute", left: 6, fontSize: 20 }}>‹</span>
            [ photo slideshow 1 of 14 ]
            <span style={{ position: "absolute", right: 6, fontSize: 20 }}>›</span>
          </div>
          <p style={{ margin: "0 10px", fontSize: 8.5, lineHeight: 1.35, textAlign: "justify" }}>
            Our family has been proudly serving the neighborhood for many many years with the finest quality products. We offer a wide
            selection of items for every occasion. Please browse our website to learn more about our history, our products and our
            catering services. We look forward to serving you! Please call for hours as they may vary during holidays...
          </p>
          <p style={{ margin: "10px", fontFamily: "Arial", fontSize: 9, color: "#00e", textDecoration: "underline" }}>Click here to download our menu (PDF, 8.4 MB)</p>
          <p style={{ margin: "0 10px", fontFamily: "Arial", fontSize: 9, color: "#00e", textDecoration: "underline" }}>Catering menu (PDF)</p>
          <div style={{ margin: "14px 10px", padding: 8, border: "1px dashed #999", fontSize: 8.5, fontFamily: "Arial" }}>
            ★ NEW!! Holiday platters available ★ Call to order. Fax orders accepted.
          </div>
          <div style={{ margin: "0 10px", fontSize: 8, color: "#666", fontFamily: "Arial" }}>You are visitor #0041207</div>
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "#3e4e66", color: "#cdd", fontSize: 7.5, padding: "8px 10px 16px", fontFamily: "Arial" }}>
            © All rights reserved. Best viewed in 1024×768. To order please call the store.
          </div>
        </div>
      </Phone>
      <div style={{ width: 300, ...mono, color: "#a8afbb", fontSize: 13, lineHeight: 1.7 }}>
        <p style={{ color: "#f4f5f7", fontSize: 12, letterSpacing: ".08em" }}>THE USUAL PROBLEMS</p>
        <ol style={{ marginTop: 14, paddingLeft: 18, listStyle: "decimal" }}>
          <li>Tiny text built for a desktop monitor</li>
          <li>Menu hidden in a heavy PDF</li>
          <li>No way to order from the phone</li>
          <li>Hours: &ldquo;please call&rdquo;</li>
          <li>The shop&apos;s character is nowhere</li>
        </ol>
        <p style={{ marginTop: 18, fontSize: 11, color: "#6f7683" }}>Generic illustration. Not any real business&apos;s website.</p>
      </div>
    </div>
  );
}

/* ---------- WEBSITE: AFTER (concept) ---------- */
function ConceptHome() {
  const items = ["Nova lox", "Whitefish salad", "Sable", "Scallion cream cheese"];
  return (
    <Phone bg={C.paper}>
      <div style={{ height: "100%", color: C.navy, display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "46px 18px 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ ...sign, fontSize: 30, color: C.red, letterSpacing: "0.01em" }}>Shelsky&apos;s</div>
            <div style={{ ...mono, fontSize: 8, letterSpacing: ".2em", marginTop: 2 }}>OF BROOKLYN · APPETIZING</div>
          </div>
          <div style={{ width: 34, height: 34, borderRadius: 17, border: `1.5px solid ${C.navy}`, display: "grid", placeItems: "center", ...mono, fontSize: 9 }}>≡</div>
        </div>
        <div style={{ margin: "18px 18px 0", borderRadius: 14, background: C.navy, color: C.paper, padding: "18px 16px 14px", position: "relative", overflow: "hidden" }}>
          <div style={{ ...sign, fontSize: 40 }}>
            Sliced thin.
            <br />
            <span style={{ color: C.lox }}>Wrapped to go.</span>
          </div>
          <div style={{ fontSize: 11, marginTop: 8, opacity: 0.85, lineHeight: 1.4 }}>Hand-sliced fish, bagels and spreads, ready for pickup.</div>
          <div style={{ position: "absolute", right: -18, bottom: -16, opacity: 0.9 }}>
            <Bagel size={110} color={C.lox} />
          </div>
        </div>
        <div style={{ margin: "12px 18px 0", display: "flex", gap: 8 }}>
          <div style={{ flex: 1, background: C.red, color: "#fff", borderRadius: 10, padding: "13px 0", textAlign: "center", ...mono, fontSize: 11, fontWeight: 600, letterSpacing: ".08em" }}>ORDER PICKUP</div>
          <div style={{ border: `1.5px solid ${C.navy}`, borderRadius: 10, padding: "11px 12px", ...mono, fontSize: 10 }}>HOURS →</div>
        </div>
        <div style={{ margin: "18px 18px 0" }}>
          <div style={{ ...mono, fontSize: 9, letterSpacing: ".16em", color: C.red }}>IN THE CASE TODAY</div>
          {items.map((it, i) => (
            <div key={it} style={{ display: "flex", alignItems: "center", gap: 10, borderBottom: `1px dashed ${C.navy}55`, padding: "9px 0" }}>
              <span style={{ width: 12, height: 12, borderRadius: 3, background: [C.lox, "#e6d6b8", "#d9a35f", C.dill][i] }} />
              <span style={{ fontSize: 13, fontWeight: 600, flex: 1 }}>{it}</span>
              <span style={{ ...mono, fontSize: 9, opacity: 0.6 }}>¼ LB</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-around", padding: "12px 0 22px", borderTop: `1px solid ${C.navy}22`, ...mono, fontSize: 9, letterSpacing: ".1em" }}>
          <span style={{ color: C.red }}>HOME</span>
          <span>MENU</span>
          <span>CATERING</span>
          <span>VISIT</span>
        </div>
      </div>
    </Phone>
  );
}

function ConceptMenu() {
  const rows = [
    { n: "Nova lox", d: "Hand-sliced, mild", c: C.lox, added: true },
    { n: "Pastrami salmon", d: "Peppery, smoky", c: "#c25a43" },
    { n: "Everything bagel", d: "Boiled, then baked", c: "#d9a35f", added: true },
    { n: "Scallion cream cheese", d: "Whipped in house", c: "#9db07a" },
    { n: "Whitefish salad", d: "Classic", c: "#e6d6b8" },
  ];
  return (
    <Phone bg="#fffaf2">
      <div style={{ height: "100%", color: C.navy, display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "46px 18px 10px", background: C.paper }}>
          <div style={{ ...mono, fontSize: 9, letterSpacing: ".16em", color: C.red }}>← MENU</div>
          <div style={{ ...sign, fontSize: 36, marginTop: 6 }}>The case</div>
          <div style={{ marginTop: 10, background: "#fff", border: `1.5px solid ${C.navy}`, borderRadius: 10, padding: "9px 12px", fontSize: 11, opacity: 0.7 }}>Search fish, bagels, spreads…</div>
          <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
            {["Fish", "Bagels", "Spreads", "Salads"].map((t, i) => (
              <span key={t} style={{ ...mono, fontSize: 9, padding: "5px 9px", borderRadius: 20, background: i === 0 ? C.navy : "transparent", color: i === 0 ? C.paper : C.navy, border: `1px solid ${C.navy}` }}>
                {t}
              </span>
            ))}
          </div>
        </div>
        <div style={{ padding: "4px 18px", flex: 1 }}>
          {rows.map((r) => (
            <div key={r.n} style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 0", borderBottom: `1px dashed ${C.navy}44` }}>
              <span style={{ width: 38, height: 38, borderRadius: 8, background: r.c }} />
              <span style={{ flex: 1 }}>
                <span style={{ display: "block", fontSize: 13, fontWeight: 600 }}>{r.n}</span>
                <span style={{ display: "block", fontSize: 10, opacity: 0.6 }}>{r.d}</span>
              </span>
              <span
                style={{ width: 28, height: 28, borderRadius: 14, display: "grid", placeItems: "center", fontSize: 15, background: r.added ? C.red : "transparent", color: r.added ? "#fff" : C.navy, border: `1.5px solid ${r.added ? C.red : C.navy}` }}
              >
                {r.added ? "✓" : "+"}
              </span>
            </div>
          ))}
        </div>
        <div style={{ margin: "0 14px 20px", background: C.red, color: "#fff", borderRadius: 12, padding: "13px 14px", display: "flex", justifyContent: "space-between", ...mono, fontSize: 10, letterSpacing: ".06em" }}>
          <span>2 ITEMS</span>
          <span>REVIEW PICKUP ORDER →</span>
        </div>
      </div>
    </Phone>
  );
}

export function DeliWebAfter({ compact = false }: { compact?: boolean }) {
  if (compact)
    return (
      <div style={{ width: 340, height: 650, display: "grid", placeItems: "center" }}>
        <ConceptHome />
      </div>
    );
  return (
    <div style={{ width: 860, height: 640, display: "flex", alignItems: "center", justifyContent: "center", gap: 36 }}>
      <div style={{ transform: "translateY(-12px)" }}>
        <ConceptHome />
      </div>
      <div style={{ transform: "translateY(16px)" }}>
        <ConceptMenu />
      </div>
    </div>
  );
}

/* ---------- MERCH: BEFORE (generic illustration) ---------- */
export function DeliMerchBefore() {
  return (
    <div style={{ width: 860, height: 640, display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 70, paddingBottom: 110, background: "radial-gradient(ellipse at 50% 85%, #2a2d33 0%, transparent 60%)" }}>
      {/* plain cup */}
      <div style={{ position: "relative", width: 150, height: 210 }}>
        <div style={{ position: "absolute", top: 0, left: -6, right: -6, height: 18, borderRadius: 6, background: "#e8e8e8" }} />
        <div style={{ position: "absolute", top: 14, left: 0, right: 0, bottom: 0, background: "linear-gradient(90deg,#d9d9d9,#fafafa 40%,#e2e2e2)", clipPath: "polygon(0 0,100% 0,90% 100%,10% 100%)" }} />
        <div style={{ position: "absolute", top: 90, left: 40, width: 70, height: 40, background: "#fff", border: "1px solid #bbb", display: "grid", placeItems: "center", fontFamily: "Arial", fontSize: 11, color: "#555" }}>DELI</div>
      </div>
      {/* kraft bag with a sticker */}
      <div style={{ position: "relative", width: 220, height: 290 }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,#a8845a,#c49c6c 45%,#a17d55)", clipPath: "polygon(0 6%,8% 0,92% 0,100% 6%,100% 100%,0 100%)" }} />
        <div style={{ position: "absolute", top: 110, left: 60, width: 100, height: 60, borderRadius: 30, background: "#f5f5f5", display: "grid", placeItems: "center", fontFamily: "Arial", fontSize: 10, color: "#444", textAlign: "center" }}>
          THANK YOU
          <br />
          COME AGAIN
        </div>
      </div>
      <p style={{ position: "absolute", bottom: 40, ...mono, fontSize: 11, color: "#6f7683" }}>Generic illustration of off-the-shelf takeaway packaging.</p>
    </div>
  );
}

/* ---------- MERCH: AFTER (concept) ---------- */
export function DeliMerchAfter() {
  return (
    <div style={{ width: 860, height: 640, position: "relative", background: `radial-gradient(ellipse at 50% 80%, #2b2a2a 0%, transparent 62%)` }}>
      {/* deli wrap paper swatch */}
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 70,
          width: 330,
          height: 230,
          transform: "rotate(-6deg)",
          background: C.paper,
          backgroundImage: `repeating-linear-gradient(0deg, transparent 0 56px, ${C.navy}14 56px 57px)`,
          borderRadius: 4,
          boxShadow: "0 30px 60px -30px rgba(0,0,0,.7)",
          padding: 18,
          overflow: "hidden",
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "14px 10px", opacity: 0.9 }}>
          {Array.from({ length: 9 }, (_, i) =>
            i % 2 ? (
              <div key={i} style={{ ...sign, fontSize: 22, color: C.red, textAlign: "center", paddingTop: 8 }}>
                Shelsky&apos;s
              </div>
            ) : (
              <div key={i} style={{ display: "grid", placeItems: "center" }}>
                <Bagel size={64} color={C.navy} />
              </div>
            ),
          )}
        </div>
      </div>
      {/* cup */}
      <div style={{ position: "absolute", left: 450, top: 170, width: 170, height: 240 }}>
        <div style={{ position: "absolute", top: 0, left: -8, right: -8, height: 20, borderRadius: 7, background: C.navy }} />
        <div
          style={{
            position: "absolute",
            top: 16,
            left: 0,
            right: 0,
            bottom: 0,
            background: `linear-gradient(90deg, #d8cfbf, ${C.paper} 38%, #e3d9c8)`,
            clipPath: "polygon(0 0,100% 0,90% 100%,10% 100%)",
            boxShadow: "0 30px 60px -30px rgba(0,0,0,.7)",
          }}
        >
          <div style={{ position: "absolute", top: 70, left: 0, right: 0, height: 66, background: C.navy, display: "grid", placeItems: "center" }}>
            <span style={{ ...sign, color: C.paper, fontSize: 34 }}>Shelsky&apos;s</span>
          </div>
          <div style={{ position: "absolute", top: 146, left: 0, right: 0, textAlign: "center", ...mono, fontSize: 8, letterSpacing: ".2em", color: C.red }}>APPETIZING · BROOKLYN</div>
        </div>
      </div>
      {/* tote */}
      <div style={{ position: "absolute", left: 600, top: 110, width: 210, height: 330, transform: "rotate(4deg)" }}>
        <div style={{ position: "absolute", top: 0, left: 50, width: 110, height: 120, border: "12px solid #cdbf9f", borderBottom: "none", borderRadius: "60px 60px 0 0" }} />
        <div style={{ position: "absolute", top: 100, left: 0, right: 0, bottom: 0, background: "linear-gradient(90deg,#d6c9ab,#e6dbc1 45%,#d2c4a5)", boxShadow: "0 30px 60px -30px rgba(0,0,0,.7)", padding: "26px 18px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Bagel size={130} color={C.navy} />
          <div style={{ ...sign, fontSize: 30, color: C.red, marginTop: 12, textAlign: "center" }}>Carroll Gardens</div>
          <div style={{ ...mono, fontSize: 8, letterSpacing: ".22em", color: C.navy, marginTop: 6 }}>BROOKLYN, NY</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 70, bottom: 56, display: "flex", gap: 8 }}>
        {[C.paper, C.navy, C.red, C.lox, C.dill].map((c) => (
          <span key={c} style={{ width: 26, height: 26, borderRadius: 13, background: c, boxShadow: "inset 0 0 0 1px rgba(255,255,255,.15)" }} />
        ))}
      </div>
    </div>
  );
}
