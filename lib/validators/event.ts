import { z } from "zod";

export const eventTypes = ["phone screen", "technical interview", "HR interview", "final interview", "online assessment", "deadline", "follow-up"] as const;

export const eventSchema = z.object({
  event_type: z.enum(eventTypes),
  title: z.string().trim().min(1, "Title is required").max(160),
  starts_at: z.string().min(1, "Date and time is required"),
  location_or_link: z.string().trim().max(240).optional(),
  notes: z.string().trim().max(4000).optional(),
  completed: z.coerce.boolean().default(false)
});

export type EventFormValues = z.infer<typeof eventSchema>;
