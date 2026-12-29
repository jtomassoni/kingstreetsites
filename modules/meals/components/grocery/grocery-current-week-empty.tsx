"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { syncGroceryForCurrentWeek } from "@meals/actions/grocery";
import { Button } from "@meals/components/ui/button";

export function GroceryCurrentWeekEmpty({ weekLabel }: { weekLabel: string }) {
  const router = useRouter();
  const [syncing, setSyncing] = useState(false);

  function syncWeek() {
    if (syncing) return;
    setSyncing(true);
    void syncGroceryForCurrentWeek().then((result) => {
      setSyncing(false);
      if ("error" in result || !("success" in result) || !result.success) {
        toast.error(
          "error" in result ? result.error : "Could not sync this week",
        );
        return;
      }
      if ("listId" in result && result.listId) {
        router.push(`/tools/meals/grocery/${result.listId}`);
        router.refresh();
        return;
      }
      toast.success("This week has no meals, so nothing was added.");
    });
  }

  return (
    <div className="mx-auto w-full max-w-xl space-y-3">
      <div>
        <h1 className="font-display text-lg font-semibold tracking-tight min-[400px]:text-xl md:text-2xl">
          Grocery
        </h1>
        <p className="text-sm text-muted-foreground">{weekLabel}</p>
      </div>
      <div className="space-y-3 rounded-xl border border-dashed border-border bg-card/60 px-4 py-6 text-sm text-muted-foreground">
        <p>
          {weekLabel} has no meals, so the grocery list stays empty. Meals from
          older weeks are not pulled in.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="gap-1.5"
            disabled={syncing}
            onClick={syncWeek}
          >
            {syncing ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RefreshCw className="size-4" />
            )}
            Sync week
          </Button>
          <Button type="button" variant="ghost" asChild>
            <Link href="/tools/meals/week">Open the week board</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
