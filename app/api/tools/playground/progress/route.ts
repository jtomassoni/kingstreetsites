import { requireToolsUser, ToolsAuthError } from "@/lib/tools/auth/session";
import { getChallenge } from "@playground/content";
import { listProgress, saveProgress } from "@playground/lib/storage";
import type { ProgressStatus } from "@playground/types";

export const runtime = "nodejs";

async function requireUser() {
  try {
    return await requireToolsUser();
  } catch (e) {
    if (e instanceof ToolsAuthError) return null;
    throw e;
  }
}

export async function GET() {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const progress = await listProgress(user.email);
  return Response.json({ progress });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json()) as {
    challengeId?: string;
    status?: ProgressStatus;
    code?: string;
    lastResult?: unknown;
  };

  if (!body.challengeId || !getChallenge(body.challengeId)) {
    return Response.json({ error: "Unknown challenge" }, { status: 400 });
  }

  const status: ProgressStatus =
    body.status === "solved" || body.status === "attempted"
      ? body.status
      : "started";

  await saveProgress({
    userEmail: user.email,
    challengeId: body.challengeId,
    status,
    code: typeof body.code === "string" ? body.code : "",
    lastResult: body.lastResult,
  });

  return Response.json({ ok: true });
}
