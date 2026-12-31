"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function AlertsView() {
  const client = useQueryClient();
  const { data, error, isPending } = useQuery({
    queryKey: ["alerts"],
    queryFn: ({ signal }) => api.getAlerts(signal),
    refetchInterval: 10_000,
  });
  const test = useMutation({
    mutationFn: api.testAlert,
    onSettled: () => client.invalidateQueries({ queryKey: ["alerts"] }),
  });

  if (isPending) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (!data) return <p className="text-sm text-priority-urgent">{getErrorMessage(error)}</p>;

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="text-sm font-medium">
          {data.configured ? "n8n webhook connected" : "Not set up: add N8N_WEBHOOK_URL on the server"}
        </p>
        <Button onClick={() => test.mutate()} disabled={!data.configured || test.isPending}>
          {test.isPending ? "Sending…" : "Send test alert"}
        </Button>
      </Card>
      <p role="status" className="text-sm text-muted-foreground">
        {test.error
          ? getErrorMessage(test.error)
          : test.data && (test.data.ok ? "Test delivered to n8n." : "n8n did not accept the test.")}
      </p>
      {data.items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No alerts sent yet.</p>
      ) : (
        <Card className="divide-y">
          {data.items.map((a) => (
            <div key={a.id} className="flex items-start justify-between gap-3 p-4 text-sm">
              <div className="min-w-0">
                {a.ticket_id ? (
                  <Link href={`/tickets/${a.ticket_id}`} className="font-medium hover:underline">
                    {a.subject}
                  </Link>
                ) : (
                  <span className="font-medium">{a.subject}</span>
                )}
                <p className="break-words text-muted-foreground">
                  {new Date(a.created_at).toLocaleString()}
                  {a.error && ` · ${a.error}`}
                </p>
              </div>
              <span className={a.ok ? "text-muted-foreground" : "text-priority-urgent"}>
                {a.ok ? "Sent" : "Failed"}
              </span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
