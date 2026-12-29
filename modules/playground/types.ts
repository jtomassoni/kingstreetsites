export type Track = "classic" | "applied";
export type Difficulty = "easy" | "medium" | "hard";
export type ChallengeKind = "function" | "linked-list" | "graph" | "class-foo";
export type CompareMode =
  | "deep"
  | "boolean"
  | "number"
  | "string"
  | "two-sum"
  | "groups"
  | "triplets"
  | "coords";

export type ProgressStatus = "started" | "attempted" | "solved";

export type Example = {
  input: string;
  output: string;
  explanation?: string;
};

export type TestCase = {
  name: string;
  args: unknown[];
  expected: unknown;
  hidden?: boolean;
};

export type SolutionWriteup = {
  label: string;
  approach: string;
  time: string;
  space: string;
  code: string;
};

export type Challenge = {
  id: string;
  pairId: string;
  track: Track;
  number: number;
  title: string;
  pattern: string;
  difficulty: Difficulty;
  summary: string;
  prompt: string;
  constraints: string[];
  examples: Example[];
  starterCode: string;
  entry: string;
  kind: ChallengeKind;
  compare: CompareMode;
  tests: TestCase[];
  hints: string[];
  interviewNotes: string;
  solutions: SolutionWriteup[];
};

export type ChallengeProgress = {
  challengeId: string;
  status: ProgressStatus;
  code: string;
  updatedAt: string;
};

export type CoachMessage = {
  role: "user" | "assistant";
  content: string;
};

export type TestRunResult = {
  name: string;
  passed: boolean;
  hidden: boolean;
  expected?: unknown;
  actual?: unknown;
  error?: string;
};

export type RunSummary = {
  passed: number;
  total: number;
  results: TestRunResult[];
  error?: string;
};
