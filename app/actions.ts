"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient, requireUser } from "@/lib/supabase/server";
import { applicationSchema, applyStatusTransition } from "@/lib/validators/application";
import { contactSchema } from "@/lib/validators/contact";
import { documentMetadataSchema } from "@/lib/validators/document";
import { eventSchema } from "@/lib/validators/event";
import { createActivityLog } from "@/lib/activity";

function nullable<T>(value: T | undefined) {
  return value === undefined ? null : value;
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function createApplication(formData: FormData) {
  const { supabase, user } = await requireUser();
  const parsed = applicationSchema.parse(Object.fromEntries(formData));
  const transitioned = applyStatusTransition(parsed);
  const payload = {
    ...transitioned,
    user_id: user.id,
    location: nullable(transitioned.location),
    country: nullable(transitioned.country),
    source: nullable(transitioned.source),
    application_url: nullable(transitioned.application_url),
    deadline_date: nullable(transitioned.deadline_date),
    applied_date: nullable(transitioned.applied_date),
    follow_up_date: nullable(transitioned.follow_up_date),
    notes: nullable(transitioned.notes)
  };
  const { data, error } = await supabase.from("applications").insert(payload).select("id").single();
  if (error) throw error;
  await createActivityLog(supabase, { userId: user.id, applicationId: data.id, action: "created application", metadata: { company: parsed.company, title: parsed.title } });
  revalidatePath("/dashboard");
  redirect(`/dashboard/applications/${data.id}`);
}

export async function updateApplication(id: string, formData: FormData) {
  const { supabase, user } = await requireUser();
  const parsed = applicationSchema.parse(Object.fromEntries(formData));
  const { data: existing, error: readError } = await supabase.from("applications").select("status, follow_up_date").eq("id", id).eq("user_id", user.id).single();
  if (readError) throw readError;
  const transitioned = applyStatusTransition({ ...parsed, follow_up_date: parsed.follow_up_date ?? existing.follow_up_date });
  const { error } = await supabase
    .from("applications")
    .update({
      ...transitioned,
      location: nullable(transitioned.location),
      country: nullable(transitioned.country),
      source: nullable(transitioned.source),
      application_url: nullable(transitioned.application_url),
      deadline_date: nullable(transitioned.deadline_date),
      applied_date: nullable(transitioned.applied_date),
      follow_up_date: nullable(transitioned.follow_up_date),
      notes: nullable(transitioned.notes)
    })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw error;
  if (existing.status !== parsed.status) {
    await createActivityLog(supabase, { userId: user.id, applicationId: id, action: "status changed", metadata: { from: existing.status, to: parsed.status } });
  } else {
    await createActivityLog(supabase, { userId: user.id, applicationId: id, action: "updated application" });
  }
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/applications/${id}`);
}

export async function quickUpdateStatus(id: string, status: string) {
  const { supabase, user } = await requireUser();
  const { data: existing, error: readError } = await supabase.from("applications").select("status, applied_date").eq("id", id).eq("user_id", user.id).single();
  if (readError) throw readError;
  const next = applyStatusTransition({ status, applied_date: existing.applied_date, follow_up_date: null });
  const { error } = await supabase
    .from("applications")
    .update({ status: next.status, applied_date: next.applied_date, follow_up_date: next.follow_up_date })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw error;
  await createActivityLog(supabase, { userId: user.id, applicationId: id, action: "status changed", metadata: { from: existing.status, to: status } });
  revalidatePath("/dashboard");
}

export async function deleteApplication(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("applications").delete().eq("id", id).eq("user_id", user.id);
  if (error) throw error;
  revalidatePath("/dashboard");
  redirect("/dashboard/applications");
}

export async function addContact(applicationId: string, formData: FormData) {
  const { supabase, user } = await requireUser();
  const parsed = contactSchema.parse(Object.fromEntries(formData));
  const { error } = await supabase.from("contacts").insert({ ...parsed, user_id: user.id, application_id: applicationId });
  if (error) throw error;
  await createActivityLog(supabase, { userId: user.id, applicationId, action: "contact added", metadata: { name: parsed.name } });
  revalidatePath(`/dashboard/applications/${applicationId}`);
}

export async function addEvent(applicationId: string, formData: FormData) {
  const { supabase, user } = await requireUser();
  const parsed = eventSchema.parse(Object.fromEntries(formData));
  const { error } = await supabase.from("events").insert({ ...parsed, user_id: user.id, application_id: applicationId });
  if (error) throw error;
  await createActivityLog(supabase, { userId: user.id, applicationId, action: "interview/event added", metadata: { title: parsed.title, type: parsed.event_type } });
  revalidatePath(`/dashboard/applications/${applicationId}`);
}

export async function addDocumentMetadata(applicationId: string, metadata: unknown) {
  const { supabase, user } = await requireUser();
  const parsed = documentMetadataSchema.parse(metadata);
  const { error } = await supabase.from("documents").insert({ ...parsed, user_id: user.id, application_id: applicationId });
  if (error) throw error;
  await createActivityLog(supabase, { userId: user.id, applicationId, action: "document uploaded", metadata: { file: parsed.file_name, type: parsed.document_type } });
  revalidatePath(`/dashboard/applications/${applicationId}`);
}

export async function deleteDocument(documentId: string, applicationId: string, filePath: string) {
  const { supabase, user } = await requireUser();
  await supabase.storage.from("application-documents").remove([filePath]);
  const { error } = await supabase.from("documents").delete().eq("id", documentId).eq("user_id", user.id);
  if (error) throw error;
  await createActivityLog(supabase, { userId: user.id, applicationId, action: "document deleted" });
  revalidatePath(`/dashboard/applications/${applicationId}`);
}

export async function addNote(applicationId: string, formData: FormData) {
  const { supabase, user } = await requireUser();
  const note = String(formData.get("note") ?? "").trim();
  if (!note) return;
  const { data: app, error: readError } = await supabase.from("applications").select("notes").eq("id", applicationId).eq("user_id", user.id).single();
  if (readError) throw readError;
  const stamped = `\n\n[${new Date().toISOString().slice(0, 10)}] ${note}`;
  const { error } = await supabase.from("applications").update({ notes: `${app.notes ?? ""}${stamped}`.trim() }).eq("id", applicationId).eq("user_id", user.id);
  if (error) throw error;
  await createActivityLog(supabase, { userId: user.id, applicationId, action: "note added" });
  revalidatePath(`/dashboard/applications/${applicationId}`);
}
