// A shop counter from above: 4 x 3 steel bins, each one unit wide, filled with powders, seeds and beans.
// Row 0 (top): turmeric, cardamom, paprika, peppercorns. Row 1: basmati, sumac, moong dal, cinnamon.
// Row 2: masoor dal, chickpeas, De Puy lentils, gigante beans.
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.0) * 0.28 + noise(p * 4.3 + 3.0) * 0.17; }

const float BIN = 2.0;
ivec2 binOf(vec2 p) { return ivec2(clamp(floor(p.x / BIN + 2.0), 0.0, 3.0), clamp(floor(p.y / BIN + 1.5), 0.0, 2.0)); }
vec2 binCenter(ivec2 b) { return (vec2(b) - vec2(1.5, 1.0)) * BIN; }
int kindOf(vec2 p) { ivec2 b = binOf(p); return b.y * 4 + b.x; }

// Every bin is heaped a little differently.
float heap(vec2 p, int kind) {
  ivec2 b = binOf(p);
  vec2 q = p - binCenter(b);
  vec2 peak = (vec2(hash(vec2(b) + 1.0), hash(vec2(b) + 9.0)) - 0.5) * 0.7;
  float cone = exp(-dot(q - peak, q - peak) * 1.3);
  bool powder = kind == 0 || kind == 2 || kind == 5;
  return powder ? 0.12 + 0.72 * cone + 0.17 * fbm(p * 2.6) + 0.05 * noise(p * 13.0) : 0.2 + 0.2 * cone + 0.08 * noise(p * 1.7);
}

float ellipsoid(vec3 p, vec3 r) { float k = length(p / r); return k < 1e-3 ? -r.y : k * (k - 1.0) / length(p / (r * r)); }

// Radii of one grain and the grid step for each kind.
void grainOf(int kind, out vec3 r, out float cell) {
  if (kind == 1) { r = vec3(0.145, 0.066, 0.068); cell = 0.17; }       // cardamom
  else if (kind == 3) { r = vec3(0.05); cell = 0.094; }                 // peppercorns
  else if (kind == 4) { r = vec3(0.092, 0.017, 0.019); cell = 0.068; }  // basmati
  else if (kind == 6) { r = vec3(0.05, 0.026, 0.033); cell = 0.068; }   // moong dal
  else if (kind == 8) { r = vec3(0.058, 0.026, 0.058); cell = 0.088; }  // masoor dal
  else if (kind == 9) { r = vec3(0.1, 0.092, 0.094); cell = 0.175; }    // chickpeas
  else if (kind == 10) { r = vec3(0.055, 0.03, 0.055); cell = 0.086; }  // De Puy lentils
  else { r = vec3(0.2, 0.075, 0.12); cell = 0.25; }                     // gigante beans
}

vec2 gGrain;
float grains(vec3 p, int kind) {
  vec3 r; float cell;
  grainOf(kind, r, cell);
  float d = 1e3;
  ivec2 bin = binOf(p.xz);
  for (int layer = 0; layer < 2; layer++) {
    vec2 shift = float(layer) * vec2(0.5, 0.37) * cell;
    vec2 base = floor((p.xz + shift) / cell);
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 id = base + vec2(x, y);
      vec2 seed = id + float(layer) * 57.0 + float(kind) * 13.0;
      vec2 c = (id + 0.5 + (vec2(hash(seed), hash(seed + 5.3)) - 0.5) * 0.7) * cell - shift;
      if (binOf(c) != bin) continue;
      float lift = heap(c, kind) - float(layer) * r.y * 0.7 + (hash(seed + 2.7) - 0.5) * r.y * 0.9;
      vec3 q = p - vec3(c.x, lift, c.y);
      q.xz = rot(hash(seed + 8.1) * 6.2832) * q.xz;
      q.xy = rot((hash(seed + 4.4) - 0.5) * 0.9) * q.xy;
      if (kind == 11) q.z += 1.6 * q.x * q.x;                     // beans are bent
      if (kind == 1) q.yz *= 1.0 + 0.06 * abs(sin(atan(q.y, q.z) * 3.0)); // pods have three ribs
      float g = ellipsoid(q, r * (0.86 + 0.28 * hash(seed + 6.6)));
      if (g < d) { d = g; gGrain = seed; }
    }
  }
  return min(d, p.y - heap(p.xz, kind) + r.y * 1.3) * 0.7;
}

float sticks(vec3 p) {
  float d = 1e3;
  vec2 c0 = binCenter(ivec2(3, 1));
  for (int i = 0; i < 13; i++) {
    float f = float(i);
    vec3 q = p - vec3(c0.x + (hash(vec2(f, 1.0)) - 0.5) * 0.16, 0.2 + (i > 7 ? 0.2 : 0.0) + 0.05 * hash(vec2(f, 2.0)), c0.y - 0.82 + (i > 7 ? 0.2 + (f - 8.0) * 0.27 : f * 0.234));
    q.xz = rot((hash(vec2(f, 3.0)) - 0.5) * (i > 7 ? 0.5 : 0.16)) * q.xz;
    q.yz = rot(hash(vec2(f, 4.0)) * 0.9 - 0.45) * q.yz;
    // Two curls of bark rolled toward each other.
    vec2 a = vec2(abs(q.z) - 0.052, q.y);
    float curl = abs(length(a) - 0.05 - 0.006 * noise(vec2(q.x * 9.0, f))) - 0.009;
    float s = extrude(curl, q.x, 0.74 + 0.1 * hash(vec2(f, 7.0)), 0.004);
    if (s < d) { d = s; gGrain = vec2(f, 40.0); }
  }
  return d * 0.8;
}

float walls(vec3 p) {
  vec2 q = p.xz;
  vec2 cell = q - vec2(clamp(round(q.x / BIN), -2.0, 2.0), 0.0) * BIN;
  float x = box(vec3(cell.x, p.y - 0.36, p.z), vec3(0.028, 0.36, 3.03), 0.016);
  float rowZ = q.y - (clamp(floor(q.y / BIN + 1.0), -1.0, 2.0) - 0.5) * BIN;
  float z = box(vec3(p.x, p.y - 0.36, rowZ), vec3(4.03, 0.36, 0.028), 0.016);
  return min(x, z);
}

vec2 map(vec3 p) {
  int kind = kindOf(p.xz);
  float top = p.y - 1.15;
  if (top > 0.25) return vec2(top, 1.0);
  bool powder = kind == 0 || kind == 2 || kind == 5;
  float d;
  if (powder) d = (p.y - heap(p.xz, kind) - 0.012 * noise(p.xz * 34.0) - (kind == 5 ? 0.02 : 0.007) * hash(floor(p.xz * 60.0))) * 0.55;
  else if (kind == 7) d = min(sticks(p), p.y - 0.06);
  else d = grains(p, kind);
  // Never step past a wall into a bin with other contents.
  vec2 edge = BIN * 0.5 - abs(p.xz - binCenter(binOf(p.xz)));
  d = min(d, max(min(edge.x, edge.y), 0.0) + 0.03);
  return U(vec2(d, float(kind) + 2.0), vec2(walls(p), 1.0));
}

void surface(int id, vec3 p, vec3 n) {
  gCoat = 0.0;
  gRough = 0.9;
  if (id == 1) { gAlbedo = vec3(0.78, 0.76, 0.73); gRough = 0.32; gMetal = 1.0; return; }
  int kind = id - 2;
  float speck = noise(p.xz * 60.0);
  if (kind == 0) { gAlbedo = mix(vec3(0.72, 0.27, 0.005), vec3(0.86, 0.38, 0.01), speck); return; }
  if (kind == 2) { gAlbedo = mix(vec3(0.5, 0.045, 0.008), vec3(0.66, 0.085, 0.012), speck); return; }
  if (kind == 5) { gAlbedo = mix(vec3(0.17, 0.012, 0.022), vec3(0.36, 0.035, 0.05), speck); return; }
  gGrain = vec2(0.0);
  float d = kind == 7 ? sticks(p) : grains(p, kind);
  float v = hash(gGrain + 11.0);
  gCoat = 0.7;
  gRough = 0.42;
  if (kind == 1) { gAlbedo = mix(vec3(0.13, 0.17, 0.035), vec3(0.34, 0.35, 0.11), v); gRough = 0.6; }
  else if (kind == 3) { gAlbedo = mix(vec3(0.012, 0.009, 0.008), vec3(0.07, 0.04, 0.025), v * speck * 1.6); gRough = 0.5; }
  else if (kind == 4) gAlbedo = mix(vec3(0.82, 0.74, 0.58), vec3(0.93, 0.89, 0.78), v);
  else if (kind == 6) gAlbedo = mix(vec3(0.72, 0.4, 0.035), vec3(0.88, 0.6, 0.11), v);
  else if (kind == 7) { gAlbedo = mix(vec3(0.27, 0.085, 0.025), vec3(0.45, 0.17, 0.055), noise(vec2(p.x * 3.0, p.z * 60.0))); gRough = 0.75; }
  else if (kind == 8) gAlbedo = mix(vec3(0.7, 0.1, 0.018), vec3(0.86, 0.21, 0.045), v);
  else if (kind == 9) gAlbedo = mix(vec3(0.72, 0.48, 0.22), vec3(0.86, 0.65, 0.37), v);
  else if (kind == 10) gAlbedo = mix(vec3(0.035, 0.05, 0.03), vec3(0.14, 0.15, 0.075), v * 0.6 + speck * 0.4);
  else gAlbedo = mix(vec3(0.84, 0.77, 0.63), vec3(0.93, 0.89, 0.79), v);
}

vec3 env(vec3 rd) { return mix(vec3(0.12, 0.11, 0.1), vec3(0.3, 0.32, 0.36), smoothstep(-0.2, 1.0, rd.y)); }
