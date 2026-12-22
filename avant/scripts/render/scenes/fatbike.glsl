// An electric fat bike, side on, front wheel to the right. uP: 0 steering angle
const vec3 REAR = vec3(-1.62, 0.98, 0.0);
const vec3 FRONT = vec3(1.72, 0.98, 0.0);
const vec3 CRANK = vec3(-0.32, 0.9, 0.0);
const vec3 SEAT = vec3(-0.86, 2.12, 0.0);
const vec3 HEAD = vec3(1.12, 2.2, 0.0);
const float TIRE = 0.27;

// Turns the front end around the head tube; the result is relative to the front hub.
vec3 steer(vec3 p) {
  p -= FRONT;
  p.x += 0.6;
  p.xz = rot(uP[0]) * p.xz;
  p.x -= 0.6;
  return p;
}

vec2 wheel(vec3 p) {
  float a = atan(p.y, p.x), R = length(p.xy);
  vec2 q = vec2(R - 0.71, p.z);
  // Blocks of rubber around the tread, two rows out of step.
  float row = step(0.0, p.z);
  float tread = smoothstep(-0.2, 0.2, sin(a * 34.0 + row * 3.1416)) * smoothstep(0.02, 0.1, q.x) * smoothstep(0.012, 0.03, abs(p.z));
  vec2 h = vec2((length(q) - TIRE + 0.034 - 0.034 * tread) * 0.85, 2.0);
  h = U(h, vec2(extrude(abs(R - 0.5) - 0.045, p.z, 0.15, 0.02), 3.0));
  h = U(h, vec2(disc(p.xzy, 0.15, 0.13, 0.03), 4.0));
  float n = 12.0, k = floor(a / 6.2832 * n + 0.5) * 6.2832 / n;
  vec2 s = rot(k) * p.xy;
  float spoke = capsule(vec3(s, abs(p.z)), vec3(0.12, 0.05, 0.1), vec3(0.48, -0.03, 0.03), 0.009);
  return U(h, vec2(spoke, 4.0));
}

float tube(vec3 p, vec3 a, vec3 b, float r) { return capsule(p, a, b, r); }

vec2 body(vec3 p) {
  vec3 m = vec3(p.xy, abs(p.z));
  // Frame
  float d = tube(p, CRANK, HEAD - vec3(0.02, 0.22, 0), 0.105);
  d = smin(d, tube(p, SEAT - vec3(0.0, 0.22, 0), HEAD, 0.066), 0.05);
  d = smin(d, tube(p, CRANK, SEAT, 0.064), 0.05);
  d = smin(d, tube(m, CRANK + vec3(-0.12, 0.02, 0.08), REAR + vec3(0.62, 0.02, 0.33), 0.044), 0.05);
  d = min(d, tube(m, REAR + vec3(0.62, 0.02, 0.33), REAR + vec3(0, 0, 0.35), 0.042));
  d = smin(d, tube(m, SEAT + vec3(-0.02, -0.34, 0.05), REAR + vec3(0.42, 0.74, 0.33), 0.036), 0.04);
  d = min(d, tube(m, REAR + vec3(0.42, 0.74, 0.33), REAR + vec3(0, 0, 0.35), 0.036));
  d = min(d, tube(p, HEAD - vec3(-0.12, 0.3, 0), HEAD + vec3(-0.08, 0.12, 0), 0.092));
  vec2 h = vec2(d, 5.0);
  // Battery in the down tube
  vec3 b = p - mix(CRANK, HEAD, 0.47) - vec3(-0.08, 0.1, 0);
  b.xy = rot(atan(HEAD.y - 0.2 - CRANK.y, HEAD.x - CRANK.x)) * b.xy;
  h = U(h, vec2(box(b, vec3(0.5, 0.1, 0.085), 0.05), 3.0));
  h = U(h, vec2(box(b - vec3(0.36, 0.02, 0.0), vec3(0.03, 0.025, 0.095), 0.01), 6.0));
  // Seat post and saddle
  h = U(h, vec2(tube(p, SEAT, SEAT + vec3(-0.13, 0.42, 0), 0.042), 4.0));
  vec3 s = p - SEAT - vec3(-0.16, 0.5, 0);
  float w = mix(0.06, 0.22, smoothstep(0.35, -0.25, s.x));
  h = U(h, vec2(box(s - vec3(0, 0.03 * cos(s.x * 7.0), 0), vec3(0.38, 0.05, w), 0.045) * 0.8, 7.0));
  // Crank, chainring, pedals, chain
  vec3 c = p - CRANK;
  h = U(h, vec2(disc(c.xzy, 0.15, 0.36, 0.04), 3.0));
  float ring = extrude(abs(length(c.xy) - 0.25 - 0.012 * sin(atan(c.y, c.x) * 30.0)) - 0.028, c.z - 0.42, 0.014, 0.006);
  h = U(h, vec2(min(ring, disc((c - vec3(0, 0, 0.42)).xzy, 0.12, 0.012, 0.006)), 4.0));
  vec2 a = rot(0.62) * c.xy;
  vec3 arm = vec3(abs(a.x), a.y, c.z * sign(a.x));
  h = U(h, vec2(tube(arm, vec3(0, 0, 0.47), vec3(0.4, 0, 0.5), 0.034), 4.0));
  h = U(h, vec2(box(arm - vec3(0.4, 0, 0.62), vec3(0.1, 0.03, 0.11), 0.02), 3.0));
  vec3 r = REAR + vec3(0, 0, 0.42);
  float chain = min(tube(p, CRANK + vec3(0, 0.255, 0.42), r + vec3(0, 0.11, 0), 0.017), tube(p, CRANK + vec3(0, -0.255, 0.42), r + vec3(0.03, -0.12, 0), 0.017));
  h = U(h, vec2(min(chain, disc((p - r).xzy, 0.125, 0.03, 0.006)), 4.0));
  // Rear rack, mudguard and light
  float arc = length(p.xy - REAR.xy);
  float ang = atan(p.y - REAR.y, p.x - REAR.x);
  float guard = max(extrude(abs(arc - 1.1) - 0.012, p.z, 0.25, 0.01), max(0.95 - ang, ang - 2.75));
  h = U(h, vec2(guard, 3.0));
  float rack = min(tube(m, REAR + vec3(-0.62, 1.32, 0.2), REAR + vec3(0.62, 1.32, 0.2), 0.028), tube(m, REAR + vec3(-0.3, 1.32, 0.2), REAR + vec3(0, 0, 0.37), 0.022));
  vec3 bar = p - REAR - vec3(0, 1.32, 0); bar.x -= clamp(round(bar.x / 0.3), -2.0, 2.0) * 0.3;
  rack = min(rack, tube(bar, vec3(0, 0, -0.2), vec3(0, 0, 0.2), 0.022));
  h = U(h, vec2(rack, 3.0));
  h = U(h, vec2(box(p - REAR - vec3(-0.68, 1.27, 0), vec3(0.03, 0.05, 0.11), 0.02), 8.0));
  return h;
}

vec2 cockpit(vec3 p) {
  vec3 m = vec3(p.xy, abs(p.z));
  vec3 crown = vec3(-0.5, 0.98, 0);
  float fork = min(tube(m, vec3(0, 0, 0.36), vec3(-0.43, 0.84, 0.36), 0.056), tube(m, vec3(-0.22, 0.43, 0.36), vec3(-0.47, 0.92, 0.36), 0.074));
  fork = smin(fork, tube(m, crown, vec3(-0.47, 0.92, 0.36), 0.066), 0.05);
  vec2 h = vec2(fork, 3.0);
  vec3 top = vec3(-0.8, 1.56, 0);
  h = U(h, vec2(tube(p, crown, top, 0.05), 4.0));
  h = U(h, vec2(tube(p, top, top + vec3(0.18, 0.1, 0), 0.05), 3.0));
  vec3 mid = top + vec3(0.18, 0.12, 0);
  float bar = smin(tube(m, mid, mid + vec3(0, 0.02, 0.2), 0.03), tube(m, mid + vec3(0, 0.02, 0.2), mid + vec3(-0.2, 0.16, 0.66), 0.03), 0.05);
  h = U(h, vec2(bar, 4.0));
  h = U(h, vec2(tube(m, mid + vec3(-0.17, 0.14, 0.58), mid + vec3(-0.27, 0.2, 0.84), 0.046), 7.0));
  h = U(h, vec2(tube(m, mid + vec3(-0.08, 0.13, 0.55), mid + vec3(0.06, 0.04, 0.78), 0.014), 4.0));
  // Display and headlight
  vec3 d = p - mid - vec3(-0.05, 0.07, 0); d.xy = rot(-0.5) * d.xy;
  h = U(h, vec2(box(d, vec3(0.09, 0.02, 0.12), 0.015), 3.0));
  vec3 l = p - vec3(-0.36, 1.2, 0);
  h = U(h, vec2(disc(l.yxz, 0.12, 0.09, 0.04), 3.0));
  h = U(h, vec2(disc((l - vec3(0.09, 0, 0)).yxz, 0.092, 0.012, 0.008), 9.0));
  return h;
}

vec2 map(vec3 p) {
  float far = box(p - vec3(0, 1.6, 0), vec3(3.1, 1.75, 1.05), 0.0);
  if (far > 0.6) return vec2(far, 5.0);
  vec3 f = steer(p);
  vec2 h = U(wheel(p - REAR), wheel(f));
  return U(h, U(body(p), cockpit(f)));
}

void surface(int id, vec3 p, vec3 n) {
  if (id == 2) { gAlbedo = vec3(0.018, 0.02, 0.022); gRough = 0.72; gCoat = 0.5; }
  else if (id == 3) { gAlbedo = vec3(0.024, 0.027, 0.03); gRough = 0.38; }
  else if (id == 4) { gAlbedo = vec3(0.86, 0.87, 0.88); gRough = 0.24; gMetal = 1.0; }
  else if (id == 5) { gAlbedo = vec3(1.0, 0.105, 0.012); gRough = 0.2; }
  else if (id == 6) { gAlbedo = vec3(0.1, 0.8, 0.3); gEmit = vec3(0.1, 1.6, 0.5); }
  else if (id == 7) { gAlbedo = vec3(0.19, 0.075, 0.026); gRough = 0.55; }
  else if (id == 8) { gAlbedo = vec3(0.8, 0.02, 0.01); gEmit = vec3(0.7, 0.02, 0.01); }
  else { gAlbedo = vec3(1.0, 0.95, 0.8); gEmit = vec3(3.0, 2.7, 2.0); }
}

vec3 env(vec3 rd) {
  vec3 c = mix(vec3(0.42, 0.5, 0.56), vec3(0.85, 0.92, 1.0), smoothstep(-0.1, 0.9, rd.y));
  return c + vec3(2.0) * smoothstep(0.12, 0.05, abs(rd.y - 0.45)) * smoothstep(0.7, 0.5, abs(rd.x + 0.2));
}
