import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TicketNotFound() {
  return (
    <div className="flex animate-fade-in flex-col items-center px-4 py-20 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <SearchX className="size-6" aria-hidden />
      </div>
      <h1 className="mt-4 text-xl font-semibold">Ticket not found</h1>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        It may have been deleted, or the link is wrong.
      </p>
      <Button asChild className="mt-6">
        <Link href="/tickets">Back to tickets</Link>
      </Button>
    </div>
  );
}
