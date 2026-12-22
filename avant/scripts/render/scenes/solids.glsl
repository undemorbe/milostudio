// One small object per process step. uP: 0 which (0..3), 1 turn, 2 action 0..1
vec2 brief(vec3 p) {           // a cube with a red button
  vec2 h = vec2(box(p - vec3(0, 0.75, 0), vec3(0.75), 0.07), 2.0);
  h = U(h, vec2(disc(p - vec3(0, 1.52, 0), 0.5, 0.05, 0.03), 1.0));
  return U(h, vec2(disc(p - vec3(0, 1.72 - 0.14 * uP[2], 0), 0.38, 0.18, 0.06), 5.0));
}
vec2 quote(vec3 p) {           // a ball held by a ring
  vec2 h = vec2(length(p - vec3(0, 1.0, 0)) - 0.62, 5.0);
  vec3 q = p - vec3(0, 1.0, 0);
  q.xy = rot(0.42) * q.xy;
  h = U(h, vec2(disc(q, 1.12, 0.07, 0.03), 3.0));
  h.x = max(h.x, h.y > 2.5 && h.y < 3.5 ? -(length(q.xz) - 0.8) : -9.0);
  h = U(h, vec2(length(q - vec3(0.96, 0.16, 0)) - 0.12, 7.0));
  return U(h, vec2(disc(p - vec3(0, 0.12, 0), 0.42, 0.12, 0.03), 2.0));
}
vec2 design(vec3 p) {          // a pencil balanced on its eraser
  vec2 h = vec2(disc(p - vec3(0, 0.1, 0), 0.85, 0.1, 0.03), 1.0);
  vec3 c = p - vec3(0, 0.2, 0);
  c.xy = rot(0.16) * c.xy;
  vec2 q = abs(c.xz);
  float hex = max(q.x * 0.866 + q.y * 0.5, q.y) - 0.4;
  float cone = dot(vec2(length(c.xz), c.y - 2.25), normalize(vec2(1.0, 0.52)));
  float body = max(max(hex, cone), 0.5 - c.y);
  float m = cone > hex - 0.012 ? (c.y > 1.98 ? 2.0 : 1.0) : 3.0;
  h = U(h, vec2(body * 0.9, m));
  h = U(h, vec2(disc(c - vec3(0, 0.42, 0), 0.42, 0.13, 0.02), 7.0));
  return U(h, vec2(disc(c - vec3(0, 0.15, 0), 0.38, 0.17, 0.05), 5.0));
}
vec2 launch(vec3 p) {          // stairs with a ball at the top
  vec2 h = vec2(1e5, 6.0);
  for (int i = 0; i < 4; i++) {
    float f = float(i), t = 0.19 * (f + 1.0);
    h = U(h, vec2(box(p - vec3(-0.78 + 0.52 * f, t, 0), vec3(0.262, t, 0.7), 0.02), 6.0));
  }
  float s = uP[2] * 3.0, k = floor(min(s, 2.999)), f = s - k;
  vec3 b = vec3(-0.78 + 0.52 * (k + f), 0.38 * (k + 1.0) + 0.3 + 0.38 * f + 0.9 * f * (1.0 - f), 0);
  return U(h, vec2(length(p - b) - 0.3, 5.0));
}
vec2 map(vec3 p) {
  p.xz = rot(uP[1]) * p.xz;
  if (uP[0] < 0.5) return brief(p);
  if (uP[0] < 1.5) return quote(p);
  if (uP[0] < 2.5) return design(p);
  return launch(p);
}
void surface(int id, vec3 p, vec3 n) {
  if (id == 1) { gAlbedo = vec3(0.86, 0.82, 0.73); gRough = 0.35; }
  else if (id == 2) { gAlbedo = vec3(0.012); gRough = 0.2; }
  else if (id == 3) { gAlbedo = vec3(0.012, 0.022, 0.93); gRough = 0.2; }
  else if (id == 5) { gAlbedo = vec3(0.92, 0.045, 0.008); gRough = 0.14; }
  else if (id == 6) { gAlbedo = vec3(0.005, 0.15, 0.075); gRough = 0.25; }
  else { gAlbedo = vec3(1.0, 0.47, 0.11); gRough = 0.25; gMetal = 1.0; }
}
vec3 env(vec3 rd) {
  vec3 c = mix(vec3(0.62, 0.58, 0.52), vec3(0.95, 0.97, 1.0), smoothstep(-0.2, 0.9, rd.y));
  c += 2.4 * smoothstep(0.06, 0.02, abs(rd.x + 0.72)) * smoothstep(0.0, 0.2, rd.y);
  return c * 0.62;
}
