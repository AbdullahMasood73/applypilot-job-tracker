export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type ApplicationStatus =
  | "saved"
  | "applied"
  | "online_assessment"
  | "interview"
  | "offer"
  | "rejected"
  | "withdrawn"
  | "archived";

export type JobType = "internship" | "full-time" | "part-time" | "contract" | "freelance";
export type WorkMode = "remote" | "onsite" | "hybrid";
export type Priority = "low" | "medium" | "high";
export type Source = "LinkedIn" | "Indeed" | "company website" | "referral" | "university" | "GitHub" | "other";
export type EventType =
  | "phone screen"
  | "technical interview"
  | "HR interview"
  | "final interview"
  | "online assessment"
  | "deadline"
  | "follow-up";
export type DocumentType = "resume version" | "cover letter" | "transcript" | "portfolio" | "other";

export type Application = {
  id: string;
  user_id: string;
  company: string;
  title: string;
  job_type: JobType;
  work_mode: WorkMode;
  location: string | null;
  country: string | null;
  salary_min: number | null;
  salary_max: number | null;
  currency: string;
  application_url: string | null;
  source: Source | null;
  status: ApplicationStatus;
  priority: Priority;
  deadline_date: string | null;
  applied_date: string | null;
  follow_up_date: string | null;
  notes: string | null;
  tags: string[];
  created_at: string;
  updated_at: string;
};

export type Contact = {
  id: string;
  user_id: string;
  application_id: string;
  name: string;
  role: string | null;
  email: string | null;
  linkedin_url: string | null;
  notes: string | null;
  created_at: string;
};

export type Event = {
  id: string;
  user_id: string;
  application_id: string;
  event_type: EventType;
  title: string;
  starts_at: string;
  location_or_link: string | null;
  notes: string | null;
  completed: boolean;
  created_at: string;
};

export type Document = {
  id: string;
  user_id: string;
  application_id: string;
  document_type: DocumentType;
  file_name: string;
  file_path: string;
  file_size: number | null;
  mime_type: string | null;
  created_at: string;
};

export type ActivityLog = {
  id: string;
  user_id: string;
  application_id: string;
  action: string;
  metadata: Json;
  created_at: string;
};
