"use client";

import * as THREE from "three";
import { toon } from "./toon";

/** Shared materials so dozens of meshes reuse a handful of shader programs. Paper-diorama palette. */
let shared: ReturnType<typeof make> | null = null;

function make() {
  return {
    snow: toon({ color: "#eef2f7" }),
    snowShaded: toon({ color: "#c9d6e6" }),
    iron: toon({ color: "#23262b" }),
    ironGreen: toon({ color: "#2a3d33" }),
    trimCream: toon({ color: "#e4dccb" }),
    trimDark: toon({ color: "#2b2724" }),
    stoneLight: toon({ color: "#a89c8a" }),
    stoneWarm: toon({ color: "#b8a487" }),
    darkGlass: toon({ color: "#1b2638", emissive: "#0f1a2c", emissiveIntensity: 0.4 }),
    shopGlass: new THREE.MeshBasicMaterial({ color: "#d6e4f2", transparent: true, opacity: 0.1, depthWrite: false }),
    wood: toon({ color: "#8a5a36" }),
    woodDark: toon({ color: "#4a3020" }),
    woodLight: toon({ color: "#c49a6c" }),
    warmWall: toon({ color: "#ead8b8" }),
    tile: toon({ color: "#ddd3c2" }),
    paper: toon({ color: "#f3ece0" }),
    brass: toon({ color: "#c49a4a", emissive: "#3a2a10", emissiveIntensity: 0.3 }),
    leaf: toon({ color: "#3f6b45" }),
    bulb: new THREE.MeshBasicMaterial({ color: "#ffd9a0", toneMapped: false }),
    bulbCool: new THREE.MeshBasicMaterial({ color: "#cfe0ff", toneMapped: false }),
    screen: new THREE.MeshBasicMaterial({ color: "#3b82f6", toneMapped: false }),
  };
}

export function sharedMaterials() {
  if (!shared) shared = make();
  return shared;
}

/** Shared unit geometries; scale per mesh. */
let geo: { box: THREE.BoxGeometry; cyl: THREE.CylinderGeometry; sphere: THREE.SphereGeometry; plane: THREE.PlaneGeometry } | null = null;
export function sharedGeometry() {
  if (!geo) {
    geo = {
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 16),
      sphere: new THREE.SphereGeometry(0.5, 20, 14),
      plane: new THREE.PlaneGeometry(1, 1),
    };
  }
  return geo;
}
