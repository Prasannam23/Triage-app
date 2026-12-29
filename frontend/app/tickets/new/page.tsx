import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { TicketForm } from "@/components/tickets/ticket-form";

export const metadata: Metadata = { title: "New ticket" };

export default function NewTicketPage() {
  return (
    <>
      <PageHeader
        title="New ticket"
        description="The AI will add a category, priority and summary."
        backHref="/tickets"
        backLabel="Tickets"
      />
      <TicketForm />
    </>
  );
}
