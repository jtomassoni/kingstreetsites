import { redirect } from "next/navigation";
import { requireHouseholdContext } from "@meals/lib/auth/session";
import { query, queryOne } from "@meals/lib/db";
import { groceryListIdForPlan } from "@meals/lib/grocery/current-week";
import { formatWeekStart, getWeekStart, getWeekTitle } from "@meals/lib/week/dates";
import { GroceryCurrentWeekEmpty } from "@meals/components/grocery/grocery-current-week-empty";

export default async function GroceryIndexPage() {
  const { householdId } = await requireHouseholdContext();
  const weekStart = formatWeekStart(getWeekStart(new Date()));

  const [plan, lists] = await Promise.all([
    queryOne<{ id: string }>`
      SELECT id FROM weekly_plans
      WHERE household_id = ${householdId} AND week_start = ${weekStart}
      LIMIT 1
    `,
    query<{ id: string; status: string; weekly_plan_id: string | null }>`
      SELECT id, status, weekly_plan_id
      FROM grocery_lists
      WHERE household_id = ${householdId}
    `,
  ]);

  const listId = groceryListIdForPlan(
    lists.map((list) => ({
      id: list.id,
      status: list.status,
      weeklyPlanId: list.weekly_plan_id,
    })),
    plan?.id ?? null,
  );

  if (listId) {
    redirect(`/tools/meals/grocery/${listId}`);
  }

  return <GroceryCurrentWeekEmpty weekLabel={getWeekTitle(weekStart)} />;
}
