import { describe, expect, it } from "vitest";
import { applicationSchema, applyStatusTransition } from "@/lib/validators/application";

describe("application validation", () => {
  it("validates required application fields", () => {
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
    expect(parsed.tags).toEqual(["react", "nextjs"]);
  });

  it("rejects inverted salary ranges", () => {
    expect(() =>
      applicationSchema.parse({ company: "Acme", title: "Dev", job_type: "internship", work_mode: "remote", salary_min: 10, salary_max: 5, currency: "USD" })
    ).toThrow();
  });

  it("sets applied date when moving to applied", () => {
    expect(applyStatusTransition({ status: "applied", applied_date: null }, new Date("2026-05-25T10:00:00Z")).applied_date).toBe("2026-05-25");
  });
});
