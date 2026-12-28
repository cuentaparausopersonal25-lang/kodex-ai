-- Kodex AI initial schema. Review before applying to a Supabase project.
create extension if not exists pgcrypto;
create table if not exists public.profiles(id uuid primary key references auth.users(id) on delete cascade,display_name text,memory_enabled boolean not null default true,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table if not exists public.conversations(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,title text not null default 'Nueva conversación',mode text not null default 'chat' check(mode in ('chat','code')),created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table if not exists public.messages(id uuid primary key default gen_random_uuid(),conversation_id uuid not null references public.conversations(id) on delete cascade,user_id uuid not null references auth.users(id) on delete cascade,role text not null check(role in ('user','assistant','system')),content text not null,created_at timestamptz not null default now());
create table if not exists public.guardian_proposals(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,title text not null,summary text not null,target text not null check(target in ('kodex','guardian')),risk text not null check(risk in ('low','medium','high')),diff_url text,checks_passed boolean not null default false,rollback_plan text not null default '',status text not null default 'pending' check(status in ('pending','approved','rejected','deployed','failed')),approved_at timestamptz,created_at timestamptz not null default now());
create table if not exists public.audit_logs(id bigint generated always as identity primary key,user_id uuid references auth.users(id) on delete set null,actor text not null check(actor in ('user','guardian','system')),action text not null,target_type text,target_id text,details jsonb not null default '{}'::jsonb,created_at timestamptz not null default now());
alter table public.profiles enable row level security;alter table public.conversations enable row level security;alter table public.messages enable row level security;alter table public.guardian_proposals enable row level security;alter table public.audit_logs enable row level security;
create policy "profiles_select_own" on public.profiles for select using(auth.uid()=id);
create policy "profiles_insert_own" on public.profiles for insert with check(auth.uid()=id);
create policy "profiles_update_own" on public.profiles for update using(auth.uid()=id) with check(auth.uid()=id);
create policy "conversations_own" on public.conversations for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "messages_own" on public.messages for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "guardian_proposals_read_own" on public.guardian_proposals for select using(auth.uid()=user_id);
create policy "guardian_proposals_insert_own" on public.guardian_proposals for insert with check(auth.uid()=user_id);
create policy "guardian_proposals_user_decision" on public.guardian_proposals for update using(auth.uid()=user_id and status='pending') with check(auth.uid()=user_id and status in ('approved','rejected'));
create policy "audit_logs_read_own" on public.audit_logs for select using(auth.uid()=user_id);
-- No client policy permits deleting audit history or deploying code. Service-role keys stay server-side.
