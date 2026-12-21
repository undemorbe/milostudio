/**
 * "Redesign" shader. Under the brush, the painting is cut into a tilted grid of uneven planes
 * and every plane is repainted in one of the studio's five colors, chosen from what was there:
 * darks become carbon, lights gesso, warm tones red, blue tones Klein, green tones viridian.
 * The source stays recognisable, the system is new. That is the whole pitch of the studio.
 */

export const TRAIL_LENGTH = 8;

export const VERTEX_SHADER = /* glsl */ `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export const FRAGMENT_SHADER = /* glsl */ `
precision mediump float;

uniform sampler2D uTex;
uniform float uAspect;
uniform float uRadius;
uniform vec3 uTrail[${TRAIL_LENGTH}];
uniform vec3 uCarbon;
uniform vec3 uGesso;
uniform vec3 uKlein;
uniform vec3 uViridian;
uniform vec3 uRed;
varying vec2 vUv;

const float ANGLE = -0.2094; // -12deg, the site's tilt
const float COL_W = 0.055;

float hash(float n) { return fract(sin(n * 91.3458) * 47453.5453); }

vec2 rotate(vec2 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
}

vec3 suprematize(vec3 c) {
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  if (l < 0.17) return uCarbon;
  if (l > 0.58) return uGesso;
  if (c.r > c.g * 1.12 && c.r > c.b * 1.12) return uRed;
  if (c.b >= c.g) return uKlein;
  return uViridian;
}

float brush(vec2 at) {
  float strength = 0.0;
  for (int i = 0; i < ${TRAIL_LENGTH}; i++) {
    vec3 t = uTrail[i];
    float r = uRadius * (0.5 + 0.5 * t.z);
    float d = length((at - t.xy) * vec2(uAspect, 1.0));
    strength = max(strength, t.z * (1.0 - smoothstep(r * 0.55, r, d)));
  }
  return strength;
}

void main() {
  vec3 src = texture2D(uTex, vUv).rgb;

  // Tilted grid: fixed column width, each column gets its own row height and offset.
  vec2 p = rotate((vUv - 0.5) * vec2(uAspect, 1.0), ANGLE);
  float col = floor(p.x / COL_W);
  float rowH = mix(0.035, 0.17, hash(col));
  float shift = hash(col + 7.3) * rowH;
  float yy = (p.y + shift) / rowH;
  float row = floor(yy);

  vec2 cellRot = vec2((col + 0.5) * COL_W, (row + 0.5) * rowH - shift);
  vec2 cellUv = rotate(cellRot, -ANGLE) / vec2(uAspect, 1.0) + 0.5;

  // Whole planes switch, never half a plane: the brush is measured at the plane's center.
  float threshold = 0.25 + 0.5 * hash(col * 13.1 + row * 3.7);
  float on = step(threshold, brush(cellUv));

  vec3 plane = suprematize(texture2D(uTex, clamp(cellUv, 0.0, 1.0)).rgb);
  float seam = max(step(fract(p.x / COL_W), 0.04), step(fract(yy), 0.006 / rowH));
  plane = mix(plane, uGesso, seam);

  gl_FragColor = vec4(mix(src, plane, on), 1.0);
}
`;

const hexToRgb = (hex: string): [number, number, number] => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

/** Kept in sync with globals.css tokens. */
export const PALETTE = {
  uCarbon: hexToRgb("#0c0c0d"),
  uGesso: hexToRgb("#eee7d7"),
  uKlein: hexToRgb("#1f2bff"),
  uViridian: hexToRgb("#08664a"),
  uRed: hexToRgb("#ff3b12"),
} as const;
