import { describe, expect, it } from "vitest";
import { briefSchema, fieldErrors, LIMITS } from "@/lib/validation/brief";
import { voteSchema } from "@/lib/validation/vote";

const valid = {
  businessName: "  Joe's Bagels ",
  websiteOrInstagram: "@joesbagels",
  services: ["redesign"],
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

  it("rejects unknown services, including the old merch and identity offers", () => {
    for (const id of ["crypto", "merch", "identity", "episode", "website"]) {
      expect(briefSchema.safeParse({ ...valid, services: [id] }).success, id).toBe(false);
    }
  });

  it("accepts the four studio options", () => {
    for (const id of ["redesign", "build", "app", "unsure"]) {
      expect(briefSchema.safeParse({ ...valid, services: [id] }).success, id).toBe(true);
    }
  });

  it("requires business and contact", () => {
    for (const key of ["businessName", "contact"] as const) {
      const r = briefSchema.safeParse({ ...valid, [key]: "   " });
      expect(r.success, key).toBe(false);
    }
  });

  it("treats the current site as optional: a build from scratch may have none", () => {
    const blank = briefSchema.safeParse({ ...valid, services: ["build"], websiteOrInstagram: "   " });
    expect(blank.success && blank.data.websiteOrInstagram).toBe("");
    const missing = briefSchema.safeParse({ ...valid, services: ["build"], websiteOrInstagram: undefined });
    expect(missing.success && missing.data.websiteOrInstagram).toBe("");
  });

  it("still limits the current site length", () => {
    const r = briefSchema.safeParse({ ...valid, websiteOrInstagram: "x".repeat(LIMITS.websiteOrInstagram + 1) });
    expect(r.success).toBe(false);
  });

  it("takes any contact we can actually reply to", () => {
    const reachable = ["joe@joes.nyc", "@joe_insta", "(718) 555-0142", "+1 718 555 0142", "instagram.com/joesbagels", "https://t.me/joe", "Joe, joe@joes.nyc or 718.555.0142"];
    for (const contact of reachable) expect(briefSchema.safeParse({ ...valid, contact }).success, contact).toBe(true);
  });

  it("rejects a contact nobody could reply to, and says what to leave instead", () => {
    for (const contact of ["", "call me", "joe", "joe@", "joe@shop", "@", "12345", "n/a"]) {
      const r = briefSchema.safeParse({ ...valid, contact });
      expect(r.success, contact).toBe(false);
      if (!r.success) expect(fieldErrors(r.error).contact, contact).toMatch(/email, phone or @handle/);
    }
  });

  it("enforces max lengths", () => {
    const r = briefSchema.safeParse({ ...valid, notes: "x".repeat(LIMITS.notes + 1) });
    expect(r.success).toBe(false);
  });

  it("defaults the series application to no and accepts an explicit yes", () => {
    const plain = briefSchema.safeParse(valid);
    expect(plain.success && plain.data.featureInSeries).toBe(false);
    const yes = briefSchema.safeParse({ ...valid, featureInSeries: true });
    expect(yes.success && yes.data.featureInSeries).toBe(true);
    expect(briefSchema.safeParse({ ...valid, featureInSeries: "yes" }).success).toBe(false);
  });

  it("dedupes services", () => {
    const r = briefSchema.safeParse({ ...valid, services: ["redesign", "redesign", "unsure"] });
    expect(r.success && r.data.services).toEqual(["redesign", "unsure"]);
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
