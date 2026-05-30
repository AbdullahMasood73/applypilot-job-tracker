import { describe, expect, it } from "vitest";
import { calculateDashboardStats, isUpcomingDate } from "@/lib/analytics/dashboard";
import type { Application } from "@/lib/types/database";

function app(overrides: Partial<Application>): Application {
  return {
    id: crypto.randomUUID(),
    user_id: "u1",
    company: "Acme",
    title: "Intern",
    job_type: "internship",
    work_mode: "remote",
    location: null,
    country: null,
    salary_min: null,
    salary_max: null,
    currency: "USD",
    application_url: null,
    source: null,
    status: "saved",
    priority: "medium",
    deadline_date: null,
    applied_date: null,
    follow_up_date: null,
    notes: null,
    tags: [],
    created_at: "2026-05-20T00:00:00Z",
    updated_at: "2026-05-20T00:00:00Z",
    ...overrides
  };
}

describe("dashboard analytics", () => {
  it("detects upcoming deadlines within seven days", () => {
    expect(isUpcomingDate("2026-05-30", new Date("2026-05-25T00:00:00Z"))).toBe(true);
    expect(isUpcomingDate("2026-06-10", new Date("2026-05-25T00:00:00Z"))).toBe(false);
  });

  it("calculates response rate and month totals", () => {
    const stats = calculateDashboardStats(
      [
        app({ status: "applied", applied_date: "2026-05-22" }),
        app({ status: "interview", applied_date: "2026-05-23" }),
        app({ status: "rejected", applied_date: "2026-04-23" }),
        app({ status: "saved", created_at: "2026-05-24T00:00:00Z", deadline_date: "2026-05-28" })
      ],
      [],
      [],
      new Date("2026-05-25T00:00:00Z")
    );
    expect(stats.totalApplications).toBe(4);
    expect(stats.applicationsThisMonth).toBe(3);
    expect(stats.responseRate).toBe(67);
    expect(stats.upcomingDeadlines).toHaveLength(1);
  });
});
