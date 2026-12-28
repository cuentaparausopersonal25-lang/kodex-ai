-- Private Kodex Admin data. Safe to apply more than once.
create table if not exists public.admin_notifications (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null,
  category text not null default 'system' check (category in ('system','guardian','security','update')),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_devices (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  endpoint_hash text not null,
  device_label text,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  unique(owner_user_id, endpoint_hash)
);

create table if not exists public.guardian_reports (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  severity text not null default 'info' check (severity in ('info','warning','critical')),
  title text not null,
  summary text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.system_metrics (
  id bigint generated always as identity primary key,
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  service text not null,
  metric text not null,
  value numeric,
  recorded_at timestamptz not null default now()
);

create table if not exists public.update_history (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  proposal_id uuid references public.guardian_proposals(id) on delete set null,
  version text,
  status text not null check (status in ('proposed','approved','rejected','testing','deployed','rolled_back','failed')),
  summary text not null,
  commit_url text,
  created_at timestamptz not null default now()
);

alter table public.admin_notifications enable row level security;
alter table public.admin_devices enable row level security;
alter table public.guardian_reports enable row level security;
alter table public.system_metrics enable row level security;
alter table public.update_history enable row level security;

drop policy if exists "admin_notifications_owner_only" on public.admin_notifications;
create policy "admin_notifications_owner_only" on public.admin_notifications
  for all using (auth.uid() = owner_user_id) with check (auth.uid() = owner_user_id);

drop policy if exists "admin_devices_owner_only" on public.admin_devices;
create policy "admin_devices_owner_only" on public.admin_devices
  for all using (auth.uid() = owner_user_id) with check (auth.uid() = owner_user_id);

drop policy if exists "guardian_reports_owner_only" on public.guardian_reports;
create policy "guardian_reports_owner_only" on public.guardian_reports
  for all using (auth.uid() = owner_user_id) with check (auth.uid() = owner_user_id);

drop policy if exists "system_metrics_owner_only" on public.system_metrics;
create policy "system_metrics_owner_only" on public.system_metrics
  for all using (auth.uid() = owner_user_id) with check (auth.uid() = owner_user_id);

drop policy if exists "update_history_owner_only" on public.update_history;
create policy "update_history_owner_only" on public.update_history
  for all using (auth.uid() = owner_user_id) with check (auth.uid() = owner_user_id);

create index if not exists admin_notifications_owner_created_idx on public.admin_notifications(owner_user_id, created_at desc);
create index if not exists guardian_reports_owner_created_idx on public.guardian_reports(owner_user_id, created_at desc);
create index if not exists system_metrics_owner_recorded_idx on public.system_metrics(owner_user_id, recorded_at desc);
create index if not exists update_history_owner_created_idx on public.update_history(owner_user_id, created_at desc);
