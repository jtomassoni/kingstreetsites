import { requireToolsUser, ToolsAuthError } from "@/lib/tools/auth/session";
import { getChallenge } from "@playground/content";
import { coachReply, playgroundAiConfigured } from "@playground/lib/coach";
import { appendCoachMessages, loadCoachThread } from "@playground/lib/storage";
import type { CoachMessage } from "@playground/types";

export const runtime = "nodejs";

async function requireUser() {
  try {
    return await requireToolsUser();
  } catch (e) {
    if (e instanceof ToolsAuthError) return null;
    throw e;
  }
}

function parseChallengeId(value: string | null): string | null {
  if (!value || value === "office") return null;
  return getChallenge(value) ? value : null;
}

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const challengeId = parseChallengeId(url.searchParams.get("challengeId"));
  const messages = await loadCoachThread(user.email, challengeId);
  return Response.json({
    messages,
    aiConfigured: playgroundAiConfigured(),
  });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!playgroundAiConfigured()) {
    return Response.json(
      { error: "AI coach is not configured. Set OPENAI_API_KEY." },
      { status: 503 },
    );
  }

  const body = (await request.json()) as {
    challengeId?: string | null;
    messages?: CoachMessage[];
    code?: string;
    lastResult?: unknown;
  };

  const challengeId =
    body.challengeId && body.challengeId !== "office"
      ? parseChallengeId(body.challengeId)
      : null;
  const incoming = Array.isArray(body.messages) ? body.messages : [];
  const last = incoming[incoming.length - 1];
  if (!last || last.role !== "user" || !last.content.trim()) {
    return Response.json({ error: "Send a user message." }, { status: 400 });
  }

  const history = incoming
    .filter(
      (message) =>
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string",
    )
    .slice(-20);

  try {
    const reply = await coachReply({
      challengeId,
      messages: history,
      code: body.code,
      lastResult: body.lastResult,
    });
    await appendCoachMessages({
      userEmail: user.email,
      challengeId,
      messages: [
        { role: "user", content: last.content.trim() },
        { role: "assistant", content: reply },
      ],
    });
    return Response.json({ reply });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Coach request failed.";
    return Response.json({ error: message }, { status: 500 });
  }
}
