import assert from "node:assert/strict";
import { calculateDashboardStats, isUpcomingDate } from "@/lib/analytics/dashboard";
import type { Application } from "@/lib/types/database";
import { applicationSchema, applyStatusTransition } from "@/lib/validators/application";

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

const parsed = applicationSchema.parse({
  company: "Acme",
  title: "Frontend Intern",
  job_type: "internship",
  work_mode: "remote",
  status: "saved",
  priority: "medium",
  currency: "USD",
  tags: "react, nextjs"
});
assert.deepEqual(parsed.tags, ["react", "nextjs"]);
assert.throws(() =>
  applicationSchema.parse({ company: "Acme", title: "Dev", job_type: "internship", work_mode: "remote", salary_min: 10, salary_max: 5, currency: "USD" })
);
assert.equal(applyStatusTransition({ status: "applied", applied_date: null }, new Date("2026-05-25T10:00:00Z")).applied_date, "2026-05-25");
assert.equal(isUpcomingDate("2026-05-30", new Date("2026-05-25T00:00:00Z")), true);
assert.equal(isUpcomingDate("2026-06-10", new Date("2026-05-25T00:00:00Z")), false);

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
assert.equal(stats.totalApplications, 4);
assert.equal(stats.applicationsThisMonth, 3);
assert.equal(stats.responseRate, 67);
assert.equal(stats.upcomingDeadlines.length, 1);

console.log("All tests passed");
