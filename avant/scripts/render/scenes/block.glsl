// A web page seen from above whose blocks grow into a city block.
// uP: 0 headline rows, 1 hero tower, 2 cards into shops, 3 nav posts, 4 logo into a water tower, 5 awnings and roofs
float slab(vec3 p, vec2 c, vec2 b, float h) { return box(p - vec3(c.x, 0.06 + h * 0.5, c.y), vec3(b.x, h * 0.5 + 0.02, b.y), 0.02); }
const float HT = 3.3;
float hs(int i) { return i == 0 ? 1.15 : (i == 1 ? 1.45 : 1.0); }

float shop(vec3 p, int i, out float m) {
  // p: origin at the middle of the card, on the page
  float k = uP[2], h = mix(0.03, hs(i), k);
  m = i == 0 ? 6.0 : (i == 1 ? 7.0 : 5.0);
  float d = box(p - vec3(0, h * 0.5, 0), vec3(1.2, h * 0.5 + 0.02, 0.8), 0.02);
  if (d > 1.2) return d;
  if (k > 0.05) {
    float win = box(p - vec3(-0.28, 0.4 * k, 0.8), vec3(0.72, 0.27 * k, 0.12), 0.01);
    float door = box(p - vec3(0.8, 0.34 * k, 0.8), vec3(0.22, 0.36 * k, 0.12), 0.01);
    d = max(d, -min(win, door));
    float glow = box(p - vec3(0.03, 0.4 * k, 0.68), vec3(1.05, 0.38 * k, 0.015), 0.0);
    if (glow < d) { d = glow; m = 10.0; }
  }
  float a = uP[5];
  if (a > 0.01) {
    vec3 q = p - vec3(0, 0.88 * k, 0.8);
    q.yz = rot(0.42) * q.yz;
    float aw = box(q - vec3(0, 0, 0.2 * a), vec3(1.2, 0.025, 0.2 * a), 0.012);
    if (aw < d) { d = aw; m = 11.0 + float(i); }
  }
  return d;
}

vec2 map(vec3 p) {
  vec2 h = vec2(box(p - vec3(0, 0.02, 0), vec3(4.7, 0.05, 3.25), 0.04), 1.0);
  if (h.x > 5.0) return vec2(h.x - 4.2, 1.0);
  // browser bar and nav
  h = U(h, vec2(box(p - vec3(0, 0.075, -2.32), vec3(4.35, 0.012, 0.018), 0.004), 2.0));
  for (int i = 0; i < 3; i++) h = U(h, vec2(slab(p, vec2(2.35 + 0.82 * float(i), -2.72), vec2(0.27, 0.07), mix(0.03, 0.42, uP[3])), 2.0));
  // headline rows become black rowhouses
  float r = uP[0];
  h = U(h, vec2(slab(p, vec2(-2.45, -1.62), vec2(1.85, 0.3), mix(0.03, 1.75, r)), 13.0 + 1.0));
  h = U(h, vec2(slab(p, vec2(-2.95, -0.86), vec2(1.35, 0.3), mix(0.03, 1.15, r)), 14.0));
  h = U(h, vec2(slab(p, vec2(-2.7, -0.3), vec2(1.6, 0.05), mix(0.03, 0.16, r)), 2.0));
  h = U(h, vec2(slab(p, vec2(-2.95, -0.09), vec2(1.35, 0.05), mix(0.03, 0.1, r)), 2.0));
  // the button is a red kiosk
  h = U(h, vec2(slab(p, vec2(-3.6, 0.36), vec2(0.7, 0.2), mix(0.05, 0.5, uP[3])), 5.0));
  // hero picture becomes a stepped tower
  float t = uP[1];
  h = U(h, vec2(slab(p, vec2(2.15, -0.75), vec2(2.05, 1.2), mix(0.03, HT * 0.42, t)), 15.0));
  h = U(h, vec2(slab(p, vec2(2.35, -0.85), vec2(1.35, 0.85), mix(0.032, HT * 0.78, t)), 15.0));
  h = U(h, vec2(slab(p, vec2(2.55, -0.9), vec2(0.72, 0.55), mix(0.034, HT, t)), 15.0));
  // sun of the picture, from flat disc to a ball on the roof
  float flat_ = mix(0.05, 1.0, t);
  vec3 sp = p - vec3(2.55, 0.06 + mix(0.05, HT + 0.47, t), -0.9);
  float sd = (length(vec3(sp.x, sp.y / flat_, sp.z)) - 0.48) * min(flat_, 1.0) * 0.8;
  h = U(h, vec2(sd, 16.0));
  // cards
  for (int i = 0; i < 3; i++) {
    float m, d = shop(p - vec3(-3.0 + 3.0 * float(i), 0.06, 1.95), i, m);
    h = U(h, vec2(d, m));
  }
  // logo: a water tower
  float w = uP[4];
  vec3 lp = p - vec3(-3.95, 0.06 + mix(0.0, 0.62, w), -2.72);
  float tank = disc(lp - vec3(0, mix(0.02, 0.36, w), 0), 0.27, mix(0.03, 0.36, w), 0.01);
  h = U(h, vec2(tank, 5.0));
  if (w > 0.02) {
    vec3 cp = lp - vec3(0, 0.72 * w, 0);
    float cone = max(dot(vec2(length(cp.xz), cp.y), normalize(vec2(0.75, 1.0))) - 0.24 * w, -cp.y);
    h = U(h, vec2(cone * 0.9, 2.0));
    vec3 leg = vec3(abs(lp.x) - 0.17, lp.y + 0.31 * w, abs(lp.z) - 0.17);
    h = U(h, vec2(box(leg, vec3(0.022, 0.31 * w, 0.022), 0.004), 2.0));
  }
  return h;
}

// Windows appear as the walls grow; lit ones follow a fixed pattern.
bool window(vec3 p, vec3 n, vec2 cell, out float id) {
  float u = abs(n.x) > 0.5 ? p.z : p.x;
  vec2 g = vec2(u, p.y - 0.18) / cell, f = fract(g) - 0.5;
  vec2 c = floor(g);
  id = fract(sin(dot(c, vec2(12.98, 78.23)) + floor(n.x + 0.5) * 3.1) * 43758.5);
  return abs(n.y) < 0.3 && abs(f.x) < 0.27 && abs(f.y) < 0.3 && p.y > 0.2;
}

void surface(int id, vec3 p, vec3 n) {
  vec3 red = vec3(0.92, 0.045, 0.008), white = vec3(0.86, 0.82, 0.73), klein = vec3(0.012, 0.022, 0.93);
  float w;
  if (id == 1) { gAlbedo = vec3(0.93, 0.92, 0.89); gRough = 0.5; }
  else if (id == 2) { gAlbedo = vec3(0.012); gRough = 0.25; }
  else if (id == 5) { gAlbedo = red; gRough = 0.2; }
  else if (id == 6) { gAlbedo = vec3(0.005, 0.15, 0.075); gRough = 0.3; }
  else if (id == 7) { gAlbedo = vec3(0.86, 0.82, 0.73); gRough = 0.4; }
  else if (id == 10) { gAlbedo = vec3(0.9, 0.6, 0.3); gEmit = vec3(1.25, 0.6, 0.2) * smoothstep(0.1, 0.5, uP[2]); }
  else if (id >= 11 && id <= 13) {
    vec3 a = id == 11 ? white : (id == 12 ? klein : white), b = id == 13 ? red : (id == 12 ? white : vec3(0.012));
    gAlbedo = fract(p.x * 2.083 + 0.25) < 0.5 ? a : b;
    gRough = 0.4;
  }
  else if (id == 14) {
    gAlbedo = vec3(0.012); gRough = 0.25;
    if (window(p, n, vec2(0.37, 0.42), w) && uP[0] > 0.3) { gRough = 0.08; if (w > 0.62) gEmit = vec3(1.1, 0.62, 0.24) * smoothstep(0.3, 0.9, uP[0]); }
  }
  else if (id == 15) {
    gAlbedo = klein; gRough = 0.22;
    if (window(p, n, vec2(0.34, 0.4), w) && uP[1] > 0.3) { gAlbedo = vec3(0.004, 0.006, 0.2); gRough = 0.05; if (w > 0.7) gEmit = vec3(1.0, 0.82, 0.55) * smoothstep(0.3, 0.9, uP[1]); }
  }
  else { gAlbedo = vec3(1.0, 0.47, 0.11); gRough = 0.25; gMetal = 1.0; }
}

vec3 env(vec3 rd) {
  vec3 c = mix(vec3(0.62, 0.58, 0.52), vec3(0.95, 0.97, 1.0), smoothstep(-0.2, 0.9, rd.y));
  c += 2.0 * smoothstep(0.06, 0.02, abs(rd.x + 0.72)) * smoothstep(0.0, 0.2, rd.y);
  return c * 0.62;
}
