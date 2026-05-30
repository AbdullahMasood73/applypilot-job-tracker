import Link from "next/link";
import { Plus } from "lucide-react";
import { ApplicationsTable } from "@/components/applications/applications-table";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/supabase/server";
import type { Application } from "@/lib/types/database";

export default async function ApplicationsPage() {
  const { supabase, user } = await requireUser();
  const { data } = await supabase.from("applications").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-normal">Applications</h1>
          <p className="text-sm text-muted-foreground">Search, filter, sort, and open each application workflow.</p>
        </div>
        <Link href="/dashboard/applications/new"><Button><Plus className="h-4 w-4" />Create application</Button></Link>
      </div>
      <ApplicationsTable applications={(data ?? []) as Application[]} />
    </div>
  );
}
