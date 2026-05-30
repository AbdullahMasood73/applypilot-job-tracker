"use client";

import { useState, useTransition } from "react";
import { Loader2, FileUp, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { addContact, addDocumentMetadata, addEvent, addNote, deleteApplication, deleteDocument } from "@/app/actions";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Tabs } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { ActivityLog, Application, Contact, Document, Event } from "@/lib/types/database";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { documentTypes } from "@/lib/validators/document";
import { eventTypes } from "@/lib/validators/event";
import { formatCurrency, formatDate } from "@/lib/utils";

type DetailProps = {
  application: Application;
  contacts: Contact[];
  events: Event[];
  documents: Document[];
  logs: ActivityLog[];
  aiEnabled: boolean;
};

export function ApplicationDetailTabs(props: DetailProps) {
  return (
    <Tabs
      tabs={[
        { value: "overview", label: "Overview", content: <Overview {...props} /> },
        { value: "notes", label: "Notes", content: <Notes app={props.application} aiEnabled={props.aiEnabled} /> },
        { value: "contacts", label: "Contacts", content: <Contacts applicationId={props.application.id} contacts={props.contacts} /> },
        { value: "events", label: "Interviews/events", content: <Events applicationId={props.application.id} events={props.events} /> },
        { value: "documents", label: "Documents", content: <Documents application={props.application} documents={props.documents} /> },
        { value: "activity", label: "Activity", content: <Activity logs={props.logs} /> }
      ]}
    />
  );
}

function Overview({ application }: DetailProps) {
  return (
    <Card>
      <CardContent className="grid gap-4 pt-5 md:grid-cols-3">
        {[
          ["Job type", application.job_type],
          ["Work mode", application.work_mode],
          ["Location", [application.location, application.country].filter(Boolean).join(", ") || "Not set"],
          ["Compensation", formatCurrency(application.salary_min, application.salary_max, application.currency)],
          ["Deadline", formatDate(application.deadline_date)],
          ["Applied", formatDate(application.applied_date)],
          ["Follow-up", formatDate(application.follow_up_date)],
          ["Source", application.source ?? "Not set"],
          ["Tags", application.tags.join(", ") || "None"]
        ].map(([label, value]) => (
          <div key={label} className="rounded-md border p-3">
            <p className="text-xs font-semibold uppercase text-muted-foreground">{label}</p>
            <p className="mt-1 text-sm font-medium">{value}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function Notes({ app, aiEnabled }: { app: Application; aiEnabled: boolean }) {
  const [result, setResult] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  async function generateChecklist() {
    startTransition(async () => {
      const response = await fetch("/api/ai/checklist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company: app.company, title: app.title, notes: app.notes, status: app.status, applicationId: app.id })
      });
      const data = (await response.json()) as { checklist?: string; error?: string };
      if (!response.ok) {
        toast.error(data.error ?? "Could not generate checklist");
        return;
      }
      setResult(data.checklist ?? "");
      toast.success("Checklist generated");
    });
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap text-sm leading-6">{app.notes || "No notes yet."}</p>
        </CardContent>
      </Card>
      <form action={addNote.bind(null, app.id)} className="space-y-3">
        <FormField label="New note" required hint="Add a follow-up detail, recruiter update, interview prep item, or anything you want in the timeline.">
          <Textarea name="note" placeholder="Example: Follow up with recruiter next Tuesday about the online assessment." required />
        </FormField>
        <SubmitButton pendingText="Adding note...">Add note</SubmitButton>
      </form>
      {aiEnabled ? (
        <div className="space-y-3">
          <Button type="button" variant="secondary" onClick={generateChecklist} disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {pending ? "Generating..." : "Generate preparation checklist"}
          </Button>
          {result ? <Card><CardContent className="whitespace-pre-wrap pt-5 text-sm leading-6">{result}</CardContent></Card> : null}
        </div>
      ) : (
        <p className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">AI checklist is disabled because OPENAI_API_KEY is not configured.</p>
      )}
    </div>
  );
}

function Contacts({ applicationId, contacts }: { applicationId: string; contacts: Contact[] }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <div className="space-y-3">
        {contacts.map((contact) => (
          <Card key={contact.id}>
            <CardContent className="pt-5">
              <p className="font-medium">{contact.name}</p>
              <p className="text-sm text-muted-foreground">{[contact.role, contact.email].filter(Boolean).join(" - ") || "No role or email saved"}</p>
              <p className="mt-2 text-sm">{contact.notes}</p>
            </CardContent>
          </Card>
        ))}
        {!contacts.length ? <p className="text-sm text-muted-foreground">No contacts yet.</p> : null}
      </div>
      <form action={addContact.bind(null, applicationId)} className="space-y-3 rounded-lg border bg-card p-4">
        <FormField label="Contact name" required hint="Example: Ayesha Khan, John Smith">
          <Input name="name" placeholder="Enter contact name" required />
        </FormField>
        <FormField label="Role" hint="Example: recruiter, hiring manager, referral, employee">
          <Input name="role" placeholder="Recruiter" />
        </FormField>
        <FormField label="Email" hint="Optional, if you have it.">
          <Input name="email" type="email" placeholder="name@company.com" />
        </FormField>
        <FormField label="LinkedIn URL" hint="Paste their profile link if available.">
          <Input name="linkedin_url" type="url" placeholder="https://www.linkedin.com/in/username" />
        </FormField>
        <FormField label="Contact notes" hint="How they are connected to this application.">
          <Textarea name="notes" placeholder="Example: Met at university career fair; said to follow up after applying." />
        </FormField>
        <SubmitButton pendingText="Adding contact...">Add contact</SubmitButton>
      </form>
    </div>
  );
}

function Events({ applicationId, events }: { applicationId: string; events: Event[] }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <div className="space-y-3">
        {events.map((event) => (
          <Card key={event.id}>
            <CardContent className="pt-5">
              <p className="font-medium">{event.title}</p>
              <p className="text-sm text-muted-foreground">{event.event_type} - {formatDate(event.starts_at, "MMM d, yyyy h:mm a")}</p>
              <p className="mt-2 text-sm">{event.location_or_link}</p>
              <p className="text-sm">{event.notes}</p>
            </CardContent>
          </Card>
        ))}
        {!events.length ? <p className="text-sm text-muted-foreground">No interviews or events yet.</p> : null}
      </div>
      <form action={addEvent.bind(null, applicationId)} className="space-y-3 rounded-lg border bg-card p-4">
        <FormField label="Event type" required hint="Choose the kind of deadline, assessment, interview, or follow-up.">
          <Select name="event_type">{eventTypes.map((type) => <option key={type} value={type}>{type}</option>)}</Select>
        </FormField>
        <FormField label="Event title" required hint="Example: Technical interview with platform team">
          <Input name="title" placeholder="Enter event title" required />
        </FormField>
        <FormField label="Date and time" required hint="Pick the scheduled local date and time.">
          <Input name="starts_at" type="datetime-local" required />
        </FormField>
        <FormField label="Location or meeting link" hint="Paste Zoom/Meet link or write the office location.">
          <Input name="location_or_link" placeholder="https://meet.google.com/... or Office address" />
        </FormField>
        <FormField label="Event notes" hint="Add agenda, interviewer names, topics, or preparation notes.">
          <Textarea name="notes" placeholder="Example: Practice arrays, REST APIs, and project walkthrough." />
        </FormField>
        <label className="flex items-center gap-2 text-sm"><input name="completed" type="checkbox" value="true" /> Mark as completed</label>
        <SubmitButton pendingText="Adding event...">Add event</SubmitButton>
      </form>
    </div>
  );
}

function Documents({ application, documents }: { application: Application; documents: Document[] }) {
  const [documentType, setDocumentType] = useState("resume version");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const supabase = createSupabaseBrowserClient();

  async function upload(formData: FormData) {
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) return;
    startTransition(async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        toast.error("You must be signed in");
        return;
      }
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const filePath = `${userData.user.id}/${application.id}/${Date.now()}-${safeName}`;
      const { error } = await supabase.storage.from("application-documents").upload(filePath, file);
      if (error) {
        toast.error(error.message);
        return;
      }
      await addDocumentMetadata(application.id, { document_type: documentType, file_name: file.name, file_path: filePath, file_size: file.size, mime_type: file.type });
      toast.success("Document uploaded");
    });
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <div className="space-y-3">
        {documents.map((doc) => (
          <Card key={doc.id}>
            <CardContent className="flex items-center justify-between gap-3 pt-5">
              <div><p className="font-medium">{doc.file_name}</p><p className="text-sm text-muted-foreground">{doc.document_type} - {Math.round((doc.file_size ?? 0) / 1024)} KB</p></div>
              <Button
                variant="ghost"
                size="icon"
                disabled={deletingId === doc.id}
                onClick={() => {
                  setDeletingId(doc.id);
                  startTransition(async () => {
                    await deleteDocument(doc.id, application.id, doc.file_path);
                    setDeletingId(null);
                  });
                }}
                aria-label="Delete document"
              >
                {deletingId === doc.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              </Button>
            </CardContent>
          </Card>
        ))}
        {!documents.length ? <p className="text-sm text-muted-foreground">No documents uploaded yet.</p> : null}
      </div>
      <form action={upload} className="space-y-3 rounded-lg border bg-card p-4">
        <FormField label="Document type" required hint="Choose what this file represents for this application.">
          <Select value={documentType} onChange={(event) => setDocumentType(event.target.value)}>{documentTypes.map((type) => <option key={type} value={type}>{type}</option>)}</Select>
        </FormField>
        <FormField label="File" required hint="Upload a resume version, cover letter, transcript, portfolio, or supporting file.">
          <Input name="file" type="file" required />
        </FormField>
        <Button disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
          {pending ? "Uploading..." : "Upload file"}
        </Button>
      </form>
    </div>
  );
}

function Activity({ logs }: { logs: ActivityLog[] }) {
  return <div className="space-y-3">{logs.map((log) => <Card key={log.id}><CardContent className="pt-5"><p className="font-medium">{log.action}</p><p className="text-sm text-muted-foreground">{formatDate(log.created_at, "MMM d, yyyy h:mm a")}</p></CardContent></Card>)}{!logs.length ? <p className="text-sm text-muted-foreground">No activity yet.</p> : null}</div>;
}

export function DeleteApplicationButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant="destructive"
      disabled={pending}
      onClick={() => {
        if (confirm("Delete this application and all related records?")) {
          startTransition(async () => {
            await deleteApplication(id);
          });
        }
      }}
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {pending ? "Deleting..." : "Delete"}
    </Button>
  );
}
