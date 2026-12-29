"use client";

import { notFound, useRouter } from "next/navigation";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import { TicketDetailSkeleton } from "@/components/skeletons";
import { ErrorState } from "@/components/state";
import { AiAnalysisCard } from "@/components/tickets/ai-analysis-card";
import { PriorityRail } from "@/components/tickets/badges";
import { DeleteTicketDialog } from "@/components/tickets/delete-ticket-dialog";
import { StatusSelect } from "@/components/tickets/status-select";
import { ApiError, getErrorMessage } from "@/lib/api";
import { formatDateTime, relativeTime } from "@/lib/utils";
import { useDeleteTicket, useRetriage, useTicket, useUpdateStatus } from "@/hooks/use-tickets";

export function TicketDetail({ id }: { id: number }) {
  const router = useRouter();
  const query = useTicket(id);
  const updateStatus = useUpdateStatus();
  const retriage = useRetriage();
  const remove = useDeleteTicket();

  if (!Number.isFinite(id)) notFound();
  if (query.isPending) return <TicketDetailSkeleton />;
  if (query.isError) {
    if (query.error instanceof ApiError && query.error.status === 404) notFound();
    return (
      <>
        <PageHeader title="Ticket" backHref="/tickets" backLabel="Tickets" />
        <ErrorState message={getErrorMessage(query.error)} onRetry={() => void query.refetch()} />
      </>
    );
  }

  const ticket = query.data;

  const onDelete = async () => {
    try {
      await remove.mutateAsync(ticket.id);
      toast.success("Ticket deleted");
      router.replace("/tickets");
    } catch {
      /* the hook already toasted the error */
    }
  };

  return (
    <div>
      <PageHeader
        title={ticket.subject}
        backHref="/tickets"
        backLabel="Tickets"
        actions={<DeleteTicketDialog onConfirm={onDelete} deleting={remove.isPending} />}
      />

      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <StatusSelect value={ticket.status} onChange={(status) => updateStatus.mutate({ id: ticket.id, status })} />
        <p className="text-sm text-muted-foreground">
          <span className="tabular-nums">#{ticket.id}</span>
          <span aria-hidden className="mx-2">/</span>
          Created{" "}
          <time dateTime={ticket.created_at} title={formatDateTime(ticket.created_at)}>
            {relativeTime(ticket.created_at)}
          </time>
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start">
        {/* On a phone the AI result comes first: it's what the team acts on. */}
        <div className="space-y-4 lg:col-start-2 lg:row-start-1">
          <AiAnalysisCard ticket={ticket} onRetriage={() => retriage.mutate(ticket.id)} retriaging={retriage.isPending} />
          <Card className="p-4 sm:p-5">
            <h2 className="mb-3 text-sm font-semibold">Details</h2>
            <dl className="divide-y text-sm">
              <div className="flex justify-between gap-4 pb-2.5">
                <dt className="text-muted-foreground">Created</dt>
                <dd className="text-right tabular-nums">{formatDateTime(ticket.created_at)}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-muted-foreground">Last updated</dt>
                <dd className="text-right tabular-nums">{formatDateTime(ticket.updated_at)}</dd>
              </div>
              <div className="flex justify-between gap-4 pt-2.5">
                <dt className="text-muted-foreground">Ticket ID</dt>
                <dd className="tabular-nums">#{ticket.id}</dd>
              </div>
            </dl>
          </Card>
        </div>

        <Card className="relative overflow-hidden lg:col-start-1 lg:row-start-1">
          <PriorityRail ticket={ticket} />
          <div className="flex items-center gap-3 border-b px-5 py-3.5">
            <Avatar email={ticket.customer_email} className="size-10" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">Customer</p>
              <a
                href={`mailto:${ticket.customer_email}`}
                className="inline-flex min-h-8 max-w-full items-center gap-1.5 break-all rounded text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Mail className="size-3.5 shrink-0" aria-hidden />
                {ticket.customer_email}
              </a>
            </div>
          </div>
          <div className="px-5 py-4">
            <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">{ticket.body}</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
