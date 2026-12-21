"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * Paper-diorama look in one full-screen pass: renders the scene into an HDR target (with depth),
 * then tone maps, quantises light into flat paper bands, adds fibre blots and ink outlines.
 */
const frag = /* glsl */ `
  uniform sampler2D tColor;
  uniform sampler2D tDepth;
  uniform vec2 uRes;
  uniform float uTime;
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
  void main(){
    vec2 uv = vUv;
    vec2 frag = uv * uRes;
    vec3 s = sampleTone(uv);
    float l = luma(s) + 0.0001;
    float band = floor(pow(l, 0.8) * 4.0 + 0.5) / 4.0;
    vec3 c = min(s / l, vec3(2.2)) * max(band, 0.1);
    c = mix(vec3(luma(c)), c, mix(0.7, 1.2, smoothstep(0.08, 0.4, l)));
    float blot = hash(floor(frag / 6.0)) * 0.035 + hash(floor(frag / 1.0)) * 0.03;
    c += blot - 0.03;
    float e = max(edges(uv), edges(uv + vec2(1.0, 0.0) / uRes));
    c = mix(c, vec3(0.1, 0.07, 0.06), e * 0.95);

    gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    #include <colorspace_fragment>
  }
`;

const vert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export function PostFX() {
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);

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
        uNear: { value: 0.1 },
        uFar: { value: 200 },
      },
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    mesh.frustumCulled = false;
    const scene = new THREE.Scene();
    scene.add(mesh);
    return { target, material, scene, camera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  }, []);
  const ref = useRef(fx);

  useEffect(() => {
    const w = Math.floor(size.width * dpr);
    const h = Math.floor(size.height * dpr);
    ref.current.target.setSize(w, h);
    ref.current.material.uniforms.uRes.value.set(w, h);
  }, [size, dpr]);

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
