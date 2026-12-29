import type { Category, Priority, Status } from "@/types/ticket";

export const POLL_INTERVAL_MS = 2000;
export const PAGE_SIZE = 20;
export const MAX_BODY_LENGTH = 5000;

export const PRIORITIES: readonly Priority[] = ["low", "medium", "high", "urgent"];
export const CATEGORIES: readonly Category[] = ["billing", "bug", "feature_request", "account", "other"];
export const STATUSES: readonly Status[] = ["open", "in_progress", "resolved"];

export const PRIORITY_LABEL: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};
export const PRIORITY_RANK: Record<Priority, number> = { low: 0, medium: 1, high: 2, urgent: 3 };

export const CATEGORY_LABEL: Record<Category, string> = {
  billing: "Billing",
  bug: "Bug",
  feature_request: "Feature request",
  account: "Account",
  other: "Other",
};

export const STATUS_LABEL: Record<Status, string> = {
  open: "Open",
  in_progress: "In progress",
  resolved: "Resolved",
};
