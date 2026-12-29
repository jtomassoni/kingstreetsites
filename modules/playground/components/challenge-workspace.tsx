"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CoachPanel } from "@playground/components/coach-panel";
import { executeChallenge } from "@playground/lib/execute";
import { saveLocalProgress } from "@playground/lib/local";
import type { Challenge, ProgressStatus, RunSummary } from "@playground/types";

export function ChallengeWorkspace({
  challenge,
  pairId,
  pairTitle,
  initialCode,
  initialStatus,
}: {
  challenge: Challenge;
  pairId?: string;
  pairTitle?: string;
  initialCode: string;
  initialStatus?: ProgressStatus;
}) {
  const [code, setCode] = useState(initialCode);
  const [tab, setTab] = useState<"problem" | "code" | "coach">("problem");
  const [running, setRunning] = useState(false);
  const [summary, setSummary] = useState<RunSummary | null>(null);
  const [showHints, setShowHints] = useState(0);
  const [reveal, setReveal] = useState(false);
  const solved = summary?.passed === summary?.total && (summary?.total ?? 0) > 0;

  const visibleTests = useMemo(
    () => challenge.tests.filter((test) => !test.hidden),
    [challenge.tests],
  );

  async function persist(status: ProgressStatus, lastResult?: RunSummary) {
    saveLocalProgress(challenge.id, status, code);
    await fetch("/api/tools/playground/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        challengeId: challenge.id,
        status,
        code,
        lastResult,
      }),
    }).catch(() => undefined);
  }

  async function run() {
    setRunning(true);
    try {
      const result = await executeChallenge(challenge, code);
      setSummary(result);
      const status: ProgressStatus =
        result.passed === result.total && result.total > 0
          ? "solved"
          : "attempted";
      await persist(status, result);
    } finally {
      setRunning(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-brand">
            {challenge.track === "classic" ? "Classic" : "AI / workflow"} ·{" "}
            {challenge.pattern}
          </p>
          <h1 className="mt-1 font-serif text-3xl tracking-tight text-ink">
            {challenge.title}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/tools/playground"
            className="rounded-lg border border-ink/10 bg-white px-3 py-1.5 text-sm text-ink"
          >
            All challenges
          </Link>
          {pairId ? (
            <Link
              href={`/tools/playground/${pairId}`}
              className="rounded-lg bg-ink px-3 py-1.5 text-sm text-white"
            >
              {challenge.track === "classic" ? "AI version" : "Classic version"}
              {pairTitle ? `: ${pairTitle}` : ""}
            </Link>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex gap-1 lg:hidden">
        {(["problem", "code", "coach"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`rounded-full px-3 py-1.5 text-sm capitalize ${
              tab === item ? "bg-ink text-white" : "bg-white text-ink-muted"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <section className={`${tab === "problem" ? "block" : "hidden"} lg:block`}>
          <article className="rounded-2xl border border-ink/[0.06] bg-white p-4 sm:p-5">
            <p className="text-sm leading-relaxed text-ink">{challenge.prompt}</p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-ink-muted">
              {challenge.constraints.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="mt-4 space-y-3">
              {challenge.examples.map((example) => (
                <div key={example.input} className="rounded-xl bg-cream p-3 text-sm">
                  <p>
                    <span className="font-medium">Input:</span> {example.input}
                  </p>
                  <p>
                    <span className="font-medium">Output:</span> {example.output}
                  </p>
                  {example.explanation ? (
                    <p className="mt-1 text-ink-muted">{example.explanation}</p>
                  ) : null}
                </div>
              ))}
            </div>
            <div className="mt-4">
              <p className="text-sm font-medium text-ink">Visible tests</p>
              <ul className="mt-1 text-xs text-ink-muted">
                {visibleTests.map((test) => (
                  <li key={test.name}>{test.name}</li>
                ))}
              </ul>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setShowHints((count) => Math.min(count + 1, challenge.hints.length))
                }
                className="rounded-lg border border-ink/10 px-3 py-1.5 text-sm"
              >
                Hint {Math.min(showHints + 1, challenge.hints.length)} /{" "}
                {challenge.hints.length}
              </button>
              <button
                type="button"
                onClick={() => setReveal(true)}
                className="rounded-lg border border-ink/10 px-3 py-1.5 text-sm"
              >
                Reveal notes
              </button>
            </div>
            {showHints > 0 ? (
              <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-ink">
                {challenge.hints.slice(0, showHints).map((hint) => (
                  <li key={hint}>{hint}</li>
                ))}
              </ol>
            ) : null}
            {reveal ? (
              <div className="mt-4 space-y-3">
                <p className="text-sm text-ink">{challenge.interviewNotes}</p>
                {challenge.solutions.map((solution) => (
                  <div key={solution.label} className="rounded-xl bg-cream p-3">
                    <p className="text-sm font-medium">{solution.label}</p>
                    <p className="mt-1 text-xs text-ink-muted">
                      {solution.approach} · {solution.time} time · {solution.space}{" "}
                      space
                    </p>
                    <pre className="mt-2 overflow-x-auto text-xs leading-relaxed">
                      {solution.code}
                    </pre>
                  </div>
                ))}
              </div>
            ) : null}
          </article>
        </section>

        <section className={`${tab === "code" ? "block" : "hidden"} space-y-4 lg:block`}>
          <div className="rounded-2xl border border-ink/[0.06] bg-white p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-ink">TypeScript</p>
              <button
                type="button"
                onClick={() => void run()}
                disabled={running}
                className="rounded-lg bg-brand px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
              >
                {running ? "Running…" : "Run tests"}
              </button>
            </div>
            <textarea
              value={code}
              onChange={(event) => setCode(event.target.value)}
              spellCheck={false}
              className="min-h-[22rem] w-full resize-y rounded-xl border border-ink/10 bg-[#0c1222] p-3 font-mono text-[13px] leading-relaxed text-[#f6f1e7] outline-none"
            />
            {initialStatus === "solved" || solved ? (
              <p className="mt-2 text-xs font-medium text-brand-dark">Solved</p>
            ) : null}
          </div>

          {summary ? (
            <div className="rounded-2xl border border-ink/[0.06] bg-white p-4">
              <p className="text-sm font-medium text-ink">
                {summary.error
                  ? summary.error
                  : `${summary.passed} / ${summary.total} tests passed`}
              </p>
              <ul className="mt-2 space-y-2 text-xs">
                {summary.results.map((result) => (
                  <li
                    key={result.name}
                    className={result.passed ? "text-brand-dark" : "text-red-700"}
                  >
                    {result.passed ? "Pass" : "Fail"} · {result.name}
                    {result.error ? ` — ${result.error}` : null}
                    {!result.passed && result.actual !== undefined ? (
                      <pre className="mt-1 overflow-x-auto text-[11px] text-ink-muted">
                        got {JSON.stringify(result.actual)}
                        {result.expected !== undefined
                          ? ` · expected ${JSON.stringify(result.expected)}`
                          : ""}
                      </pre>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

        </section>
      </div>

      <div
        className={`mt-4 ${tab === "coach" ? "block" : "hidden"} lg:block`}
      >
        <CoachPanel
          threadId={challenge.id}
          challengeId={challenge.id}
          code={code}
          lastResult={summary}
        />
      </div>
    </main>
  );
}
