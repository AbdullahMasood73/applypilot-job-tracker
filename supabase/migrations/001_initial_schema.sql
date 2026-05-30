create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  company text not null,
  title text not null,
  job_type text not null check (job_type in ('internship','full-time','part-time','contract','freelance')),
  work_mode text not null check (work_mode in ('remote','onsite','hybrid')),
  location text,
  country text,
  salary_min numeric,
  salary_max numeric,
  currency text default 'USD',
  application_url text,
  source text check (source is null or source in ('LinkedIn','Indeed','company website','referral','university','GitHub','other')),
  status text not null default 'saved' check (status in ('saved','applied','online_assessment','interview','offer','rejected','withdrawn','archived')),
  priority text not null default 'medium' check (priority in ('low','medium','high')),
  deadline_date date,
  applied_date date,
  follow_up_date date,
  notes text,
  tags text[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  application_id uuid references public.applications(id) on delete cascade,
  name text not null,
  role text,
  email text,
  linkedin_url text,
  notes text,
  created_at timestamptz default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  application_id uuid references public.applications(id) on delete cascade,
  event_type text not null check (event_type in ('phone screen','technical interview','HR interview','final interview','online assessment','deadline','follow-up')),
  title text not null,
  starts_at timestamptz not null,
  location_or_link text,
  notes text,
  completed boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  application_id uuid references public.applications(id) on delete cascade,
  document_type text not null check (document_type in ('resume version','cover letter','transcript','portfolio','other')),
  file_name text not null,
  file_path text not null,
  file_size integer,
  mime_type text,
  created_at timestamptz default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  application_id uuid references public.applications(id) on delete cascade,
  action text not null,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

create index if not exists applications_user_id_idx on public.applications(user_id);
create index if not exists applications_status_idx on public.applications(status);
create index if not exists applications_deadline_date_idx on public.applications(deadline_date);
create index if not exists applications_follow_up_date_idx on public.applications(follow_up_date);
create index if not exists contacts_application_id_idx on public.contacts(application_id);
create index if not exists events_application_id_idx on public.events(application_id);
create index if not exists documents_application_id_idx on public.documents(application_id);
create index if not exists activity_logs_application_id_idx on public.activity_logs(application_id);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists applications_set_updated_at on public.applications;
create trigger applications_set_updated_at before update on public.applications
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.applications enable row level security;
alter table public.contacts enable row level security;
alter table public.events enable row level security;
alter table public.documents enable row level security;
alter table public.activity_logs enable row level security;

create policy "profiles select own" on public.profiles for select using (auth.uid() = id);
create policy "profiles insert own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles update own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "profiles delete own" on public.profiles for delete using (auth.uid() = id);

create policy "applications select own" on public.applications for select using (auth.uid() = user_id);
create policy "applications insert own" on public.applications for insert with check (auth.uid() = user_id);
create policy "applications update own" on public.applications for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "applications delete own" on public.applications for delete using (auth.uid() = user_id);

create policy "contacts select own" on public.contacts for select using (auth.uid() = user_id);
create policy "contacts insert own" on public.contacts for insert with check (auth.uid() = user_id);
create policy "contacts update own" on public.contacts for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "contacts delete own" on public.contacts for delete using (auth.uid() = user_id);

create policy "events select own" on public.events for select using (auth.uid() = user_id);
create policy "events insert own" on public.events for insert with check (auth.uid() = user_id);
create policy "events update own" on public.events for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "events delete own" on public.events for delete using (auth.uid() = user_id);

create policy "documents select own" on public.documents for select using (auth.uid() = user_id);
create policy "documents insert own" on public.documents for insert with check (auth.uid() = user_id);
create policy "documents update own" on public.documents for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "documents delete own" on public.documents for delete using (auth.uid() = user_id);

create policy "activity logs select own" on public.activity_logs for select using (auth.uid() = user_id);
create policy "activity logs insert own" on public.activity_logs for insert with check (auth.uid() = user_id);
create policy "activity logs update own" on public.activity_logs for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "activity logs delete own" on public.activity_logs for delete using (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values ('application-documents', 'application-documents', false)
on conflict (id) do nothing;

create policy "users read own application documents" on storage.objects for select
using (bucket_id = 'application-documents' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "users upload own application documents" on storage.objects for insert
with check (bucket_id = 'application-documents' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "users update own application documents" on storage.objects for update
using (bucket_id = 'application-documents' and auth.uid()::text = (storage.foldername(name))[1])
with check (bucket_id = 'application-documents' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "users delete own application documents" on storage.objects for delete
using (bucket_id = 'application-documents' and auth.uid()::text = (storage.foldername(name))[1]);
