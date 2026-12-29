"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Mail, Sparkles, Tags, Gauge, TextQuote, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getErrorMessage } from "@/lib/api";
import { MAX_BODY_LENGTH } from "@/lib/constants";
import { newTicketSchema, type NewTicketForm } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { useCreateTicket } from "@/hooks/use-tickets";

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} role="alert" className="mt-1.5 animate-fade-in text-sm text-destructive">
      {message}
    </p>
  ) : null;
}

const NEXT_STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Tags, title: "Category", text: "Billing, bug, feature request, account or other." },
  { icon: Gauge, title: "Priority", text: "From low to urgent, based on impact and tone." },
  { icon: TextQuote, title: "Summary", text: "One line your team can scan." },
];

export function TicketForm() {
  const router = useRouter();
  const create = useCreateTicket();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<NewTicketForm>({
    resolver: zodResolver(newTicketSchema),
    defaultValues: { subject: "", body: "", customer_email: "" },
    mode: "onTouched",
  });

  const length = watch("body").length;
  const ratio = length / MAX_BODY_LENGTH;
  const busy = isSubmitting || create.isPending;

  const onSubmit = handleSubmit(async (values) => {
    try {
      const ticket = await create.mutateAsync(values);
      toast.success("Ticket created", { description: "AI triage is running." });
      router.push(`/tickets/${ticket.id}`);
    } catch (err) {
      toast.error("Couldn't create ticket", { description: getErrorMessage(err) });
    }
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,40rem)_20rem] lg:gap-10">
      <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-xl border bg-card p-4 shadow-soft sm:p-6">
        <div>
          <Label htmlFor="subject" className="mb-2 block">Subject</Label>
          <Input
            id="subject"
            autoComplete="off"
            placeholder="Can't log in after password reset"
            aria-invalid={!!errors.subject}
            aria-describedby="subject-error"
            {...register("subject")}
          />
          <FieldError id="subject-error" message={errors.subject?.message} />
        </div>

        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <Label htmlFor="body">Description</Label>
            <span id="body-count" className={cn("text-xs tabular-nums", ratio > 1 ? "text-destructive" : "text-muted-foreground")}>
              {length.toLocaleString()} / {MAX_BODY_LENGTH.toLocaleString()}
            </span>
          </div>
          <Textarea
            id="body"
            rows={7}
            placeholder="What happened, what the customer expected, and any steps to reproduce."
            aria-invalid={!!errors.body}
            aria-describedby="body-count body-error"
            {...register("body")}
          />
          <div aria-hidden className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
            <div
              className={cn("h-full rounded-full transition-[width,background-color] duration-200", ratio > 1 ? "bg-destructive" : ratio > 0.9 ? "bg-priority-high" : "bg-primary/70")}
              style={{ width: `${Math.min(100, ratio * 100)}%` }}
            />
          </div>
          <FieldError id="body-error" message={errors.body?.message} />
        </div>

        <div>
          <Label htmlFor="customer_email" className="mb-2 block">Customer email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              id="customer_email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              placeholder="name@company.com"
              className="pl-10"
              aria-invalid={!!errors.customer_email}
              aria-describedby="email-error"
              {...register("customer_email")}
            />
          </div>
          <FieldError id="email-error" message={errors.customer_email?.message} />
        </div>

        <Button type="submit" disabled={busy} className="h-12 w-full text-[15px] lg:h-11">
          {busy ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />}
          {busy ? "Creating…" : "Create and triage"}
        </Button>
      </form>

      <aside aria-label="What happens next" className="hidden lg:block">
        <div className="sticky top-24 rounded-xl bg-gradient-to-br from-primary/50 via-border to-border p-px">
          <div className="rounded-[calc(var(--radius)-1px)] bg-card p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="size-4 text-primary" aria-hidden /> What the AI adds
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">Seconds after you submit, the ticket is read and tagged.</p>
            <ul className="mt-4 space-y-4">
              {NEXT_STEPS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-sm font-medium">{title}</p>
                    <p className="text-sm text-muted-foreground">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
}
