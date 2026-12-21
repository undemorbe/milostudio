"use client";

import { useMemo } from "react";
import { siteConfig } from "@/data/site-config";
import { getInteractable, PROPS } from "@/game/world";
import { BLOCK, Building } from "./Buildings";
import { CameraRig } from "./CameraRig";
import { DioramaStage } from "./DioramaStage";
import { HotspotLabels } from "./HotspotLabels";
import { sharedGeometry, sharedMaterials } from "./materials";
import { MiloCharacter } from "./MiloCharacter";
import { PlayerController, WalkSurface } from "./PlayerController";
import { useQuality } from "./quality";
import { Snowfall } from "./Snowfall";
import { CellarDoors, EpisodeStorefront, StudioFront, useHotspot } from "./Storefronts";
import { Bicycle, Hydrant, MilkCrates, NewspaperBoxes, Snowman, Street, StreetLamp, TrashCan, Tree } from "./Street";
import { toon } from "./toon";

/** A sketchbook left open on the bottom step of a stoop: one of the finds. */
function Sketchbook() {
  const g = sharedGeometry();
  const m = sharedMaterials();
  const cover = useMemo(() => toon({ color: "#2c3a5a" }), []);
  const spot = getInteractable("sketchbook");
  const handlers = useHotspot("sketchbook");
  if (!spot) return null;
  return (
    <group position={[spot.x, 0.215, spot.z]} rotation={[0, 0.5, 0]} {...handlers}>
      <mesh geometry={g.box} material={cover} scale={[0.36, 0.02, 0.26]} castShadow />
      <mesh geometry={g.box} material={m.paper} position={[-0.085, 0.015, 0]} rotation={[0, 0, 0.06]} scale={[0.17, 0.01, 0.24]} />
      <mesh geometry={g.box} material={m.paper} position={[0.085, 0.015, 0]} rotation={[0, 0, -0.06]} scale={[0.17, 0.01, 0.24]} />
      {/* a pencil and a quick storefront sketch */}
      <mesh geometry={g.cyl} position={[0.05, 0.03, 0.06]} rotation={[0, 0.4, Math.PI / 2]} scale={[0.012, 0.18, 0.012]}>
        <meshBasicMaterial color="#e0b33a" />
      </mesh>
      <mesh geometry={g.box} material={m.iron} position={[-0.09, 0.022, -0.02]} scale={[0.1, 0.002, 0.06]} />
    </group>
  );
}

export function BrooklynWorld() {
  const { tier } = useQuality();
  const high = tier === "high";
  // Low tier keeps the buildings that frame the portrait shots.
  const block = high ? BLOCK : BLOCK.filter((b) => b.x > -15 && b.x < 18);
  const readme = useHotspot("readme", "/readme");
  const twin = useHotspot("twin");
  const tote = useHotspot("tote");
  const sticker = useHotspot("sticker");

  return (
    <>
      <PlayerController />
      <DioramaStage />
      <CameraRig />

      {block.map((spec) => (
        <Building key={spec.x} spec={spec} />
      ))}
      <EpisodeStorefront />
      <StudioFront />
      <CellarDoors />

      <Street />
      <WalkSurface />
      <StreetLamp x={PROPS.lamps[0].x} />
      <group {...sticker}>
        <StreetLamp x={PROPS.lamps[1].x} sticker />
      </group>
      {high && <StreetLamp x={PROPS.lamps[2].x} withLight={false} />}
      <Tree x={PROPS.trees[0].x} z={PROPS.trees[0].z} seed={PROPS.trees[0].seed} />
      {high && <Tree x={PROPS.trees[1].x} z={PROPS.trees[1].z} seed={PROPS.trees[1].seed} />}
      <Hydrant x={PROPS.hydrant.x} z={PROPS.hydrant.z} />
      <group {...readme}>
        <NewspaperBoxes x={PROPS.newspaperBoxes.x} z={PROPS.newspaperBoxes.z} />
      </group>
      <group {...tote}>
        <Bicycle x={PROPS.bicycle.x} z={PROPS.bicycle.z} rot={PROPS.bicycle.rot} />
      </group>
      <MilkCrates x={PROPS.milkCrates.x} z={PROPS.milkCrates.z} />
      <TrashCan x={PROPS.trashCan.x} z={PROPS.trashCan.z} />
      <group {...twin}>
        <Snowman x={PROPS.snowman.x} z={PROPS.snowman.z} />
      </group>
      <Sketchbook />

      <MiloCharacter />

      {siteConfig.features.snow && <Snowfall density={0.45} size={3.2} speed={0.35} />}
      <HotspotLabels />
    </>
  );
}
