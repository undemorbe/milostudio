import { describe, expect, it } from "vitest";
import { briefSchema, LIMITS } from "@/lib/validation/brief";
import { voteSchema } from "@/lib/validation/vote";

const valid = {
  businessName: "  Joe's Bagels ",
  websiteOrInstagram: "@joesbagels",
  services: ["website"],
  contact: "joe@joes.nyc",
  notes: "",
  company: "",
};

describe("briefSchema", () => {
  it("accepts a valid brief and trims text", () => {
    const r = briefSchema.safeParse(valid);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.businessName).toBe("Joe's Bagels");
  });

  it("requires at least one service", () => {
    const r = briefSchema.safeParse({ ...valid, services: [] });
    expect(r.success).toBe(false);
  });

  it("rejects unknown services", () => {
    const r = briefSchema.safeParse({ ...valid, services: ["crypto"] });
    expect(r.success).toBe(false);
  });

  it("requires business, link and contact", () => {
    for (const key of ["businessName", "websiteOrInstagram", "contact"] as const) {
      const r = briefSchema.safeParse({ ...valid, [key]: "   " });
      expect(r.success, key).toBe(false);
    }
  });

  it("validates email only when it looks like an email", () => {
    expect(briefSchema.safeParse({ ...valid, contact: "@joe_insta" }).success).toBe(true);
    expect(briefSchema.safeParse({ ...valid, contact: "joe@" }).success).toBe(false);
    expect(briefSchema.safeParse({ ...valid, contact: "joe@shop" }).success).toBe(false);
  });

  it("enforces max lengths", () => {
    const r = briefSchema.safeParse({ ...valid, notes: "x".repeat(LIMITS.notes + 1) });
    expect(r.success).toBe(false);
  });

  it("dedupes services", () => {
    const r = briefSchema.safeParse({ ...valid, services: ["website", "website", "merch"] });
    expect(r.success && r.data.services).toEqual(["website", "merch"]);
  });
});

describe("voteSchema", () => {
  it("accepts known case and choice", () => {
    expect(voteSchema.safeParse({ caseId: "01-shelskys", choice: "yes" }).success).toBe(true);
  });
  it("rejects unknown case or choice", () => {
    expect(voteSchema.safeParse({ caseId: "nope", choice: "yes" }).success).toBe(false);
    expect(voteSchema.safeParse({ caseId: "01-shelskys", choice: "maybe" }).success).toBe(false);
  });
});
