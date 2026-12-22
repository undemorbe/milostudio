import { describe, expect, it } from "vitest";
import { cases } from "@/data/cases";
import { examples, exampleDisclosure, exampleHref, getExample, nextExample } from "@/data/examples";

const kinds = (kind: string) => examples.filter((e) => e.kind === kind);

describe("redesign examples", () => {
  it("shows both things the studio makes: websites and apps", () => {
    expect(kinds("website").length).toBeGreaterThanOrEqual(2);
    expect(kinds("app").length).toBeGreaterThanOrEqual(2);
  });

  it("has unique slugs that are safe in a URL", () => {
    const slugs = examples.map((e) => e.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("says in every example that the brand did not order it", () => {
    for (const e of examples) {
      const text = exampleDisclosure(e);
      expect(text).toContain(e.business);
      expect(text).toContain("Not commissioned");
      expect(text).toContain("not a screenshot");
    }
  });

  it("backs what it says about the original with a dated public source", () => {
    for (const e of examples) {
      expect(e.source.url).toMatch(/^https:\/\//);
      expect(e.source.seen).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(e.source.seen))).toBe(false);
      expect(e.observed.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("never passes a drawing off as the real thing", () => {
    for (const e of examples) {
      expect(e.before.caption.toLowerCase()).toContain("drawing");
      expect(e.after.caption.toLowerCase()).toContain("concept");
    }
  });

  it("names Swift, Kotlin and Flutter across the apps", () => {
    const tools = kinds("app").flatMap((e) => e.stack.tools).join(" ");
    for (const tool of ["Swift", "Kotlin", "Flutter"]) expect(tools).toContain(tool);
  });

  it("keeps mockup ids apart from the episodes'", () => {
    const id = (v: { kind: string; id?: string }) => v.id;
    const ids = [...cases.flatMap((c) => c.categories), ...examples].flatMap((x) => [id(x.before), id(x.after)]);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("getExample", () => {
  it("finds an example by slug and nothing for an unknown one", () => {
    expect(getExample(examples[1].slug)).toBe(examples[1]);
    expect(getExample("nope")).toBeUndefined();
  });
});

describe("nextExample", () => {
  it("walks through all of them and comes back round", () => {
    let current = examples[0];
    const seen = examples.map(() => (current = nextExample(current.slug)).slug);
    expect(new Set(seen).size).toBe(examples.length);
    expect(current).toBe(examples[0]);
  });
});

describe("exampleHref", () => {
  it("points at the example's own page", () => {
    expect(exampleHref(examples[0])).toBe(`/work/${examples[0].slug}`);
  });
});
