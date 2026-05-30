import { z } from "zod";

const optionalUrl = z.preprocess((value) => (value === "" ? undefined : value), z.string().url().optional());

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  role: z.string().trim().max(120).optional(),
  email: z.preprocess((value) => (value === "" ? undefined : value), z.string().email().optional()),
  linkedin_url: optionalUrl,
  notes: z.string().trim().max(3000).optional()
});

export type ContactFormValues = z.infer<typeof contactSchema>;
