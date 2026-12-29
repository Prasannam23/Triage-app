import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import { TicketListSkeleton } from "@/components/skeletons";
import { TicketsView } from "@/components/tickets/tickets-view";

export const metadata: Metadata = { title: "Tickets" };

export default function TicketsPage() {
  return (
    <>
      <PageHeader
        title="Tickets"
        actions={
          <Button asChild className="hidden lg:inline-flex">
            <Link href="/tickets/new">
              <Plus aria-hidden /> New ticket
            </Link>
          </Button>
        }
      />
      {/* useSearchParams needs a Suspense boundary for static rendering. */}
      <Suspense fallback={<TicketListSkeleton />}>
        <TicketsView />
      </Suspense>
    </>
  );
}
