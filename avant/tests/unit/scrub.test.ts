import { describe, expect, it } from "vitest";
import { frameAt, loadOrder, nearestLoaded, pinProgress } from "@/lib/scrub";

describe("pinProgress", () => {
  it("runs 0 to 1 while a tall section scrolls past a pinned viewport", () => {
    expect(pinProgress({ top: 0, height: 3000 }, 1000)).toBe(0);
    expect(pinProgress({ top: -1000, height: 3000 }, 1000)).toBe(0.5);
    expect(pinProgress({ top: -2000, height: 3000 }, 1000)).toBe(1);
  });

  it("stays inside 0..1 before and after the section", () => {
    expect(pinProgress({ top: 400, height: 3000 }, 1000)).toBe(0);
    expect(pinProgress({ top: -5000, height: 3000 }, 1000)).toBe(1);
  });

  it("shows the finished state when the section is too short to scroll", () => {
    expect(pinProgress({ top: 0, height: 900 }, 1000)).toBe(1);
  });
});

describe("frameAt", () => {
  it("maps progress onto the first and last frame", () => {
    expect(frameAt(0, 72)).toBe(0);
    expect(frameAt(0.5, 73)).toBe(36);
    expect(frameAt(1, 72)).toBe(71);
  });

  it("holds the first and last frame at the ends, so the captions can be read", () => {
    expect(frameAt(0.1, 72, 0.1)).toBe(0);
    expect(frameAt(0.9, 72, 0.1)).toBe(71);
    expect(frameAt(0.5, 73, 0.1)).toBe(36);
  });
});

describe("loadOrder", () => {
  it("asks for every frame exactly once", () => {
    for (const count of [1, 2, 7, 36, 72]) {
      expect([...loadOrder(count)].sort((a, b) => a - b)).toEqual(Array.from({ length: count }, (_, i) => i));
    }
  });

  it("starts with both ends, then fills the gaps from coarse to fine", () => {
    const order = loadOrder(72);
    expect(order.slice(0, 2)).toEqual([0, 71]);
    const early = order.slice(0, 12).sort((a, b) => a - b);
    const gaps = early.slice(1).map((f, i) => f - early[i]);
    expect(Math.max(...gaps)).toBeLessThanOrEqual(16);
  });
});

describe("nearestLoaded", () => {
  it("returns the wanted frame when it is there, the closest one otherwise", () => {
    const loaded = new Set([0, 8, 71]);
    expect(nearestLoaded(loaded, 8)).toBe(8);
    expect(nearestLoaded(loaded, 10)).toBe(8);
    expect(nearestLoaded(loaded, 60)).toBe(71);
  });

  it("returns null while nothing has loaded", () => {
    expect(nearestLoaded(new Set(), 3)).toBeNull();
  });
});
