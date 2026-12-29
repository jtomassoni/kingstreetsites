import { APPLIED_CHALLENGES } from "@playground/content/applied";
import { CLASSIC_CHALLENGES } from "@playground/content/classic";
import type { Challenge, Track } from "@playground/types";

export const CHALLENGES: Challenge[] = [
  ...CLASSIC_CHALLENGES,
  ...APPLIED_CHALLENGES,
];

export function getChallenge(id: string): Challenge | undefined {
  return CHALLENGES.find((challenge) => challenge.id === id);
}

export function challengesForTrack(track: Track): Challenge[] {
  return CHALLENGES.filter((challenge) => challenge.track === track).sort(
    (a, b) => a.number - b.number,
  );
}

export function pairFor(challenge: Challenge): Challenge | undefined {
  return CHALLENGES.find(
    (item) => item.pairId === challenge.pairId && item.track !== challenge.track,
  );
}
