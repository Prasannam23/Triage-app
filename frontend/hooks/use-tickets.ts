"use client";

import { useEffect, useRef } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { api, getErrorMessage } from "@/lib/api";
import { POLL_INTERVAL_MS } from "@/lib/constants";
import type { Status, Ticket, TicketFilters, TicketPage, TriageStatus } from "@/types/ticket";

export const ticketKeys = {
  all: ["tickets"] as const,
  lists: () => [...ticketKeys.all, "list"] as const,
  list: (f: TicketFilters) => [...ticketKeys.lists(), f] as const,
  detail: (id: number) => [...ticketKeys.all, "detail", id] as const,
  stats: ["stats"] as const,
};

function invalidateAll(qc: QueryClient) {
  void qc.invalidateQueries({ queryKey: ticketKeys.all });
  void qc.invalidateQueries({ queryKey: ticketKeys.stats });
}

export function useTickets(filters: TicketFilters) {
  return useQuery({
    queryKey: ticketKeys.list(filters),
    queryFn: ({ signal }) => api.listTickets(filters, signal),
    placeholderData: keepPreviousData,
    // Keep the list fresh while any visible ticket is still being triaged.
    refetchInterval: (q) =>
      q.state.data?.items.some((t) => t.triage_status === "pending") ? POLL_INTERVAL_MS : false,
  });
}

export function useTicket(id: number) {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ticketKeys.detail(id),
    queryFn: ({ signal }) => api.getTicket(id, signal),
    enabled: Number.isFinite(id),
    // Poll every 2s while pending; stops by itself on done or failed.
    refetchInterval: (q) => (q.state.data?.triage_status === "pending" ? POLL_INTERVAL_MS : false),
  });

  const prev = useRef<TriageStatus | undefined>(undefined);
  const current = query.data?.triage_status;
  useEffect(() => {
    if (prev.current === "pending" && current && current !== "pending") invalidateAll(qc);
    prev.current = current;
  }, [current, qc]);

  return query;
}

export function useStats() {
  return useQuery({
    queryKey: ticketKeys.stats,
    queryFn: ({ signal }) => api.getStats(signal),
  });
}

export function useCreateTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createTicket,
    onSuccess: (ticket) => {
      qc.setQueryData(ticketKeys.detail(ticket.id), ticket);
      invalidateAll(qc);
    },
  });
}

type ListSnapshot = [readonly unknown[], TicketPage | undefined][];

export function useUpdateStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: Status }) => api.updateStatus(id, status),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: ticketKeys.all });
      const prevDetail = qc.getQueryData<Ticket>(ticketKeys.detail(id));
      const prevLists: ListSnapshot = qc.getQueriesData<TicketPage>({ queryKey: ticketKeys.lists() });
      qc.setQueryData<Ticket>(ticketKeys.detail(id), (old) => (old ? { ...old, status } : old));
      qc.setQueriesData<TicketPage>({ queryKey: ticketKeys.lists() }, (old) =>
        old ? { ...old, items: old.items.map((t) => (t.id === id ? { ...t, status } : t)) } : old,
      );
      return { prevDetail, prevLists };
    },
    onError: (err, { id }, ctx) => {
      if (ctx) {
        qc.setQueryData(ticketKeys.detail(id), ctx.prevDetail);
        ctx.prevLists.forEach(([key, data]) => qc.setQueryData(key, data));
      }
      toast.error("Couldn't update status", { description: getErrorMessage(err) });
    },
    onSettled: () => invalidateAll(qc),
  });
}

export function useRetriage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.retriage(id),
    onSuccess: (ticket) => {
      qc.setQueryData(ticketKeys.detail(ticket.id), ticket); // pending → starts polling
      void qc.invalidateQueries({ queryKey: ticketKeys.lists() });
    },
    onError: (err) => toast.error("Couldn't start triage", { description: getErrorMessage(err) }),
  });
}

export function useDeleteTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.deleteTicket(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ticketKeys.lists() });
      const prevLists: ListSnapshot = qc.getQueriesData<TicketPage>({ queryKey: ticketKeys.lists() });
      qc.setQueriesData<TicketPage>({ queryKey: ticketKeys.lists() }, (old) =>
        old ? { ...old, items: old.items.filter((t) => t.id !== id), total: Math.max(0, old.total - 1) } : old,
      );
      return { prevLists };
    },
    onError: (err, _id, ctx) => {
      ctx?.prevLists.forEach(([key, data]) => qc.setQueryData(key, data));
      toast.error("Couldn't delete ticket", { description: getErrorMessage(err) });
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: ticketKeys.lists() });
      void qc.invalidateQueries({ queryKey: ticketKeys.stats });
    },
  });
}
