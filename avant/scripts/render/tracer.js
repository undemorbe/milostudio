import { scenes } from "./scenes.js";

const VERT = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0, 1); }`;

const canvas = document.querySelector("canvas");
const status = document.querySelector("#status");
const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, preserveDrawingBuffer: true });
if (!gl?.getExtension("EXT_color_buffer_float") || !gl.getExtension("EXT_float_blend")) throw new Error("Needs WebGL2 with float render targets");

const text = async (url) => {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.text();
};

function program(frag) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, `#version 300 es\n${frag}`]]) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    gl.attachShader(p, sh);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}

function target(w, h, format, count) {
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  const textures = Array.from({ length: count }, (_, i) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, format, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0);
    return t;
  });
  gl.drawBuffers(textures.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
  return { fbo, textures, free: () => { gl.deleteFramebuffer(fbo); textures.forEach((t) => gl.deleteTexture(t)); } };
}

const linear = (c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const scaleTo = (v, len) => { const l = Math.hypot(...v); return v.map((x) => (x / l) * len); };

/** Softbox aimed at `aim` (default: near the origin). cross(u, v) must point away from the subject. */
function softbox({ pos, u, size, aim = [0, 1.5, 0] }) {
  const away = pos.map((x, i) => x - aim[i]);
  const right = scaleTo(cross(u, away), size);
  return { u: scaleTo(cross(right, away), size), v: scaleTo(right, size) };
}

let current = null;
async function load(name) {
  const scene = scenes[name];
  if (!scene) throw new Error(`No scene "${name}"`);
  const [core, body, denoise, resolve] = await Promise.all(["core", `scenes/${scene.glsl}`, "denoise", "resolve"].map((f) => text(`${f}.glsl`)));
  current = { name, scene, trace: program(core.replace("//SCENE", () => body)), denoise: program(denoise), resolve: program(resolve) };
}

const idle = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
/** Waits for the GPU, so work never piles up and the browser stays alive. */
async function finish() {
  const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  while (gl.clientWaitSync(s, 0, 0) === gl.TIMEOUT_EXPIRED) await idle();
  gl.deleteSync(s);
}

function bindTextures(p, named) {
  Object.entries(named).forEach(([name, texture], i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(gl.getUniformLocation(p, name), i);
  });
}

/** Filters the raw sums; returns the target that holds the clean light and shadow. */
function clean(p, sums, w, h, spp) {
  const [tObject, tFloor, tEmpty, tNormal, tAlbedo] = sums.textures;
  let from = target(w, h, gl.RGBA16F, 2);
  let to = target(w, h, gl.RGBA16F, 2);
  gl.useProgram(p);
  gl.uniform1f(gl.getUniformLocation(p, "uSamples"), spp);
  [0, 1, 2, 4, 8].forEach((step, i) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.fbo);
    bindTextures(p, { tObject, tFloor, tEmpty, tNormal, tAlbedo, tLight: from.textures[0], tShadow: from.textures[1] });
    gl.uniform1i(gl.getUniformLocation(p, "uStep"), step);
    gl.uniform1f(gl.getUniformLocation(p, "uSigma"), 0.7 / 2 ** i);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    [from, to] = [to, from];
  });
  to.free();
  return from;
}

/** Renders one moment of a scene (t: 0..1) and returns raw RGBA rows, bottom first. */
export async function render(name, t, { spp = 32, scale = 1, seed = 1 } = {}) {
  if (current?.name !== name) await load(name);
  const { scene, trace, denoise, resolve } = current;
  const [w, h] = scene.size.map((x) => Math.round(x * scale));
  canvas.width = w;
  canvas.height = h;
  const { camera, p } = scene.at(t);
  const box = softbox(scene.key);

  const acc = target(w, h, gl.RGBA32F, 5);
  gl.viewport(0, 0, w, h);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(trace);
  const loc = (n) => gl.getUniformLocation(trace, n);
  gl.uniform2f(loc("uRes"), w, h);
  gl.uniform1i(loc("uSeed"), seed);
  gl.uniform3fv(loc("uCamPos"), camera.pos);
  gl.uniform3fv(loc("uCamTarget"), camera.target);
  gl.uniform1f(loc("uFov"), camera.fov);
  gl.uniform1f(loc("uAperture"), camera.aperture ?? 0);
  gl.uniform1f(loc("uFocus"), camera.focus ?? 10);
  gl.uniform1fv(loc("uP"), Float32Array.from({ length: 12 }, (_, i) => p[i] ?? 0));
  gl.uniform3fv(loc("uFloor"), (scene.floor ?? scene.page).map(linear));
  gl.uniform1f(loc("uHasFloor"), scene.noFloor ? 0 : 1);
  gl.uniform3fv(loc("uLightPos"), scene.key.pos);
  gl.uniform3fv(loc("uLightU"), box.u);
  gl.uniform3fv(loc("uLightV"), box.v);
  gl.uniform3fv(loc("uLightCol"), scene.key.color);
  gl.uniform1i(loc("uBounces"), scene.bounces ?? 7);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  // A heavy scene draws each sample in strips: the system kills the GPU process when one draw takes too long.
  const strips = scene.strips ?? 1;
  gl.enable(gl.SCISSOR_TEST);
  for (let i = 0; i < spp; i++) {
    gl.uniform1i(loc("uSample"), i);
    for (let k = 0; k < strips; k++) {
      const from = Math.round((h * k) / strips);
      gl.scissor(0, from, w, Math.round((h * (k + 1)) / strips) - from);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (strips > 1) await finish();
    }
    if (i % 4 === 3) await finish();
  }
  gl.disable(gl.SCISSOR_TEST);
  gl.disable(gl.BLEND);
  if (gl.isContextLost()) throw new Error(`The GPU gave up on "${name}": raise its "strips" in scenes.js`);

  const light = clean(denoise, acc, w, h, spp);
  const out = target(w, h, gl.RGBA8, 1);
  gl.useProgram(resolve);
  bindTextures(resolve, { tLight: light.textures[0], tShadow: light.textures[1], tAlbedo: acc.textures[4] });
  gl.uniform3fv(gl.getUniformLocation(resolve, "uPage"), scene.page.map((c) => c / 255));
  gl.uniform1f(gl.getUniformLocation(resolve, "uSamples"), spp);
  gl.uniform1f(gl.getUniformLocation(resolve, "uExposure"), scene.exposure ?? 1);
  gl.uniform1i(gl.getUniformLocation(resolve, "uAlpha"), scene.alpha ? 1 : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const pixels = new Uint8Array(w * h * 4);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, out.fbo);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
  gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  acc.free();
  light.free();
  out.free();
  return { pixels, w, h };
}

/** Renders every frame of a scene and hands them to the server, which writes PNGs. Skips finished ones. */
export async function renderAll(name, { spp = 160, scale = 1 } = {}) {
  const { frames, loop } = scenes[name];
  const last = loop ? frames : frames - 1; // a loop must not repeat its first moment
  const done = new Set(await (await fetch(`/frames/${name}`)).json());
  const started = performance.now();
  let made = 0;
  for (let i = 0; i < frames; i++) {
    if (done.has(i)) continue;
    const { pixels, w, h } = await render(name, last > 0 ? i / last : 0, { spp, scale, seed: i + 1 });
    const res = await fetch(`/frames/${name}/${i}?w=${w}&h=${h}`, { method: "POST", body: pixels });
    if (!res.ok) throw new Error(await res.text());
    made++;
    status.textContent = `${name} ${i + 1}/${frames} · ${((performance.now() - started) / made / 1000).toFixed(1)}s per frame`;
  }
  return made;
}

/** ?scene=bridge&t=.5&spp=64&scale=.5 previews a moment; add &all to render the sequence. */
const q = new URLSearchParams(location.search);
const queue = q.get("scene")?.split(",") ?? [];
globalThis.tracer = { render, renderAll, scenes };
try {
  for (const name of queue) {
    const opts = { spp: Number(q.get("spp") ?? 32), scale: Number(q.get("scale") ?? 1) };
    const start = performance.now();
    if (q.has("all")) await renderAll(name, opts);
    else await render(name, Number(q.get("t") ?? 0), opts);
    status.textContent = `${name} done in ${((performance.now() - start) / 1000).toFixed(1)}s`;
  }
} catch (e) {
  status.textContent = `ERROR ${e.message}`;
  console.error(e);
}
