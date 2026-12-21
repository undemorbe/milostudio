"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { getStyle } from "@/data/styles";
import { useSceneState } from "@/lib/scene-store";

/**
 * Single full-screen pass that gives the same world five different art directions.
 * Renders the scene into an HDR target (with depth), then one shader does tone mapping
 * plus the look: grain/vignette, poster inks + hatching, riso halftones, or paper toon + outlines.
 */
const frag = /* glsl */ `
  uniform sampler2D tColor;
  uniform sampler2D tDepth;
  uniform vec2 uRes;
  uniform float uTime;
  uniform int uStyle;
  uniform float uNear;
  uniform float uFar;
  varying vec2 vUv;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
  float luma(vec3 c){ return dot(c, vec3(0.2126,0.7152,0.0722)); }
  float linDepth(vec2 uv){
    float z = texture2D(tDepth, uv).x * 2.0 - 1.0;
    return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear));
  }
  vec3 tone(vec3 c){
    vec4 col = vec4(c, 1.0);
    // replicate renderer tone mapping on the HDR target
    #ifdef TONE_MAPPING
      col.rgb = toneMapping(col.rgb);
    #endif
    return clamp(col.rgb, 0.0, 1.0);
  }
  vec3 sampleTone(vec2 uv){ return tone(texture2D(tColor, uv).rgb); }

  float edges(vec2 uv){
    // Laplacian of depth: zero on flat or sloped planes, so grazing roads don't stripe.
    vec2 px = 1.5 / uRes;
    float d = linDepth(uv);
    float lx = linDepth(uv + vec2(px.x, 0.0)) + linDepth(uv - vec2(px.x, 0.0)) - 2.0 * d;
    float ly = linDepth(uv + vec2(0.0, px.y)) + linDepth(uv - vec2(0.0, px.y)) - 2.0 * d;
    float depthEdge = (abs(lx) + abs(ly)) / max(d, 0.001);
    float l0 = luma(sampleTone(uv));
    float lumEdge = abs(luma(sampleTone(uv + vec2(px.x, 0.0))) - l0) + abs(luma(sampleTone(uv + vec2(0.0, px.y))) - l0);
    return max(smoothstep(0.02, 0.06, depthEdge), smoothstep(0.18, 0.35, lumEdge));
  }
  float halftone(vec2 frag, float v, float angle, float cell){
    mat2 r = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
    vec2 p = r * frag / cell;
    vec2 f = fract(p) - 0.5;
    float rad = sqrt(clamp(v, 0.0, 1.0)) * 0.62;
    return 1.0 - smoothstep(rad - 0.08, rad + 0.08, length(f));
  }

  void main(){
    vec2 uv = vUv;
    vec2 frag = uv * uRes;
    vec3 c;

    if (uStyle == 1) {
      // CINEMATIC: chromatic falloff, split toning, grain, vignette
      vec2 dir = uv - 0.5;
      float ca = 0.0018 * length(dir) * 2.0;
      c.r = sampleTone(uv + dir * ca).r;
      c.g = sampleTone(uv).g;
      c.b = sampleTone(uv - dir * ca).b;
      float l = luma(c);
      c = mix(c, c * vec3(0.78, 0.96, 1.12), smoothstep(0.5, 0.0, l) * 0.8);   // teal shadows
      c = mix(c, c * vec3(1.14, 0.97, 0.8), smoothstep(0.3, 0.9, l) * 0.7);   // sodium highlights
      c = pow(c, vec3(1.22)) * 1.08;
      c *= 1.0 - smoothstep(0.35, 0.95, length(dir * vec2(1.2, 1.0))) * 0.6;
      c += (hash(frag + fract(uTime) * 91.0) - 0.5) * 0.06;
    } else if (uStyle == 2) {
      // CONSTRUCTIVISM: tilted frame, three inks, hatched mid-tones, black outlines
      vec2 ruv = uv;
      vec3 s = sampleTone(ruv);
      float l = smoothstep(0.02, 0.42, luma(s));
      float warm = clamp((s.r - s.b) * 3.0, 0.0, 1.0);
      vec3 black = vec3(0.07, 0.065, 0.06);
      vec3 red = vec3(0.78, 0.15, 0.12);
      vec3 cream = vec3(0.93, 0.89, 0.80);
      float hatch = step(0.5, fract((frag.x + frag.y) / 7.0));
      if (l < 0.22) c = black;
      else if (l < 0.42) c = mix(black, warm > 0.2 ? red : cream, hatch);
      else if (warm > 0.18) c = red;
      else c = cream;
      c = mix(c, black, edges(ruv) * 0.9);
      c = pow(c, vec3(2.2)); // palette is authored in sRGB; output is linear
    } else if (uStyle == 3) {
      // RISO: cobalt for shadows/structure, fluoro orange for warm light, halftones, misregistration
      vec3 paper = vec3(0.945, 0.92, 0.875);
      vec3 blue = vec3(0.12, 0.25, 0.75);
      vec3 orange = vec3(1.0, 0.35, 0.21);
      vec3 s1 = sampleTone(uv);
      vec3 s2 = sampleTone(uv + vec2(2.5, -1.5) / uRes);
      float inkBlue = smoothstep(0.4, 0.02, luma(s1));
      float inkOrange = clamp((s2.r - s2.b) * 2.4 + smoothstep(0.25, 0.7, luma(s2)) * 0.6, 0.0, 1.0);
      float hb = halftone(frag, pow(inkBlue, 1.3), 0.26, 5.0);
      float ho = halftone(frag + vec2(1.0), inkOrange, 1.05, 5.5);
      c = paper;
      c = mix(c, c * mix(vec3(1.0), orange, 0.95), ho);   // multiply-ish ink overprint
      c = mix(c, c * mix(vec3(1.0), blue, 0.92), hb);
      c *= 0.94 + hash(floor(frag / 2.0)) * 0.08;
      c = pow(c, vec3(2.2));
    } else if (uStyle == 4) {
      // PAPER DIORAMA: toon bands that keep hue, paper fibre, ink outlines
      vec3 s = sampleTone(uv);
      float l = luma(s) + 0.0001;
      float band = floor(pow(l, 0.8) * 4.0 + 0.5) / 4.0;
      c = min(s / l, vec3(2.2)) * max(band, 0.1);
      c = mix(vec3(luma(c)), c, mix(0.7, 1.2, smoothstep(0.08, 0.4, l)));
      float blot = hash(floor(frag / 6.0)) * 0.035 + hash(floor(frag / 1.0)) * 0.03;
      c += blot - 0.03;
      float e = max(edges(uv), edges(uv + vec2(1.0, 0.0) / uRes));
      c = mix(c, vec3(0.1, 0.07, 0.06), e * 0.95);
    } else {
      // COZY: as authored, with a soft vignette
      c = sampleTone(uv);
      c *= 1.0 - smoothstep(0.55, 1.1, length((uv - 0.5) * vec2(1.3, 1.0))) * 0.35;
    }

    gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    #include <colorspace_fragment>
  }
`;

const vert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export function PostFX() {
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);
  const styleId = useSceneState((s) => s.style);
  const style = getStyle(styleId);

  const fx = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    target.depthTexture = new THREE.DepthTexture(1, 1);
    const material = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      depthTest: false,
      depthWrite: false,
      toneMapped: true,
      uniforms: {
        tColor: { value: target.texture },
        tDepth: { value: target.depthTexture },
        uRes: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 0 },
        uStyle: { value: 0 },
        uNear: { value: 0.1 },
        uFar: { value: 200 },
      },
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    mesh.frustumCulled = false;
    const scene = new THREE.Scene();
    scene.add(mesh);
    return { target, material, scene, camera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), style: 0 };
  }, []);
  const ref = useRef(fx);

  useEffect(() => {
    const w = Math.floor(size.width * dpr);
    const h = Math.floor(size.height * dpr);
    ref.current.target.setSize(w, h);
    ref.current.material.uniforms.uRes.value.set(w, h);
  }, [size, dpr]);

  useEffect(() => {
    const f = ref.current;
    f.material.uniforms.uStyle.value = style.index;
    f.material.needsUpdate = true; // tone mapping operator is compiled into the program
  }, [style]);

  useEffect(
    () => () => {
      ref.current.target.dispose();
      ref.current.material.dispose();
    },
    [],
  );

  // Priority 1 takes over rendering from R3F.
  useFrame((state, dt) => {
    const f = ref.current;
    const u = f.material.uniforms;
    const cam = state.camera as THREE.PerspectiveCamera;
    u.uTime.value += dt;
    u.uNear.value = cam.near;
    u.uFar.value = cam.far;
    state.gl.setRenderTarget(f.target);
    state.gl.render(state.scene, state.camera);
    state.gl.setRenderTarget(null);
    state.gl.render(f.scene, f.camera);
  }, 1);

  return null;
}
