-- CivicPulse Karnataka (All 31 Districts) - Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor to create the `grievances` table.

create extension if not exists "pgcrypto";

create table if not exists public.grievances (
  id uuid primary key default gen_random_uuid(),
  ticket_id text unique not null,
  citizen_name text not null,
  citizen_email text not null,
  phone_number text not null,
  district text not null,
  taluk text not null,
  area_type text not null default 'Urban' check (area_type in ('Urban', 'Rural')),
  locality text not null default '',
  duration text,
  complaint_title text not null check (complaint_title in ('Road', 'Transport', 'Water', 'Electricity', 'Drainage', 'Garbage')),
  description text not null,
  original_language text not null default 'en' check (original_language in ('en', 'kn', 'hi')),
  english_summary text not null,
  routed_department text not null,
  recipient_emails jsonb not null default '[]'::jsonb,
  urgency text not null check (urgency in ('High', 'Medium', 'Low')),
  urgency_reason text not null,
  status text not null default 'Open' check (status in ('Open', 'In Progress', 'Resolved', 'Cancelled', 'Escalated')),
  admin_remark text,
  is_duplicate boolean not null default false,
  duplicate_of_ticket_id text,
  affected_citizens_count integer not null default 1,
  photos jsonb not null default '[]'::jsonb,
  formal_letter text,
  verification_basis text,
  sla_deadline timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_emailed_at timestamptz,
  ai_action_brief jsonb,
  localized_reply text
);

-- Migration helper for existing Supabase deployments
ALTER TABLE public.grievances
  ADD COLUMN IF NOT EXISTS citizen_email TEXT,
  ADD COLUMN IF NOT EXISTS phone_number TEXT,
  ADD COLUMN IF NOT EXISTS recipient_emails JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS formal_letter TEXT,
  ADD COLUMN IF NOT EXISTS photos JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS verification_basis TEXT,
  ADD COLUMN IF NOT EXISTS duration TEXT,
  ADD COLUMN IF NOT EXISTS admin_remark TEXT,
  ADD COLUMN IF NOT EXISTS govt_id_type TEXT,
  ADD COLUMN IF NOT EXISTS govt_id_proof TEXT,
  ADD COLUMN IF NOT EXISTS govt_id_filename TEXT,
  ADD COLUMN IF NOT EXISTS id_verified BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS last_emailed_at TIMESTAMPTZ;

-- Indexes for duplicate detection (District + Taluk + Area Type + Complaint Title) and Phone/Ticket lookup
create index if not exists idx_grievances_ticket_id on public.grievances (ticket_id);
create index if not exists idx_grievances_phone on public.grievances (phone_number);
create index if not exists idx_grievances_dup_lookup on public.grievances (district, taluk, area_type, complaint_title, created_at desc);
create index if not exists idx_grievances_status_urgency on public.grievances (status, urgency);

-- Enable Row Level Security
alter table public.grievances enable row level security;

create policy "Allow public read grievances"
  on public.grievances for select
  using (true);

create policy "Allow public insert grievances"
  on public.grievances for insert
  with check (true);

create policy "Allow public update grievances"
  on public.grievances for update
  using (true)
  with check (true);
