// Scene list: size, page color, camera and animation. `uP` values are documented in each .glsl file.
const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const outBack = (t, s = 1.2) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
const outCubic = (t) => 1 - (1 - t) ** 3;
const inOut = (t) => t * t * t * (t * (t * 6 - 15) + 10);
/** Progress of one part inside a longer move: starts at a, ends at b. */
const span = (t, a, b) => clamp((t - a) / (b - a));
const bounce = (t) => {
  const n = 7.5625;
  const d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
  return n * (t -= 2.625 / d) * t + 0.984375;
};
const orbit = (target, dist, az, el) => [
  target[0] + dist * Math.sin(az) * Math.cos(el),
  target[1] + dist * Math.sin(el),
  target[2] + dist * Math.cos(az) * Math.cos(el),
];

const GESSO = [238, 231, 215];
const KLEIN = [31, 43, 255];
const CARBON = [12, 12, 13];
const FJORD = [207, 224, 232];
const KEY = { pos: [-7, 11, 8], u: [3.2, 0, 2.8], size: 3.4, color: [15, 14.2, 13] };

function bridgeCamera(phase) {
  // Aims left of the bridge, which leaves the upper left of the frame empty for the headline.
  const target = [-3.0, 3.15, 0];
  const pos = orbit(target, 30, lerp(0.44, 0.7, phase), lerp(0.19, 0.235, phase));
  return { pos, target, fov: 0.345, aperture: 0.05, focus: 28 };
}
const BALL = 1.55;

/** Web page from above -> city block. The camera swings down while the blocks grow. */
function blockCamera(t) {
  const k = inOut(span(t, 0.06, 0.86));
  const el = lerp(Math.PI / 2 - 0.01, 0.56, k);
  return { pos: orbit([0, lerp(0, 0.75, k), lerp(0, 0.15, k)], lerp(27, 28.5, k), lerp(0, -0.62, k), el), target: [0, lerp(0, 0.75, k), lerp(0, 0.15, k)], fov: 0.35, aperture: 0.03, focus: 26 };
}

/** Small turntables for the process steps: 1 full turn, seamless. */
const solid = (which, action) => ({
  glsl: "solids",
  size: [480, 480],
  page: GESSO,
  frames: 72,
  loop: true,
  key: { pos: [-5, 8, 5], u: [2, 0, 2], size: 2.2, color: [15, 14.2, 13] },
  at: (t) => ({
    camera: { pos: orbit([0, 0.98, 0], 13, 0.4, 0.36), target: [0, 0.98, 0], fov: 0.3, aperture: 0.03, focus: 12.6 },
    p: [which, t * TAU, action(t)],
  }),
});
const press = (t) => Math.sin(Math.PI * span(t, 0.4, 0.6)) ** 2;
const climb = (t) => (t < 0.75 ? span(t, 0.05, 0.62) : 1 - inOut(span(t, 0.75, 1)));

export const scenes = {
  block: {
    glsl: "block",
    size: [1280, 1040],
    page: GESSO,
    frames: 72,
    key: { pos: [-8, 13, 7], u: [3.2, 0, 2.8], size: 3.8, color: [15, 14.2, 13] },
    at: (t) => ({
      camera: blockCamera(t),
      p: [
        outBack(span(t, 0.14, 0.5), 1),
        outBack(span(t, 0.26, 0.72), 1),
        outBack(span(t, 0.38, 0.76), 1.2),
        outBack(span(t, 0.2, 0.5), 1.4),
        outBack(span(t, 0.3, 0.66), 1.4),
        outBack(span(t, 0.7, 0.92), 1.6),
      ],
    }),
  },
  camera: {
    glsl: "camera",
    size: [1080, 1080],
    page: KLEIN,
    frames: 120,
    loop: true,
    key: { pos: [-6, 10, 8], u: [3, 0, 2.6], size: 3, color: [16, 15.4, 14.6] },
    at: (t) => {
      const az = 0.72 + 0.34 * Math.sin(t * TAU);
      return {
        camera: { pos: orbit([0.15, 2.55, 0], 21, az, 0.2 + 0.05 * Math.cos(t * TAU)), target: [0.15, 2.55, 0], fov: 0.315, aperture: 0.05, focus: 20 },
        p: [(-t * TAU * 3) / 5, -t * TAU * 2],
      };
    },
  },
  links: {
    glsl: "links",
    size: [1440, 720],
    page: CARBON,
    frames: 96,
    loop: true,
    noFloor: true,
    key: { pos: [-5, 7, 7], u: [2.4, 0, 2], size: 2, color: [18, 17, 16], aim: [0, 0, 0] },
    at: (t) => ({
      camera: { pos: orbit([0, 0, 0], 16, 0.42, 0.22), target: [0, 0, 0], fov: 0.3, aperture: 0.06, focus: 14.8 },
      p: [t * Math.PI, 0.12 * Math.sin(t * TAU)],
    }),
  },
  /** Stills for the redesign examples: a spice counter from above and an electric fat bike. */
  spices: {
    glsl: "spices",
    size: [1600, 1200],
    page: CARBON,
    frames: 1,
    noFloor: true,
    strips: 12,
    key: { pos: [-9, 9, -7], u: [2, 0, -2.4], size: 2.6, color: [17, 16, 14.6], aim: [0, 0, 0] },
    // Far away with a long lens, so the bins stay square and the labels in the mockup line up.
    at: () => ({ camera: { pos: [0, 40, 0.001], target: [0, 0, 0], fov: 2 * Math.atan(3 / 39.4) }, p: [] }),
  },
  fatbike: {
    glsl: "fatbike",
    size: [1600, 1100],
    page: FJORD,
    frames: 1,
    key: { pos: [-5, 10, 8], u: [3, 0, 2.6], size: 3.2, color: [15, 14.4, 13.6] },
    at: () => ({ camera: { pos: orbit([0.1, 1.36, 0], 16, 0.36, 0.14), target: [0.1, 1.36, 0], fov: 0.262, aperture: 0.02, focus: 15.6 }, p: [0.32] }),
  },
  "solid-1": solid(0, press),
  "solid-2": solid(1, () => 0),
  "solid-3": solid(2, () => 0),
  "solid-4": solid(3, climb),

  /** Plays once: the bridge grows out of the page. Ends on frame 0 of "bridge". */
  "bridge-intro": {
    glsl: "bridge",
    size: [1920, 1080],
    page: GESSO,
    frames: 84,
    key: KEY,
    at: (t) => ({
      camera: bridgeCamera(lerp(0.32, 0, inOut(t))),
      p: [
        outBack(span(t, 0.1, 0.52)),
        outCubic(span(t, 0.3, 0.72)),
        inOut(span(t, 0.5, 0.88)),
        -BALL,
        (1 - bounce(span(t, 0.66, 1))) * 7,
        outBack(span(t, 0.5, 0.78), 1.8),
        outBack(span(t, 0.0, 0.48)),
        outBack(span(t, 0.36, 0.7)),
        outBack(span(t, 0.02, 0.42)),
      ],
    }),
  },
  /** Half of a pendulum swing. The encoder mirrors it into a seamless loop. */
  bridge: {
    glsl: "bridge",
    size: [1920, 1080],
    page: GESSO,
    frames: 120,
    key: KEY,
    at: (t) => {
      const swing = (1 - Math.cos(t * Math.PI)) / 2;
      return { camera: bridgeCamera(swing), p: [1, 1, 1, lerp(-BALL, BALL, swing), 0, 1, 1, 1, 1] };
    },
  },
};
export { TAU, lerp, outBack, outCubic, inOut, span, orbit };
