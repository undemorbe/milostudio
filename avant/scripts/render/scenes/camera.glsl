// A film camera built from suprematist solids. uP: 0 reel angle, 1 crank angle
float reel(vec3 p, float a, float R) {
  // axis along z
  p.xy = rot(a) * p.xy;
  float d = extrude(length(p.xy) - R, p.z, 0.16, 0.03);
  float s = 6.2831853 / 5.0, an = atan(p.y, p.x);
  an -= s * round(an / s);
  vec2 q = length(p.xy) * vec2(cos(an), sin(an));
  d = smax(d, -(length(q - vec2(R * 0.56, 0)) - R * 0.235), 0.03);
  d = min(d, extrude(length(p.xy) - R * 0.17, p.z, 0.24, 0.02));
  return d;
}
vec2 map(vec3 p) {
  vec2 h = vec2(box(p - vec3(0, 2.55, 0), vec3(1.25, 0.8, 0.52), 0.06), 2.0);
  // stripe and door
  h = U(h, vec2(box(p - vec3(-0.25, 2.55, 0.53), vec3(0.72, 0.52, 0.03), 0.02), 1.0));
  h = U(h, vec2(box(p - vec3(0.05, 1.68, 0), vec3(0.8, 0.1, 0.4), 0.02), 7.0));
  // reels
  h = U(h, vec2(reel(p - vec3(-0.78, 4.28, 0), uP[0], 0.98), 5.0));
  h = U(h, vec2(reel(p - vec3(0.98, 4.0, 0), uP[0] * 1.0, 0.72), 1.0));
  h = U(h, vec2(box(p - vec3(0.0, 3.42, 0), vec3(0.75, 0.16, 0.12), 0.03), 2.0));
  // lens looks along +x
  vec3 l = (p - vec3(1.25, 2.6, 0)).yxz;
  h = U(h, vec2(disc(l - vec3(0, 0.25, 0), 0.46, 0.3, 0.03), 7.0));
  float barrel = disc(l - vec3(0, 0.75, 0), 0.38, 0.32, 0.02);
  barrel = max(barrel, -disc(l - vec3(0, 1.1, 0), 0.31, 0.2, 0.01));
  h = U(h, vec2(barrel, 2.0));
  h = U(h, vec2(length((l - vec3(0, 0.62, 0)) * vec3(1, 1, 1)) - 0.36, 9.0));
  vec3 mb = l - vec3(0, 1.32, 0);
  float hood = box(mb, vec3(0.56, 0.24, 0.62), 0.02);
  hood = max(hood, -box(mb - vec3(0, 0.12, 0), vec3(0.5, 0.3, 0.56), 0.01));
  hood = max(hood, -(length(mb.xz) - 0.38));
  h = U(h, vec2(hood, 6.0));
  // viewfinder and crank
  h = U(h, vec2(box(p - vec3(-1.62, 2.95, 0.2), vec3(0.42, 0.16, 0.16), 0.03), 6.0));
  vec3 c = p - vec3(-0.25, 2.55, 0.62);
  h = U(h, vec2(extrude(length(c.xy) - 0.16, c.z, 0.1, 0.02), 7.0));
  c.xy = rot(uP[1]) * c.xy;
  h = U(h, vec2(box(c - vec3(0.24, 0, 0.1), vec3(0.3, 0.05, 0.035), 0.015), 2.0));
  h = U(h, vec2(length(c - vec3(0.5, 0, 0.24)) - 0.13, 5.0));
  // tripod
  h = U(h, vec2(disc(p - vec3(0.05, 1.5, 0), 0.34, 0.1, 0.02), 2.0));
  for (int i = 0; i < 3; i++) {
    float a = 0.5 + 2.0943951 * float(i);
    vec3 foot = vec3(1.35 * cos(a), 0.05, 1.35 * sin(a));
    h = U(h, vec2(capsule(p, vec3(0.05 + 0.16 * cos(a), 1.45, 0.16 * sin(a)), foot, 0.055), i == 0 ? 1.0 : (i == 1 ? 2.0 : 5.0)));
  }
  return h;
}
void surface(int id, vec3 p, vec3 n) {
  if (id == 1) { gAlbedo = vec3(0.86, 0.82, 0.73); gRough = 0.35; }
  else if (id == 2) { gAlbedo = vec3(0.012); gRough = 0.2; }
  else if (id == 5) { gAlbedo = vec3(0.92, 0.045, 0.008); gRough = 0.16; }
  else if (id == 6) { gAlbedo = vec3(0.005, 0.16, 0.08); gRough = 0.25; }
  else if (id == 9) { gAlbedo = vec3(0.01, 0.01, 0.03); gRough = 0.03; }
  else { gAlbedo = vec3(1.0, 0.5, 0.13); gRough = 0.24; gMetal = 1.0; }
}
vec3 env(vec3 rd) {
  vec3 c = mix(vec3(0.2, 0.22, 0.75), vec3(0.95, 0.97, 1.0), smoothstep(-0.1, 0.8, rd.y));
  c += 2.6 * smoothstep(0.07, 0.02, abs(rd.x + 0.62)) * smoothstep(0.0, 0.2, rd.y);
  c += 1.6 * smoothstep(0.12, 0.05, abs(rd.x - 0.8)) * smoothstep(-0.1, 0.2, rd.y);
  return c * 0.6;
}
