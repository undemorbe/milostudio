"use client";

import * as THREE from "three";

/** Shared materials so dozens of meshes reuse a handful of shader programs. */
let shared: ReturnType<typeof make> | null = null;

function make() {
  return {
    snow: new THREE.MeshStandardMaterial({ color: "#e9f0f8", roughness: 0.92, metalness: 0 }),
    snowShaded: new THREE.MeshStandardMaterial({ color: "#c9d6e6", roughness: 0.95 }),
    iron: new THREE.MeshStandardMaterial({ color: "#16181b", roughness: 0.55, metalness: 0.55 }),
    ironGreen: new THREE.MeshStandardMaterial({ color: "#1d2a24", roughness: 0.5, metalness: 0.5 }),
    trimCream: new THREE.MeshStandardMaterial({ color: "#d8d0bf", roughness: 0.7 }),
    trimDark: new THREE.MeshStandardMaterial({ color: "#23201d", roughness: 0.6 }),
    stoneLight: new THREE.MeshStandardMaterial({ color: "#8f8577", roughness: 0.85 }),
    darkGlass: new THREE.MeshStandardMaterial({ color: "#0d1622", roughness: 0.12, metalness: 0.7 }),
    shopGlass: new THREE.MeshPhysicalMaterial({
      color: "#c8d8e8",
      roughness: 0.05,
      metalness: 0,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    }),
    wood: new THREE.MeshStandardMaterial({ color: "#5a3a24", roughness: 0.6 }),
    woodDark: new THREE.MeshStandardMaterial({ color: "#3a2618", roughness: 0.65 }),
    warmWall: new THREE.MeshStandardMaterial({ color: "#e8d6b6", roughness: 0.9 }),
    tile: new THREE.MeshStandardMaterial({ color: "#d7cfc0", roughness: 0.4 }),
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
