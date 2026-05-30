import Link from "next/link";
import { format, parseISO } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/supabase/server";
import type { Application, Event } from "@/lib/types/database";

export default async function CalendarPage() {
  const { supabase, user } = await requireUser();
  const [{ data: applications }, { data: events }] = await Promise.all([
    supabase.from("applications").select("*").eq("user_id", user.id),
    supabase.from("events").select("*").eq("user_id", user.id)
  ]);
  const rows = [
    ...((applications ?? []) as Application[]).flatMap((app) => [
      app.deadline_date ? { date: app.deadline_date, type: "Deadline", title: app.title, company: app.company, href: `/dashboard/applications/${app.id}` } : null,
      app.follow_up_date ? { date: app.follow_up_date, type: "Follow-up", title: app.title, company: app.company, href: `/dashboard/applications/${app.id}` } : null
    ]),
    ...((events ?? []) as Event[]).map((event) => ({ date: event.starts_at, type: event.event_type, title: event.title, company: "Interview/event", href: `/dashboard/applications/${event.application_id}` }))
  ].filter(Boolean).sort((a, b) => String(a!.date).localeCompare(String(b!.date)));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-normal">Calendar</h1>
        <p className="text-sm text-muted-foreground">Deadlines, follow-ups, assessments, and interviews in one chronological list.</p>
      </div>
      <Card>
        <CardHeader><CardTitle>Upcoming schedule</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {rows.map((row, index) => (
            <Link key={`${row!.href}-${row!.type}-${index}`} href={row!.href} className="grid gap-2 rounded-md border p-4 hover:bg-muted md:grid-cols-[140px_1fr_160px] md:items-center">
              <p className="font-medium">{format(parseISO(String(row!.date).includes("T") ? String(row!.date) : `${row!.date}T00:00:00`), "MMM d, yyyy h:mm a")}</p>
              <div>
                <p className="font-medium">{row!.title}</p>
                <p className="text-sm text-muted-foreground">{row!.company}</p>
              </div>
              <p className="text-sm text-muted-foreground">{row!.type}</p>
            </Link>
          ))}
          {!rows.length ? <p className="text-sm text-muted-foreground">No scheduled items yet.</p> : null}
        </CardContent>
      </Card>
    </div>
  );
}
