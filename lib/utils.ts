import { format, parseISO } from "date-fns";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(value?: string | null, pattern = "MMM d, yyyy") {
  if (!value) return "Not set";
  const date = value.includes("T") ? parseISO(value) : parseISO(`${value}T00:00:00`);
  return format(date, pattern);
}

export function formatCurrency(min?: number | null, max?: number | null, currency = "USD") {
  if (min == null && max == null) return "Not listed";
  const formatter = new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 0 });
  if (min != null && max != null) return `${formatter.format(min)} - ${formatter.format(max)}`;
  return formatter.format(min ?? max ?? 0);
}

export const statusLabels = {
  saved: "Saved",
  applied: "Applied",
  online_assessment: "Online assessment",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
  archived: "Archived"
} as const;

export function getStatusLabel(status: string) {
  return statusLabels[status as keyof typeof statusLabels] ?? status;
}

export function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    saved: "bg-slate-100 text-slate-700 border-slate-200",
    applied: "bg-cyan-50 text-cyan-800 border-cyan-200",
    online_assessment: "bg-indigo-50 text-indigo-800 border-indigo-200",
    interview: "bg-amber-50 text-amber-800 border-amber-200",
    offer: "bg-emerald-50 text-emerald-800 border-emerald-200",
    rejected: "bg-rose-50 text-rose-800 border-rose-200",
    withdrawn: "bg-zinc-100 text-zinc-700 border-zinc-200",
    archived: "bg-stone-100 text-stone-700 border-stone-200"
  };
  return colors[status] ?? colors.saved;
}

export function getPriorityColor(priority: string) {
  const colors: Record<string, string> = {
    low: "bg-slate-100 text-slate-700 border-slate-200",
    medium: "bg-teal-50 text-teal-800 border-teal-200",
    high: "bg-orange-50 text-orange-800 border-orange-200"
  };
  return colors[priority] ?? colors.medium;
}
