import { describe, expect, it } from "vitest";
import { exploreActions, getExplore, getExploreUi, isBlockComplete } from "@/lib/explore-store";
import { FIND_COUNT } from "@/game/world";

describe("explore store", () => {
  it("does not replay a door trigger once the HUD has acted on it", () => {
    exploreActions.enter();
    exploreActions.use("storefront");
    const t = getExploreUi().trigger;
    expect(t?.id).toBe("storefront");
    exploreActions.consumeTrigger(t!.nonce);
    expect(getExploreUi().trigger).toBeNull();
  });

  it("ignores a stale consume for an older trigger", () => {
    exploreActions.use("cat");
    const first = getExploreUi().trigger!.nonce;
    exploreActions.use("menu");
    exploreActions.consumeTrigger(first);
    expect(getExploreUi().trigger?.id).toBe("menu");
  });

  it("uses the pending thing on arrival after a click-walk", () => {
    exploreActions.walkTo({ x: 6, z: 0.7 }, "cat");
    exploreActions.arrived();
    expect(getExplore().target).toBeNull();
    expect(getExploreUi().trigger?.id).toBe("cat");
  });

  it("clears movement when leaving walk mode", () => {
    exploreActions.setKeys({ x: 1, z: 0 });
    exploreActions.exit();
    expect(getExploreUi().active).toBe(false);
    expect(getExplore().keys).toEqual({ x: 0, z: 0 });
  });

  it("counts finds without duplicates", () => {
    exploreActions.markFound("cat");
    exploreActions.markFound("cat");
    expect(getExploreUi().found.filter((f) => f === "cat")).toHaveLength(1);
    expect(isBlockComplete(Array.from({ length: FIND_COUNT }, (_, i) => `f${i}`))).toBe(true);
  });
});
