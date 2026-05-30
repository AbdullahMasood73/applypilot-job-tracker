import Link from "next/link";
import { ArrowRight, CalendarClock, CheckCircle2, ClipboardList, Send, ThumbsDown, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { StatusChart, OverTimeChart } from "@/components/dashboard/charts";
import { requireUser } from "@/lib/supabase/server";
import { calculateDashboardStats } from "@/lib/analytics/dashboard";
import type { ActivityLog, Application, Event } from "@/lib/types/database";
import { formatDate, getStatusLabel } from "@/lib/utils";

const statIcons = [ClipboardList, TrendingUp, CalendarClock, CheckCircle2, ThumbsDown, Send];

export default async function DashboardPage() {
  const { supabase, user } = await requireUser();
  const [{ data: applications }, { data: events }, { data: logs }] = await Promise.all([
    supabase.from("applications").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("events").select("*").eq("user_id", user.id).order("starts_at", { ascending: true }),
    supabase.from("activity_logs").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(12)
  ]);
  const stats = calculateDashboardStats((applications ?? []) as Application[], (events ?? []) as Event[], (logs ?? []) as ActivityLog[]);
  const cards = [
    ["Total applications", stats.totalApplications],
    ["This month", stats.applicationsThisMonth],
    ["Interviews scheduled", stats.interviewsScheduled],
    ["Offers", stats.offers],
    ["Rejected", stats.rejected],
    ["Response rate", `${stats.responseRate}%`]
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-normal">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Applications this month are counted by applied date when available, otherwise created date.</p>
        </div>
        <Link href="/dashboard/applications/new" className="inline-flex items-center gap-2 text-sm font-medium text-primary">
          Create application <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        {cards.map(([label, value], index) => {
          const Icon = statIcons[index];
          return (
            <Card key={label}>
              <CardHeader className="pb-2">
                <Icon className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm text-muted-foreground">{label}</CardTitle>
              </CardHeader>
              <CardContent><p className="text-2xl font-bold">{value}</p></CardContent>
            </Card>
          );
        })}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Applications by status</CardTitle></CardHeader>
          <CardContent><StatusChart data={stats.byStatus} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Applications over time</CardTitle></CardHeader>
          <CardContent><OverTimeChart data={stats.overTime} /></CardContent>
        </Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Upcoming deadlines</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {stats.upcomingDeadlines.length ? stats.upcomingDeadlines.map((app) => (
              <Link key={app.id} href={`/dashboard/applications/${app.id}`} className="block rounded-md border p-3 hover:bg-muted">
                <p className="font-medium">{app.company}</p>
                <p className="text-sm text-muted-foreground">{app.title} · {formatDate(app.deadline_date)}</p>
              </Link>
            )) : <p className="text-sm text-muted-foreground">No deadlines in the next 7 days.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Follow-ups due</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {stats.followUpsDue.length ? stats.followUpsDue.map((app) => (
              <Link key={app.id} href={`/dashboard/applications/${app.id}`} className="block rounded-md border p-3 hover:bg-muted">
                <p className="font-medium">{app.company}</p>
                <p className="text-sm text-muted-foreground">{formatDate(app.follow_up_date)}</p>
              </Link>
            )) : <p className="text-sm text-muted-foreground">No follow-ups due this week.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pipeline health</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Progress value={stats.responseRate} />
            <p className="text-sm text-muted-foreground">{stats.responseRate}% response rate from applied-or-beyond applications.</p>
            <div className="space-y-2 pt-2">
              {stats.recentActivity.map((log) => (
                <p key={log.id} className="text-sm"><span className="font-medium">{log.action}</span> <span className="text-muted-foreground">{formatDate(log.created_at, "MMM d, h:mm a")}</span></p>
              ))}
              {!stats.recentActivity.length ? <p className="text-sm text-muted-foreground">Activity appears here as you work.</p> : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
