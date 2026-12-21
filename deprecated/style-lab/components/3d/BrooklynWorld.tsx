"use client";

import { siteConfig } from "@/data/site-config";
import type { StyleId } from "@/data/styles";
import { BLOCK, Building } from "./Buildings";
import { CameraRig } from "./CameraRig";
import { HotspotLabels } from "./HotspotLabels";
import { MiloCharacter } from "./MiloCharacter";
import { useQuality } from "./quality";
import { Snowfall } from "./Snowfall";
import { CellarDoors, EpisodeStorefront, StudioFront } from "./Storefronts";
import { Bicycle, DistantBlocks, Hydrant, MilkCrates, NewspaperBoxes, SkyDome, Street, StreetLamp, TrashCan, Tree } from "./Street";
import { StyleEnvironment, StyleLights, StyleSetPieces, useStyle, useStyleMaterials } from "./StyleRig";

const SNOW: Record<StyleId, { density: number; size: number; speed: number }> = {
  cozy: { density: 1, size: 1, speed: 1 },
  cinematic: { density: 1.6, size: 0.8, speed: 1.15 },
  constructivist: { density: 0.35, size: 2.2, speed: 0.7 },
  riso: { density: 0.5, size: 2.6, speed: 0.6 },
  diorama: { density: 0.45, size: 3.2, speed: 0.35 },
};

export function BrooklynWorld() {
  const { tier } = useQuality();
  const style = useStyle();
  useStyleMaterials(style);
  const high = tier === "high";
  // Low tier keeps the buildings that frame the portrait shots.
  const block = high ? BLOCK : BLOCK.filter((b) => b.x > -15 && b.x < 18);
  const night = style === "cozy" || style === "cinematic";

  return (
    <>
      <StyleEnvironment style={style} />
      <CameraRig />
      <StyleLights style={style} />
      {night && <SkyDome />}
      {high && style !== "diorama" && <DistantBlocks />}
      <StyleSetPieces style={style} />

      {block.map((spec) => (
        <Building key={spec.x} spec={spec} />
      ))}
      <EpisodeStorefront />
      <StudioFront />
      <CellarDoors />

      <Street />
      <StreetLamp x={-4.6} withLight={style !== "constructivist"} />
      <StreetLamp x={11.6} withLight={style !== "constructivist"} />
      {high && <StreetLamp x={-17} withLight={false} />}
      <Tree x={-9.8} z={2.45} seed={3} />
      {high && <Tree x={17.6} z={2.45} seed={8} />}
      <Hydrant x={-1.9} z={2.75} />
      <NewspaperBoxes x={-3.9} z={2.5} />
      <Bicycle x={-5.6} z={2.65} rot={0.15} />
      <MilkCrates x={-2.9} z={0.55} />
      <TrashCan x={12.6} z={2.6} />

      <MiloCharacter position={[2.45, 0.15, 1.75]} rotationY={-0.12} />

      {siteConfig.features.snow && <Snowfall {...SNOW[style]} />}
      <HotspotLabels />
    </>
  );
}
