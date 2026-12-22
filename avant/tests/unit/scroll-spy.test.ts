import { describe, expect, it } from "vitest";
import { activeSection } from "@/lib/scroll-spy";

const sections = [
  { id: "redesign", top: 1000, bottom: 1800 },
  { id: "build", top: 1800, bottom: 2600 },
  { id: "series", top: 2800, bottom: 4000 },
];

describe("activeSection", () => {
  it("names the section that crosses the reading line", () => {
    expect(activeSection(sections, 1200)).toBe("redesign");
    expect(activeSection(sections, 3000)).toBe("series");
  });

  it("gives a shared edge to the section that starts there", () => {
    expect(activeSection(sections, 1800)).toBe("build");
  });

  it("names nothing above, between and below the sections", () => {
    for (const line of [0, 2700, 5000]) expect(activeSection(sections, line)).toBeNull();
  });
});
