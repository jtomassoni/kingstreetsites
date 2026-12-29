import type { CompareMode } from "@playground/types";

function sortUnknown(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortUnknown);
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).sort(
      ([a], [b]) => a.localeCompare(b),
    );
    return Object.fromEntries(entries.map(([k, v]) => [k, sortUnknown(v)]));
  }
  return value;
}

export function deepEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(sortUnknown(a)) === JSON.stringify(sortUnknown(b));
}

function asNumberArray(value: unknown): number[] | null {
  if (!Array.isArray(value) || value.some((n) => typeof n !== "number")) {
    return null;
  }
  return value as number[];
}

function normalizeGroups(value: unknown): string[][] | null {
  if (!Array.isArray(value)) return null;
  const groups: string[][] = [];
  for (const group of value) {
    if (!Array.isArray(group) || group.some((item) => typeof item !== "string")) {
      return null;
    }
    groups.push([...(group as string[])].sort());
  }
  groups.sort((a, b) => a.join("\0").localeCompare(b.join("\0")));
  return groups;
}

function normalizeTriplets(value: unknown): number[][] | null {
  if (!Array.isArray(value)) return null;
  const triplets: number[][] = [];
  for (const triplet of value) {
    const nums = asNumberArray(triplet);
    if (!nums || nums.length !== 3) return null;
    triplets.push([...nums].sort((a, b) => a - b));
  }
  triplets.sort((a, b) => a.join(",").localeCompare(b.join(",")));
  return triplets;
}

function normalizeCoords(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  const keys: string[] = [];
  for (const pair of value) {
    const nums = asNumberArray(pair);
    if (!nums || nums.length !== 2) return null;
    keys.push(`${nums[0]},${nums[1]}`);
  }
  return keys.sort();
}

export function compareResult(
  mode: CompareMode,
  actual: unknown,
  expected: unknown,
): boolean {
  switch (mode) {
    case "boolean":
      return actual === expected;
    case "number":
      return actual === expected;
    case "string":
      return actual === expected;
    case "two-sum": {
      const a = asNumberArray(actual);
      const e = asNumberArray(expected);
      if (!a || !e || a.length !== 2 || e.length !== 2) return false;
      return (a[0] === e[0] && a[1] === e[1]) || (a[0] === e[1] && a[1] === e[0]);
    }
    case "groups": {
      const a = normalizeGroups(actual);
      const e = normalizeGroups(expected);
      return Boolean(a && e && deepEqual(a, e));
    }
    case "triplets": {
      const a = normalizeTriplets(actual);
      const e = normalizeTriplets(expected);
      return Boolean(a && e && deepEqual(a, e));
    }
    case "coords": {
      const a = normalizeCoords(actual);
      const e = normalizeCoords(expected);
      return Boolean(a && e && deepEqual(a, e));
    }
    case "deep":
    default:
      return deepEqual(actual, expected);
  }
}
