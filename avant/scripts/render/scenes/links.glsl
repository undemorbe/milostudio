// Two chain links. uP: 0 roll, 1 distance pulled apart
float link(vec3 p) {
  p.x = max(abs(p.x) - 0.95, 0.0);
  return length(vec2(length(p.xy) - 0.95, p.z)) - 0.32;
}
vec2 map(vec3 p) {
  p.yz = rot(uP[0]) * p.yz;
  float a = link(p - vec3(-1.22 - uP[1], 0, 0));
  float b = link((p - vec3(1.22 + uP[1], 0, 0)).xzy);
  return U(vec2(a, 5.0), vec2(b, 3.0));
}
void surface(int id, vec3 p, vec3 n) {
  if (id == 5) { gAlbedo = vec3(0.92, 0.045, 0.008); gRough = 0.13; }
  else { gAlbedo = vec3(0.98, 0.96, 0.92); gRough = 0.05; gMetal = 1.0; }
}
vec3 env(vec3 rd) {
  // dark studio with strip boxes
  vec3 c = vec3(0.05, 0.05, 0.06) + 0.35 * smoothstep(0.2, 1.0, rd.y);
  c += vec3(4.5, 4.3, 4.0) * smoothstep(0.16, 0.1, abs(rd.y - 0.55)) * smoothstep(0.85, 0.7, abs(rd.x));
  c += vec3(0.2, 0.3, 3.4) * smoothstep(0.2, 0.1, abs(rd.x + 0.8)) * smoothstep(0.9, 0.6, abs(rd.y));
  c += vec3(3.2, 3.0, 2.7) * smoothstep(0.12, 0.05, abs(rd.x - 0.82)) * smoothstep(0.9, 0.6, abs(rd.y));
  c += vec3(2.2, 0.5, 0.15) * smoothstep(0.15, 0.05, abs(rd.y + 0.65));
  return c;
}
