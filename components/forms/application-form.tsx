import type { Application } from "@/lib/types/database";
import { createApplication, updateApplication } from "@/app/actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/forms/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/forms/submit-button";
import { Textarea } from "@/components/ui/textarea";
import { applicationStatuses, jobTypes, priorities, sources, workModes } from "@/lib/validators/application";

function options(values: readonly string[]) {
  return values.map((value) => (
    <option key={value} value={value}>
      {value.replaceAll("_", " ")}
    </option>
  ));
}

export function ApplicationForm({ application }: { application?: Application }) {
  const action = application ? updateApplication.bind(null, application.id) : createApplication;
  return (
    <form action={action} className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Application details</CardTitle></CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <FormField label="Company name" required hint="Example: Microsoft, Systems Limited, Arbisoft">
            <Input name="company" placeholder="Enter the company or organization" defaultValue={application?.company} required />
          </FormField>
          <FormField label="Job title" required hint="Example: Frontend Intern, Junior Backend Developer">
            <Input name="title" placeholder="Enter the exact role title" defaultValue={application?.title} required />
          </FormField>
          <FormField label="Job type" required hint="Choose the employment category.">
            <Select name="job_type" defaultValue={application?.job_type ?? "internship"}>{options(jobTypes)}</Select>
          </FormField>
          <FormField label="Work mode" required hint="Remote, onsite, or hybrid.">
            <Select name="work_mode" defaultValue={application?.work_mode ?? "remote"}>{options(workModes)}</Select>
          </FormField>
          <FormField label="City or location" hint="Example: Lahore, Berlin, New York, or leave blank for unspecified remote roles.">
            <Input name="location" placeholder="Enter city, office, or region" defaultValue={application?.location ?? ""} />
          </FormField>
          <FormField label="Country" hint="Example: Pakistan, Germany, United States">
            <Input name="country" placeholder="Enter country" defaultValue={application?.country ?? ""} />
          </FormField>
          <FormField label="Minimum salary/stipend" hint="Numbers only. Leave blank if not listed.">
            <Input name="salary_min" type="number" min="0" placeholder="Example: 50000" defaultValue={application?.salary_min ?? ""} />
          </FormField>
          <FormField label="Maximum salary/stipend" hint="Numbers only. Leave blank if there is no range.">
            <Input name="salary_max" type="number" min="0" placeholder="Example: 90000" defaultValue={application?.salary_max ?? ""} />
          </FormField>
          <FormField label="Currency" required hint="Use a 3-letter code such as USD, PKR, EUR, GBP.">
            <Input name="currency" placeholder="USD" defaultValue={application?.currency ?? "USD"} maxLength={3} />
          </FormField>
          <FormField label="Application link" hint="Paste the job post or application URL.">
            <Input name="application_url" type="url" placeholder="https://company.com/careers/role" defaultValue={application?.application_url ?? ""} />
          </FormField>
          <FormField label="Source" hint="Where you found this opportunity.">
            <Select name="source" defaultValue={application?.source ?? "LinkedIn"}>{options(sources)}</Select>
          </FormField>
          <FormField label="Priority" required hint="Use high for roles that need faster follow-up.">
            <Select name="priority" defaultValue={application?.priority ?? "medium"}>{options(priorities)}</Select>
          </FormField>
          <FormField label="Current status" required hint="Changing to Applied fills applied date automatically if it is blank.">
            <Select name="status" defaultValue={application?.status ?? "saved"}>{options(applicationStatuses)}</Select>
          </FormField>
          <FormField label="Application deadline" hint="Last day to apply. Use the calendar picker, or leave blank if unknown.">
            <Input name="deadline_date" type="date" defaultValue={application?.deadline_date ?? ""} />
          </FormField>
          <FormField label="Applied date" hint="The day you submitted the application. Leave blank until you actually apply.">
            <Input name="applied_date" type="date" defaultValue={application?.applied_date ?? ""} />
          </FormField>
          <FormField label="Next follow-up date" hint="When you want to check back. Terminal statuses clear this unless you set it again.">
            <Input name="follow_up_date" type="date" defaultValue={application?.follow_up_date ?? ""} />
          </FormField>
          <FormField label="Tags" hint="Separate tags with commas. Example: react, remote, referral" className="md:col-span-2">
            <Input name="tags" placeholder="react, nextjs, remote" defaultValue={application?.tags.join(", ") ?? ""} />
          </FormField>
          <FormField label="Notes / job description" hint="Paste requirements, recruiter notes, or anything useful for interview prep." className="md:col-span-2">
            <Textarea name="notes" placeholder="Paste job description, key requirements, recruiter context, or personal notes..." defaultValue={application?.notes ?? ""} />
          </FormField>
        </CardContent>
      </Card>
      <div className="flex justify-end">
        <SubmitButton pendingText={application ? "Saving changes..." : "Creating application..."}>
          {application ? "Save changes" : "Create application"}
        </SubmitButton>
      </div>
    </form>
  );
}
