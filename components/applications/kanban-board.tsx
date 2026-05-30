"use client";

import Link from "next/link";
import { useTransition } from "react";
import { toast } from "sonner";
import { quickUpdateStatus } from "@/app/actions";
import { Select } from "@/components/ui/select";
import type { Application } from "@/lib/types/database";
import { applicationStatuses } from "@/lib/validators/application";
import { formatDate, getStatusLabel } from "@/lib/utils";

export function KanbanBoard({ applications }: { applications: Application[] }) {
  const [, startTransition] = useTransition();

  function update(id: string, status: string) {
    startTransition(async () => {
      await quickUpdateStatus(id, status);
      toast.success("Status updated");
    });
  }

  return (
    <div className="grid gap-4 xl:grid-cols-4 2xl:grid-cols-8">
      {applicationStatuses.map((status) => {
        const items = applications.filter((app) => app.status === status);
        return (
          <section key={status} className="min-h-64 rounded-lg border bg-card">
            <div className="border-b p-3">
              <h2 className="text-sm font-semibold">{getStatusLabel(status)} <span className="text-muted-foreground">({items.length})</span></h2>
            </div>
            <div className="space-y-3 p-3">
              {items.map((app) => (
                <article key={app.id} className="rounded-md border bg-white p-3 shadow-sm">
                  <Link href={`/dashboard/applications/${app.id}`} className="font-medium hover:text-primary">{app.company}</Link>
                  <p className="text-sm text-muted-foreground">{app.title}</p>
                  <p className="mt-2 text-xs text-muted-foreground">Deadline: {formatDate(app.deadline_date)}</p>
                  <Select className="mt-3 h-9" value={app.status} onChange={(event) => update(app.id, event.target.value)}>
                    {applicationStatuses.map((value) => <option key={value} value={value}>{getStatusLabel(value)}</option>)}
                  </Select>
                </article>
              ))}
              {!items.length ? <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">No cards here.</p> : null}
            </div>
          </section>
        );
      })}
    </div>
  );
}
