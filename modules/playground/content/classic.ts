import type { Challenge } from "@playground/types";

export const CLASSIC_CHALLENGES: Challenge[] = [
  {
    id: "merge-intervals",
    pairId: "merge-intervals",
    track: "classic",
    number: 1,
    title: "Merge Intervals",
    pattern: "Sort + greedy scan",
    difficulty: "medium",
    summary: "Combine overlapping ranges into a covering set.",
    prompt:
      "Given an array of intervals where intervals[i] = [start, end], merge all overlapping intervals and return the non-overlapping intervals that cover the input. Touching endpoints count as overlapping.",
    constraints: [
      "1 <= intervals.length <= 10^4",
      "intervals[i].length == 2",
      "0 <= start <= end <= 10^4",
    ],
    examples: [
      {
        input: "intervals = [[1,3],[2,6],[8,10],[15,18]]",
        output: "[[1,6],[8,10],[15,18]]",
        explanation: "[1,3] and [2,6] overlap, so they become [1,6].",
      },
      {
        input: "intervals = [[1,4],[4,5]]",
        output: "[[1,5]]",
      },
    ],
    starterCode: `function merge(intervals: number[][]): number[][] {
  // Sort, then fold each interval into the last kept range.
  return intervals;
}
`,
    entry: "merge",
    kind: "function",
    compare: "deep",
    tests: [
      {
        name: "example overlap",
        args: [[[1, 3], [2, 6], [8, 10], [15, 18]]],
        expected: [[1, 6], [8, 10], [15, 18]],
      },
      { name: "touching", args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { name: "unsorted", args: [[[4, 7], [1, 4]]], expected: [[1, 7]] },
      { name: "contained", args: [[[1, 10], [2, 3], [4, 8]]], expected: [[1, 10]] },
      { name: "single", args: [[[5, 5]]], expected: [[5, 5]], hidden: true },
    ],
    hints: [
      "If the list is unsorted, overlapping ranges may not sit next to each other.",
      "After sorting by start, you only need to compare against the last merged interval.",
      "If the next start is <= the current end, extend the end with max().",
    ],
    interviewNotes:
      "Say the sort out loud: O(n log n) dominates. The linear pass is O(n). Space is O(n) for the output. Brute force re-scans after every merge and can go quadratic or worse.",
    solutions: [
      {
        label: "Optimal greedy",
        approach:
          "Sort by start. Keep a result list. Merge into the last interval when ranges overlap; otherwise append.",
        time: "O(n log n)",
        space: "O(n)",
        code: `function merge(intervals: number[][]): number[][] {
  intervals.sort((a, b) => a[0] - b[0]);
  const result = [intervals[0].slice()];
  for (let i = 1; i < intervals.length; i++) {
    const [start, end] = intervals[i];
    const last = result[result.length - 1];
    if (start <= last[1]) last[1] = Math.max(last[1], end);
    else result.push([start, end]);
  }
  return result;
}`,
      },
    ],
  },
  {
    id: "insert-interval",
    pairId: "insert-interval",
    track: "classic",
    number: 2,
    title: "Insert Interval",
    pattern: "One-pass merge",
    difficulty: "medium",
    summary: "Insert one range into a sorted, disjoint list.",
    prompt:
      "You are given a sorted array of non-overlapping intervals and a newInterval. Insert newInterval so the result stays sorted and non-overlapping, merging when needed. Return a new array.",
    constraints: [
      "0 <= intervals.length <= 10^4",
      "intervals is sorted by start and already disjoint",
    ],
    examples: [
      {
        input: "intervals = [[1,3],[6,9]], newInterval = [2,5]",
        output: "[[1,5],[6,9]]",
      },
      {
        input: "intervals = [[1,2],[3,5],[6,7],[8,10],[12,16]], newInterval = [4,8]",
        output: "[[1,2],[3,10],[12,16]]",
      },
    ],
    starterCode: `function insert(intervals: number[][], newInterval: number[]): number[][] {
  return intervals;
}
`,
    entry: "insert",
    kind: "function",
    compare: "deep",
    tests: [
      {
        name: "overlap front",
        args: [[[1, 3], [6, 9]], [2, 5]],
        expected: [[1, 5], [6, 9]],
      },
      {
        name: "merge several",
        args: [[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]],
        expected: [[1, 2], [3, 10], [12, 16]],
      },
      { name: "empty list", args: [[], [5, 7]], expected: [[5, 7]] },
      {
        name: "append",
        args: [[[1, 2], [3, 4]], [6, 8]],
        expected: [[1, 2], [3, 4], [6, 8]],
        hidden: true,
      },
    ],
    hints: [
      "The input is already sorted, so you do not need to sort again.",
      "Copy intervals that end before the new start.",
      "While intervals overlap the new range, expand newInterval, then copy the rest.",
    ],
    interviewNotes:
      "The linear pass is O(n). Adding then sorting is the easy O(n log n) fallback. Mention that you mutate a copy of newInterval as the running merged range.",
    solutions: [
      {
        label: "Linear three-phase",
        approach:
          "Take everything strictly left, merge the overlapping middle into newInterval, then take the right tail.",
        time: "O(n)",
        space: "O(n)",
        code: `function insert(intervals: number[][], newInterval: number[]): number[][] {
  const result: number[][] = [];
  let i = 0;
  const n = intervals.length;
  while (i < n && intervals[i][1] < newInterval[0]) result.push(intervals[i++]);
  while (i < n && intervals[i][0] <= newInterval[1]) {
    newInterval[0] = Math.min(newInterval[0], intervals[i][0]);
    newInterval[1] = Math.max(newInterval[1], intervals[i][1]);
    i++;
  }
  result.push(newInterval);
  while (i < n) result.push(intervals[i++]);
  return result;
}`,
      },
    ],
  },
  {
    id: "valid-parentheses",
    pairId: "valid-parentheses",
    track: "classic",
    number: 3,
    title: "Valid Parentheses",
    pattern: "Stack",
    difficulty: "easy",
    summary: "Check that every opener closes in the right order.",
    prompt:
      "Given a string s containing just '()[]{}', determine if the input is valid. Open brackets must close with the same type, in the correct order, and every closer needs a matching opener.",
    constraints: ["1 <= s.length <= 10^4", "s consists only of ()[]{}"],
    examples: [
      { input: 's = "()[]{}"', output: "true" },
      { input: 's = "(]"', output: "false" },
      { input: 's = "([)]"', output: "false" },
    ],
    starterCode: `function isValid(s: string): boolean {
  return false;
}
`,
    entry: "isValid",
    kind: "function",
    compare: "boolean",
    tests: [
      { name: "simple", args: ["()"], expected: true },
      { name: "mixed", args: ["()[]{}"], expected: true },
      { name: "wrong closer", args: ["(]"], expected: false },
      { name: "nested", args: ["([])"], expected: true },
      { name: "cross", args: ["([)]"], expected: false },
      { name: "leftover open", args: ["(("], expected: false, hidden: true },
    ],
    hints: [
      "A closer can only match the most recent unmatched opener.",
      "Push openers. On a closer, pop and compare.",
      "The string is valid only if the stack is empty at the end.",
    ],
    interviewNotes:
      "O(n) time and O(n) space is optimal: you must read every character, and a run of openers must be stored. Repeated replace of '()' is the O(n^2) teaching contrast.",
    solutions: [
      {
        label: "Stack",
        approach: "Map closers to openers. Push openers, pop on closers, fail on mismatch or leftover.",
        time: "O(n)",
        space: "O(n)",
        code: `function isValid(s: string): boolean {
  if (s.length % 2 !== 0) return false;
  const match: Record<string, string> = { ")": "(", "}": "{", "]": "[" };
  const stack: string[] = [];
  for (const char of s) {
    if (char in match) {
      if (stack.pop() !== match[char]) return false;
    } else {
      stack.push(char);
    }
  }
  return stack.length === 0;
}`,
      },
    ],
  },
  {
    id: "daily-temperatures",
    pairId: "daily-temperatures",
    track: "classic",
    number: 4,
    title: "Daily Temperatures",
    pattern: "Monotonic stack",
    difficulty: "medium",
    summary: "For each day, how long until a warmer one.",
    prompt:
      "Given daily temperatures, return an array answer where answer[i] is the number of days you wait after day i for a warmer temperature. If none exists, answer[i] is 0.",
    constraints: ["1 <= temperatures.length <= 10^5", "30 <= temperatures[i] <= 100"],
    examples: [
      {
        input: "temperatures = [73,74,75,71,69,72,76,73]",
        output: "[1,1,4,2,1,1,0,0]",
      },
      { input: "temperatures = [30,40,50,60]", output: "[1,1,1,0]" },
    ],
    starterCode: `function dailyTemperatures(temperatures: number[]): number[] {
  return temperatures.map(() => 0);
}
`,
    entry: "dailyTemperatures",
    kind: "function",
    compare: "deep",
    tests: [
      {
        name: "classic",
        args: [[73, 74, 75, 71, 69, 72, 76, 73]],
        expected: [1, 1, 4, 2, 1, 1, 0, 0],
      },
      { name: "rising", args: [[30, 40, 50, 60]], expected: [1, 1, 1, 0] },
      { name: "short", args: [[30, 60, 90]], expected: [1, 1, 0] },
      { name: "flat", args: [[70, 70, 70]], expected: [0, 0, 0], hidden: true },
    ],
    hints: [
      "Brute force looks right from each day — too slow at n = 1e5.",
      "Keep a decreasing stack of indices that are still waiting for a warmer day.",
      "When today is warmer, pop those indices and write i - prev.",
    ],
    interviewNotes:
      "Each index is pushed and popped once, so time is O(n). Nested loops are O(n^2). This is the 'next greater element' pattern.",
    solutions: [
      {
        label: "Monotonic stack",
        approach: "Scan left to right. Resolve colder previous days as soon as a warmer day appears.",
        time: "O(n)",
        space: "O(n)",
        code: `function dailyTemperatures(temperatures: number[]): number[] {
  const n = temperatures.length;
  const answer = Array(n).fill(0);
  const stack: number[] = [];
  for (let i = 0; i < n; i++) {
    while (stack.length && temperatures[i] > temperatures[stack[stack.length - 1]]) {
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
    id: "word-search",
    pairId: "word-search",
    track: "classic",
    number: 5,
    title: "Word Search",
    pattern: "Grid DFS + backtracking",
    difficulty: "medium",
    summary: "Find a word by walking adjacent cells without reuse.",
    prompt:
      "Given an m x n board of characters and a string word, return true if word exists in the grid. The word is built from sequentially adjacent cells (up/down/left/right). The same cell may not be used more than once.",
    constraints: ["1 <= board.length, board[i].length <= 6", "1 <= word.length <= 15"],
    examples: [
      {
        input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"',
        output: "true",
      },
      {
        input: 'same board, word = "SEE"',
        output: "true",
      },
      {
        input: 'same board, word = "ABCB"',
        output: "false",
      },
    ],
    starterCode: `function exist(board: string[][], word: string): boolean {
  return false;
}
`,
    entry: "exist",
    kind: "function",
    compare: "boolean",
    tests: [
      {
        name: "snake",
        args: [
          [
            ["A", "B", "C", "E"],
            ["S", "F", "C", "S"],
            ["A", "D", "E", "E"],
          ],
          "ABCCED",
        ],
        expected: true,
      },
      {
        name: "see",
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
        name: "reuse blocked",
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
    ],
    hints: [
      "Try DFS from every cell that matches word[0].",
      "Mark a cell used before exploring neighbors, then restore it.",
      "A frequency count can reject impossible words before searching.",
    ],
    interviewNotes:
      "Worst case is O(rows * cols * 4^L). Recursion depth is O(L). Backtracking is the point: choose, explore, unchoose.",
    solutions: [
      {
        label: "DFS backtracking",
        approach: "From each matching start, walk four directions, marking cells in place.",
        time: "O(mn * 4^L)",
        space: "O(L)",
        code: `function exist(board: string[][], word: string): boolean {
  const rows = board.length;
  const cols = board[0].length;
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  const dfs = (r: number, c: number, i: number): boolean => {
    if (i === word.length) return true;
    if (r < 0 || c < 0 || r >= rows || c >= cols || board[r][c] !== word[i]) return false;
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
    for (let c = 0; c < cols; c++) {
      if (dfs(r, c, 0)) return true;
    }
  }
  return false;
}`,
      },
    ],
  },
  {
    id: "group-anagrams",
    pairId: "group-anagrams",
    track: "classic",
    number: 6,
    title: "Group Anagrams",
    pattern: "Hash by canonical key",
    difficulty: "medium",
    summary: "Bucket strings that share the same letter counts.",
    prompt:
      "Given an array of strings strs, group the anagrams together. You can return the answer in any order.",
    constraints: ["1 <= strs.length <= 10^4", "0 <= strs[i].length <= 100", "lowercase English letters"],
    examples: [
      {
        input: 'strs = ["eat","tea","tan","ate","nat","bat"]',
        output: '[["bat"],["nat","tan"],["ate","eat","tea"]]',
      },
    ],
    starterCode: `function groupAnagrams(strs: string[]): string[][] {
  return [];
}
`,
    entry: "groupAnagrams",
    kind: "function",
    compare: "groups",
    tests: [
      {
        name: "classic",
        args: [["eat", "tea", "tan", "ate", "nat", "bat"]],
        expected: [["bat"], ["nat", "tan"], ["ate", "eat", "tea"]],
      },
      { name: "empty word", args: [[""]], expected: [[""]] },
      { name: "single", args: [["a"]], expected: [["a"]] },
    ],
    hints: [
      "Anagrams share a canonical form.",
      "Sorting each word works, but counting letters is linear in word length.",
      "Use a Map from key to the list of original strings.",
    ],
    interviewNotes:
      "Count-key is O(n k). Sort-key is O(n k log k). You must look at every character, so O(n k) is the floor.",
    solutions: [
      {
        label: "Character counts",
        approach: "Build a 26-length count tuple per word and group by that key.",
        time: "O(n k)",
        space: "O(n k)",
        code: `function groupAnagrams(strs: string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const word of strs) {
    const counts = Array(26).fill(0);
    for (const char of word) counts[char.charCodeAt(0) - 97]++;
    const key = counts.join("#");
    const list = groups.get(key) ?? [];
    list.push(word);
    groups.set(key, list);
  }
  return [...groups.values()];
}`,
      },
    ],
  },
  {
    id: "pacific-atlantic",
    pairId: "pacific-atlantic",
    track: "classic",
    number: 7,
    title: "Pacific Atlantic Water Flow",
    pattern: "Reverse graph search",
    difficulty: "medium",
    summary: "Find cells that can drain to both oceans.",
    prompt:
      "An m x n island borders the Pacific on the top and left, and the Atlantic on the bottom and right. Water flows to a neighbor of equal or lower height. Return coordinates that can reach both oceans.",
    constraints: ["1 <= m, n <= 200"],
    examples: [
      {
        input: "heights = [[1,2,2,3,5],[3,2,3,4,4],[2,4,5,3,1],[6,7,1,4,5],[5,1,1,2,4]]",
        output: "[[0,4],[1,3],[1,4],[2,2],[3,0],[3,1],[4,0]]",
      },
      { input: "heights = [[1]]", output: "[[0,0]]" },
    ],
    starterCode: `function pacificAtlantic(heights: number[][]): number[][] {
  return [];
}
`,
    entry: "pacificAtlantic",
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
      { name: "single cell", args: [[[1]]], expected: [[0, 0]] },
    ],
    hints: [
      "Searching downhill from every cell repeats work.",
      "Start at the oceans and walk uphill / sideways instead.",
      "A cell is in the answer if both reverse searches can reach it.",
    ],
    interviewNotes:
      "Two ocean floods are O(mn). Brute force from every cell is O((mn)^2). The insight is reversing the flow.",
    solutions: [
      {
        label: "Reverse DFS from coasts",
        approach: "Mark cells reachable from each ocean by climbing, then intersect.",
        time: "O(mn)",
        space: "O(mn)",
        code: `function pacificAtlantic(heights: number[][]): number[][] {
  const rows = heights.length;
  const cols = heights[0].length;
  const pacific = Array.from({ length: rows }, () => Array(cols).fill(false));
  const atlantic = Array.from({ length: rows }, () => Array(cols).fill(false));
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  const dfs = (r: number, c: number, seen: boolean[][], prev: number) => {
    if (r < 0 || c < 0 || r >= rows || c >= cols || seen[r][c] || heights[r][c] < prev) return;
    seen[r][c] = true;
    for (const [dr, dc] of dirs) dfs(r + dr, c + dc, seen, heights[r][c]);
  };

  for (let r = 0; r < rows; r++) {
    dfs(r, 0, pacific, -Infinity);
    dfs(r, cols - 1, atlantic, -Infinity);
  }
  for (let c = 0; c < cols; c++) {
    dfs(0, c, pacific, -Infinity);
    dfs(rows - 1, c, atlantic, -Infinity);
  }

  const result: number[][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (pacific[r][c] && atlantic[r][c]) result.push([r, c]);
    }
  }
  return result;
}`,
      },
    ],
  },
  {
    id: "reverse-linked-list",
    pairId: "reverse-linked-list",
    track: "classic",
    number: 8,
    title: "Reverse Linked List",
    pattern: "Pointer rewrite",
    difficulty: "easy",
    summary: "Flip every next pointer in a singly linked list.",
    prompt:
      "Given the head of a singly linked list, reverse the list and return the new head. In this playground the runner passes an array, builds ListNode objects, and converts your returned list back to an array.",
    constraints: ["0 <= list length <= 5000"],
    examples: [
      { input: "head = [1,2,3,4,5]", output: "[5,4,3,2,1]" },
      { input: "head = [1,2]", output: "[2,1]" },
      { input: "head = []", output: "[]" },
    ],
    starterCode: `function reverseList(head: ListNode | null): ListNode | null {
  return head;
}
`,
    entry: "reverseList",
    kind: "linked-list",
    compare: "deep",
    tests: [
      { name: "five nodes", args: [[1, 2, 3, 4, 5]], expected: [5, 4, 3, 2, 1] },
      { name: "two nodes", args: [[1, 2]], expected: [2, 1] },
      { name: "empty", args: [[]], expected: [] },
      { name: "single", args: [[7]], expected: [7], hidden: true },
    ],
    hints: [
      "Keep prev, curr, and next.",
      "Point curr.next at prev, then slide the window forward.",
      "The new head is the last non-null prev.",
    ],
    interviewNotes:
      "Iterative reverse is O(n) time and O(1) extra space. Recursion is also O(n) time but uses the call stack. Copying values into an array is the extra-space baseline.",
    solutions: [
      {
        label: "Iterative pointers",
        approach: "Walk once, reversing each link as you go.",
        time: "O(n)",
        space: "O(1)",
        code: `function reverseList(head: ListNode | null): ListNode | null {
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
    id: "two-sum",
    pairId: "two-sum",
    track: "classic",
    number: 9,
    title: "Two Sum",
    pattern: "Hash map complement",
    difficulty: "easy",
    summary: "Find two indices whose values add to target.",
    prompt:
      "Given an array of integers nums and an integer target, return indices of the two numbers that add up to target. Exactly one solution exists, and you may not use the same element twice. Order of the indices does not matter.",
    constraints: ["2 <= nums.length <= 10^4"],
    examples: [
      { input: "nums = [2,7,11,15], target = 9", output: "[0,1]" },
      { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
    ],
    starterCode: `function twoSum(nums: number[], target: number): number[] {
  return [];
}
`,
    entry: "twoSum",
    kind: "function",
    compare: "two-sum",
    tests: [
      { name: "front pair", args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { name: "middle", args: [[3, 2, 4], 6], expected: [1, 2] },
      { name: "duplicates", args: [[3, 3], 6], expected: [0, 1] },
    ],
    hints: [
      "For each value, the partner is target - value.",
      "Remember values you have already seen, with their index.",
      "Check the map before inserting the current number.",
    ],
    interviewNotes:
      "One pass with a hash map is O(n) time and O(n) space. Nested loops are O(n^2) time and O(1) space.",
    solutions: [
      {
        label: "Complement map",
        approach: "Store seen values. When the complement is already present, return both indices.",
        time: "O(n)",
        space: "O(n)",
        code: `function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need)!, i];
    seen.set(nums[i], i);
  }
  return [];
}`,
      },
    ],
  },
  {
    id: "three-sum",
    pairId: "three-sum",
    track: "classic",
    number: 10,
    title: "3Sum",
    pattern: "Sort + two pointers",
    difficulty: "medium",
    summary: "Unique triplets that add to zero.",
    prompt:
      "Given an integer array nums, return all unique triplets [nums[i], nums[j], nums[k]] that sum to 0. The solution set must not contain duplicate triplets. Order of the output does not matter.",
    constraints: ["3 <= nums.length <= 3000"],
    examples: [
      {
        input: "nums = [-1,0,1,2,-1,-4]",
        output: "[[-1,-1,2],[-1,0,1]]",
      },
      { input: "nums = [0,1,1]", output: "[]" },
      { input: "nums = [0,0,0]", output: "[[0,0,0]]" },
    ],
    starterCode: `function threeSum(nums: number[]): number[][] {
  return [];
}
`,
    entry: "threeSum",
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
      { name: "none", args: [[0, 1, 1]], expected: [] },
      { name: "zeros", args: [[0, 0, 0]], expected: [[0, 0, 0]] },
    ],
    hints: [
      "Sort first so you can skip duplicates and move pointers with intent.",
      "Fix i, then solve two-sum on the suffix with left/right pointers.",
      "After a hit, skip repeated left and right values.",
    ],
    interviewNotes:
      "O(n^2) after sorting is the expected interview answer. Triple nested loops are O(n^3). There is no widely used O(n log n) solution.",
    solutions: [
      {
        label: "Sort and two pointers",
        approach: "Fix the smallest value, then close in from both ends of the remainder.",
        time: "O(n^2)",
        space: "O(1) extra besides output",
        code: `function threeSum(nums: number[]): number[][] {
  nums.sort((a, b) => a - b);
  const result: number[][] = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let left = i + 1;
    let right = nums.length - 1;
    while (left < right) {
      const sum = nums[i] + nums[left] + nums[right];
      if (sum === 0) {
        result.push([nums[i], nums[left], nums[right]]);
        while (left < right && nums[left] === nums[left + 1]) left++;
        while (left < right && nums[right] === nums[right - 1]) right--;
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
    id: "rotting-oranges",
    pairId: "rotting-oranges",
    track: "classic",
    number: 11,
    title: "Rotting Oranges",
    pattern: "Multi-source BFS",
    difficulty: "medium",
    summary: "Minutes until every reachable fresh orange rots.",
    prompt:
      "A grid cell is 0 empty, 1 fresh, or 2 rotten. Every minute, a fresh orange 4-directionally adjacent to a rotten one becomes rotten. Return the minutes until no fresh orange remains, or -1 if that is impossible.",
    constraints: ["1 <= rows, cols <= 10"],
    examples: [
      { input: "grid = [[2,1,1],[1,1,0],[0,1,1]]", output: "4" },
      { input: "grid = [[2,1,1],[0,1,1],[1,0,1]]", output: "-1" },
      { input: "grid = [[0,2]]", output: "0" },
    ],
    starterCode: `function orangesRotting(grid: number[][]): number {
  return 0;
}
`,
    entry: "orangesRotting",
    kind: "function",
    compare: "number",
    tests: [
      {
        name: "spreads",
        args: [[[2, 1, 1], [1, 1, 0], [0, 1, 1]]],
        expected: 4,
      },
      {
        name: "isolated",
        args: [[[2, 1, 1], [0, 1, 1], [1, 0, 1]]],
        expected: -1,
      },
      { name: "already done", args: [[[0, 2]]], expected: 0 },
      { name: "no fruit", args: [[[0, 0]]], expected: 0, hidden: true },
    ],
    hints: [
      "All initially rotten oranges start at minute 0 together.",
      "BFS level by level is one minute per layer.",
      "If fresh oranges remain after the queue empties, return -1.",
    ],
    interviewNotes:
      "Multi-source BFS is O(rows * cols). Minute-by-minute full-grid scans can degrade toward O((RC)^2).",
    solutions: [
      {
        label: "Multi-source BFS",
        approach: "Enqueue every rotten orange, then rot neighbors in waves.",
        time: "O(RC)",
        space: "O(RC)",
        code: `function orangesRotting(grid: number[][]): number {
  const rows = grid.length;
  const cols = grid[0].length;
  const queue: [number, number][] = [];
  let fresh = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 2) queue.push([r, c]);
      if (grid[r][c] === 1) fresh++;
    }
  }
  if (fresh === 0) return 0;
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  let minutes = 0;
  while (queue.length && fresh > 0) {
    minutes++;
    const size = queue.length;
    for (let i = 0; i < size; i++) {
      const [r, c] = queue.shift()!;
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || grid[nr][nc] !== 1) continue;
        grid[nr][nc] = 2;
        fresh--;
        queue.push([nr, nc]);
      }
    }
  }
  return fresh === 0 ? minutes : -1;
}`,
      },
    ],
  },
  {
    id: "print-in-order",
    pairId: "print-in-order",
    track: "classic",
    number: 12,
    title: "Print in Order",
    pattern: "Concurrency signaling",
    difficulty: "easy",
    summary: "Force first, then second, then third across async callers.",
    prompt:
      "Implement class Foo with first, second, and third. The same instance is called from three async tasks in unknown order. Guarantee the printed order is always firstsecondthird. Each method receives a print function. Return a Promise if you wait.",
    constraints: ["Call order is a permutation of first/second/third"],
    examples: [
      { input: "order = [1,2,3]", output: '"firstsecondthird"' },
      { input: "order = [1,3,2]", output: '"firstsecondthird"' },
    ],
    starterCode: `class Foo {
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
    entry: "Foo",
    kind: "class-foo",
    compare: "string",
    tests: [
      { name: "already ordered", args: [[1, 2, 3]], expected: "firstsecondthird" },
      { name: "third early", args: [[1, 3, 2]], expected: "firstsecondthird" },
      { name: "reverse", args: [[3, 2, 1]], expected: "firstsecondthird" },
      { name: "second first", args: [[2, 3, 1]], expected: "firstsecondthird", hidden: true },
    ],
    hints: [
      "second must wait until first has printed.",
      "third must wait until second has printed.",
      "A boolean plus a waiter callback, or a Promise resolved by the previous step, is enough in this playground.",
    ],
    interviewNotes:
      "In a real runtime you would use locks, events, or semaphores. Here the same idea is a gate: publish that a step finished, and wait on that gate before printing.",
    solutions: [
      {
        label: "Promise gates",
        approach: "first resolves a gate that second awaits; second resolves the gate that third awaits.",
        time: "O(1) extra work besides waiting",
        space: "O(1)",
        code: `class Foo {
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
    id: "clone-graph",
    pairId: "clone-graph",
    track: "classic",
    number: 13,
    title: "Clone Graph",
    pattern: "Graph copy + visited map",
    difficulty: "medium",
    summary: "Deep-copy a connected undirected graph.",
    prompt:
      "Return a deep copy of a connected undirected graph. Each node has a val and a neighbors list. The runner builds the graph from an adjacency list, calls cloneGraph, and serializes the clone back. Neighbor order in the serialized result is ignored.",
    constraints: ["0 <= nodes <= 100", "Node values are unique and 1-indexed"],
    examples: [
      { input: "adjList = [[2,4],[1,3],[2,4],[1,3]]", output: "[[2,4],[1,3],[2,4],[1,3]]" },
      { input: "adjList = [[]]", output: "[[]]" },
      { input: "adjList = []", output: "[]" },
    ],
    starterCode: `function cloneGraph(node: GraphNode | null): GraphNode | null {
  return node;
}
`,
    entry: "cloneGraph",
    kind: "graph",
    compare: "deep",
    tests: [
      {
        name: "square",
        args: [[[2, 4], [1, 3], [2, 4], [1, 3]]],
        expected: [[2, 4], [1, 3], [2, 4], [1, 3]],
      },
      { name: "single empty", args: [[[]]], expected: [[]] },
      { name: "empty graph", args: [[]], expected: [] },
    ],
    hints: [
      "A naive recursive clone loops forever on cycles.",
      "Keep a Map from original node to its clone.",
      "Create the clone before walking neighbors so cycles resolve.",
    ],
    interviewNotes:
      "DFS or BFS with a map is O(N + E) time and O(N) space. The map is mandatory: it both stops cycles and prevents duplicate clones.",
    solutions: [
      {
        label: "DFS + map",
        approach: "Clone a node once, store it, then attach cloned neighbors.",
        time: "O(N + E)",
        space: "O(N)",
        code: `function cloneGraph(node: GraphNode | null): GraphNode | null {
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
