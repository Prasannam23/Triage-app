import type { Metadata } from "next";
import { TicketDetail } from "@/components/tickets/ticket-detail";

export const metadata: Metadata = { title: "Ticket" };

export default function TicketPage({ params }: { params: { id: string } }) {
  return <TicketDetail id={Number(params.id)} />;
}
