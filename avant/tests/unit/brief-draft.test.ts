import { describe, expect, it } from "vitest";
import { briefAsText, briefFailure, EMPTY_BRIEF, isWorthKeeping, openingValues, parseDraft, serializeDraft, siteField } from "@/lib/brief-draft";
import { LIMITS } from "@/lib/validation/brief";

const filled = {
  ...EMPTY_BRIEF,
  businessName: "Court Street Deli",
  websiteOrInstagram: "courtstreet.example",
  services: ["redesign" as const],
  contact: "owner@courtstreet.example",
  notes: "Menu and hours.",
  featureInSeries: true,
};

describe("brief draft", () => {
  it("survives a round trip", () => {
    expect(parseDraft(serializeDraft(filled))).toEqual(filled);
  });

  it("never stores the honeypot", () => {
    expect(serializeDraft({ ...filled, company: "bot" })).not.toContain("bot");
  });

  it("ignores missing, broken and foreign data", () => {
    for (const raw of [null, "", "{", "42", "null", "[]"]) expect(parseDraft(raw)).toBeNull();
  });

  it("keeps the good fields and drops the bad ones", () => {
    const draft = parseDraft(JSON.stringify({ businessName: "Deli", services: ["redesign", "seo"], contact: 7, notes: "x".repeat(LIMITS.notes + 50) }));
    expect(draft).toMatchObject({ businessName: "Deli", services: ["redesign"], contact: "" });
    expect(draft?.notes).toHaveLength(LIMITS.notes);
  });

  it("is worth keeping only once something has been typed", () => {
    expect(isWorthKeeping(EMPTY_BRIEF)).toBe(false);
    expect(isWorthKeeping({ ...EMPTY_BRIEF, services: ["build"] })).toBe(false);
    expect(isWorthKeeping({ ...EMPTY_BRIEF, businessName: "  " })).toBe(false);
    expect(isWorthKeeping({ ...EMPTY_BRIEF, contact: "@deli" })).toBe(true);
  });
});

describe("openingValues", () => {
  it("starts empty without a draft or a link", () => {
    expect(openingValues(null, {})).toEqual(EMPTY_BRIEF);
  });

  it("restores the draft, but the button just pressed on the site wins", () => {
    expect(openingValues(filled, {})).toEqual(filled);
    expect(openingValues({ ...filled, featureInSeries: false }, { service: "build", series: true })).toEqual({
      ...filled,
      services: ["build"],
      featureInSeries: true,
    });
  });
});

describe("briefAsText", () => {
  it("writes the answers out so they can be pasted into a message", () => {
    expect(briefAsText(filled)).toBe(
      [
        "Project brief for Milo Visual Lab",
        "Business: Court Street Deli",
        "Needs: Redesign an existing site",
        "Site or Instagram: courtstreet.example",
        "Contact: owner@courtstreet.example",
        "Notes: Menu and hours.",
        "Open to being featured in the series: yes",
      ].join("\n"),
    );
  });

  it("leaves out what was not answered", () => {
    expect(briefAsText({ ...EMPTY_BRIEF, businessName: "Deli" })).toBe("Project brief for Milo Visual Lab\nBusiness: Deli");
  });
});

describe("siteField", () => {
  it("asks for the thing each kind of project actually has", () => {
    expect(siteField("redesign").label).toBe("Your current site");
    expect(siteField("build").label).toBe("Instagram, map listing or domain");
    expect(siteField("app").label).toBe("Store link, site or Instagram");
    expect(siteField(undefined).label).toBe("Current site or Instagram");
  });
});

describe("briefFailure", () => {
  it("does not promise a retry when there is no inbox behind the page", () => {
    for (const status of [404, 405]) expect(briefFailure(status, undefined)).toBe(briefFailure(503, "not-configured"));
  });

  it("explains known errors and falls back for unknown ones", () => {
    expect(briefFailure(429, "rate-limited")).toContain("Wait a few minutes");
    expect(briefFailure(500, "weird")).toContain("was not sent");
  });
});
