import { query, queryOne } from "@meals/lib/db";
import type {
  ChallengeProgress,
  CoachMessage,
  ProgressStatus,
} from "@playground/types";

function mealsDbConfigured(): boolean {
  return Boolean(process.env.MEALS_DATABASE_URL?.trim());
}

export async function listProgress(
  userEmail: string,
): Promise<ChallengeProgress[]> {
  if (!mealsDbConfigured()) return [];
  try {
    const rows = await query<{
      challenge_id: string;
      status: ProgressStatus;
      code: string;
      updated_at: string;
    }>`
      SELECT challenge_id, status, code, updated_at
      FROM playground_progress
      WHERE user_email = ${userEmail}
    `;
    return rows.map((row) => ({
      challengeId: row.challenge_id,
      status: row.status,
      code: row.code,
      updatedAt: row.updated_at,
    }));
  } catch {
    return [];
  }
}

export async function saveProgress(input: {
  userEmail: string;
  challengeId: string;
  status: ProgressStatus;
  code: string;
  lastResult?: unknown;
}): Promise<void> {
  if (!mealsDbConfigured()) return;
  try {
    await query`
      INSERT INTO playground_progress (user_email, challenge_id, status, code, last_result, updated_at)
      VALUES (
        ${input.userEmail},
        ${input.challengeId},
        ${input.status},
        ${input.code},
        ${JSON.stringify(input.lastResult ?? null)}::jsonb,
        now()
      )
      ON CONFLICT (user_email, challenge_id) DO UPDATE SET
        status = CASE
          WHEN playground_progress.status = 'solved' THEN 'solved'
          ELSE EXCLUDED.status
        END,
        code = EXCLUDED.code,
        last_result = EXCLUDED.last_result,
        updated_at = now()
    `;
  } catch {
    // Tables may not be migrated yet; the client still keeps a local draft.
  }
}

export async function loadCoachThread(
  userEmail: string,
  challengeId: string | null,
): Promise<CoachMessage[]> {
  if (!mealsDbConfigured()) return [];
  try {
    const thread = await queryOne<{ id: string }>`
      SELECT id FROM playground_coach_threads
      WHERE user_email = ${userEmail}
        AND COALESCE(challenge_id, '') = ${challengeId ?? ""}
    `;
    if (!thread) return [];
    const rows = await query<{ role: "user" | "assistant"; content: string }>`
      SELECT role, content
      FROM playground_coach_messages
      WHERE thread_id = ${thread.id}
      ORDER BY created_at ASC
    `;
    return rows.map((row) => ({ role: row.role, content: row.content }));
  } catch {
    return [];
  }
}

export async function appendCoachMessages(input: {
  userEmail: string;
  challengeId: string | null;
  messages: CoachMessage[];
}): Promise<void> {
  if (!mealsDbConfigured() || input.messages.length === 0) return;
  try {
    const existing = await queryOne<{ id: string }>`
      SELECT id FROM playground_coach_threads
      WHERE user_email = ${input.userEmail}
        AND COALESCE(challenge_id, '') = ${input.challengeId ?? ""}
    `;
    let threadId = existing?.id;
    if (!threadId) {
      const created = await queryOne<{ id: string }>`
        INSERT INTO playground_coach_threads (user_email, challenge_id)
        VALUES (${input.userEmail}, ${input.challengeId})
        RETURNING id
      `;
      threadId = created?.id;
    } else {
      await query`
        UPDATE playground_coach_threads
        SET updated_at = now()
        WHERE id = ${threadId}
      `;
    }
    if (!threadId) return;
    for (const message of input.messages) {
      await query`
        INSERT INTO playground_coach_messages (thread_id, role, content)
        VALUES (${threadId}, ${message.role}, ${message.content})
      `;
    }
  } catch {
    // Persistence is best-effort until the migration is applied.
  }
}
