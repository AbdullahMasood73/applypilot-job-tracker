import type { SupabaseClient } from "@supabase/supabase-js";
import type { Json } from "@/lib/types/database";

export async function createActivityLog(
  supabase: SupabaseClient,
  input: { userId: string; applicationId: string; action: string; metadata?: Json }
) {
  const { error } = await supabase.from("activity_logs").insert({
    user_id: input.userId,
    application_id: input.applicationId,
    action: input.action,
    metadata: input.metadata ?? {}
  });
  if (error) throw error;
}
