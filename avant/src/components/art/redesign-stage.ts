import { FRAGMENT_SHADER, PALETTE, TRAIL_LENGTH, VERTEX_SHADER } from "./redesign-shader";

/**
 * Framework-free WebGL stage for the redesign effect. Owns the GL context, the brush trail
 * and the render loop; the React component only mounts it and reports readiness.
 * Returns null when WebGL is unavailable, so the caller keeps the plain <img> fallback.
 */
export type RedesignStage = { dispose: () => void };

type Options = {
  imageUrl: string;
  reduceMotion: boolean;
  onReady: () => void;
  onFail: () => void;
};

type Point = { x: number; y: number; t: number };

const TRAIL_LIFE_MS = 900;
const TRAIL_SAMPLE_MS = 70;
const IDLE_BEFORE_DRIFT_MS = 2200;
const RADIUS = 0.3;
const STILL_POINT = { x: 0.62, y: 0.4 };

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  console.error("[redesign] shader:", gl.getShaderInfoLog(shader));
  gl.deleteShader(shader);
  return null;
}

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("[redesign] link:", gl.getProgramInfoLog(program));
    return null;
  }
  return program;
}

/** A slow Lissajous path, so the painting redesigns itself when nobody is touching it. */
const driftAt = (t: number) => ({
  x: 0.5 + 0.3 * Math.sin(t * 0.00041),
  y: 0.48 + 0.3 * Math.sin(t * 0.00057 + 1.3),
});

export function createRedesignStage(canvas: HTMLCanvasElement, opts: Options): RedesignStage | null {
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  const program = createProgram(gl);
  if (!program) return null;
  gl.useProgram(program);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  for (const [name, rgb] of Object.entries(PALETTE)) gl.uniform3fv(uniform(name), rgb);
  gl.uniform1f(uniform("uRadius"), RADIUS);
  const uAspect = uniform("uAspect");
  const uTrail = uniform("uTrail");

  let disposed = false;
  let hasTexture = false;
  let visible = true;
  let frame = 0;
  let lastPointerAt = -Infinity;
  let pointerInside = false;
  const head = { x: STILL_POINT.x, y: STILL_POINT.y };
  const target = { ...head };
  let trail: Point[] = [];
  let lastSample = 0;
  const trailData = new Float32Array(TRAIL_LENGTH * 3);

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform1f(uAspect, w / h);
  };

  const draw = (now: number) => {
    const active = pointerInside || now - lastPointerAt < IDLE_BEFORE_DRIFT_MS;
    if (!active && !opts.reduceMotion) Object.assign(target, driftAt(now));
    head.x += (target.x - head.x) * 0.18;
    head.y += (target.y - head.y) * 0.18;

    const last = trail[0];
    const moved = !last || Math.abs(last.x - head.x) + Math.abs(last.y - head.y) > 0.002;
    if (moved && now - lastSample > TRAIL_SAMPLE_MS) {
      trail = [{ x: head.x, y: head.y, t: now }, ...trail].slice(0, TRAIL_LENGTH - 1);
      lastSample = now;
    }
    trailData.set([head.x, head.y, 1], 0);
    for (let i = 1; i < TRAIL_LENGTH; i++) {
      const p = trail[i - 1];
      const weight = p ? Math.max(0, 1 - (now - p.t) / TRAIL_LIFE_MS) : 0;
      trailData.set([p?.x ?? 0, p?.y ?? 0, weight], i * 3);
    }
    gl.uniform3fv(uTrail, trailData);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const loop = (now: number) => {
    frame = 0;
    if (disposed || !hasTexture || !visible) return;
    draw(now);
    // With reduced motion there is no drift: stop once the brush has settled and its trail faded.
    const settled = Math.abs(target.x - head.x) + Math.abs(target.y - head.y) < 0.001;
    const trailFaded = now - lastSample > TRAIL_LIFE_MS;
    if (!opts.reduceMotion || !settled || !trailFaded) frame = requestAnimationFrame(loop);
  };

  const kick = () => {
    if (!frame && !disposed) frame = requestAnimationFrame(loop);
  };

  const onPointerMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    target.x = (e.clientX - rect.left) / rect.width;
    target.y = (e.clientY - rect.top) / rect.height;
    pointerInside = true;
    lastPointerAt = performance.now();
    kick();
  };
  const onPointerLeave = () => {
    pointerInside = false;
    lastPointerAt = performance.now();
    kick();
  };

  const ro = new ResizeObserver(() => {
    resize();
    kick();
  });
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) kick();
  });
  const onContextLost = (e: Event) => {
    e.preventDefault();
    opts.onFail();
  };

  const image = new Image();
  image.crossOrigin = "anonymous";
  image.decoding = "async";
  image.onload = () => {
    if (disposed) return;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    try {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    } catch {
      opts.onFail(); // tainted (no CORS): keep the plain image
      return;
    }
    hasTexture = true;
    resize();
    draw(performance.now());
    opts.onReady();
    kick();
  };
  image.onerror = () => opts.onFail();
  image.src = opts.imageUrl;

  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerleave", onPointerLeave);
  canvas.addEventListener("webglcontextlost", onContextLost);
  ro.observe(canvas);
  io.observe(canvas);

  return {
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      image.onload = null;
      image.onerror = null;
    },
  };
}
