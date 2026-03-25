-- ============================================================
-- Mundane — Supabase Schema
-- Run this in the Supabase SQL editor
-- ============================================================

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ============================================================
-- WORKSPACES
-- ============================================================

create table workspaces (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  slug        text not null unique,
  plan        text not null default 'trial' check (plan in ('trial','pro','team')),
  polar_subscription_id text,
  trial_ends_at timestamptz default (now() + interval '14 days'),
  created_at  timestamptz default now()
);

create table workspace_members (
  id           uuid primary key default uuid_generate_v4(),
  workspace_id uuid references workspaces(id) on delete cascade,
  user_id      uuid references auth.users(id) on delete cascade,
  role         text not null default 'member' check (role in ('owner','admin','member')),
  created_at   timestamptz default now(),
  unique(workspace_id, user_id)
);

-- ============================================================
-- FORGE
-- ============================================================

create table forge_repos (
  id              uuid primary key default uuid_generate_v4(),
  workspace_id    uuid references workspaces(id) on delete cascade,
  github_repo_id  bigint not null unique,
  owner           text not null,
  name            text not null,
  full_name       text not null,
  description     text,
  installation_id bigint,
  connected_at    timestamptz default now(),
  created_at      timestamptz default now()
);

create table forge_issues (
  id              uuid primary key default uuid_generate_v4(),
  workspace_id    uuid references workspaces(id) on delete cascade,
  repo_id         uuid references forge_repos(id) on delete cascade,
  github_issue_id bigint not null,
  number          int not null,
  title           text not null,
  body            text,
  state           text not null default 'open',
  status          text not null default 'queued'
                    check (status in ('queued','analyzing','in_progress','pr_open','merged','rejected','skipped')),
  complexity      text check (complexity in ('simple','moderate','complex','too-complex')),
  confidence      text check (confidence in ('high','medium','low')),
  scope_notes     text,
  too_complex     boolean default false,
  too_complex_reason text,
  pr_number       int,
  pr_url          text,
  analysis        jsonb,
  solution        jsonb,
  github_created_at timestamptz,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

create table forge_analysis_logs (
  id         uuid primary key default uuid_generate_v4(),
  issue_id   uuid references forge_issues(id) on delete cascade,
  step       text not null,
  content    text,
  metadata   jsonb,
  created_at timestamptz default now()
);

-- ============================================================
-- KIN
-- ============================================================

create table kin_families (
  id              uuid primary key default uuid_generate_v4(),
  workspace_id    uuid references workspaces(id) on delete cascade,
  name            text not null,
  platform        text check (platform in ('telegram','whatsapp')),
  telegram_chat_id bigint,
  whatsapp_number text,
  briefing_enabled boolean default false,
  briefing_time    time default '07:00:00',
  created_at      timestamptz default now()
);

create table kin_members (
  id            uuid primary key default uuid_generate_v4(),
  family_id     uuid references kin_families(id) on delete cascade,
  name          text not null,
  telegram_user_id bigint,
  whatsapp_number text,
  google_calendar_token jsonb,
  created_at    timestamptz default now()
);

create table kin_lists (
  id         uuid primary key default uuid_generate_v4(),
  family_id  uuid references kin_families(id) on delete cascade,
  name       text not null,
  created_at timestamptz default now()
);

create table kin_list_items (
  id          uuid primary key default uuid_generate_v4(),
  list_id     uuid references kin_lists(id) on delete cascade,
  content     text not null,
  checked     boolean default false,
  added_by    uuid references kin_members(id),
  checked_by  uuid references kin_members(id),
  created_at  timestamptz default now()
);

create table kin_expenses (
  id             uuid primary key default uuid_generate_v4(),
  family_id      uuid references kin_families(id) on delete cascade,
  description    text not null,
  amount         numeric(10,2) not null,
  currency       text not null default 'USD',
  paid_by        uuid references kin_members(id),
  split_between  uuid[] not null,
  settled        boolean default false,
  settled_at     timestamptz,
  created_at     timestamptz default now()
);

create table kin_calendar_events (
  id          uuid primary key default uuid_generate_v4(),
  family_id   uuid references kin_families(id) on delete cascade,
  member_id   uuid references kin_members(id),
  title       text not null,
  event_date  date not null,
  event_time  time,
  source      text default 'manual' check (source in ('manual','google')),
  google_event_id text,
  created_at  timestamptz default now()
);

create table kin_messages (
  id           uuid primary key default uuid_generate_v4(),
  family_id    uuid references kin_families(id) on delete cascade,
  member_id    uuid references kin_members(id),
  sender_name  text not null,
  message      text not null,
  response     text,
  platform     text not null,
  created_at   timestamptz default now()
);

create table kin_memories (
  id          uuid primary key default uuid_generate_v4(),
  family_id   uuid references kin_families(id) on delete cascade,
  fact        text not null,
  category    text,
  created_at  timestamptz default now()
);

-- ============================================================
-- INDEXES
-- ============================================================

create index on workspace_members(user_id);
create index on workspace_members(workspace_id);
create index on forge_issues(workspace_id, status);
create index on forge_issues(repo_id);
create index on forge_analysis_logs(issue_id);
create index on kin_families(workspace_id);
create index on kin_members(family_id);
create index on kin_members(telegram_user_id);
create index on kin_messages(family_id, created_at desc);
create index on kin_calendar_events(family_id, event_date);
create index on kin_expenses(family_id, settled);

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================

create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger forge_issues_updated_at
  before update on forge_issues
  for each row execute function update_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table workspaces           enable row level security;
alter table workspace_members    enable row level security;
alter table forge_repos          enable row level security;
alter table forge_issues         enable row level security;
alter table forge_analysis_logs  enable row level security;
alter table kin_families         enable row level security;
alter table kin_members          enable row level security;
alter table kin_lists            enable row level security;
alter table kin_list_items       enable row level security;
alter table kin_expenses         enable row level security;
alter table kin_calendar_events  enable row level security;
alter table kin_messages         enable row level security;
alter table kin_memories         enable row level security;

-- Helper: is the current user a member of this workspace?
create or replace function is_workspace_member(wid uuid)
returns boolean as $$
  select exists (
    select 1 from workspace_members
    where workspace_id = wid and user_id = auth.uid()
  );
$$ language sql security definer stable;

-- Workspaces
create policy "members can read their workspace"
  on workspaces for select using (is_workspace_member(id));

create policy "owners can update their workspace"
  on workspaces for update using (
    exists (
      select 1 from workspace_members
      where workspace_id = id and user_id = auth.uid() and role = 'owner'
    )
  );

-- Workspace members
create policy "members can see other members"
  on workspace_members for select
  using (is_workspace_member(workspace_id));

-- Generic workspace-scoped select policy for app tables
-- (forge_repos, forge_issues, kin_families, etc.)

create policy "workspace members can read forge_repos"
  on forge_repos for select using (is_workspace_member(workspace_id));

create policy "workspace members can read forge_issues"
  on forge_issues for select using (is_workspace_member(workspace_id));

create policy "workspace members can read forge_analysis_logs"
  on forge_analysis_logs for select using (
    exists (
      select 1 from forge_issues i
      where i.id = issue_id and is_workspace_member(i.workspace_id)
    )
  );

create policy "workspace members can read kin data"
  on kin_families for select using (is_workspace_member(workspace_id));

create policy "workspace members can read kin members"
  on kin_members for select using (
    exists (select 1 from kin_families f where f.id = family_id and is_workspace_member(f.workspace_id))
  );

create policy "workspace members can read kin lists"
  on kin_lists for select using (
    exists (select 1 from kin_families f where f.id = family_id and is_workspace_member(f.workspace_id))
  );

create policy "workspace members can read kin list items"
  on kin_list_items for select using (
    exists (
      select 1 from kin_lists l
      join kin_families f on f.id = l.family_id
      where l.id = list_id and is_workspace_member(f.workspace_id)
    )
  );

create policy "workspace members can read kin expenses"
  on kin_expenses for select using (
    exists (select 1 from kin_families f where f.id = family_id and is_workspace_member(f.workspace_id))
  );

create policy "workspace members can read kin calendar"
  on kin_calendar_events for select using (
    exists (select 1 from kin_families f where f.id = family_id and is_workspace_member(f.workspace_id))
  );

create policy "workspace members can read kin messages"
  on kin_messages for select using (
    exists (select 1 from kin_families f where f.id = family_id and is_workspace_member(f.workspace_id))
  );

create policy "workspace members can read kin memories"
  on kin_memories for select using (
    exists (select 1 from kin_families f where f.id = family_id and is_workspace_member(f.workspace_id))
  );