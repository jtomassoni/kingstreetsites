import type { Challenge } from "@playground/types";

export const APPLIED_CHALLENGES: Challenge[] = [
  {
    id: "merge-intervals-ai",
    pairId: "merge-intervals",
    track: "applied",
    number: 1,
    title: "Merge Context Windows",
    pattern: "Sort + greedy scan",
    difficulty: "medium",
    summary: "Collapse overlapping retrieval spans before you spend tokens.",
    prompt:
      "A retriever returns token windows as [start, end] offsets into a document. Overlapping or touching windows should be merged so the model sees one contiguous span. Return the merged windows, sorted by start. Same algorithm as Merge Intervals — the interview follow-up is why you merge before packing a prompt.",
    constraints: ["Windows may arrive unsorted", "Touching endpoints merge"],
    examples: [
      {
        input: "windows = [[0,40],[30,80],[120,150],[200,210]]",
        output: "[[0,80],[120,150],[200,210]]",
        explanation: "The first two retrieval hits overlap, so they become one context span.",
      },
    ],
    starterCode: `function mergeWindows(windows: number[][]): number[][] {
  return windows;
}
`,
    entry: "mergeWindows",
    kind: "function",
    compare: "deep",
    tests: [
      {
        name: "overlap",
        args: [[[0, 40], [30, 80], [120, 150], [200, 210]]],
        expected: [[0, 80], [120, 150], [200, 210]],
      },
      { name: "touching", args: [[[0, 10], [10, 18]]], expected: [[0, 18]] },
      { name: "nested", args: [[[5, 50], [10, 12], [20, 30]]], expected: [[5, 50]] },
    ],
    hints: [
      "Treat each retrieval hit as an interval.",
      "Sort by start offset, then fold overlaps.",
      "In a real pipeline this also de-dupes tokens before you count context budget.",
    ],
    interviewNotes:
      "Same O(n log n) merge. The AI angle: unmerged windows waste context, double-count citations, and make evals noisy. Mention you would keep source ids on the side if citations must stay distinct.",
    solutions: [
      {
        label: "Greedy merge",
        approach: "Sort windows, then extend the last span whenever the next hit overlaps.",
        time: "O(n log n)",
        space: "O(n)",
        code: `function mergeWindows(windows: number[][]): number[][] {
  if (!windows.length) return [];
  windows.sort((a, b) => a[0] - b[0]);
  const result = [windows[0].slice()];
  for (let i = 1; i < windows.length; i++) {
    const last = result[result.length - 1];
    if (windows[i][0] <= last[1]) last[1] = Math.max(last[1], windows[i][1]);
    else result.push(windows[i].slice());
  }
  return result;
}`,
      },
    ],
  },
  {
    id: "insert-interval-ai",
    pairId: "insert-interval",
    track: "applied",
    number: 2,
    title: "Insert Calendar Block",
    pattern: "One-pass merge",
    difficulty: "medium",
    summary: "Drop a new busy block into an agent's already-packed day.",
    prompt:
      "An agent calendar is a sorted list of non-overlapping busy blocks. Insert a new block and merge any collisions so the calendar stays disjoint. This is Insert Interval with a scheduling story: tool runs, human reviews, and model jobs cannot occupy the same minutes.",
    constraints: ["calendar is sorted by start", "blocks are currently disjoint"],
    examples: [
      {
        input: "calendar = [[9,10],[13,15]], block = [10,14]",
        output: "[[9,15]]",
      },
    ],
    starterCode: `function insertBlock(calendar: number[][], block: number[]): number[][] {
  return calendar;
}
`,
    entry: "insertBlock",
    kind: "function",
    compare: "deep",
    tests: [
      {
        name: "merge middle",
        args: [[[9, 10], [13, 15]], [10, 14]],
        expected: [[9, 15]],
      },
      {
        name: "no overlap",
        args: [[[9, 10], [13, 15]], [11, 12]],
        expected: [[9, 10], [11, 12], [13, 15]],
      },
      { name: "empty day", args: [[], [8, 9]], expected: [[8, 9]] },
    ],
    hints: [
      "Copy blocks that finish before the new one starts.",
      "Swallow every block that starts before the new one ends.",
      "Then copy the untouched tail.",
    ],
    interviewNotes:
      "O(n) because the calendar is already sorted. Follow-up: if many agents write the calendar, you need a lock or a compare-and-swap around this insert.",
    solutions: [
      {
        label: "Linear insert",
        approach: "Left copy, merge collisions into block, right copy.",
        time: "O(n)",
        space: "O(n)",
        code: `function insertBlock(calendar: number[][], block: number[]): number[][] {
  const result: number[][] = [];
  let i = 0;
  while (i < calendar.length && calendar[i][1] < block[0]) result.push(calendar[i++]);
  while (i < calendar.length && calendar[i][0] <= block[1]) {
    block[0] = Math.min(block[0], calendar[i][0]);
    block[1] = Math.max(block[1], calendar[i][1]);
    i++;
  }
  result.push(block);
  while (i < calendar.length) result.push(calendar[i++]);
  return result;
}`,
      },
    ],
  },
  {
    id: "valid-parentheses-ai",
    pairId: "valid-parentheses",
    track: "applied",
    number: 3,
    title: "Valid Tool Trace",
    pattern: "Stack",
    difficulty: "easy",
    summary: "Check that nested tool calls in a model trace close correctly.",
    prompt:
      "A model emits a trace using only the characters ()[]{}. Parentheses are tool calls, brackets are retrieval spans, braces are JSON argument objects. Return true if every opener closes with the same type in the right order. This is Valid Parentheses: malformed traces should never reach the tool runner.",
    constraints: ["Trace contains only ()[]{}"],
    examples: [
      { input: 'trace = "([])"', output: "true" },
      { input: 'trace = "([)]"', output: "false" },
    ],
    starterCode: `function isValidTrace(trace: string): boolean {
  return false;
}
`,
    entry: "isValidTrace",
    kind: "function",
    compare: "boolean",
    tests: [
      { name: "nested tools", args: ["([])"], expected: true },
      { name: "cross close", args: ["([)]"], expected: false },
      { name: "sequence", args: ["()[]{}"], expected: true },
      { name: "unclosed", args: ["({[]}"], expected: false, hidden: true },
    ],
    hints: [
      "The most recent unmatched opener is the only legal match.",
      "Reject as soon as a closer disagrees.",
      "Leftover openers mean the model never finished a call.",
    ],
    interviewNotes:
      "Same stack, O(n). In production you would parse a real schema, but the failure mode is identical: nested structure must close in order before you execute side effects.",
    solutions: [
      {
        label: "Stack",
        approach: "Push openers, pop on closers, require an empty stack at the end.",
        time: "O(n)",
        space: "O(n)",
        code: `function isValidTrace(trace: string): boolean {
  const match: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const stack: string[] = [];
  for (const char of trace) {
    if (char in match) {
      if (stack.pop() !== match[char]) return false;
    } else stack.push(char);
  }
  return stack.length === 0;
}`,
      },
    ],
  },
  {
    id: "daily-temperatures-ai",
    pairId: "daily-temperatures",
    track: "applied",
    number: 4,
    title: "Next Latency Spike",
    pattern: "Monotonic stack",
    difficulty: "medium",
    summary: "For each request, how many later calls until latency gets worse.",
    prompt:
      "You log p95 latency for a sequence of model calls. For each call, return how many later calls you wait until latency is strictly higher. If it never gets worse, write 0. Same monotonic-stack pattern as Daily Temperatures — useful when you want the next regression, not just the max.",
    constraints: ["1 <= latencies.length <= 10^5"],
    examples: [
      {
        input: "latencies = [120,130,125,140]",
        output: "[1,2,1,0]",
      },
    ],
    starterCode: `function nextSpike(latencies: number[]): number[] {
  return latencies.map(() => 0);
}
`,
    entry: "nextSpike",
    kind: "function",
    compare: "deep",
    tests: [
      { name: "mixed", args: [[120, 130, 125, 140]], expected: [1, 2, 1, 0] },
      { name: "rising", args: [[10, 20, 30]], expected: [1, 1, 0] },
      { name: "falling", args: [[9, 8, 7]], expected: [0, 0, 0] },
    ],
    hints: [
      "Each unresolved call is waiting for a strictly worse latency.",
      "Keep those calls on a decreasing stack of indices.",
      "When a spike arrives, resolve every waiting call it beats.",
    ],
    interviewNotes:
      "O(n) with a stack. Follow-up: in a live dashboard you would keep the stack across streaming points instead of recomputing the whole series.",
    solutions: [
      {
        label: "Monotonic stack",
        approach: "Resolve waiting indices as soon as a higher latency appears.",
        time: "O(n)",
        space: "O(n)",
        code: `function nextSpike(latencies: number[]): number[] {
  const answer = Array(latencies.length).fill(0);
  const stack: number[] = [];
  for (let i = 0; i < latencies.length; i++) {
    while (stack.length && latencies[i] > latencies[stack[stack.length - 1]]) {
      const prev = stack.pop()!;
      answer[prev] = i - prev;
    }
    stack.push(i);
  }
  return answer;
}`,
      },
    ],
  },
  {
    id: "word-search-ai",
    pairId: "word-search",
    track: "applied",
    number: 5,
    title: "Phrase Search in OCR Grid",
    pattern: "Grid DFS + backtracking",
    difficulty: "medium",
    summary: "Find a banned or required phrase in a noisy character grid.",
    prompt:
      "An OCR pass leaves a character grid from a screenshot. Return true if phrase can be traced through 4-directionally adjacent cells without reusing a cell. Same search as Word Search — the applied point is that UI agents and eval harnesses often have to find strings in messy visual layouts.",
    constraints: ["Grid is small", "phrase length is modest"],
    examples: [
      {
        input: 'grid letters spell SEE across neighbors',
        output: "true",
      },
    ],
    starterCode: `function phraseSearch(board: string[][], phrase: string): boolean {
  return false;
}
`,
    entry: "phraseSearch",
    kind: "function",
    compare: "boolean",
    tests: [
      {
        name: "found",
        args: [
          [
            ["A", "B", "C", "E"],
            ["S", "F", "C", "S"],
            ["A", "D", "E", "E"],
          ],
          "SEE",
        ],
        expected: true,
      },
      {
        name: "blocked reuse",
        args: [
          [
            ["A", "B", "C", "E"],
            ["S", "F", "C", "S"],
            ["A", "D", "E", "E"],
          ],
          "ABCB",
        ],
        expected: false,
      },
      {
        name: "missing",
        args: [[["A", "A"], ["A", "A"]], "AAAAB"],
        expected: false,
      },
    ],
    hints: [
      "Start DFS only where the first character matches, if you want a small win.",
      "Mark the cell used, search, then restore it.",
      "A letter-count precheck can skip impossible phrases.",
    ],
    interviewNotes:
      "Exponential in phrase length, same as Word Search. Follow-up: if this runs on every screenshot in an agent loop, cache failures and cap phrase length.",
    solutions: [
      {
        label: "DFS backtracking",
        approach: "Walk neighbors, mark visited in place, restore on the way back.",
        time: "O(mn * 4^L)",
        space: "O(L)",
        code: `function phraseSearch(board: string[][], phrase: string): boolean {
  const rows = board.length;
  const cols = board[0].length;
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const dfs = (r: number, c: number, i: number): boolean => {
    if (i === phrase.length) return true;
    if (r < 0 || c < 0 || r >= rows || c >= cols || board[r][c] !== phrase[i]) return false;
    const temp = board[r][c];
    board[r][c] = "#";
    for (const [dr, dc] of dirs) {
      if (dfs(r + dr, c + dc, i + 1)) {
        board[r][c] = temp;
        return true;
      }
    }
    board[r][c] = temp;
    return false;
  };
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) if (dfs(r, c, 0)) return true;
  }
  return false;
}`,
      },
    ],
  },
  {
    id: "group-anagrams-ai",
    pairId: "group-anagrams",
    track: "applied",
    number: 6,
    title: "Group Equivalent Queries",
    pattern: "Hash by canonical key",
    difficulty: "medium",
    summary: "Bucket user queries that are the same after ignoring order.",
    prompt:
      "Support logs store raw queries. Two queries are equivalent if they contain the same letters with the same counts — a cheap stand-in for 'same tokens, different order' before you spend an embedding call. Group equivalent queries. Return groups in any order.",
    constraints: ["lowercase letters", "grouping must keep original strings"],
    examples: [
      {
        input: 'queries = ["eat","tea","tan","ate","nat","bat"]',
        output: "same groups as Group Anagrams",
      },
    ],
    starterCode: `function groupQueries(queries: string[]): string[][] {
  return [];
}
`,
    entry: "groupQueries",
    kind: "function",
    compare: "groups",
    tests: [
      {
        name: "classic groups",
        args: [["eat", "tea", "tan", "ate", "nat", "bat"]],
        expected: [["bat"], ["nat", "tan"], ["ate", "eat", "tea"]],
      },
      { name: "repeats", args: [["ab", "ba", "ab"]], expected: [["ab", "ba", "ab"]] },
    ],
    hints: [
      "Canonicalize each query before hashing.",
      "Letter counts beat sorting if queries get long.",
      "In a real system you might canonicalize tokens instead of letters.",
    ],
    interviewNotes:
      "O(n k) with counts. Follow-up: this is a pre-embedding cache key. Semantic grouping would use vectors, but exact canonical keys are cheaper and deterministic.",
    solutions: [
      {
        label: "Count key",
        approach: "Hash each query by its 26 letter counts.",
        time: "O(n k)",
        space: "O(n k)",
        code: `function groupQueries(queries: string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const query of queries) {
    const counts = Array(26).fill(0);
    for (const char of query) counts[char.charCodeAt(0) - 97]++;
    const key = counts.join("#");
    const list = groups.get(key) ?? [];
    list.push(query);
    groups.set(key, list);
  }
  return [...groups.values()];
}`,
      },
    ],
  },
  {
    id: "pacific-atlantic-ai",
    pairId: "pacific-atlantic",
    track: "applied",
    number: 7,
    title: "Dual-Sink Document Flow",
    pattern: "Reverse graph search",
    difficulty: "medium",
    summary: "Find cells that can reach both the public index and the eval store.",
    prompt:
      "A document grid stores trust scores. A value can flow to a 4-neighbor with equal or lower score. The public search index touches the top and left edges. The private eval store touches the bottom and right. Return coordinates that can reach both sinks — documents that can leak into evals and still be publicly indexed. Same reverse-flood as Pacific Atlantic.",
    constraints: ["Grid is rectangular"],
    examples: [
      { input: "single cell [[1]]", output: "[[0,0]]" },
    ],
    starterCode: `function dualReach(scores: number[][]): number[][] {
  return [];
}
`,
    entry: "dualReach",
    kind: "function",
    compare: "coords",
    tests: [
      {
        name: "classic island",
        args: [
          [
            [1, 2, 2, 3, 5],
            [3, 2, 3, 4, 4],
            [2, 4, 5, 3, 1],
            [6, 7, 1, 4, 5],
            [5, 1, 1, 2, 4],
          ],
        ],
        expected: [
          [0, 4],
          [1, 3],
          [1, 4],
          [2, 2],
          [3, 0],
          [3, 1],
          [4, 0],
        ],
      },
      { name: "single", args: [[[1]]], expected: [[0, 0]] },
    ],
    hints: [
      "Do not search outward from every document.",
      "Start at each sink and walk to equal or higher scores.",
      "Intersect the two reachable sets.",
    ],
    interviewNotes:
      "O(mn) reverse search. Follow-up: this is a data-flow question. If a cell can reach both sinks, it needs a policy check before indexing.",
    solutions: [
      {
        label: "Reverse DFS",
        approach: "Flood inland from each sink, then collect the intersection.",
        time: "O(mn)",
        space: "O(mn)",
        code: `function dualReach(scores: number[][]): number[][] {
  const rows = scores.length;
  const cols = scores[0].length;
  const pub = Array.from({ length: rows }, () => Array(cols).fill(false));
  const priv = Array.from({ length: rows }, () => Array(cols).fill(false));
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const dfs = (r: number, c: number, seen: boolean[][], prev: number) => {
    if (r < 0 || c < 0 || r >= rows || c >= cols || seen[r][c] || scores[r][c] < prev) return;
    seen[r][c] = true;
    for (const [dr, dc] of dirs) dfs(r + dr, c + dc, seen, scores[r][c]);
  };
  for (let r = 0; r < rows; r++) {
    dfs(r, 0, pub, -Infinity);
    dfs(r, cols - 1, priv, -Infinity);
  }
  for (let c = 0; c < cols; c++) {
    dfs(0, c, pub, -Infinity);
    dfs(rows - 1, c, priv, -Infinity);
  }
  const result: number[][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) if (pub[r][c] && priv[r][c]) result.push([r, c]);
  }
  return result;
}`,
      },
    ],
  },
  {
    id: "reverse-linked-list-ai",
    pairId: "reverse-linked-list",
    track: "applied",
    number: 8,
    title: "Reverse Conversation Chain",
    pattern: "Pointer rewrite",
    difficulty: "easy",
    summary: "Flip a singly linked thread so the newest turn is first.",
    prompt:
      "A conversation is stored as a singly linked list of turn ids, oldest first. Reverse it so a summarizer can walk newest-first without allocating a second structure. The runner uses arrays at the boundary and ListNode inside your function.",
    constraints: ["Do this in place if you can"],
    examples: [
      { input: "turns = [1,2,3,4,5]", output: "[5,4,3,2,1]" },
    ],
    starterCode: `function reverseThread(head: ListNode | null): ListNode | null {
  return head;
}
`,
    entry: "reverseThread",
    kind: "linked-list",
    compare: "deep",
    tests: [
      { name: "thread", args: [[1, 2, 3, 4, 5]], expected: [5, 4, 3, 2, 1] },
      { name: "empty", args: [[]], expected: [] },
      { name: "one turn", args: [[9]], expected: [9] },
    ],
    hints: [
      "Keep the previous node as you walk.",
      "Save next before you rewrite curr.next.",
      "Return prev when curr falls off the end.",
    ],
    interviewNotes:
      "O(n) time, O(1) space. Follow-up: if turns are also stored in an array for the UI, say why the linked reverse still matters for streaming append-only logs.",
    solutions: [
      {
        label: "Iterative reverse",
        approach: "Rewrite next pointers while walking the thread once.",
        time: "O(n)",
        space: "O(1)",
        code: `function reverseThread(head: ListNode | null): ListNode | null {
  let prev: ListNode | null = null;
  let curr = head;
  while (curr) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }
  return prev;
}`,
      },
    ],
  },
  {
    id: "two-sum-ai",
    pairId: "two-sum",
    track: "applied",
    number: 9,
    title: "Two Chunks Hit Budget",
    pattern: "Hash map complement",
    difficulty: "easy",
    summary: "Pick two retrieved chunks whose token counts fill the budget.",
    prompt:
      "Each retrieved chunk has a token count. Find two distinct chunks whose counts add up to the remaining context budget. Return their indices. Exactly one pair works. Order does not matter. Same complement-map idea as Two Sum — this is the tiny version of packing a prompt.",
    constraints: ["Exactly one solution"],
    examples: [
      { input: "counts = [200,700,110,150], budget = 900", output: "[0,1]" },
    ],
    starterCode: `function twoChunks(counts: number[], budget: number): number[] {
  return [];
}
`,
    entry: "twoChunks",
    kind: "function",
    compare: "two-sum",
    tests: [
      { name: "front", args: [[200, 700, 110, 150], 900], expected: [0, 1] },
      { name: "later pair", args: [[300, 200, 400], 600], expected: [1, 2] },
      { name: "twins", args: [[450, 450], 900], expected: [0, 1] },
    ],
    hints: [
      "The partner size is budget - current.",
      "Remember sizes you have already passed.",
      "Check before you insert, so you do not pair a chunk with itself.",
    ],
    interviewNotes:
      "O(n) map. Follow-up: real packing is closer to knapsack or greedy by score/token. Two Sum is the warm-up that shows you reach for a complement index.",
    solutions: [
      {
        label: "Complement map",
        approach: "Scan once, looking up the remaining budget in a map of seen counts.",
        time: "O(n)",
        space: "O(n)",
        code: `function twoChunks(counts: number[], budget: number): number[] {
  const seen = new Map<number, number>();
  for (let i = 0; i < counts.length; i++) {
    const need = budget - counts[i];
    if (seen.has(need)) return [seen.get(need)!, i];
    seen.set(counts[i], i);
  }
  return [];
}`,
      },
    ],
  },
  {
    id: "three-sum-ai",
    pairId: "three-sum",
    track: "applied",
    number: 10,
    title: "Three Costs Net Zero",
    pattern: "Sort + two pointers",
    difficulty: "medium",
    summary: "Find unique triples of ledger deltas that cancel out.",
    prompt:
      "A workflow ledger records signed cost deltas in cents: model spend, cache savings, human review. Return every unique triple of deltas that nets to 0. Same 3Sum pattern — useful when you reconcile a batch and want combinations that cancel, without reporting the same triple twice.",
    constraints: ["Report unique value triples"],
    examples: [
      {
        input: "deltas = [-1,0,1,2,-1,-4]",
        output: "[[-1,-1,2],[-1,0,1]]",
      },
    ],
    starterCode: `function threeCosts(deltas: number[]): number[][] {
  return [];
}
`,
    entry: "threeCosts",
    kind: "function",
    compare: "triplets",
    tests: [
      {
        name: "classic",
        args: [[-1, 0, 1, 2, -1, -4]],
        expected: [
          [-1, -1, 2],
          [-1, 0, 1],
        ],
      },
      { name: "none", args: [[1, 2, -2]], expected: [] },
      { name: "zeros", args: [[0, 0, 0, 0]], expected: [[0, 0, 0]] },
    ],
    hints: [
      "Sort so duplicate deltas sit together.",
      "Fix one cost, then two-pointer the rest toward zero.",
      "Skip repeated values after a hit.",
    ],
    interviewNotes:
      "O(n^2). Follow-up: if this is a live ledger, you would also key triples by job id, not just amounts.",
    solutions: [
      {
        label: "Sort + two pointers",
        approach: "Fix the left value and close the remaining pair from both ends.",
        time: "O(n^2)",
        space: "O(1) extra besides output",
        code: `function threeCosts(deltas: number[]): number[][] {
  deltas.sort((a, b) => a - b);
  const result: number[][] = [];
  for (let i = 0; i < deltas.length - 2; i++) {
    if (i > 0 && deltas[i] === deltas[i - 1]) continue;
    let left = i + 1;
    let right = deltas.length - 1;
    while (left < right) {
      const sum = deltas[i] + deltas[left] + deltas[right];
      if (sum === 0) {
        result.push([deltas[i], deltas[left], deltas[right]]);
        while (left < right && deltas[left] === deltas[left + 1]) left++;
        while (left < right && deltas[right] === deltas[right - 1]) right--;
        left++;
        right--;
      } else if (sum < 0) left++;
      else right--;
    }
  }
  return result;
}`,
      },
    ],
  },
  {
    id: "rotting-oranges-ai",
    pairId: "rotting-oranges",
    track: "applied",
    number: 11,
    title: "Incident Spread",
    pattern: "Multi-source BFS",
    difficulty: "medium",
    summary: "Minutes until a bad deploy contaminates every reachable service.",
    prompt:
      "A service grid uses 0 for empty, 1 for healthy, 2 for already failing. Each minute, a healthy service adjacent to a failing one fails too. Return minutes until every healthy service has failed, or -1 if some healthy service is unreachable. Same multi-source BFS as Rotting Oranges — this is blast-radius timing.",
    constraints: ["Small grid"],
    examples: [
      { input: "grid = [[2,1,1],[1,1,0],[0,1,1]]", output: "4" },
    ],
    starterCode: `function incidentMinutes(grid: number[][]): number {
  return 0;
}
`,
    entry: "incidentMinutes",
    kind: "function",
    compare: "number",
    tests: [
      { name: "spreads", args: [[[2, 1, 1], [1, 1, 0], [0, 1, 1]]], expected: 4 },
      { name: "cut off", args: [[[2, 1, 1], [0, 1, 1], [1, 0, 1]]], expected: -1 },
      { name: "already failed", args: [[[0, 2]]], expected: 0 },
    ],
    hints: [
      "Every initial failure is a BFS source.",
      "One BFS layer is one minute.",
      "If healthy services remain, the incident cannot finish.",
    ],
    interviewNotes:
      "O(RC). Follow-up: real incidents are graphs, not grids, but multi-source BFS is still the right model for simultaneous blast radius.",
    solutions: [
      {
        label: "Multi-source BFS",
        approach: "Queue every failing service and contaminate neighbors in waves.",
        time: "O(RC)",
        space: "O(RC)",
        code: `function incidentMinutes(grid: number[][]): number {
  const rows = grid.length;
  const cols = grid[0].length;
  const queue: [number, number][] = [];
  let healthy = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 2) queue.push([r, c]);
      if (grid[r][c] === 1) healthy++;
    }
  }
  if (healthy === 0) return 0;
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  let minutes = 0;
  while (queue.length && healthy > 0) {
    minutes++;
    const size = queue.length;
    for (let i = 0; i < size; i++) {
      const [r, c] = queue.shift()!;
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || grid[nr][nc] !== 1) continue;
        grid[nr][nc] = 2;
        healthy--;
        queue.push([nr, nc]);
      }
    }
  }
  return healthy === 0 ? minutes : -1;
}`,
      },
    ],
  },
  {
    id: "print-in-order-ai",
    pairId: "print-in-order",
    track: "applied",
    number: 12,
    title: "Pipeline in Order",
    pattern: "Concurrency signaling",
    difficulty: "easy",
    summary: "Force retrieve → generate → cite, even if stages start out of order.",
    prompt:
      "Implement class Pipeline with first, second, and third. They stand for retrieve, generate, and cite. Three async workers may start in any order. The printed output must always be firstsecondthird. Same gate pattern as Print in Order — agent pipelines fail when a later stage runs on missing context.",
    constraints: ["Workers may start in any order"],
    examples: [
      { input: "start order = [3,1,2]", output: '"firstsecondthird"' },
    ],
    starterCode: `class Pipeline {
  constructor() {}

  first(printFirst: () => void): void {
    printFirst();
  }

  async second(printSecond: () => void): Promise<void> {
    printSecond();
  }

  async third(printThird: () => void): Promise<void> {
    printThird();
  }
}
`,
    entry: "Pipeline",
    kind: "class-foo",
    compare: "string",
    tests: [
      { name: "in order", args: [[1, 2, 3]], expected: "firstsecondthird" },
      { name: "cite early", args: [[3, 1, 2]], expected: "firstsecondthird" },
      { name: "generate first", args: [[2, 1, 3]], expected: "firstsecondthird" },
    ],
    hints: [
      "Generate must wait for retrieve.",
      "Cite must wait for generate.",
      "Resolve a Promise gate at the end of each stage.",
    ],
    interviewNotes:
      "The AI follow-up is idempotency and timeouts: waiting forever on a stuck retrieve is its own incident. Mention a deadline if they ask how this ships.",
    solutions: [
      {
        label: "Promise gates",
        approach: "Each stage releases the next waiter after it prints.",
        time: "O(1) extra besides waiting",
        space: "O(1)",
        code: `class Pipeline {
  private firstDone: Promise<void>;
  private secondDone: Promise<void>;
  private releaseFirst!: () => void;
  private releaseSecond!: () => void;

  constructor() {
    this.firstDone = new Promise((resolve) => {
      this.releaseFirst = resolve;
    });
    this.secondDone = new Promise((resolve) => {
      this.releaseSecond = resolve;
    });
  }

  first(printFirst: () => void): void {
    printFirst();
    this.releaseFirst();
  }

  async second(printSecond: () => void): Promise<void> {
    await this.firstDone;
    printSecond();
    this.releaseSecond();
  }

  async third(printThird: () => void): Promise<void> {
    await this.secondDone;
    printThird();
  }
}`,
      },
    ],
  },
  {
    id: "clone-graph-ai",
    pairId: "clone-graph",
    track: "applied",
    number: 13,
    title: "Clone Agent Graph",
    pattern: "Graph copy + visited map",
    difficulty: "medium",
    summary: "Deep-copy a tool/memory graph before a speculative run.",
    prompt:
      "An agent memory is a connected undirected graph of nodes. Before a speculative tool run, clone the graph so the trial cannot mutate live memory. Return the clone of the given node. Cycles are normal. The runner builds GraphNode objects from an adjacency list. Neighbor order is ignored when checking.",
    constraints: ["Graph may contain cycles"],
    examples: [
      { input: "adjList = [[2,4],[1,3],[2,4],[1,3]]", output: "same structure, new nodes" },
    ],
    starterCode: `function cloneAgentGraph(node: GraphNode | null): GraphNode | null {
  return node;
}
`,
    entry: "cloneAgentGraph",
    kind: "graph",
    compare: "deep",
    tests: [
      {
        name: "square",
        args: [[[2, 4], [1, 3], [2, 4], [1, 3]]],
        expected: [[2, 4], [1, 3], [2, 4], [1, 3]],
      },
      { name: "single", args: [[[]]], expected: [[]] },
      { name: "empty", args: [[]], expected: [] },
    ],
    hints: [
      "If you recurse without a map, cycles never terminate.",
      "Store original → clone before walking neighbors.",
      "Returning the original node is not a deep copy — the tests serialize structure, but your clone must still allocate new nodes.",
    ],
    interviewNotes:
      "O(N + E). Follow-up: a real agent clone also copies payloads, tool handles, and pending promises. The map is still the cycle guard. Returning the original graph would pass a structure-only check, so talk through identity vs shape in the interview.",
    solutions: [
      {
        label: "DFS + map",
        approach: "Allocate each clone once, then attach cloned neighbors.",
        time: "O(N + E)",
        space: "O(N)",
        code: `function cloneAgentGraph(node: GraphNode | null): GraphNode | null {
  if (!node) return null;
  const clones = new Map<GraphNode, GraphNode>();
  const dfs = (curr: GraphNode): GraphNode => {
    const existing = clones.get(curr);
    if (existing) return existing;
    const copy = new GraphNode(curr.val);
    clones.set(curr, copy);
    for (const neighbor of curr.neighbors) copy.neighbors.push(dfs(neighbor));
    return copy;
  };
  return dfs(node);
}`,
      },
    ],
  },
];
