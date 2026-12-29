-- Supabase schema for Starfish Tracker
-- Run this in the Supabase SQL editor

-- Members (team users)
create table public.members (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  full_name text not null,
  slug text unique not null, -- john-smith
  role text default 'member' check (role in ('member', 'admin')),
  created_at timestamptz default now()
);

-- Temporary 48-hour share links
create table public.share_links (
  id uuid primary key default gen_random_uuid(),
  member_id uuid references public.members(id) on delete cascade,
  code text unique not null, -- short random code
  expires_at timestamptz not null,
  created_at timestamptz default now()
);

-- Viewer sessions (name-only)
create table public.viewers (
  id uuid primary key default gen_random_uuid(),
  share_link_id uuid references public.share_links(id),
  member_id uuid references public.members(id),
  viewer_name text not null,
  max_progress real default 0, -- 0-100
  completed boolean default false,
  started_at timestamptz default now(),
  completed_at timestamptz,
  last_seen timestamptz default now()
);

-- Row Level Security (basic)
alter table public.members enable row level security;
alter table public.share_links enable row level security;
alter table public.viewers enable row level security;

-- Members can see their own data
create policy "Members see own" on public.members
  for select using (auth.uid() = id);

-- Admins see aggregates (implement via views or functions later)
-- For MVP, use service role or carefully written policies

-- Indexes
create index on public.share_links (code);
create index on public.share_links (expires_at);
create index on public.viewers (member_id);
create index on public.viewers (share_link_id);
