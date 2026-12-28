-- CodeYatra backend. Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.

-- One row per learner: everything the app saves on the phone, as JSON.
create table if not exists public.learner_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

-- Public leaderboard card per learner (no email or private data).
create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Explorer' check (char_length(display_name) <= 24),
  total_xp integer not null default 0 check (total_xp >= 0),
  week_xp integer not null default 0 check (week_xp >= 0),
  week_start date not null default date_trunc('week', now())::date,
  streak integer not null default 0 check (streak >= 0),
  outfit text,
  updated_at timestamptz not null default now()
);

-- Added in v1.1: profile photo and bio (safe to re-run).
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists bio text not null default '' check (char_length(bio) <= 80);

create index if not exists profiles_week_idx on public.profiles (week_start, week_xp desc);

alter table public.learner_state enable row level security;
alter table public.profiles enable row level security;

-- Learners can only read and write their own saved state.
drop policy if exists "own state" on public.learner_state;
create policy "own state" on public.learner_state
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Anyone signed in can read leaderboard cards; only the owner can change theirs.
drop policy if exists "read profiles" on public.profiles;
create policy "read profiles" on public.profiles
  for select to authenticated using (true);

drop policy if exists "own profile insert" on public.profiles;
create policy "own profile insert" on public.profiles
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Profile photos: public to read, each learner writes only their own folder (avatars/<user id>/…).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "avatar upload" on storage.objects;
create policy "avatar upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatar update" on storage.objects;
create policy "avatar update" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatar delete" on storage.objects;
create policy "avatar delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- Learners can delete their account (and, through the cascades, all their data).
create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = public
as $$
  delete from auth.users where id = auth.uid();
$$;

revoke all on function public.delete_my_account() from public;
grant execute on function public.delete_my_account() to authenticated;

-- ============================================================================
-- v1.2: AI tutor quota, certificate verification, referrals, classes, telemetry.
-- Safe to re-run.
-- ============================================================================

-- Extra profile fields teachers see in their class roster.
alter table public.profiles add column if not exists lessons_done integer not null default 0 check (lessons_done >= 0);
alter table public.profiles add column if not exists stage_id text;
alter table public.profiles add column if not exists referral_code text;
create unique index if not exists profiles_referral_code_idx on public.profiles (referral_code);

-- Each profile gets a short, stable invite code like CY4F2A9C.
create or replace function public.set_referral_code()
returns trigger
language plpgsql
as $$
begin
  if new.referral_code is null then
    new.referral_code := 'CY' || upper(substr(md5(new.user_id::text), 1, 6));
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_referral_code on public.profiles;
create trigger profiles_referral_code before insert or update on public.profiles
  for each row execute function public.set_referral_code();

-- ---------- Ask Yatri: questions per learner per day ----------
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default current_date,
  count integer not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;
drop policy if exists "own usage" on public.ai_usage;
create policy "own usage" on public.ai_usage for select to authenticated using (auth.uid() = user_id);

-- Adds one question for today and returns today's total.
create or replace function public.bump_ai_usage()
returns integer
language sql
security definer
set search_path = public
as $$
  insert into public.ai_usage (user_id, day, count) values (auth.uid(), current_date, 1)
  on conflict (user_id, day) do update set count = public.ai_usage.count + 1
  returning count;
$$;
revoke all on function public.bump_ai_usage() from public;
grant execute on function public.bump_ai_usage() to authenticated;

-- ---------- Certificates anyone can verify ----------
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  stage_id text not null,
  name text not null check (char_length(name) <= 24),
  issued_on date not null default current_date,
  unique (user_id, stage_id)
);
alter table public.certificates enable row level security;
-- Verification pages read a certificate by its id; nothing private is stored.
drop policy if exists "verify certificates" on public.certificates;
create policy "verify certificates" on public.certificates for select to anon, authenticated using (true);
drop policy if exists "own certificates" on public.certificates;
create policy "own certificates" on public.certificates for insert to authenticated with check (auth.uid() = user_id);

-- ---------- Referrals ----------
create table if not exists public.referrals (
  invitee uuid primary key references auth.users (id) on delete cascade,
  inviter uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.referrals enable row level security;
drop policy if exists "see own referrals" on public.referrals;
create policy "see own referrals" on public.referrals for select to authenticated using (auth.uid() = inviter or auth.uid() = invitee);

-- Redeems a friend's code once per account. Returns 'ok', 'own', 'used' or 'unknown'.
create or replace function public.redeem_referral(code text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  owner uuid;
begin
  select user_id into owner from public.profiles where referral_code = upper(trim(code));
  if owner is null then return 'unknown'; end if;
  if owner = auth.uid() then return 'own'; end if;
  if exists (select 1 from public.referrals where invitee = auth.uid()) then return 'used'; end if;
  insert into public.referrals (invitee, inviter) values (auth.uid(), owner);
  return 'ok';
end;
$$;
revoke all on function public.redeem_referral(text) from public;
grant execute on function public.redeem_referral(text) to authenticated;

-- ---------- Classes for teachers ----------
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null check (char_length(name) between 2 and 40),
  teacher_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.class_members (
  class_id uuid not null references public.classes (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, user_id)
);
alter table public.classes enable row level security;
alter table public.class_members enable row level security;

drop policy if exists "teacher manages class" on public.classes;
create policy "teacher manages class" on public.classes for all to authenticated
  using (auth.uid() = teacher_id) with check (auth.uid() = teacher_id);
drop policy if exists "members see class" on public.classes;
create policy "members see class" on public.classes for select to authenticated
  using (exists (select 1 from public.class_members m where m.class_id = classes.id and m.user_id = auth.uid()));
drop policy if exists "own membership" on public.class_members;
create policy "own membership" on public.class_members for select to authenticated using (auth.uid() = user_id);
drop policy if exists "leave class" on public.class_members;
create policy "leave class" on public.class_members for delete to authenticated using (auth.uid() = user_id);

-- Creates a class with a fresh 6-letter code and returns the code.
create or replace function public.create_class(class_name text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  new_code text;
begin
  loop
    new_code := upper(substr(md5(random()::text), 1, 6));
    exit when not exists (select 1 from public.classes where code = new_code);
  end loop;
  insert into public.classes (code, name, teacher_id) values (new_code, trim(class_name), auth.uid());
  return new_code;
end;
$$;
revoke all on function public.create_class(text) from public;
grant execute on function public.create_class(text) to authenticated;

-- Joins a class by code. Returns the class name, or null if the code is wrong.
create or replace function public.join_class(class_code text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  c public.classes;
begin
  select * into c from public.classes where code = upper(trim(class_code));
  if c.id is null then return null; end if;
  insert into public.class_members (class_id, user_id) values (c.id, auth.uid()) on conflict do nothing;
  return c.name;
end;
$$;
revoke all on function public.join_class(text) from public;
grant execute on function public.join_class(text) to authenticated;

-- A teacher's view of their class: public profile fields only, never emails.
create or replace function public.class_roster(class_id uuid)
returns table (display_name text, avatar_url text, total_xp integer, week_xp integer, streak integer, lessons_done integer, stage_id text, updated_at timestamptz)
language sql
security definer
set search_path = public
as $$
  select p.display_name, p.avatar_url, p.total_xp, p.week_xp, p.streak, p.lessons_done, p.stage_id, p.updated_at
  from public.class_members m
  join public.profiles p on p.user_id = m.user_id
  where m.class_id = class_roster.class_id
    and exists (select 1 from public.classes c where c.id = class_roster.class_id and c.teacher_id = auth.uid())
  order by p.week_xp desc;
$$;
revoke all on function public.class_roster(uuid) from public;
grant execute on function public.class_roster(uuid) to authenticated;

-- ---------- Anonymous crash reports and usage events ----------
-- No user id is stored. Learners can switch this off in Profile.
create table if not exists public.app_events (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('event', 'error')),
  name text not null check (char_length(name) <= 80),
  props jsonb not null default '{}'::jsonb check (pg_column_size(props) < 2000),
  app_version text check (char_length(app_version) <= 20),
  platform text check (char_length(platform) <= 20),
  created_at timestamptz not null default now()
);
alter table public.app_events enable row level security;
drop policy if exists "send events" on public.app_events;
create policy "send events" on public.app_events for insert to anon, authenticated with check (true);

-- ============================================================================
-- v1.3: Leaderboard limits. Safe to re-run.
-- XP is counted on the phone, so the server cannot prove each point was earned.
-- These limits stop anyone from jumping to the top of the league: a card can
-- gain at most 2000 XP per 24 hours (about 65 perfect lessons), and that
-- allowance refills gradually. Points over the limit are not lost: the phone
-- keeps them and they reach the board as the allowance refills.
-- Over-limit values are trimmed, never rejected, so syncing never fails.
-- ============================================================================

-- When this card's XP allowance was last used (managed by the trigger below).
alter table public.profiles add column if not exists xp_clock timestamptz;

create or replace function public.guard_profile_xp()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  daily_cap constant integer := 2000;          -- most XP a card can gain in 24 hours
  refill constant interval := interval '24 hours';
  max_start_total constant integer := 100000;  -- sanity limit for a brand-new card
  now_ts constant timestamptz := now();
  utc_now constant timestamp := now() at time zone 'UTC';
  prev_week integer;
  clock timestamptz;
  budget integer;
  allowed integer;
begin
  -- The server, not the phone, records when a card last changed.
  new.updated_at := now_ts;

  -- The phone sends its local Monday. Accept only the current week, allowing
  -- for every time zone (UTC-12 to UTC+14). Anything else scores zero.
  if new.week_start is null or new.week_start not in (date_trunc('week', utc_now - interval '12 hours')::date, date_trunc('week', utc_now + interval '14 hours')::date) then
    new.week_start := date_trunc('week', utc_now)::date;
    new.week_xp := 0;
  end if;

  if tg_op = 'INSERT' then
    -- A new card may bring past progress, but this week only what one learner
    -- could have earned in the days so far.
    new.total_xp := least(new.total_xp, max_start_total);
    new.week_xp := least(new.week_xp, new.total_xp, daily_cap * least(7, greatest(1, utc_now::date - new.week_start + 1)));
    new.xp_clock := now_ts - refill;
    return new;
  end if;

  -- Allowance refills from the last time it was used, up to one full day.
  -- Always computed from the stored row, so a phone cannot reset it.
  clock := greatest(coalesce(old.xp_clock, now_ts - refill), now_ts - refill);
  budget := floor(daily_cap * extract(epoch from now_ts - clock) / extract(epoch from refill))::integer;
  allowed := least(greatest(new.total_xp - old.total_xp, 0), budget);
  prev_week := case when old.week_start = new.week_start then old.week_xp else 0 end;

  -- Weekly XP is part of total XP, so neither may rise by more than the allowance.
  new.total_xp := least(new.total_xp, old.total_xp + allowed);
  new.week_xp := least(new.week_xp, prev_week + allowed);
  new.xp_clock := clock + refill * (allowed::double precision / daily_cap);
  return new;
end;
$$;

drop trigger if exists profiles_xp_guard on public.profiles;
create trigger profiles_xp_guard before insert or update on public.profiles
  for each row execute function public.guard_profile_xp();

-- ============================================================================
-- v1.4: Certificates are issued by the server. Safe to re-run.
-- Before, the app inserted certificate rows itself, so anyone signed in could
-- create one for any track, name or date. Now only claim_certificate() issues
-- them, and only when the learner's synced progress shows every lesson of the
-- track finished. The name comes from their profile and the date from the
-- server. Each track's lesson list is in supabase/track-lessons.sql.
-- ============================================================================

-- Which lessons finish each track (filled by supabase/track-lessons.sql).
create table if not exists public.track_lessons (
  stage_id text not null,
  lesson_id text not null,
  primary key (stage_id, lesson_id)
);
alter table public.track_lessons enable row level security;
-- No policies: only claim_certificate() reads this table.

-- The app can no longer insert certificates directly.
drop policy if exists "own certificates" on public.certificates;

create or replace function public.claim_certificate(stage text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  done jsonb;
  learner_name text;
  missing integer;
  cert uuid;
begin
  if uid is null then
    raise exception 'Sign in to get a certificate';
  end if;

  -- Already issued: return the same id (certificates are never re-issued or edited).
  select id into cert from public.certificates where user_id = uid and stage_id = stage;
  if cert is not null then
    return cert;
  end if;

  if not exists (select 1 from public.track_lessons where stage_id = stage) then
    raise exception 'Unknown track';
  end if;

  select s.state -> 'completed', coalesce(nullif(trim(p.display_name), ''), nullif(trim(s.state ->> 'name'), ''), 'Explorer')
    into done, learner_name
    from public.learner_state s
    left join public.profiles p on p.user_id = s.user_id
    where s.user_id = uid;

  select count(*) into missing
    from public.track_lessons t
    where t.stage_id = stage and not (coalesce(done, '{}'::jsonb) ? t.lesson_id);
  if missing > 0 then
    raise exception 'Track not finished yet: % lessons to go', missing;
  end if;

  -- Dated in India time, where CodeYatra's learners are.
  insert into public.certificates (user_id, stage_id, name, issued_on)
    values (uid, stage, left(coalesce(learner_name, 'Explorer'), 24), (now() at time zone 'Asia/Kolkata')::date)
    on conflict (user_id, stage_id) do nothing
    returning id into cert;
  if cert is null then
    select id into cert from public.certificates where user_id = uid and stage_id = stage;
  end if;
  return cert;
end;
$$;
revoke all on function public.claim_certificate(text) from public, anon;
grant execute on function public.claim_certificate(text) to authenticated;

-- ============================================================================
-- v1.5: Report and block learners. Safe to re-run.
-- Learners can report a profile on the league or block someone. A profile
-- reported by 3 different learners is hidden at once (name "Learner", no photo
-- or bio) until you review it. Review in the dashboard:
--   select p.user_id, p.display_name, p.hidden, count(*) as reports, array_agg(distinct r.reason) as reasons
--   from public.reports r join public.profiles p on p.user_id = r.reported
--   group by p.user_id, p.display_name, p.hidden order by reports desc;
-- To restore a profile after review: update public.profiles set hidden = false where user_id = '<id>';
-- ============================================================================

alter table public.profiles add column if not exists hidden boolean not null default false;

create table if not exists public.reports (
  id bigint generated always as identity primary key,
  reporter uuid not null default auth.uid() references auth.users (id) on delete cascade,
  reported uuid not null references auth.users (id) on delete cascade,
  reason text not null check (reason in ('photo', 'name', 'spam', 'other')),
  created_at timestamptz not null default now(),
  unique (reporter, reported)
);
alter table public.reports enable row level security;
-- Learners can send reports but never read them; you read them in the dashboard.
drop policy if exists "send reports" on public.reports;
create policy "send reports" on public.reports for insert to authenticated
  with check (reporter = auth.uid() and reported <> auth.uid());

create table if not exists public.blocks (
  blocker uuid not null default auth.uid() references auth.users (id) on delete cascade,
  blocked uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked)
);
alter table public.blocks enable row level security;
-- Each learner sees and manages only their own block list.
drop policy if exists "own blocks" on public.blocks;
create policy "own blocks" on public.blocks for all to authenticated
  using (blocker = auth.uid())
  with check (blocker = auth.uid() and blocked <> auth.uid());

-- Three different reporters hide the profile straight away.
create or replace function public.hide_reported_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.reports where reported = new.reported) >= 3 then
    update public.profiles set hidden = true where user_id = new.reported and not hidden;
  end if;
  return new;
end;
$$;
revoke all on function public.hide_reported_profile() from public, anon, authenticated;

drop trigger if exists reports_hide_profile on public.reports;
create trigger reports_hide_profile after insert on public.reports
  for each row execute function public.hide_reported_profile();

-- A hidden profile stays hidden when the app syncs again, and only you can un-hide it.
create or replace function public.enforce_hidden_profile()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and old.hidden and current_user in ('authenticated', 'anon') then
    new.hidden := true;
  end if;
  if new.hidden then
    new.display_name := 'Learner';
    new.avatar_url := null;
    new.bio := '';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_hidden on public.profiles;
create trigger profiles_hidden before insert or update on public.profiles
  for each row execute function public.enforce_hidden_profile();

-- ============================================================================
-- v1.6: The Sunday challenge ranking. Safe to re-run.
-- One result per learner and Sunday: the number of right answers and the time
-- taken. The phone marks the answers (they are inside the app, so that the
-- challenge works without internet), so a determined cheat can send a false
-- score. The server does make sure that a result is sent on the Sunday itself
-- between 7 AM and 9 PM India time, only once, and never changed afterwards,
-- and that nobody can read results before the ranking opens at 9 PM.
-- To remove a false result:
--   delete from public.weekly_entries where user_id = '<id>' and day = '<sunday>';
-- ============================================================================

create table if not exists public.weekly_entries (
  day date not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  score smallint not null check (score between 0 and 10),
  seconds smallint not null check (seconds between 1 and 480),
  created_at timestamptz not null default now(),
  primary key (day, user_id)
);
create index if not exists weekly_entries_rank_idx on public.weekly_entries (day, score desc, seconds);
create index if not exists weekly_entries_user_idx on public.weekly_entries (user_id);
alter table public.weekly_entries enable row level security;
revoke all on public.weekly_entries from anon, authenticated;
-- No policies: learners use the two functions below.

-- Saves today's result. Returns 'ok' (also when one was already saved: the first one counts) or 'closed'.
create or replace function public.submit_weekly(sunday date, right_answers integer, took integer)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  india constant timestamp := now() at time zone 'Asia/Kolkata';
begin
  if uid is null then
    raise exception 'Sign in to join the ranking';
  end if;
  if exists (select 1 from public.weekly_entries where day = sunday and user_id = uid) then
    return 'ok';
  end if;
  if sunday <> india::date or extract(isodow from india) <> 7 or india::time < time '07:00' or india::time >= time '21:00' then
    return 'closed';
  end if;
  insert into public.weekly_entries (day, user_id, score, seconds)
    values (sunday, uid, right_answers, took)
    on conflict (day, user_id) do nothing;
  return 'ok';
end;
$$;
revoke all on function public.submit_weekly(date, integer, integer) from public, anon;
grant execute on function public.submit_weekly(date, integer, integer) to authenticated;

-- The ranking of a Sunday, from 9 PM: the first 10, the caller and their neighbours.
-- Most right answers first; for the same score, the faster learner. Learners the caller blocked are left out.
create or replace function public.weekly_ranking(sunday date)
returns table (place integer, took_part integer, user_id uuid, display_name text, avatar_url text, outfit text, streak integer, score integer, seconds integer)
language sql
stable
security definer
set search_path = ''
as $$
  with ranked as (
    select e.user_id, e.score, e.seconds,
      (rank() over (order by e.score desc, e.seconds))::integer as place,
      (row_number() over (order by e.score desc, e.seconds, e.created_at, e.user_id))::integer as line,
      (count(*) over ())::integer as took_part
    from public.weekly_entries e
    where e.day = sunday
      and auth.uid() is not null
      and now() >= (sunday + time '21:00') at time zone 'Asia/Kolkata'
  )
  select r.place, r.took_part, r.user_id, coalesce(p.display_name, 'Explorer'), p.avatar_url, p.outfit, coalesce(p.streak, 0), r.score::integer, r.seconds::integer
  from ranked r
  left join public.profiles p on p.user_id = r.user_id
  where (r.line <= 10 or abs(r.line - (select m.line from ranked m where m.user_id = auth.uid())) <= 1)
    and not exists (select 1 from public.blocks b where b.blocker = auth.uid() and b.blocked = r.user_id)
  order by r.line;
$$;
revoke all on function public.weekly_ranking(date) from public, anon;
grant execute on function public.weekly_ranking(date) to authenticated;
