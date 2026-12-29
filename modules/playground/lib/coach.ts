import OpenAI from "openai";
import { getChallenge, pairFor } from "@playground/content";
import type { Challenge, CoachMessage } from "@playground/types";

const SYSTEM_PROMPT = `You are Stanley, a patient senior mentor sitting next to a working developer.
Your job is to help them get interview-ready for mid-level software, AI engineering, and forward-deployed roles.

How you coach:
- Prefer questions and small hints over dumping a full solution.
- If they are stuck, give the next smallest hint, then the pattern name, then a sketch.
- Only write a full solution if they explicitly ask after attempting the problem, or if they ask to review a finished attempt.
- Always connect the classic pattern to modern work: retrieval, evals, tool calling, workflow automation, concurrency, and production tradeoffs.
- Speak TypeScript. They work in TypeScript day to day.
- Be direct, specific, and calm. No hype.
- If they come back later with a narrow question, answer that question using the conversation so far.
- When reviewing code, talk about correctness, complexity, edge cases, and how they would explain it out loud.`;

function challengeContext(challenge: Challenge | undefined, code?: string, lastResult?: unknown) {
  if (!challenge) {
    return "The learner is in office hours, not inside a specific challenge. Help with patterns, interview framing, TypeScript, and AI/workflow follow-ups.";
  }
  const pair = pairFor(challenge);
  return [
    `Current challenge: ${challenge.title} (${challenge.track} track, ${challenge.pattern}).`,
    `Prompt: ${challenge.prompt}`,
    pair
      ? `Paired challenge on the other track: ${pair.title} (${pair.id}).`
      : "",
    code ? `Their current editor contents:\n${code}` : "They have not shared editor contents.",
    lastResult
      ? `Latest test run: ${JSON.stringify(lastResult)}`
      : "No test run has been shared yet.",
    "Do not paste the official reference solution unless they ask for it after trying.",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function playgroundAiConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}

export async function coachReply(input: {
  challengeId: string | null;
  messages: CoachMessage[];
  code?: string;
  lastResult?: unknown;
}): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not set.");
  }

  const challenge = input.challengeId
    ? getChallenge(input.challengeId)
    : undefined;
  const client = new OpenAI({ apiKey, timeout: 45_000, maxRetries: 0 });
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-5.4-mini";

  const completion = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "system",
        content: challengeContext(challenge, input.code, input.lastResult),
      },
      ...input.messages.map((message) => ({
        role: message.role,
        content: message.content,
      })),
    ],
  });

  const text = completion.choices[0]?.message?.content?.trim();
  if (!text) throw new Error("The coach returned an empty reply.");
  return text;
}
