import assert from "node:assert/strict";
import { describe, it } from "vitest";
import { CHALLENGES, getChallenge, pairFor } from "@playground/content";
import { compareResult } from "@playground/lib/compare";
import { executeChallenge } from "@playground/lib/execute";

describe("playground catalog", () => {
  it("ships 13 classic and 13 applied challenges", () => {
    assert.equal(CHALLENGES.length, 26);
    assert.equal(CHALLENGES.filter((c) => c.track === "classic").length, 13);
    assert.equal(CHALLENGES.filter((c) => c.track === "applied").length, 13);
  });

  it("pairs every classic problem with an AI/workflow twin", () => {
    for (const challenge of CHALLENGES.filter((c) => c.track === "classic")) {
      const pair = pairFor(challenge);
      assert.ok(pair, `missing pair for ${challenge.id}`);
      assert.equal(pair?.track, "applied");
      assert.equal(pair?.pairId, challenge.pairId);
    }
  });
});

describe("compare helpers", () => {
  it("accepts two-sum indices in either order", () => {
    assert.equal(compareResult("two-sum", [1, 0], [0, 1]), true);
  });

  it("ignores group and triplet order", () => {
    assert.equal(
      compareResult("groups", [["tea", "eat"], ["bat"]], [["bat"], ["eat", "tea"]]),
      true,
    );
    assert.equal(
      compareResult("triplets", [[1, -1, 0]], [[-1, 0, 1]]),
      true,
    );
  });
});

describe("reference solutions", () => {
  for (const challenge of CHALLENGES) {
    it(`${challenge.id} reference solution passes`, async () => {
      const loaded = getChallenge(challenge.id);
      assert.ok(loaded);
      const result = await executeChallenge(
        challenge,
        challenge.solutions[0]!.code,
      );
      assert.equal(
        result.error,
        undefined,
        result.error ?? `${challenge.id} failed to execute`,
      );
      const failed = result.results.filter((item) => !item.passed);
      assert.equal(
        failed.length,
        0,
        `${challenge.id} failed: ${JSON.stringify(failed)}`,
      );
    });
  }
});
