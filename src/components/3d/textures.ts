import * as THREE from "three";

/**
 * Procedural canvas textures, generated once per session and cached.
 * Zero image downloads for the world; every surface still gets real material detail.
 */
const cache = new Map<string, THREE.Texture>();

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function finish(c: HTMLCanvasElement, { repeat = [1, 1], srgb = true }: { repeat?: [number, number]; srgb?: boolean } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

function cached(key: string, make: () => THREE.Texture) {
  let t = cache.get(key);
  if (!t) {
    t = make();
    cache.set(key, t);
  }
  return t;
}

/** Brick: color map + matching bump map (mortar recessed). */
export function brickTextures(palette: "red" | "brown" | "dark" = "red") {
  return {
    map: cached(`brick-${palette}`, () => drawBrick(palette, false)),
    bump: cached(`brick-${palette}-bump`, () => drawBrick(palette, true)),
  };
}

function drawBrick(palette: "red" | "brown" | "dark", bump: boolean) {
  const [c, g] = canvas(512, 512);
  const r = rng(palette === "red" ? 7 : palette === "brown" ? 11 : 13);
  const base = {
    red: ["#7d3a2c", "#8a4332", "#6e3326", "#91503b", "#743a2d"],
    brown: ["#5b3b2d", "#664334", "#523527", "#6d4a39", "#5f3e2f"],
    dark: ["#3f2c28", "#47322c", "#382723", "#4e3830", "#41302a"],
  }[palette];
  g.fillStyle = bump ? "#2a2a2a" : "#b8ab9c";
  g.fillRect(0, 0, 512, 512);
  const bw = 64;
  const bh = 22;
  const m = 3;
  for (let row = 0; row < 512 / bh + 1; row++) {
    const off = row % 2 ? bw / 2 : 0;
    for (let col = -1; col < 512 / bw + 1; col++) {
      const x = col * bw + off + m / 2;
      const y = row * bh + m / 2;
      if (bump) {
        const v = 170 + Math.floor(r() * 60);
        g.fillStyle = `rgb(${v},${v},${v})`;
      } else {
        g.fillStyle = base[Math.floor(r() * base.length)];
      }
      g.fillRect(x, y, bw - m, bh - m);
      if (!bump) {
        // Weathering: speckles and soot at the bottom of the brick.
        for (let i = 0; i < 14; i++) {
          g.fillStyle = `rgba(${r() > 0.5 ? "255,240,220" : "20,10,8"},${0.04 + r() * 0.08})`;
          g.fillRect(x + r() * (bw - m), y + r() * (bh - m), 2 + r() * 4, 1 + r() * 2);
        }
      }
    }
  }
  if (!bump) {
    // Vertical grime streaks from sills.
    for (let i = 0; i < 26; i++) {
      const x = r() * 512;
      const grad = g.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0, "rgba(10,8,8,0)");
      grad.addColorStop(r(), `rgba(10,8,8,${0.05 + r() * 0.09})`);
      grad.addColorStop(1, "rgba(10,8,8,0)");
      g.fillStyle = grad;
      g.fillRect(x, 0, 3 + r() * 10, 512);
    }
  }
  return finish(c, { srgb: !bump });
}

/** Brownstone: smooth sandstone blocks. */
export function brownstoneTextures() {
  return {
    map: cached("brownstone", () => drawStone(false)),
    bump: cached("brownstone-bump", () => drawStone(true)),
  };
}

function drawStone(bump: boolean) {
  const [c, g] = canvas(512, 512);
  const r = rng(23);
  g.fillStyle = bump ? "#bbbbbb" : "#5e4436";
  g.fillRect(0, 0, 512, 512);
  if (!bump) {
    for (let i = 0; i < 2400; i++) {
      g.fillStyle = `rgba(${r() > 0.5 ? "120,90,70" : "40,26,20"},${r() * 0.12})`;
      g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
    }
  }
  g.strokeStyle = bump ? "#444" : "rgba(30,20,16,0.55)";
  g.lineWidth = 2;
  for (let y = 0; y <= 512; y += 64) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(512, y);
    g.stroke();
    const off = (y / 64) % 2 ? 128 : 0;
    for (let x = off; x <= 512; x += 256) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y + 64);
      g.stroke();
    }
  }
  return finish(c, { srgb: !bump });
}

/** Hand-knit stockinette "V" stitches for Milo's sweater and beanie. */
export function knitTextures(color: string, key: string) {
  return {
    map: cached(`knit-${key}`, () => drawKnit(color, false)),
    bump: cached(`knit-${key}-bump`, () => drawKnit(color, true)),
  };
}

function drawKnit(color: string, bump: boolean) {
  const [c, g] = canvas(256, 256);
  const r = rng(5);
  g.fillStyle = bump ? "#222" : color;
  g.fillRect(0, 0, 256, 256);
  const sw = 16;
  const sh = 20;
  for (let y = -1; y < 256 / sh + 1; y++) {
    for (let x = 0; x < 256 / sw; x++) {
      const cx = x * sw + sw / 2;
      const cy = y * sh;
      for (const side of [-1, 1]) {
        const grad = g.createLinearGradient(cx, cy, cx + side * sw * 0.45, cy + sh);
        if (bump) {
          grad.addColorStop(0, "#fff");
          grad.addColorStop(1, "#555");
        } else {
          const l = 0.88 + r() * 0.22;
          grad.addColorStop(0, shade(color, l * 1.12));
          grad.addColorStop(1, shade(color, l * 0.78));
        }
        g.fillStyle = grad;
        g.beginPath();
        g.ellipse(cx + side * sw * 0.23, cy + sh * 0.55, sw * 0.24, sh * 0.62, side * -0.55, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  return finish(c, { repeat: [1, 1], srgb: !bump });
}

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

/** Warm apartment interiors: lamp glow, curtain edges, a plant, a shelf. 4 variants in a 2x2 atlas. */
export function windowInteriorTexture() {
  return cached("window-interior", () => {
    const [c, g] = canvas(512, 512);
    const r = rng(31);
    for (let i = 0; i < 4; i++) {
      const ox = (i % 2) * 256;
      const oy = Math.floor(i / 2) * 256;
      const grad = g.createRadialGradient(ox + 90 + r() * 80, oy + 90, 10, ox + 128, oy + 128, 220);
      grad.addColorStop(0, "#ffe2b0");
      grad.addColorStop(0.45, "#f2b66d");
      grad.addColorStop(1, "#7a4a22");
      g.fillStyle = grad;
      g.fillRect(ox, oy, 256, 256);
      // ceiling lamp
      g.fillStyle = "rgba(255,250,230,0.9)";
      g.beginPath();
      g.ellipse(ox + 128, oy + 30, 26, 8, 0, 0, Math.PI * 2);
      g.fill();
      // curtains
      g.fillStyle = ["rgba(120,40,30,0.75)", "rgba(230,220,200,0.6)", "rgba(40,60,50,0.7)", "rgba(180,150,110,0.6)"][i];
      g.fillRect(ox, oy, 40 + r() * 20, 256);
      g.fillRect(ox + 256 - (30 + r() * 30), oy, 60, 256);
      // shelf / furniture silhouette
      g.fillStyle = "rgba(60,32,16,0.55)";
      if (i % 2) g.fillRect(ox + 70, oy + 150, 120, 106);
      else {
        g.fillRect(ox + 150, oy + 120, 70, 8);
        g.fillRect(ox + 150, oy + 170, 70, 8);
      }
      // plant
      if (i !== 2) {
        g.fillStyle = "rgba(40,70,40,0.8)";
        for (let k = 0; k < 7; k++) {
          g.beginPath();
          g.ellipse(ox + 80 + r() * 30, oy + 200 - r() * 50, 8, 22, r() * 2 - 1, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
    const t = finish(c);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}

/** Sidewalk slabs with drifted snow, cold at the edges. */
export function sidewalkTexture() {
  return cached("sidewalk", () => {
    const [c, g] = canvas(1024, 512);
    const r = rng(41);
    g.fillStyle = "#6d7580";
    g.fillRect(0, 0, 1024, 512);
    g.strokeStyle = "rgba(30,34,40,0.55)";
    g.lineWidth = 3;
    for (let x = 0; x <= 1024; x += 128) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 512);
      g.stroke();
    }
    for (let y = 0; y <= 512; y += 128) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(1024, y);
      g.stroke();
    }
    // snow drifts: soft white blobs, heavier near the building line (top) and the curb (bottom)
    for (let i = 0; i < 900; i++) {
      const y = r() < 0.5 ? r() * r() * 512 : 512 - r() * r() * 512;
      const x = r() * 1024;
      const rad = 6 + r() * 34;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, `rgba(236,242,250,${0.35 + r() * 0.4})`);
      gr.addColorStop(1, "rgba(236,242,250,0)");
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.fill();
    }
    return finish(c);
  });
}

/** Asphalt with salt stains and wet patches, used as color + roughness source. */
export function roadTextures() {
  return {
    map: cached("road", () => drawRoad(false)),
    rough: cached("road-rough", () => drawRoad(true)),
  };
}

function drawRoad(rough: boolean) {
  const [c, g] = canvas(1024, 1024);
  const r = rng(53);
  g.fillStyle = rough ? "#9a9a9a" : "#1d2128";
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 6000; i++) {
    const v = rough ? 120 + r() * 120 : 20 + r() * 30;
    g.fillStyle = `rgba(${v},${v},${v + (rough ? 0 : 6)},${0.25 + r() * 0.3})`;
    g.fillRect(r() * 1024, r() * 1024, 2, 2);
  }
  // wet patches = low roughness (dark in roughness map), slightly darker in color
  for (let i = 0; i < 40; i++) {
    const x = r() * 1024;
    const y = r() * 1024;
    const rad = 40 + r() * 160;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, rough ? "rgba(10,10,10,0.95)" : "rgba(8,10,14,0.55)");
    gr.addColorStop(1, rough ? "rgba(10,10,10,0)" : "rgba(8,10,14,0)");
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(x, y, rad * 1.6, rad, 0, 0, Math.PI * 2);
    g.fill();
  }
  if (!rough) {
    // salt crust
    for (let i = 0; i < 120; i++) {
      g.fillStyle = `rgba(200,205,215,${0.03 + r() * 0.05})`;
      g.beginPath();
      g.ellipse(r() * 1024, r() * 1024, 20 + r() * 80, 6 + r() * 20, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
  }
  return finish(c, { repeat: [3, 1], srgb: !rough });
}

/** Awning canvas with stripes and painted lettering. */
export function awningTexture(key: string, base: string, stripe: string, text?: string) {
  return cached(`awning-${key}`, () => {
    const [c, g] = canvas(1024, 256);
    g.fillStyle = base;
    g.fillRect(0, 0, 1024, 256);
    g.fillStyle = stripe;
    for (let x = 0; x < 1024; x += 96) g.fillRect(x, 0, 48, 256);
    if (text) {
      g.fillStyle = base;
      g.fillRect(0, 150, 1024, 106);
      g.fillStyle = "#f3ebdd";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = signFont(64);
      g.fillText(text, 512, 205);
    }
    // fabric shading
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "rgba(255,255,255,0.08)");
    gr.addColorStop(1, "rgba(0,0,0,0.25)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 1024, 256);
    const t = finish(c);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}

let signFamily = "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif";

/** Called once fonts are ready so signs use the site's condensed face. */
export function setSignFontFamily(family: string) {
  if (family.trim()) signFamily = family;
}

function signFont(px: number, weight = 800) {
  return `${weight} ${px}px ${signFamily}`;
}

type SignOptions = {
  w?: number;
  h?: number;
  bg: string;
  fg: string;
  lines: { text: string; size: number; y: number; weight?: number; color?: string; tracking?: number }[];
  border?: string;
};

/** Painted shop sign / window lettering. */
export function signTexture(key: string, o: SignOptions) {
  return cached(`sign-${key}`, () => {
    const w = o.w ?? 1024;
    const h = o.h ?? 256;
    const [c, g] = canvas(w, h);
    if (o.bg !== "transparent") {
      g.fillStyle = o.bg;
      g.fillRect(0, 0, w, h);
    }
    if (o.border) {
      g.strokeStyle = o.border;
      g.lineWidth = 6;
      g.strokeRect(14, 14, w - 28, h - 28);
    }
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (const line of o.lines) {
      g.fillStyle = line.color ?? o.fg;
      g.font = signFont(line.size, line.weight);
      if ("letterSpacing" in g) (g as unknown as { letterSpacing: string }).letterSpacing = `${line.tracking ?? 0}px`;
      g.fillText(line.text, w / 2, line.y);
    }
    const t = finish(c);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}

/** Soft round sprite for snowflakes, blob shadows and glows. */
export function radialTexture(key: string, inner = "rgba(255,255,255,1)", outer = "rgba(255,255,255,0)") {
  return cached(`radial-${key}`, () => {
    const [c, g] = canvas(128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, inner);
    gr.addColorStop(1, outer);
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    const t = finish(c);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}

/** Black-and-white deli floor tiles. */
export function checkerTexture() {
  return cached("checker", () => {
    const [c, g] = canvas(256, 256);
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) {
        g.fillStyle = (x + y) % 2 ? "#2a2724" : "#ece4d4";
        g.fillRect(x * 32, y * 32, 32, 32);
      }
    return finish(c);
  });
}

/** Tiny website mockup for the studio monitors: header, hero photo block, menu rows. */
export function screenMockTexture(key: string, accent: string) {
  return cached(`screen-${key}`, () => {
    const [c, g] = canvas(320, 200);
    g.fillStyle = "#f3ebdd";
    g.fillRect(0, 0, 320, 200);
    g.fillStyle = accent;
    g.fillRect(0, 0, 320, 26);
    g.fillStyle = "#f3ebdd";
    g.fillRect(12, 9, 70, 8);
    g.fillStyle = "#e8b07a";
    g.fillRect(14, 38, 140, 100);
    g.fillStyle = "#c46a3c";
    g.beginPath();
    g.ellipse(84, 88, 40, 26, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#f3ebdd";
    g.beginPath();
    g.ellipse(84, 88, 13, 8, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#2a2420";
    for (let i = 0; i < 5; i++) g.fillRect(170, 42 + i * 20, 120 - (i % 2) * 30, 7);
    g.fillStyle = accent;
    g.fillRect(170, 150, 80, 22);
    g.fillStyle = "#2a2420";
    g.fillRect(14, 150, 140, 6);
    g.fillRect(14, 164, 100, 6);
    const t = finish(c);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}
