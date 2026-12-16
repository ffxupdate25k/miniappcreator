-- Run this once in Supabase Dashboard -> SQL Editor.
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 50),
  slug text not null unique,
  owner_telegram_id text not null,
  owner_username text,
  status text not null default 'draft' check (status in ('draft', 'building', 'deployed', 'failed')),
  created_at timestamptz not null default now()
);

create index if not exists projects_owner_telegram_id_idx
  on public.projects (owner_telegram_id);

-- This starter accesses Supabase from the server using the service-role key.
-- Never put that key in frontend code or expose it to users.
alter table public.projects enable row level security;
