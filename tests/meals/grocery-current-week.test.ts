import { describe, expect, it } from "vitest";
import { groceryListIdForPlan } from "@meals/lib/grocery/current-week";

describe("groceryListIdForPlan", () => {
  const lists = [
    { id: "nov", status: "active", weeklyPlanId: "plan-nov" },
    { id: "oct", status: "active", weeklyPlanId: "plan-oct" },
    { id: "now", status: "active", weeklyPlanId: "plan-now" },
  ];

  it("uses the list for the requested week, not the newest list", () => {
    expect(groceryListIdForPlan(lists, "plan-now")).toBe("now");
  });

  it("returns null when that week has no list", () => {
    expect(groceryListIdForPlan(lists, "plan-missing")).toBeNull();
    expect(groceryListIdForPlan(lists, null)).toBeNull();
  });

  it("prefers the active list when a week has more than one", () => {
    expect(
      groceryListIdForPlan(
        [
          { id: "old", status: "archived", weeklyPlanId: "plan-now" },
          { id: "live", status: "active", weeklyPlanId: "plan-now" },
        ],
        "plan-now",
      ),
    ).toBe("live");
  });
});
