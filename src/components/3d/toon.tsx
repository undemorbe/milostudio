"use client";

import type { ThreeElements } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";

/**
 * Paper-diorama surfaces: three flat light steps that keep hue and texture, no gloss.
 * Every surface is authored as toon from the start (no runtime material swapping), so
 * transparency, emissive hover glows and textures always survive.
 */
let ramp: THREE.DataTexture | null = null;
export function toonRamp() {
  if (!ramp) {
    ramp = new THREE.DataTexture(new Uint8Array([86, 86, 86, 255, 168, 168, 168, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
    ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
    ramp.needsUpdate = true;
  }
  return ramp;
}

/** PBR-only keys are accepted (so call sites read naturally) and dropped. */
type PbrOnly = "roughness" | "metalness" | "roughnessMap" | "metalnessMap" | "envMap" | "envMapIntensity";
export type ToonParams = THREE.MeshToonMaterialParameters & Partial<Record<PbrOnly, unknown>>;

function strip<T extends Record<string, unknown>>(p: T) {
  const out = { ...p };
  for (const k of ["roughness", "metalness", "roughnessMap", "metalnessMap", "envMap", "envMapIntensity"]) delete out[k];
  return out;
}

export function toon(params: ToonParams = {}) {
  return new THREE.MeshToonMaterial({ gradientMap: toonRamp(), ...strip(params as Record<string, unknown>) });
}

type ToonProps = ThreeElements["meshToonMaterial"] & Partial<Record<PbrOnly, unknown>>;

/** JSX form: <Toon color="#a63a2f" /> attaches to the parent mesh like any material. */
export function Toon(props: ToonProps) {
  const rest = useMemo(() => strip(props as Record<string, unknown>), [props]) as ThreeElements["meshToonMaterial"];
  return <meshToonMaterial gradientMap={toonRamp()} {...rest} />;
}
