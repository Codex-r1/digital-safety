-- Digital Safety Ambassador: optional Supabase backend.
-- Run this in the Supabase SQL editor. It stores only what the proposal needs:
-- account access, learning progress and non-identifying advocacy logs.

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  unit text check (char_length(unit) <= 60),
  ambassador_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.lesson_progress (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  lesson_id text not null check (lesson_id in ('phishing', 'accounts', 'privacy', 'harassment', 'misinformation')),
  best_score smallint not null check (best_score between 0 and 3),
  attempts smallint not null default 1 check (attempts >= 0),
  completed_at timestamptz,
  primary key (user_id, lesson_id)
);

create table if not exists public.activity_logs (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  mission_id text not null check (char_length(mission_id) <= 60),
  activity_date date not null check (activity_date <= current_date + 1),
  activity_type text not null check (char_length(activity_type) <= 60),
  reach integer not null check (reach between 1 and 500),
  commitment text check (char_length(commitment) <= 120),
  feedback text check (char_length(feedback) <= 500),
  created_at timestamptz not null default now()
);

-- Accounts allowed to see aggregate pilot totals. Add rows by hand in the dashboard.
create table if not exists public.coordinators (
  user_id uuid primary key references auth.users on delete cascade
);

alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.activity_logs enable row level security;
alter table public.coordinators enable row level security; -- no policies: not readable from the app

create policy "own profile: read" on public.profiles for select using (id = auth.uid());
create policy "own profile: insert" on public.profiles for insert with check (id = auth.uid());
create policy "own profile: update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

create policy "own progress: read" on public.lesson_progress for select using (user_id = auth.uid());
create policy "own progress: insert" on public.lesson_progress for insert with check (user_id = auth.uid());
create policy "own progress: update" on public.lesson_progress for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Activity logs are append-only from the app.
create policy "own logs: read" on public.activity_logs for select using (user_id = auth.uid());
create policy "own logs: insert" on public.activity_logs for insert with check (user_id = auth.uid());

-- Aggregate totals for the pilot report. Returns no personal details.
create or replace function public.pilot_totals()
returns json
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.coordinators where user_id = auth.uid()) then
    raise exception 'not authorised';
  end if;
  return json_build_object(
    'participants', (select count(*) from public.profiles),
    'ambassadors', (select count(*) from public.profiles where ambassador_at is not null),
    'active_ambassadors', (select count(distinct user_id) from public.activity_logs),
    'activities', (select count(*) from public.activity_logs),
    'reach', (select coalesce(sum(reach), 0) from public.activity_logs),
    'by_mission', (select coalesce(json_object_agg(mission_id, n), '{}'::json)
                   from (select mission_id, count(*) n from public.activity_logs group by mission_id) m),
    'commitments', (select coalesce(json_agg(distinct commitment), '[]'::json)
                    from public.activity_logs where commitment is not null),
    'recommendations', (select coalesce(json_agg(feedback order by created_at), '[]'::json)
                        from public.activity_logs where feedback is not null)
  );
end;
$$;

revoke execute on function public.pilot_totals() from public, anon;
grant execute on function public.pilot_totals() to authenticated;
