# ApplyPilot: Job & Internship Tracker

ApplyPilot is a production-quality SaaS-style web app for students tracking internships, jobs, interviews, contacts, documents, notes, deadlines, and outcomes. It is built as a full-stack portfolio project with protected routes, Supabase Auth, PostgreSQL/RLS, CRUD workflows, analytics, file uploads, and responsive shadcn-style UI.

This project demonstrates full-stack SaaS development with authentication, relational database design, protected routes, CRUD workflows, analytics dashboards, file uploads, filtering/search, activity logs, and responsive UI.

## Screenshots

Add screenshots after running locally:

- `docs/screenshots/landing.png`
- `docs/screenshots/dashboard.png`
- `docs/screenshots/applications.png`
- `docs/screenshots/application-detail.png`

## Features

- Supabase sign up, sign in, sign out, and protected dashboard routes
- User-scoped applications with PostgreSQL Row Level Security
- Application CRUD with status, priority, dates, salary range, source, tags, notes, and URLs
- Table view with search, filters, and sorting
- Kanban pipeline grouped by status with status updates and activity logs
- Calendar-style list for deadlines, follow-ups, and interviews
- Detail page with overview, notes, contacts, interviews/events, documents, and activity timeline
- Supabase Storage uploads scoped by `user_id/application_id`
- Dashboard analytics cards plus Recharts status and over-time charts
- Business rules for applied dates, terminal status follow-ups, upcoming tasks, and response rate
- Optional OpenAI checklist generation when `OPENAI_API_KEY` is configured

## Tech Stack

Next.js App Router, TypeScript, Tailwind CSS, shadcn-style UI components, Supabase Auth/PostgreSQL/Storage, Zod, React Hook Form-ready schemas, Recharts, date-fns, lucide-react, Vitest.

## Database Schema Summary

- `profiles`: one row per Supabase auth user
- `applications`: main job/internship tracker records
- `contacts`: recruiters, referrals, hiring managers, and employees per application
- `events`: interviews, assessments, follow-ups, and deadlines
- `documents`: uploaded file metadata for Supabase Storage
- `activity_logs`: timeline records for major user actions

## Architecture

```mermaid
flowchart LR
  User["Student user"] --> Next["Next.js App Router"]
  Next --> ServerActions["Server Actions"]
  Next --> ClientUploads["Client Storage Uploads"]
  ServerActions --> SupabaseAuth["Supabase Auth"]
  ServerActions --> Postgres["Supabase PostgreSQL + RLS"]
  ClientUploads --> Storage["Supabase Storage Bucket"]
  Postgres --> Dashboard["Analytics + Timeline"]
  API["Optional AI Route"] --> OpenAI["OpenAI API when configured"]
  API --> Postgres
```

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

`SUPABASE_SERVICE_ROLE_KEY` is included for future admin/server jobs, but this app does not expose it to the browser. Keep it server-only.

## Supabase Migration Steps

1. Create a free Supabase project.
2. Copy `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` into `.env.local`.
3. In Supabase SQL Editor, run `supabase/migrations/001_initial_schema.sql`.
4. Confirm RLS is enabled on all public tables.
5. In Authentication settings, configure redirect URLs for local and deployed domains.

## Storage Bucket Setup

The migration creates a private bucket named `application-documents` and policies that allow users to access files only when the first folder segment matches their user id:

```text
application-documents/{user_id}/{application_id}/{timestamp-file_name}
```

If creating the bucket manually, set it to private and apply the storage policies from the migration.

## Run Locally

```bash
npm run dev
npm run test
npm run lint
npm run build
```

## Test Main Flows

1. Sign up at `/auth/sign-up`.
2. Create an application from `/dashboard/applications/new`.
3. Edit the application on its detail page.
4. Change status from `/dashboard/kanban`.
5. Add a contact in the detail page Contacts tab.
6. Add an interview/event in the Interviews/events tab.
7. Upload a document in the Documents tab.
8. Return to `/dashboard` and confirm stats/activity update.
9. Delete the application from the detail page.

## Deploy

Deploy to Vercel:

1. Push the repository to GitHub.
2. Import it into Vercel.
3. Add the environment variables.
4. Add your Vercel URL to Supabase Auth redirect URLs.
5. Run the Supabase migration before using the app.

## Future Improvements

- Email reminders via a scheduled worker
- Drag-and-drop kanban with optimistic updates
- Signed download links and document preview
- Team workspaces for career centers
- CSV import/export
- More granular activity diffing

## CV Bullet Suggestions

- Built a full-stack SaaS job tracker with Next.js App Router, TypeScript, Supabase Auth, PostgreSQL RLS, and protected CRUD workflows.
- Designed relational schema, migrations, storage policies, activity logging, and dashboard analytics for a multi-user application.
- Implemented responsive shadcn-style UI with filtering, kanban views, file uploads, forms, validation, and Recharts visualizations.

## Known Limitations

- Email reminders are structured as upcoming tasks but not sent in v1.
- Kanban status changes use dropdowns instead of drag-and-drop for reliability.
- AI checklist generation is hidden unless `OPENAI_API_KEY` is configured.
