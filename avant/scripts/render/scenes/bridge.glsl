// Brooklyn Bridge as a suprematist toy.
// uP: 0 right tower, 1 deck, 2 cables, 3 ball x, 4 ball drop, 5 shop, 6 sun, 7 blocks, 8 left tower
const float TX = 3.1, TOP = 5.0, DECK = 1.62, CZ = 0.62;

float cableY(float x) {
  float a = abs(x);
  if (a < TX) return mix(2.05, TOP - 0.12, (a / TX) * (a / TX));
  float k = (a - TX) / 3.9;
  return mix(TOP - 0.12, DECK, k) - 0.75 * k * (1.0 - k);
}
float cableSlope(float x) {
  float a = abs(x);
  if (a < TX) return 2.0 * a / (TX * TX) * (TOP - 0.12 - 2.05);
  float k = (a - TX) / 3.9;
  return ((DECK - TOP + 0.12) - 0.75 * (1.0 - 2.0 * k)) / 3.9;
}
float archCut(vec2 p) {
  p.x = abs(abs(p.x) - 0.42);
  float y = p.y - 3.25;
  float w = 0.27, c = 0.34;
  return y < 0.0 ? p.x - w : length(vec2(p.x + c, y)) - (w + c);
}
float tower(vec3 p) {
  // p.x across the depth, p.z across the arches
  float bb = box(p - vec3(0, 2.6, 0), vec3(0.62, 2.7, 1.2), 0.0);
  if (bb > 0.6) return bb;
  float d = box(p - vec3(0, 2.3, 0), vec3(0.36, 2.55, 0.98), 0.03);
  float cut = max(archCut(vec2(p.z, p.y)), DECK - 0.1 - p.y);
  d = smax(d, -cut, 0.06);
  d = min(d, box(p - vec3(0, 4.92, 0), vec3(0.46, 0.11, 1.08), 0.025));
  d = min(d, box(p - vec3(0, 5.1, 0), vec3(0.39, 0.08, 1.01), 0.025));
  d = min(d, box(p - vec3(0, 0.55, 0), vec3(0.46, 0.75, 1.08), 0.03));
  return d;
}
float shopD(vec3 p, out float m) {
  m = 9.0;
  float bb = box(p - vec3(0, 0.6, 0.1), vec3(0.95, 0.85, 0.85), 0.0);
  if (bb > 0.4) return bb;
  float d = box(p - vec3(0, 0.55, 0), vec3(0.72, 0.55, 0.45), 0.02);
  d = max(d, -box(p - vec3(-0.18, 0.42, 0.45), vec3(0.4, 0.24, 0.1), 0.01));
  d = max(d, -box(p - vec3(0.45, 0.33, 0.45), vec3(0.16, 0.36, 0.1), 0.01));
  float glow = box(p - vec3(0.02, 0.4, 0.34), vec3(0.66, 0.36, 0.02), 0.0);
  if (glow < d) { d = glow; m = 10.0; }
  vec3 q = p - vec3(0, 0.84, 0.68);
  q.yz = rot(0.5) * q.yz;
  float aw = box(q, vec3(0.78, 0.025, 0.27), 0.015);
  if (aw < d) { d = aw; m = 11.0; }
  float sign = box(p - vec3(0, 1.24, 0.3), vec3(0.6, 0.13, 0.05), 0.015);
  if (sign < d) { d = sign; m = 5.0; }
  return d;
}

vec2 map(vec3 p) {
  vec2 h = vec2(1e5, 1.0);
  float left = step(p.x, 0.0);
  // towers rise out of the page
  float k = mix(uP[0], uP[8], left);
  vec3 q = vec3(abs(p.x) - TX, p.y + (1.0 - k) * 6.2, p.z);
  h = U(h, vec2(tower(q), mix(2.0, 1.0, left)));
  // deck slides along its own axis
  vec3 d = p - vec3((1.0 - uP[1]) * 34.0, DECK - 0.1, 0);
  h = U(h, vec2(box(d, vec3(26.0, 0.1, 0.78), 0.025), 3.0));
  h = U(h, vec2(box(vec3(d.x, d.y - 0.2, abs(d.z) - 0.72), vec3(26.0, 0.035, 0.03), 0.01), 2.0));
  // piers under the approach spans
  float pier = 2.6;
  float px = p.x - pier * round(p.x / pier);
  if (abs(p.x) > 8.4) h = U(h, vec2(0.9 * box(vec3(px, p.y - 0.7 + (1.0 - uP[7]) * 2.2, p.z), vec3(0.09, 0.78, 0.6), 0.02), 2.0));
  // cables draw outwards from the middle
  float reach = uP[2] * 7.2;
  if (reach > 0.02 && p.y > DECK - 0.4) {
    float s = cableSlope(p.x);
    float dy = (p.y - cableY(p.x)) / sqrt(1.0 + s * s);
    float dz = abs(p.z) - CZ;
    float c = length(vec2(dy, dz)) - 0.05;
    c = max(c, abs(p.x) - min(reach, 7.0));
    h = U(h, vec2(c * 0.85, 4.0));
    float cell = 0.3875;
    float xr = p.x - cell * round(p.x / cell);
    float hang = length(vec2(xr, dz)) - 0.014;
    hang = max(hang, max(max(p.y - cableY(p.x), DECK - 0.1 - p.y), abs(p.x) - min(reach, 6.6)));
    h = U(h, vec2(hang * 0.8, 4.0));
    vec3 st = vec3(abs(abs(p.x) - TX), p.y, dz);
    for (int i = 1; i <= 5; i++) {
      float x = 0.5 * float(i);
      if (TX - x < reach) h = U(h, vec2(capsule(st, vec3(0.3, TOP - 0.35, 0), vec3(x, DECK, 0), 0.013), 4.0));
    }
  }
  // ball rolling in the valley of the cables, riding on both
  float bx = uP[3], br = 0.74;
  float nY = cableY(bx) + 0.42 * sqrt(1.0 + pow(cableSlope(bx), 2.0));
  vec3 bc = vec3(bx, nY + 0.02 + uP[4], 0);
  h = U(h, vec2(length(p - bc) - br, 5.0));
  // the big disc leaning behind
  vec3 sd = p - vec3(1.0, mix(-4.0, 2.75, uP[6]), -3.0);
  sd.yz = sd.zy;
  h = U(h, vec2(disc(sd, 2.7, 0.1, 0.03), 7.0));
  // blocks at both ends
  float bl = (1.0 - uP[7]) * -2.2;
  h = U(h, vec2(box(p - vec3(-6.25, 0.72 + bl, 0), vec3(0.75, 0.78, 1.15), 0.03), 6.0));
  for (int i = 0; i < 3; i++) {
    float f = float(i);
    h = U(h, vec2(box(p - vec3(5.75 + 0.42 * f, 0.7 - 0.24 * f + bl, 0), vec3(0.24, 0.8, 1.0), 0.02), 1.0));
  }
  // glass and small forms in front
  if (!gSkipGlass) h = U(h, vec2(box(p - vec3(3.9, 0.52 + bl, 2.35), vec3(0.5, 0.5, 0.5), 0.05), 8.0));
  h = U(h, vec2(length(p - vec3(2.55, 0.3 + bl, 2.9)) - 0.3, 12.0));
  vec3 cb = p - vec3(-3.6, 0.13 + bl, 2.7);
  cb.xz = rot(0.55) * cb.xz;
  h = U(h, vec2(box(cb, vec3(1.15, 0.13, 0.13), 0.02), 5.0));
  // a shop between the towers
  float m;
  vec3 sp = p - vec3(-0.55, (1.0 - uP[5]) * -2.0, 2.0);
  sp.xz = rot(0.16) * sp.xz;
  float s = shopD(sp, m);
  h = U(h, vec2(s, m));
  return h;
}

void surface(int id, vec3 p, vec3 n) {
  if (id == 1) { gAlbedo = vec3(0.86, 0.82, 0.73); gRough = 0.55; }
  else if (id == 2) { gAlbedo = vec3(0.012); gRough = 0.22; }
  else if (id == 3) { gAlbedo = vec3(0.012, 0.022, 0.93); gRough = 0.24; }
  else if (id == 4) { gAlbedo = vec3(0.02); gRough = 0.25; }
  else if (id == 5) { gAlbedo = vec3(0.92, 0.045, 0.008); gRough = 0.14; }
  else if (id == 6) { gAlbedo = vec3(0.005, 0.15, 0.075); gRough = 0.3; }
  else if (id == 7) { gAlbedo = vec3(1.0, 0.47, 0.11); gRough = 0.3; gMetal = 1.0; }
  else if (id == 8) { gAlbedo = vec3(0.62, 0.86, 0.95); gRough = 0.0; gGlass = 1.0; }
  else if (id == 9) { gAlbedo = vec3(0.86, 0.82, 0.73); gRough = 0.5; }
  else if (id == 10) { gAlbedo = vec3(0.9, 0.6, 0.3); gEmit = vec3(1.25, 0.6, 0.2) * mix(0.55, 1.15, smoothstep(0.1, 0.7, p.y)); }
  else if (id == 11) {
    vec3 q = p - vec3(-0.55, 0, 2.0);
    q.xz = rot(0.16) * q.xz;
    gAlbedo = fract(q.x * 2.55 + 0.25) < 0.5 ? vec3(0.92, 0.045, 0.008) : vec3(0.9, 0.86, 0.78);
    gRough = 0.4;
  }
  else { gAlbedo = vec3(0.95); gRough = 0.04; gMetal = 1.0; }
}

vec3 env(vec3 rd) {
  vec3 c = mix(vec3(0.62, 0.58, 0.52), vec3(0.95, 0.97, 1.0), smoothstep(-0.2, 0.9, rd.y));
  // two strip boxes for long highlights
  c += 2.4 * smoothstep(0.06, 0.02, abs(rd.x + 0.72)) * smoothstep(0.0, 0.2, rd.y);
  c += 1.2 * smoothstep(0.12, 0.05, abs(rd.x - 0.85)) * smoothstep(-0.1, 0.2, rd.y);
  return c * 0.62;
}
