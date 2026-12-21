import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { artFileName, artworks, getArtwork } from "@/data/art";
import { commonsOriginalUrl, commonsPageUrl, commonsSourceUrl, commonsThumbUrl, snapToStep, WIKIMEDIA_STEPS, type CommonsFile } from "@/lib/wikimedia";

const md5Path = (name: string) => {
  const h = createHash("md5").update(name.replace(/ /g, "_"), "utf8").digest("hex");
  return `${h[0]}/${h.slice(0, 2)}`;
};

const stella: CommonsFile = {
  name: "Joseph Stella, 1919-20, Brooklyn Bridge, oil on canvas, 215.3 x 194.6 cm, Yale University Art Gallery.jpg",
  hash: "d/df",
  width: 2713,
  height: 3000,
};

describe("wikimedia URLs", () => {
  it("snaps any requested width up to a width Wikimedia actually serves", () => {
    expect(snapToStep(1)).toBe(20);
    expect(snapToStep(500)).toBe(500);
    expect(snapToStep(501)).toBe(960);
    expect(snapToStep(1281)).toBe(1920);
    expect(snapToStep(9999)).toBe(3840);
    for (const w of [37, 640, 828, 1080, 1200, 2048]) expect(WIKIMEDIA_STEPS).toContain(snapToStep(w));
  });

  it("builds an encoded thumb URL with the hash directory", () => {
    const url = commonsThumbUrl(stella, 900);
    expect(url).toBe(
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/" +
        "Joseph_Stella%2C_1919-20%2C_Brooklyn_Bridge%2C_oil_on_canvas%2C_215.3_x_194.6_cm%2C_Yale_University_Art_Gallery.jpg/" +
        "960px-Joseph_Stella%2C_1919-20%2C_Brooklyn_Bridge%2C_oil_on_canvas%2C_215.3_x_194.6_cm%2C_Yale_University_Art_Gallery.jpg",
    );
  });

  it("falls back to the original file instead of asking for an upscaled thumb", () => {
    expect(commonsThumbUrl(stella, 3000)).toBe(commonsOriginalUrl(stella));
    expect(commonsThumbUrl({ ...stella, width: 1090 }, 1200)).toBe(commonsOriginalUrl({ ...stella, width: 1090 }));
  });

  it("pulls a 1920px source for big scans and the original for small ones", () => {
    expect(commonsSourceUrl(stella)).toContain("/1920px-");
    expect(commonsSourceUrl({ ...stella, width: 1718 })).toBe(commonsOriginalUrl({ ...stella, width: 1718 }));
  });

  it("links to the human-readable file page", () => {
    expect(commonsPageUrl(stella)).toBe(
      "https://commons.wikimedia.org/wiki/File:Joseph_Stella%2C_1919-20%2C_Brooklyn_Bridge%2C_oil_on_canvas%2C_215.3_x_194.6_cm%2C_Yale_University_Art_Gallery.jpg",
    );
  });
});

describe("artworks registry", () => {
  const year = new Date().getFullYear();

  it("only holds works in the public domain in life+70 countries (EU, Russia, UK)", () => {
    // Life+70: protection ends on 1 January of the 71st year after the artist's death.
    for (const a of artworks) expect(a.artistDied + 71, `${a.id}: ${a.artist}`).toBeLessThanOrEqual(year);
  });

  it("only holds works in the public domain in the US (made 95+ years ago)", () => {
    for (const a of artworks) expect(a.completed + 96, `${a.id}: ${a.title}`).toBeLessThanOrEqual(year);
  });

  it("stores the Wikimedia hash directory that matches each file name", () => {
    for (const a of artworks) expect(a.file.hash, a.id).toBe(md5Path(a.file.name));
  });

  it("has unique ids, real dimensions and alt text for every painting", () => {
    expect(new Set(artworks.map((a) => a.id)).size).toBe(artworks.length);
    for (const a of artworks) {
      expect(a.file.width, a.id).toBeGreaterThan(400);
      expect(a.file.height, a.id).toBeGreaterThan(400);
      expect(a.alt.length, a.id).toBeGreaterThan(30);
    }
  });

  it("has every painting downloaded into public/art (run: npm run art:fetch)", () => {
    const missing = artworks.filter((a) => !existsSync(path.join(import.meta.dirname, "../../public/art", artFileName(a))));
    expect(missing.map((a) => artFileName(a))).toEqual([]);
  });

  it("looks paintings up by id", () => {
    expect(getArtwork("black-square").artist).toBe("Kazimir Malevich");
  });
});
