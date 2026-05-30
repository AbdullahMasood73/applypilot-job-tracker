import { z } from "zod";

export const applicationStatuses = ["saved", "applied", "online_assessment", "interview", "offer", "rejected", "withdrawn", "archived"] as const;
export const jobTypes = ["internship", "full-time", "part-time", "contract", "freelance"] as const;
export const workModes = ["remote", "onsite", "hybrid"] as const;
export const priorities = ["low", "medium", "high"] as const;
export const sources = ["LinkedIn", "Indeed", "company website", "referral", "university", "GitHub", "other"] as const;

const emptyToUndefined = (value: unknown) => (value === "" ? undefined : value);
const numericField = z.preprocess(emptyToUndefined, z.coerce.number().nonnegative().optional());
const dateField = z.preprocess(emptyToUndefined, z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional());
const nullableUrl = z.preprocess(emptyToUndefined, z.string().url("Enter a valid URL").optional());

export const applicationSchema = z
  .object({
    company: z.string().trim().min(1, "Company is required").max(120),
    title: z.string().trim().min(1, "Job title is required").max(160),
    job_type: z.enum(jobTypes),
    work_mode: z.enum(workModes),
    location: z.string().trim().max(120).optional(),
    country: z.string().trim().max(80).optional(),
    salary_min: numericField,
    salary_max: numericField,
    currency: z.string().trim().min(3).max(3).default("USD"),
    application_url: nullableUrl,
    source: z.enum(sources).optional(),
    status: z.enum(applicationStatuses).default("saved"),
    priority: z.enum(priorities).default("medium"),
    deadline_date: dateField,
    applied_date: dateField,
    follow_up_date: dateField,
    notes: z.string().trim().max(8000).optional(),
    tags: z
      .string()
      .optional()
      .transform((value) =>
        value
          ? value
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean)
          : []
      )
  })
  .refine((data) => data.salary_min == null || data.salary_max == null || data.salary_min <= data.salary_max, {
    message: "Minimum salary cannot be greater than maximum salary",
    path: ["salary_max"]
  });

export type ApplicationFormValues = z.infer<typeof applicationSchema>;

export function applyStatusTransition<T extends { status: string; applied_date?: string | null; follow_up_date?: string | null }>(input: T, today = new Date()) {
  const next = { ...input };
  if (next.status === "applied" && !next.applied_date) {
    next.applied_date = today.toISOString().slice(0, 10);
  }
  if (["offer", "rejected", "withdrawn", "archived"].includes(next.status) && !input.follow_up_date) {
    next.follow_up_date = null;
  }
  return next;
}
