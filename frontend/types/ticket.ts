export type Category = "billing" | "bug" | "feature_request" | "account" | "other";
export type Priority = "low" | "medium" | "high" | "urgent";
export type Status = "open" | "in_progress" | "resolved";
export type TriageStatus = "pending" | "done" | "failed";

export interface Ticket {
  id: number;
  subject: string;
  body: string;
  customer_email: string;
  category: Category | null;
  priority: Priority | null;
  summary: string | null;
  status: Status;
  triage_status: TriageStatus;
  created_at: string;
  updated_at: string;
}

export interface TicketPage {
  items: Ticket[];
  total: number;
  page: number;
  page_size: number;
}

export interface TicketFilters {
  status?: Status;
  priority?: Priority;
  category?: Category;
  search?: string;
  page: number;
  page_size: number;
}

export interface NewTicketInput {
  subject: string;
  body: string;
  customer_email: string;
}

export interface Stats {
  total: number;
  open: number;
  urgent: number;
  resolved_today: number;
  by_category: Partial<Record<Category, number>>;
  by_priority: Partial<Record<Priority, number>>;
  /** Not in the v1 contract yet. The dashboard shows "—" until the backend adds it. */
  avg_triage_seconds?: number | null;
}
