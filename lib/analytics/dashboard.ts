import { addDays, endOfMonth, isAfter, isBefore, isSameMonth, parseISO, startOfDay, startOfMonth } from "date-fns";
import type { ActivityLog, Application, Event } from "@/lib/types/database";

const terminalStatuses = new Set(["rejected", "withdrawn", "archived"]);
const responseStatuses = new Set(["interview", "offer", "rejected"]);
const appliedOrBeyond = new Set(["applied", "online_assessment", "interview", "offer", "rejected", "withdrawn", "archived"]);

export function isUpcomingDate(value: string | null, today = new Date(), days = 7) {
  if (!value) return false;
  const date = startOfDay(parseISO(value.includes("T") ? value : `${value}T00:00:00`));
  const start = startOfDay(today);
  const end = addDays(start, days);
  return !isBefore(date, start) && !isAfter(date, end);
}

export function calculateDashboardStats(applications: Application[], events: Event[] = [], logs: ActivityLog[] = [], today = new Date()) {
  const currentMonthStart = startOfMonth(today);
  const currentMonthEnd = endOfMonth(today);
  const applicationsThisMonth = applications.filter((app) => {
    const candidate = app.applied_date ? parseISO(`${app.applied_date}T00:00:00`) : parseISO(app.created_at);
    return !isBefore(candidate, currentMonthStart) && !isAfter(candidate, currentMonthEnd);
  }).length;

  const eligible = applications.filter((app) => appliedOrBeyond.has(app.status)).length;
  const responses = applications.filter((app) => responseStatuses.has(app.status)).length;

  const upcomingDeadlines = applications.filter((app) => !terminalStatuses.has(app.status) && isUpcomingDate(app.deadline_date, today));
  const followUpsDue = applications.filter((app) => !terminalStatuses.has(app.status) && isUpcomingDate(app.follow_up_date, today));
  const upcomingInterviews = events.filter((event) => !event.completed && isUpcomingDate(event.starts_at, today));

  const bookedInterviews = upcomingInterviews.filter((event) => /interview|phone screen/.test(event.event_type));
  const bookedIds = new Set(bookedInterviews.map((event) => event.application_id));
  const unbookedInterviews = applications.filter((app) => app.status === "interview" && !bookedIds.has(app.id));

  const byStatus = applications.reduce<Record<string, number>>((acc, app) => {
    acc[app.status] = (acc[app.status] ?? 0) + 1;
    return acc;
  }, {});

  const byMonth = applications.reduce<Record<string, number>>((acc, app) => {
    const date = app.applied_date ? parseISO(`${app.applied_date}T00:00:00`) : parseISO(app.created_at);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

  return {
    totalApplications: applications.length,
    applicationsThisMonth,
    interviewsScheduled: bookedInterviews.length + unbookedInterviews.length,
    offers: applications.filter((app) => app.status === "offer").length,
    rejected: applications.filter((app) => app.status === "rejected").length,
    responseRate: eligible === 0 ? 0 : Math.round((responses / eligible) * 100),
    upcomingDeadlines,
    followUpsDue,
    upcomingInterviews,
    recentActivity: logs.slice(0, 8),
    byStatus: Object.entries(byStatus).map(([status, total]) => ({ status, total })),
    overTime: Object.entries(byMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, total]) => ({ month, total }))
  };
}
