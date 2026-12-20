-- Launch security fixes
-- Run once in the Supabase SQL Editor (or `supabase db push`). Safe to re-run.
--
-- 1. Profiles are no longer readable by signed-out visitors, and other members
--    can't read private columns (email, phone, date of birth, gender, nationality).
--    Owners read their own private columns through get_my_profile().
-- 2. Users can't change their own role or create admin profiles.
-- 3. Only the recipient of a connection request can accept/decline it.
-- 4. Users can't insert Career GPS updates for other students.
-- 5. Adds ai_request_log, used to cap OpenAI usage per user.

begin;

-- ── 1. Profiles: members only, private columns hidden ─────────────────────────

drop policy if exists "Profiles are publicly readable" on public.profiles;
drop policy if exists "Profiles readable by members" on public.profiles;
create policy "Profiles readable by members" on public.profiles
  for select to authenticated using (true);

-- Column-level access: members may read only the public columns.
revoke select on public.profiles from anon, authenticated;
grant select (
  id, user_id, role, full_name, avatar_url, headline, bio, location,
  linkedin_url, created_at, updated_at, is_profile_complete
) on public.profiles to authenticated;

-- The owner's full row, including private columns.
create or replace function public.get_my_profile()
returns setof public.profiles
language sql
stable
security definer
set search_path = public
as $$
  select * from public.profiles where id = auth.uid();
$$;
revoke all on function public.get_my_profile() from public, anon;
grant execute on function public.get_my_profile() to authenticated;

-- Role tables: members only (they were readable by anyone with the public key).
drop policy if exists "Student profiles readable" on public.student_profiles;
create policy "Student profiles readable" on public.student_profiles
  for select to authenticated using (true);

drop policy if exists "Alumni profiles readable" on public.alumni_profiles;
create policy "Alumni profiles readable" on public.alumni_profiles
  for select to authenticated using (true);

drop policy if exists "Faculty profiles readable" on public.faculty_profiles;
create policy "Faculty profiles readable" on public.faculty_profiles
  for select to authenticated using (true);

drop policy if exists "Investor profiles readable" on public.investor_profiles;
create policy "Investor profiles readable" on public.investor_profiles
  for select to authenticated using (true);

-- ── 2. Profiles: no self-promotion, no writing someone else's row ─────────────

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile" on public.profiles
  for insert to authenticated
  with check (auth.uid() = user_id and auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and auth.uid() = id);

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- The service role (server code, seed scripts, SQL editor) may do anything.
  if coalesce(auth.role(), '') = 'service_role' or auth.uid() is null then
    return new;
  end if;
  if tg_op = 'INSERT' and new.role = 'admin' then
    raise exception 'Not allowed to create an admin profile';
  end if;
  if tg_op = 'UPDATE' and new.role is distinct from old.role then
    raise exception 'Profile role cannot be changed';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_role on public.profiles;
create trigger trg_protect_profile_role
  before insert or update on public.profiles
  for each row execute function public.protect_profile_role();

-- ── 3. Connections: only the recipient answers a request ──────────────────────

drop policy if exists "update_connection" on public.connections;
drop policy if exists "Recipient can update connection status" on public.connections;
drop policy if exists "Recipient answers connection request" on public.connections;
create policy "Recipient answers connection request" on public.connections
  for update to authenticated
  using (auth.uid() = recipient_id)
  with check (auth.uid() = recipient_id);

-- ── 4. Career GPS updates: written by the cron job (service role) only ────────

drop policy if exists "gps_updates_service_insert" on public.career_gps_updates;

-- ── 5. AI usage log (service role only; no policies = no member access) ───────

create table if not exists public.ai_request_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null,
  created_at timestamptz not null default now()
);
create index if not exists ai_request_log_user_endpoint_time
  on public.ai_request_log (user_id, endpoint, created_at desc);
alter table public.ai_request_log enable row level security;

commit;
