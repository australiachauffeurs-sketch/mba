-- Round 4 hardening
-- Run once in the Supabase SQL Editor (or `supabase db push`), AFTER
-- 20261220000001_launch_security.sql. Safe to re-run.
--
-- 1. Private columns on the role tables (GPA, roll numbers, AI results) are hidden
--    from other members. Owners read their own row through get_my_role_profile().
--    NOTE: when you add a column to a role table later, add it to the matching
--    grant below if other members should be able to see it.
-- 2. Verified badges for faculty, investors and organisations. Only the service
--    role (the admin panel) can set them.
-- 3. Messaging: you can only message someone you're connected with, who mentors you
--    or whom you mentor, or (for organisations) who applied to your roles. Blocked
--    people can't message you. Recipients can only mark messages read, not edit them.
-- 4. Blocks and reports tables.
-- 5. Suspended accounts (set by admins) are recorded on profiles.
-- 6. Legacy duplicate columns: copy their data into the columns the app uses.

-- ── 1. Role tables: private columns hidden ─────────────────────────────────────

revoke select on public.student_profiles from anon, authenticated;
grant select (
  profile_id, achievements, avatar_url, batch_year, career_goal, career_goals, career_interests,
  certifications, custom_career_goal, expected_graduation, github_url, graduation_year, headline,
  industries_of_interest, interests, internship_seeking, location, looking_for, open_to_mentor,
  portfolio_url, previous_company, previous_role, program, projects, skills, specialization,
  startup_interest, university_id, updated_at, work_experience, work_experience_years
) on public.student_profiles to authenticated;
-- hidden: gpa, roll_number, batch_number, career_roadmap, career_roadmap_at,
--         ai_recommendations, ai_recommendations_at, ai_enriched_at

revoke select on public.alumni_profiles from anon, authenticated;
grant select (
  profile_id, achievements, areas_of_expertise, avatar_url, batch_year, bio, company, current_company,
  current_title, education, expertise, expertise_areas, graduation_year, headline, hiring, hiring_roles,
  industry, job_title, linkedin_url, location, mentoring_topics, open_to_hire, open_to_mentor,
  open_to_mentoring, updated_at, website_url, work_history, years_of_experience
) on public.alumni_profiles to authenticated;
-- hidden: roll_number, ai_recommendations, ai_recommendations_at

alter table public.faculty_profiles add column if not exists verified boolean not null default false;
revoke select on public.faculty_profiles from anon, authenticated;
grant select (
  profile_id, achievements, active_grants, avatar_url, bio, courses_taught, department, designation,
  faculty_id, google_scholar_url, h_index, headline, joining_year, linkedin_url, location,
  office_location, open_to_collaborate, open_to_collaboration, orcid_id, publications,
  publications_count, research_areas, research_projects, title, updated_at, website_url, verified
) on public.faculty_profiles to authenticated;
-- hidden: ai_recommendations, ai_recommendations_at

alter table public.investor_profiles add column if not exists verified boolean not null default false;
revoke select on public.investor_profiles from anon, authenticated;
grant select (
  profile_id, alumni_connection, aum_range, avatar_url, bio, check_size_max, check_size_min, firm,
  firm_location, firm_website, geographies, geography, headline, industries, investment_thesis,
  linkedin_url, location, notable_investments, portfolio_companies, portfolio_count, stage_focus,
  stages, thesis_description, ticket_size_max, ticket_size_min, twitter_url, updated_at, website_url, verified
) on public.investor_profiles to authenticated;
-- hidden: ai_recommendations, ai_recommendations_at

-- The owner's full role row (all columns) as JSON.
create or replace function public.get_my_role_profile()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  r text;
  result jsonb;
begin
  select role into r from public.profiles where id = auth.uid();
  if r = 'student' then
    select to_jsonb(t) into result from public.student_profiles t where profile_id = auth.uid();
  elsif r = 'alumni' then
    select to_jsonb(t) into result from public.alumni_profiles t where profile_id = auth.uid();
  elsif r = 'faculty' then
    select to_jsonb(t) into result from public.faculty_profiles t where profile_id = auth.uid();
  elsif r = 'investor' then
    select to_jsonb(t) into result from public.investor_profiles t where profile_id = auth.uid();
  elsif r = 'organisation' then
    select to_jsonb(t) into result from public.organisation_profiles t where profile_id = auth.uid();
  end if;
  return result;
end;
$$;
revoke all on function public.get_my_role_profile() from public, anon;
grant execute on function public.get_my_role_profile() to authenticated;

-- ── 2. Verified badges: only the service role can change them ─────────────────

create or replace function public.protect_verified()
returns trigger
language plpgsql
as $$
begin
  -- The service role (admin panel) and the SQL editor (no signed-in user) may change it.
  if coalesce(auth.role(), '') <> 'service_role' and auth.uid() is not null then
    if tg_op = 'INSERT' then
      new.verified := false;
    elsif new.verified is distinct from old.verified then
      new.verified := old.verified;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_verified on public.faculty_profiles;
create trigger trg_protect_verified before insert or update on public.faculty_profiles
  for each row execute function public.protect_verified();
drop trigger if exists trg_protect_verified on public.investor_profiles;
create trigger trg_protect_verified before insert or update on public.investor_profiles
  for each row execute function public.protect_verified();
drop trigger if exists trg_protect_verified on public.organisation_profiles;
create trigger trg_protect_verified before insert or update on public.organisation_profiles
  for each row execute function public.protect_verified();

-- ── 4. Blocks and reports ──────────────────────────────────────────────────────

create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
alter table public.blocks enable row level security;
drop policy if exists "Members manage their own blocks" on public.blocks;
create policy "Members manage their own blocks" on public.blocks
  for all to authenticated using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_id uuid references public.profiles(id) on delete cascade,
  message_id uuid references public.messages(id) on delete set null,
  reason text not null check (char_length(reason) between 1 and 2000),
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  admin_note text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
alter table public.reports enable row level security;
drop policy if exists "Members file reports" on public.reports;
create policy "Members file reports" on public.reports
  for insert to authenticated with check (reporter_id = auth.uid());
drop policy if exists "Members see their own reports" on public.reports;
create policy "Members see their own reports" on public.reports
  for select to authenticated using (reporter_id = auth.uid());
-- Admins read and resolve reports with the service role.

-- ── 3. Messaging rules ─────────────────────────────────────────────────────────

create or replace function public.can_message(sender uuid, recipient uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select sender <> recipient
    and not exists (select 1 from public.blocks b
                    where (b.blocker_id = recipient and b.blocked_id = sender)
                       or (b.blocker_id = sender and b.blocked_id = recipient))
    and (
      exists (select 1 from public.connections c
              where c.status = 'accepted'
                and ((c.requester_id = sender and c.recipient_id = recipient)
                  or (c.requester_id = recipient and c.recipient_id = sender)))
      or exists (select 1 from public.mentor_sessions m
                 where (m.mentor_id = sender and m.mentee_id = recipient)
                    or (m.mentor_id = recipient and m.mentee_id = sender))
      or exists (select 1 from public.opportunity_applications a
                 where (a.organisation_id = sender and a.applicant_id = recipient)
                    or (a.organisation_id = recipient and a.applicant_id = sender))
    );
$$;
revoke all on function public.can_message(uuid, uuid) from public, anon;
grant execute on function public.can_message(uuid, uuid) to authenticated;

drop policy if exists "Users can send messages" on public.messages;
drop policy if exists "send_message" on public.messages;
create policy "send_message" on public.messages
  for insert to authenticated
  with check (auth.uid() = sender_id and public.can_message(sender_id, recipient_id));

-- Recipients may mark a message read; nothing else about it can change.
drop policy if exists "Recipient can mark read" on public.messages;
drop policy if exists "mark_read" on public.messages;
create policy "mark_read" on public.messages
  for update to authenticated using (auth.uid() = recipient_id) with check (auth.uid() = recipient_id);
revoke update on public.messages from anon, authenticated;
grant update (read) on public.messages to authenticated;

-- ── 5. Suspension ──────────────────────────────────────────────────────────────

alter table public.profiles add column if not exists suspended_at timestamptz;
-- Members can't see who is suspended, and can't clear it (no grant, no update path):
-- the column is outside the profiles select grant from the launch migration, and
-- protect_profile_role-style protection is added here.
create or replace function public.protect_suspension()
returns trigger
language plpgsql
as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' and auth.uid() is not null
     and new.suspended_at is distinct from old.suspended_at then
    new.suspended_at := old.suspended_at;
  end if;
  return new;
end;
$$;
drop trigger if exists trg_protect_suspension on public.profiles;
create trigger trg_protect_suspension before update on public.profiles
  for each row execute function public.protect_suspension();

-- ── 6. Legacy duplicate columns: copy into the columns the app reads ──────────

update public.alumni_profiles
  set expertise_areas = areas_of_expertise
  where (expertise_areas is null or cardinality(expertise_areas) = 0)
    and areas_of_expertise is not null and cardinality(areas_of_expertise) > 0;

update public.faculty_profiles
  set open_to_collaborate = true
  where open_to_collaboration is true and open_to_collaborate is not true;

-- ── 7. Who can post: jobs (alumni, organisations; faculty for research roles), events (organisations),
--       startups (students, alumni). Matches the checks in the API routes, so a
--       member can't get around them by writing to the database directly.

create or replace function public.my_role()
returns text
language sql
stable
security definer
set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;
revoke all on function public.my_role() from public, anon;
grant execute on function public.my_role() to authenticated;

drop policy if exists "Poster can manage their opportunities" on public.opportunities;
drop policy if exists "manage_opportunity" on public.opportunities;
create policy "manage_opportunity" on public.opportunities
  for all to authenticated
  using (auth.uid() = posted_by)
  with check (auth.uid() = posted_by and public.my_role() in ('alumni', 'organisation', 'faculty'));

drop policy if exists "Founder can manage their startup" on public.startups;
drop policy if exists "manage_startup" on public.startups;
create policy "manage_startup" on public.startups
  for all to authenticated
  using (auth.uid() = founder_id)
  with check (auth.uid() = founder_id and public.my_role() in ('student', 'alumni'));

drop policy if exists "events_manage" on public.events;
drop policy if exists "events_manage_organiser" on public.events;
create policy "events_manage" on public.events
  for all to authenticated
  using (auth.uid() = organizer_id or auth.uid() = organiser_id)
  with check ((auth.uid() = organizer_id or auth.uid() = organiser_id) and public.my_role() = 'organisation');
