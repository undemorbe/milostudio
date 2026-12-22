import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { process as steps } from "@/data/offer";
import { blockSequence, bridgeFilm, cameraFilm, framePath, linksFilm, stepFilms, stills } from "@/data/renders";

const onDisk = (file: string) => path.join(__dirname, "../../public", file);
const films = [bridgeFilm, cameraFilm, linksFilm, ...stepFilms];
const MB = 1024 * 1024;
const size = (files: string[]) => files.reduce((sum, f) => sum + statSync(onDisk(f)).size, 0);

describe("pre-rendered 3D", () => {
  it("has every film and poster on disk", () => {
    for (const f of films) {
      for (const file of [f.loop, f.poster, f.intro]) if (file) expect(existsSync(onDisk(file)), file).toBe(true);
    }
  });

  it("has every still on disk, light enough for a mockup", () => {
    for (const still of Object.values(stills)) {
      expect(existsSync(onDisk(still.src)), still.src).toBe(true);
      expect(size([still.src])).toBeLessThan(0.5 * MB);
    }
  });

  it("has a solid for each process step", () => {
    expect(stepFilms).toHaveLength(steps.length);
  });

  it("has exactly the frames the scroll sequence asks for", () => {
    expect(existsSync(onDisk(blockSequence.poster))).toBe(true);
    for (const { dir, frames } of [blockSequence.wide, blockSequence.narrow]) {
      const expected = Array.from({ length: frames }, (_, i) => path.basename(framePath(dir, i)));
      expect(readdirSync(onDisk(dir)).sort()).toEqual(expected);
    }
  });

  it("stays light enough to ship", () => {
    expect(size([bridgeFilm.intro!, bridgeFilm.loop])).toBeLessThan(6 * MB);
    for (const { dir, frames } of [blockSequence.wide, blockSequence.narrow]) {
      expect(size(Array.from({ length: frames }, (_, i) => framePath(dir, i)))).toBeLessThan(4 * MB);
    }
  });
});
