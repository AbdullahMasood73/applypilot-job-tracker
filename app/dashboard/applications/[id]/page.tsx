import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { notFound } from "next/navigation";
import { ApplicationDetailTabs, DeleteApplicationButton } from "@/components/applications/detail-tabs";
import { PriorityBadge, StatusBadge } from "@/components/applications/status-badge";
import { ApplicationForm } from "@/components/forms/application-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ActivityLog, Application, Contact, Document, Event } from "@/lib/types/database";
import { requireUser } from "@/lib/supabase/server";

export default async function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  const [{ data: application }, { data: contacts }, { data: events }, { data: documents }, { data: logs }] = await Promise.all([
    supabase.from("applications").select("*").eq("id", id).eq("user_id", user.id).single(),
    supabase.from("contacts").select("*").eq("application_id", id).eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("events").select("*").eq("application_id", id).eq("user_id", user.id).order("starts_at", { ascending: true }),
    supabase.from("documents").select("*").eq("application_id", id).eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("activity_logs").select("*").eq("application_id", id).eq("user_id", user.id).order("created_at", { ascending: false })
  ]);
  if (!application) notFound();
  const app = application as Application;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            <StatusBadge status={app.status} />
            <PriorityBadge priority={app.priority} />
          </div>
          <h1 className="text-2xl font-bold tracking-normal">{app.company}</h1>
          <p className="text-muted-foreground">{app.title}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {app.application_url ? (
            <Link href={app.application_url} target="_blank">
              <Button variant="secondary"><ExternalLink className="h-4 w-4" />Apply link</Button>
            </Link>
          ) : null}
          <DeleteApplicationButton id={app.id} />
        </div>
      </div>
      <ApplicationDetailTabs
        application={app}
        contacts={(contacts ?? []) as Contact[]}
        events={(events ?? []) as Event[]}
        documents={(documents ?? []) as Document[]}
        logs={(logs ?? []) as ActivityLog[]}
        aiEnabled={Boolean(process.env.OPENAI_API_KEY)}
      />
      <Card>
        <CardHeader><CardTitle>Edit application</CardTitle></CardHeader>
        <CardContent><ApplicationForm application={app} /></CardContent>
      </Card>
    </div>
  );
}
