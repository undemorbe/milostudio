import { describe, expect, it } from "vitest";
import { offers } from "@/data/offer";
import { SERVICE_OPTIONS } from "@/lib/validation/brief";

describe("offers", () => {
  it("each open the brief with their own option picked", () => {
    const services = SERVICE_OPTIONS.map((o) => o.id);
    for (const o of offers) expect(services).toContain(o.id);
  });

  it("include apps, and name what they are built with", () => {
    const app = offers.find((o) => o.id === "app");
    const text = JSON.stringify(app);
    for (const tool of ["Swift", "Kotlin", "Flutter"]) expect(text).toContain(tool);
  });

  it("are numbered in order", () => {
    expect(offers.map((o) => Number(o.number))).toEqual(offers.map((_, i) => i + 1));
  });
});
