-- Supabase PostgreSQL schema for Ratan Impex Trade Enquiries
-- Run this script once in the Supabase SQL Editor before enabling live submissions.

create extension if not exists pgcrypto;

create table if not exists public.trade_enquiries (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique,
  idempotency_key text not null unique,
  submission_fingerprint text not null,
  contact_name text not null,
  company_name text not null,
  buyer_type text not null,
  city_state text not null,
  phone text not null,
  email text not null,
  brands text[] not null,
  products text[] not null default '{}',
  monthly_volume text not null default 'Not specified',
  notes text not null default '',
  acknowledgement_email_status text not null default 'pending'
    check (acknowledgement_email_status in ('pending', 'sent', 'failed')),
  acknowledgement_email_sent boolean not null default false,
  acknowledgement_email_id text,
  acknowledgement_email_error text,
  acknowledgement_email_sent_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_trade_enquiries_fingerprint_created_at
  on public.trade_enquiries (submission_fingerprint, created_at desc);

create index if not exists idx_trade_enquiries_created_at
  on public.trade_enquiries (created_at desc);

-- Lock down public/anon access; all writes and reads occur through the backend server
-- using SUPABASE_SERVICE_ROLE_KEY.
alter table public.trade_enquiries enable row level security;
