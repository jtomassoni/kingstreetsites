import { transform } from "sucrase";
import { compareResult } from "@playground/lib/compare";
import { PLAYGROUND_PRELUDE } from "@playground/lib/prelude";
import type { Challenge, RunSummary, TestRunResult } from "@playground/types";

const ENTRY_NAMES = [
  "merge",
  "insert",
  "isValid",
  "dailyTemperatures",
  "exist",
  "groupAnagrams",
  "pacificAtlantic",
  "reverseList",
  "twoSum",
  "threeSum",
  "orangesRotting",
  "cloneGraph",
  "Foo",
  "mergeWindows",
  "insertBlock",
  "isValidTrace",
  "nextSpike",
  "phraseSearch",
  "groupQueries",
  "dualReach",
  "reverseThread",
  "twoChunks",
  "threeCosts",
  "incidentMinutes",
  "Pipeline",
  "cloneAgentGraph",
] as const;

function stripExports(code: string): string {
  return code.replace(/export\s+default\s+/g, "").replace(/export\s+/g, "");
}

export function transpileTs(code: string): string {
  return transform(stripExports(code), {
    transforms: ["typescript"],
  }).code;
}

function clone<T>(value: T): T {
  return value === undefined ? value : (JSON.parse(JSON.stringify(value)) as T);
}

async function runFoo(
  FooClass: new () => {
    first: (printFirst: () => void) => unknown;
    second: (printSecond: () => void) => unknown;
    third: (printThird: () => void) => unknown;
  },
  order: number[],
): Promise<string> {
  const foo = new FooClass();
  const out: string[] = [];
  const jobs: Record<number, () => unknown> = {
    1: () => foo.first(() => out.push("first")),
    2: () => foo.second(() => out.push("second")),
    3: () => foo.third(() => out.push("third")),
  };

  await Promise.all(
    order.map(
      (step) =>
        new Promise<void>((resolve, reject) => {
          setTimeout(() => {
            Promise.resolve()
              .then(() => jobs[step]())
              .then(() => resolve())
              .catch(reject);
          }, 0);
        }),
    ),
  );

  return out.join("");
}

function loadUserModule(code: string): Record<string, unknown> {
  const js = transpileTs(code);
  const assignments = ENTRY_NAMES.map(
    (name) =>
      `try { if (typeof ${name} !== "undefined") bag[${JSON.stringify(name)}] = ${name}; } catch (e) {}`,
  ).join("\n");

  return new Function(
    `${PLAYGROUND_PRELUDE}
${js}
const bag = {
  ListNode,
  GraphNode,
  listFromArray,
  arrayFromList,
  graphFromAdj,
  adjFromGraph,
};
${assignments}
return bag;`,
  )() as Record<string, unknown>;
}

async function invoke(
  challenge: Challenge,
  bag: Record<string, unknown>,
  args: unknown[],
): Promise<unknown> {
  const entry = bag[challenge.entry];
  if (challenge.kind === "class-foo") {
    if (typeof entry !== "function") {
      throw new Error(`Define a class named ${challenge.entry}.`);
    }
    const order = args[0];
    if (!Array.isArray(order)) throw new Error("Foo tests expect an order array.");
    return runFoo(
      entry as new () => {
        first: (printFirst: () => void) => unknown;
        second: (printSecond: () => void) => unknown;
        third: (printThird: () => void) => unknown;
      },
      order as number[],
    );
  }

  if (typeof entry !== "function") {
    throw new Error(`Define a function named ${challenge.entry}.`);
  }

  const fn = entry as (...fnArgs: unknown[]) => unknown;
  const cloned = clone(args);

  if (challenge.kind === "linked-list") {
    const listFromArray = bag.listFromArray as (values: number[]) => unknown;
    const arrayFromList = bag.arrayFromList as (head: unknown) => number[];
    const head = listFromArray((cloned[0] as number[]) ?? []);
    const result = await fn(head);
    return arrayFromList(result);
  }

  if (challenge.kind === "graph") {
    const graphFromAdj = bag.graphFromAdj as (adj: number[][]) => unknown;
    const adjFromGraph = bag.adjFromGraph as (node: unknown) => number[][];
    const node = graphFromAdj((cloned[0] as number[][]) ?? []);
    const result = await fn(node);
    if (node && result === node) {
      throw new Error("Return a deep copy, not the original graph.");
    }
    const adj = adjFromGraph(result);
    return adj.map((neighbors) => [...neighbors].sort((a, b) => a - b));
  }

  return await fn(...cloned);
}

export async function executeChallenge(
  challenge: Challenge,
  code: string,
): Promise<RunSummary> {
  let bag: Record<string, unknown>;
  try {
    bag = loadUserModule(code);
  } catch (err) {
    return {
      passed: 0,
      total: challenge.tests.length,
      results: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }

  const results: TestRunResult[] = [];
  for (const test of challenge.tests) {
    try {
      const actual = await invoke(challenge, bag, test.args);
      const expected =
        challenge.kind === "graph" && Array.isArray(test.expected)
          ? (test.expected as number[][]).map((neighbors) =>
              [...neighbors].sort((a, b) => a - b),
            )
          : test.expected;
      const passed = compareResult(challenge.compare, actual, expected);
      results.push({
        name: test.name,
        passed,
        hidden: Boolean(test.hidden),
        expected: test.hidden ? undefined : expected,
        actual: test.hidden && passed ? undefined : actual,
      });
    } catch (err) {
      results.push({
        name: test.name,
        passed: false,
        hidden: Boolean(test.hidden),
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return {
    passed: results.filter((r) => r.passed).length,
    total: results.length,
    results,
  };
}
