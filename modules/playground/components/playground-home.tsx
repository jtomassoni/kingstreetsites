"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { challengesForTrack } from "@playground/content";
import { CoachPanel } from "@playground/components/coach-panel";
import { loadLocalProgress } from "@playground/lib/local";
import type { ChallengeProgress, Track } from "@playground/types";

export function PlaygroundHome({
  initialProgress,
}: {
  initialProgress: ChallengeProgress[];
}) {
  const [track, setTrack] = useState<Track>("classic");
  const [progress, setProgress] = useState<Record<string, ChallengeProgress>>(
    () =>
      Object.fromEntries(initialProgress.map((item) => [item.challengeId, item])),
  );

  useEffect(() => {
    const local = loadLocalProgress();
    setProgress((current) => ({ ...local, ...current }));
  }, []);

  const challenges = challengesForTrack(track);
  const solved = useMemo(
    () =>
      challenges.filter((challenge) => progress[challenge.id]?.status === "solved")
        .length,
    [challenges, progress],
  );

  return (
    <main className="mx-auto max-w-5xl px-3 py-6 sm:px-6 sm:py-10">
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-brand sm:text-sm">
        Interview gym
      </p>
      <h1 className="mt-1 font-serif text-[1.85rem] leading-tight tracking-tight text-ink sm:text-4xl">
        Dev Playground
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-ink-muted">
        Walk Stanley’s 13 patterns in TypeScript, then run the same patterns again
        as AI and workflow problems. The coach stays with you between sessions.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <TrackButton
          active={track === "classic"}
          onClick={() => setTrack("classic")}
          label="Classic patterns"
        />
        <TrackButton
          active={track === "applied"}
          onClick={() => setTrack("applied")}
          label="AI / workflow"
        />
        <span className="ml-auto text-xs text-ink-muted sm:text-sm">
          {solved} / {challenges.length} solved
        </span>
      </div>

      <ol className="mt-4 grid gap-2 sm:grid-cols-2">
        {challenges.map((challenge) => {
          const status = progress[challenge.id]?.status;
          return (
            <li key={challenge.id}>
              <Link
                href={`/tools/playground/${challenge.id}`}
                className="flex h-full flex-col rounded-2xl border border-ink/[0.06] bg-white p-4 transition hover:border-brand/25 hover:shadow-card"
              >
                <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-faint">
                  {String(challenge.number).padStart(2, "0")} · {challenge.pattern}
                </span>
                <span className="mt-1 font-serif text-xl tracking-tight text-ink">
                  {challenge.title}
                </span>
                <span className="mt-1 text-sm text-ink-muted">{challenge.summary}</span>
                <span className="mt-3 text-xs font-semibold text-brand">
                  {status === "solved"
                    ? "Solved →"
                    : status
                      ? "Continue →"
                      : "Start →"}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>

      <section className="mt-8">
        <h2 className="font-serif text-2xl tracking-tight text-ink">Office hours</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Ask Stanley about a pattern, an interview story, or how a classic problem
          shows up in AI work. This thread stays here when you come back.
        </p>
        <div className="mt-3">
          <CoachPanel threadId="office" />
        </div>
      </section>
    </main>
  );
}

function TrackButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-sm font-medium ${
        active
          ? "bg-ink text-white"
          : "border border-ink/10 bg-white text-ink-muted hover:text-ink"
      }`}
    >
      {label}
    </button>
  );
}
