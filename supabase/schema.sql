-- Milo Visual Lab: votes schema. Run once in the Supabase SQL editor.
-- The site talks to Supabase only from server routes with the service role key.
-- RLS is enabled with no public policies, so anon clients can neither read nor write.

create table if not exists public.cases (
  id text primary key,
  title text not null,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  case_id text not null references public.cases(id) on delete cascade,
  choice text not null check (choice in ('yes', 'skip')),
  voter_hash text null,
  created_at timestamptz not null default now()
);

-- One vote per hashed browser id per case (lightweight, bypassable; not fraud-proof).
create unique index if not exists votes_case_voter_unique
  on public.votes (case_id, voter_hash) where voter_hash is not null;

create index if not exists votes_case_idx on public.votes (case_id);

create or replace view public.vote_counts as
  select case_id, choice, count(*)::int as count
  from public.votes
  group by case_id, choice;

alter table public.cases enable row level security;
alter table public.votes enable row level security;
-- No policies on purpose: only the service role (server) can access these tables.

insert into public.cases (id, title, status)
values ('01-shelskys', 'Shelsky''s of Brooklyn: independent concept redesign', 'active')
on conflict (id) do nothing;
