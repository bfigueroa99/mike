-- Migration date: 2026-12-06
--
-- The Chilean law connector (legislation from the Biblioteca del Congreso
-- Nacional and Tribunal Constitucional decisions) as a switch per person and
-- workspace, like CourtListener's (20261022_01). The sources are public, so
-- there is no token: a row means the person added the connector to that
-- workspace, and `enabled` is its switch. No row: not added, so its tools are
-- not offered and it is listed under Discover.
--
-- A connection for an organization is tied to the membership row and goes
-- with it. Private to its person: only the service role reads or writes it.

create table if not exists public.user_chile_legal_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  org_id uuid,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint user_chile_legal_connections_workspace_key
    unique nulls not distinct (user_id, org_id),
  constraint user_chile_legal_connections_workspace_member_fkey
    foreign key (org_id, user_id)
    references public.org_members(org_id, user_id) on delete cascade
);

create index if not exists idx_user_chile_legal_connections_org
  on public.user_chile_legal_connections(org_id) where org_id is not null;

alter table public.user_chile_legal_connections enable row level security;
revoke all on public.user_chile_legal_connections from public, anon, authenticated;
grant select, insert, update, delete
  on public.user_chile_legal_connections
  to service_role;
