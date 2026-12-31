import type {
  NewTicketInput,
  Stats,
  Status,
  Ticket,
  TicketFilters,
  TicketPage,
} from "@/types/ticket";

export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function baseUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;
  if (!url) throw new ApiError("NEXT_PUBLIC_API_URL is not set. Add it to .env.local.", 0);
  return url.replace(/\/+$/, "");
}

interface ValidationItem {
  msg?: string;
  loc?: (string | number)[];
}

/** The API sends { detail: string }; FastAPI 422s may send detail as a list. */
function extractDetail(payload: unknown, fallback: string): string {
  if (typeof payload !== "object" || payload === null || !("detail" in payload)) return fallback;
  const { detail } = payload as { detail: unknown };
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    const msgs = (detail as ValidationItem[])
      .map((d) => (d.loc ? `${d.loc[d.loc.length - 1]}: ${d.msg ?? "invalid"}` : d.msg))
      .filter(Boolean);
    if (msgs.length) return msgs.join(". ");
  }
  return fallback;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  // Only set Content-Type when sending a body, so GETs stay "simple" CORS requests.
  if (init.body) headers.set("Content-Type", "application/json");

  let res: Response;
  try {
    res = await fetch(`${baseUrl()}${path}`, { ...init, headers });
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }

  if (res.status === 204) return undefined as T;

  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    /* non-JSON body */
  }
  if (!res.ok) {
    throw new ApiError(extractDetail(payload, `Request failed (${res.status})`), res.status);
  }
  return payload as T;
}

export function getErrorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return "Something went wrong. Try again.";
}

export interface Alert {
  id: number;
  ticket_id: number | null;
  subject: string;
  ok: boolean;
  error: string | null;
  created_at: string;
}

export const api = {
  getAlerts(signal?: AbortSignal) {
    return request<{ configured: boolean; items: Alert[] }>("/alerts", { signal });
  },
  testAlert() {
    return request<{ ok: boolean }>("/alerts/test", { method: "POST" });
  },
  listTickets(filters: TicketFilters, signal?: AbortSignal): Promise<TicketPage> {
    const qs = new URLSearchParams();
    (Object.entries(filters) as [string, string | number | undefined][]).forEach(([k, v]) => {
      if (v !== undefined && v !== "") qs.set(k, String(v));
    });
    return request<TicketPage>(`/tickets?${qs.toString()}`, { signal });
  },
  getTicket(id: number, signal?: AbortSignal): Promise<Ticket> {
    return request<Ticket>(`/tickets/${id}`, { signal });
  },
  createTicket(input: NewTicketInput): Promise<Ticket> {
    return request<Ticket>("/tickets", { method: "POST", body: JSON.stringify(input) });
  },
  updateStatus(id: number, status: Status): Promise<Ticket> {
    return request<Ticket>(`/tickets/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
  },
  retriage(id: number): Promise<Ticket> {
    return request<Ticket>(`/tickets/${id}/retriage`, { method: "POST" });
  },
  deleteTicket(id: number): Promise<void> {
    return request<void>(`/tickets/${id}`, { method: "DELETE" });
  },
  getStats(signal?: AbortSignal): Promise<Stats> {
    return request<Stats>("/stats", { signal });
  },
};
