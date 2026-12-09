export type GroceryListRef = {
  id: string;
  status: string;
  weeklyPlanId: string | null;
};

/**
 * The grocery screen follows one week — the week on the board —
 * not whichever list was generated most recently.
 */
export function groceryListIdForPlan(
  lists: GroceryListRef[],
  planId: string | null,
): string | null {
  if (!planId) return null;
  const matches = lists.filter((list) => list.weeklyPlanId === planId);
  const active = matches.find((list) => list.status === "active");
  return (active ?? matches[0])?.id ?? null;
}
