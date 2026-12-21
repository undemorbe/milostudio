import { describe, expect, it } from "vitest";
import { withBasePath } from "@/lib/base-path";

describe("withBasePath", () => {
  it("prefixes public files with the sub-path the site is served from", () => {
    expect(withBasePath("/art/black-square.jpg", "/milostudio/v1")).toBe("/milostudio/v1/art/black-square.jpg");
  });

  it("leaves paths alone when the site sits at the domain root", () => {
    expect(withBasePath("/art/black-square.jpg", "")).toBe("/art/black-square.jpg");
  });

  it("tolerates a trailing slash on the base", () => {
    expect(withBasePath("/art/x.jpg", "/v1/")).toBe("/v1/art/x.jpg");
  });

  it("rejects relative paths, which would resolve against the current page", () => {
    expect(() => withBasePath("art/x.jpg", "/v1")).toThrow();
  });
});
