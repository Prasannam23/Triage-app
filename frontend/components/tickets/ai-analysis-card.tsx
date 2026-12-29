"use client";

import { AlertTriangle, RotateCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CategoryBadge, PriorityBadge, PriorityMeter, ShimmerPill } from "@/components/tickets/badges";
import { PRIORITY_LABEL } from "@/lib/constants";
import type { Ticket } from "@/types/ticket";

interface Props {
  ticket: Ticket;
  onRetriage: () => void;
  retriaging: boolean;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="mb-1.5 text-xs text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function AiAnalysisCard({ ticket, onRetriage, retriaging }: Props) {
  const pending = ticket.triage_status === "pending";
  const failed = ticket.triage_status === "failed";
  const done = ticket.triage_status === "done";

  return (
    /* 1px gradient border sets this card apart as the AI's output. */
    <section
      aria-busy={pending}
      aria-labelledby="ai-heading"
      className="rounded-xl bg-gradient-to-br from-primary/50 via-border to-border p-px shadow-soft"
    >
      <div className="rounded-[calc(var(--radius)-1px)] bg-card p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 id="ai-heading" className="flex items-center gap-2 text-sm font-semibold">
            <span className="flex size-7 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <Sparkles className="size-4" aria-hidden />
            </span>
            AI analysis
          </h2>
          {done && (
            <Button variant="ghost" size="sm" onClick={onRetriage} disabled={retriaging} className="-mr-2">
              <RotateCw className={retriaging ? "animate-spin" : undefined} aria-hidden />
              Re-run triage
            </Button>
          )}
        </div>

        {/* Announces triage progress to screen readers. */}
        <p className="sr-only" role="status" aria-live="polite">
          {pending && "AI is analyzing this ticket."}
          {failed && "Triage failed."}
          {done && "Triage finished."}
        </p>

        {pending && (
          <div className="mt-4 space-y-4">
            <ShimmerPill label="AI is analyzing…" className="h-7" />
            <div className="flex gap-8">
              <div className="space-y-2">
                <Skeleton className="h-3 w-14" />
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3 w-14" />
                <Skeleton className="h-6 w-28 rounded-full" />
              </div>
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-11/12" />
              <Skeleton className="h-3.5 w-2/3" />
            </div>
          </div>
        )}

        {failed && (
          <div className="mt-4 flex flex-col items-start gap-3 rounded-xl border border-destructive/25 bg-destructive/5 p-4">
            <p className="flex items-start gap-2 text-sm">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
              Triage didn&apos;t finish. Retry to get a category, priority and summary.
            </p>
            <Button onClick={onRetriage} disabled={retriaging}>
              <RotateCw className={retriaging ? "animate-spin" : undefined} aria-hidden />
              Retry triage
            </Button>
          </div>
        )}

        {done && (
          <dl className="mt-4 animate-pop space-y-5">
            <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
              <Field label="Category">{ticket.category ? <CategoryBadge category={ticket.category} className="px-3 py-1 text-sm" /> : "—"}</Field>
              <Field label="Priority">
                {ticket.priority ? (
                  <span className="flex items-center gap-2.5">
                    <PriorityMeter priority={ticket.priority} />
                    <PriorityBadge priority={ticket.priority} className="px-3 py-1 text-sm" />
                    <span className="sr-only">{PRIORITY_LABEL[ticket.priority]} priority</span>
                  </span>
                ) : (
                  "—"
                )}
              </Field>
            </div>
            <Field label="Summary">
              <p className="border-l-2 border-primary/40 pl-3 text-[15px] leading-relaxed">{ticket.summary ?? "—"}</p>
            </Field>
          </dl>
        )}
      </div>
    </section>
  );
}
