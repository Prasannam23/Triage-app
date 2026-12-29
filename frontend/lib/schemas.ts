import { z } from "zod";
import { MAX_BODY_LENGTH } from "@/lib/constants";

export const newTicketSchema = z.object({
  subject: z.string().trim().min(3, "Add a subject of at least 3 characters").max(200, "Keep the subject under 200 characters"),
  body: z
    .string()
    .trim()
    .min(10, "Describe the issue in at least 10 characters")
    .max(MAX_BODY_LENGTH, `Keep the description under ${MAX_BODY_LENGTH} characters`),
  customer_email: z.string().trim().min(1, "Enter the customer's email").email("Enter a valid email address"),
});

export type NewTicketForm = z.infer<typeof newTicketSchema>;
