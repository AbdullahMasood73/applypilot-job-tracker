import { ApplicationForm } from "@/components/forms/application-form";

export default function NewApplicationPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-normal">Create application</h1>
        <p className="text-sm text-muted-foreground">Add the opportunity, deadline, source, and follow-up plan.</p>
      </div>
      <ApplicationForm />
    </div>
  );
}
