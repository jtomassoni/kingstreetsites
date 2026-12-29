import type { ChallengeProgress, CoachMessage, ProgressStatus } from "@playground/types";

const PREFIX = "kss-playground";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function loadLocalProgress(): Record<string, ChallengeProgress> {
  return readJson(`${PREFIX}:progress`, {});
}

export function saveLocalProgress(
  challengeId: string,
  status: ProgressStatus,
  code: string,
) {
  const all = loadLocalProgress();
  const previous = all[challengeId];
  all[challengeId] = {
    challengeId,
    status: previous?.status === "solved" ? "solved" : status,
    code,
    updatedAt: new Date().toISOString(),
  };
  writeJson(`${PREFIX}:progress`, all);
}

export function loadLocalCoach(threadId: string): CoachMessage[] {
  return readJson(`${PREFIX}:coach:${threadId}`, []);
}

export function saveLocalCoach(threadId: string, messages: CoachMessage[]) {
  writeJson(`${PREFIX}:coach:${threadId}`, messages);
}
