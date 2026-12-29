"use client";

import { useEffect, useRef, useState } from "react";
import { loadLocalCoach, saveLocalCoach } from "@playground/lib/local";
import type { CoachMessage, RunSummary } from "@playground/types";

export function CoachPanel({
  threadId,
  challengeId,
  code,
  lastResult,
}: {
  threadId: string;
  challengeId?: string;
  code?: string;
  lastResult?: RunSummary | null;
}) {
  const [messages, setMessages] = useState<CoachMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const local = loadLocalCoach(threadId);
    setMessages(local);
    void fetch(
      `/api/tools/playground/coach?challengeId=${encodeURIComponent(challengeId ?? "office")}`,
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { messages?: CoachMessage[] } | null) => {
        if (data?.messages?.length) {
          setMessages(data.messages);
          saveLocalCoach(threadId, data.messages);
        }
      })
      .catch(() => undefined);
  }, [threadId, challengeId]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [messages, pending]);

  async function send() {
    const content = draft.trim();
    if (!content || pending) return;
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next);
    setDraft("");
    setPending(true);
    setError(null);
    saveLocalCoach(threadId, next);

    try {
      const res = await fetch("/api/tools/playground/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challengeId: challengeId ?? "office",
          messages: next,
          code,
          lastResult,
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || "Coach request failed.");
      }
      const withReply = [
        ...next,
        { role: "assistant" as const, content: data.reply },
      ];
      setMessages(withReply);
      saveLocalCoach(threadId, withReply);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Coach request failed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-[22rem] flex-col rounded-2xl border border-ink/[0.06] bg-white">
      <div className="border-b border-ink/[0.06] px-4 py-3">
        <p className="text-sm font-semibold text-ink">Stanley</p>
        <p className="text-xs text-ink-muted">
          Hints first. Full solutions only after you try.
        </p>
      </div>
      <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {messages.length === 0 ? (
          <p className="text-sm text-ink-muted">
            Ask for a hint, a complexity check, or how this pattern shows up in
            an AI workflow.
          </p>
        ) : (
          messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`rounded-xl px-3 py-2 text-sm leading-relaxed ${
                message.role === "user"
                  ? "ml-6 bg-brand/10 text-ink"
                  : "mr-6 bg-cream text-ink"
              }`}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
            </div>
          ))
        )}
        {pending ? (
          <p className="text-xs text-ink-faint">Stanley is thinking…</p>
        ) : null}
        {error ? <p className="text-xs text-red-700">{error}</p> : null}
      </div>
      <form
        className="flex gap-2 border-t border-ink/[0.06] p-3"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask a specific question…"
          className="min-w-0 flex-1 rounded-xl border border-ink/10 bg-cream px-3 py-2 text-sm outline-none focus:border-brand/40"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-ink px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}
