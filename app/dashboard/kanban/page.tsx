import { KanbanBoard } from "@/components/applications/kanban-board";
import { requireUser } from "@/lib/supabase/server";
import type { Application } from "@/lib/types/database";

export default async function KanbanPage() {
  const { supabase, user } = await requireUser();
  const { data } = await supabase.from("applications").select("*").eq("user_id", user.id).order("updated_at", { ascending: false });
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-normal">Kanban pipeline</h1>
        <p className="text-sm text-muted-foreground">Use status dropdowns to move applications and write activity logs.</p>
      </div>
      <KanbanBoard applications={(data ?? []) as Application[]} />
    </div>
  );
}
