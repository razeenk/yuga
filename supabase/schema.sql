-- YUGA'26 (Techfest-CAS) Supabase Registration Schema
-- Run this script in Supabase Dashboard -> SQL Editor.

create extension if not exists pgcrypto;

-- 1. Registrations table matching the multi-step form
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  registration_code text not null unique,
  name text not null,
  email text not null,
  dob date not null,
  gender text not null check (gender in ('Male', 'Female')),
  institution text not null,
  contact_number text not null,
  participant_category text not null check (participant_category in ('student', 'faculty_or_others')),
  selected_events text[] not null default '{}',
  selected_games text[] not null default '{}',
  hackathon_team_name text,
  hackathon_members jsonb not null default '[]'::jsonb,
  project_expo_team_name text,
  project_expo_category text check (project_expo_category is null or project_expo_category in ('software', 'hardware')),
  project_expo_members jsonb not null default '[]'::jsonb,
  fee_per_event integer not null check (fee_per_event in (50, 150)),
  total_amount integer not null check (total_amount > 0),
  amount_paid_label text not null,
  utr_number text not null,
  payment_proof_path text,
  status text not null default 'pending_verification'
    check (status in ('pending_verification', 'verified', 'rejected')),
  attended_events text[] not null default '{}',
  verified_at timestamptz,
  checked_in_at timestamptz,
  created_at timestamptz not null default now()
);

-- Upgrade existing registrations table safely if an earlier version was already created
alter table public.registrations
  add column if not exists gender text,
  add column if not exists utr_number text,
  add column if not exists payment_proof_path text,
  add column if not exists attended_events text[] not null default '{}',
  add column if not exists hackathon_team_name text,
  add column if not exists hackathon_members jsonb not null default '[]'::jsonb,
  add column if not exists project_expo_team_name text,
  add column if not exists project_expo_category text,
  add column if not exists project_expo_members jsonb not null default '[]'::jsonb,
  add column if not exists verified_at timestamptz,
  add column if not exists checked_in_at timestamptz;

alter table public.registrations
  drop column if exists payment_date;

alter table public.registrations
  alter column payment_proof_path drop not null;

alter table public.registrations
  drop constraint if exists registrations_gender_check;

alter table public.registrations
  add constraint registrations_gender_check
  check (gender is null or gender in ('Male', 'Female'));

alter table public.registrations
  drop constraint if exists registrations_project_expo_category_check;

alter table public.registrations
  add constraint registrations_project_expo_category_check
  check (project_expo_category is null or project_expo_category in ('software', 'hardware'));

-- Normalize existing UTR values before enforcing case-insensitive uniqueness
update public.registrations
set utr_number = upper(regexp_replace(btrim(utr_number), '\s+', '', 'g'))
where utr_number is not null
  and utr_number <> upper(regexp_replace(btrim(utr_number), '\s+', '', 'g'));

create unique index if not exists idx_registrations_utr_number_unique
  on public.registrations (upper(utr_number))
  where utr_number is not null;

create index if not exists idx_registrations_created_at
  on public.registrations (created_at desc);

-- 2. Event booking limits (backend-only, hidden from public frontend)
create table if not exists public.event_booking_limits (
  event_key text primary key,
  event_label text not null,
  max_slots integer not null check (max_slots > 0),
  match_names text[] not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.event_booking_limits enable row level security;

-- Seed/refresh booking limits (includes legacy labels so existing rows still count)
insert into public.event_booking_limits (event_key, event_label, max_slots, match_names)
values
  (
    'mern-stack',
    'Workshop: MERN Stack',
    50,
    array['WORKSHOP - MERN STACK', 'WORKSHOP - MERN STACK (ZOOPLE)']
  ),
  (
    'strategic-prompting',
    'Workshop: Mastering Strategic Prompting',
    50,
    array['WORKSHOP - MASTERING STRATEGIC PROMPTING', 'WORKSHOP - MARKETING STRATEGIC PROMPTING']
  ),
  (
    'debugging',
    'Debugging',
    20,
    array['DEBUGGING']
  ),
  (
    'git-github',
    'Workshop: Git & GitHub',
    20,
    array['WORKSHOP - GIT & GITHUB']
  ),
  (
    'output-prediction',
    'Output Prediction',
    50,
    array['OUTPUT PREDICTION']
  ),
  (
    'python-flutter',
    'Workshop: Python & Flutter',
    20,
    array['WORKSHOP - PYTHON & FLUTTER', 'WORKSHOP - PYTHON BASICS & FLUTTER']
  ),
  (
    'hackathon',
    'Hackathon',
    10,
    array['HACKATHON']
  )
on conflict (event_key) do update
set
  event_label = excluded.event_label,
  max_slots = excluded.max_slots,
  match_names = excluded.match_names,
  updated_at = now();

-- 3. Row Level Security (no public SELECT to protect PII & payment proofs)
alter table public.registrations enable row level security;

-- 4. Private storage bucket for payment proof screenshots
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'payment-proofs',
  'payment-proofs',
  false,
  3145728,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can upload payment proofs" on storage.objects;
create policy "Public can upload payment proofs"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'payment-proofs');

-- 5. Server-validated registration & UTR availability RPCs
create or replace function public.check_utr_availability(p_utr_number text)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_utr_number text := upper(regexp_replace(btrim(coalesce(p_utr_number, '')), '\s+', '', 'g'));
begin
  if v_utr_number !~ '^[A-Z0-9]{6,32}$' then
    return false;
  end if;

  return not exists (
    select 1
    from public.registrations
    where upper(regexp_replace(btrim(utr_number), '\s+', '', 'g')) = v_utr_number
  );
end;
$$;

grant execute on function public.check_utr_availability(text) to anon, authenticated;

create or replace function public.submit_yuga_registration(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := btrim(coalesce(p_payload->>'name', ''));
  v_email text := lower(btrim(coalesce(p_payload->>'email', '')));
  v_dob_raw text := btrim(coalesce(p_payload->>'dob', ''));
  v_gender text := btrim(coalesce(p_payload->>'gender', ''));
  v_institution text := btrim(coalesce(p_payload->>'institution', ''));
  v_contact text := btrim(coalesce(p_payload->>'contact_number', ''));
  v_category text := btrim(coalesce(p_payload->>'participant_category', ''));
  v_amount_paid_label text := btrim(coalesce(p_payload->>'amount_paid_label', ''));
  v_utr_number text := upper(regexp_replace(btrim(coalesce(p_payload->>'utr_number', '')), '\s+', '', 'g'));
  v_proof_path text := nullif(btrim(coalesce(p_payload->>'payment_proof_path', '')), '');

  v_events text[];
  v_games text[];
  v_all_selected_upper text[];
  v_has_hackathon boolean;
  v_has_project_expo boolean;
  v_other_item_count integer;
  v_team_name text;
  v_pe_team_name text;
  v_pe_category text;
  v_raw_members jsonb;
  v_member jsonb;
  v_member_name text;
  v_member_phone text;
  v_members jsonb := '[]'::jsonb;
  v_pe_members jsonb := '[]'::jsonb;
  v_dob date;
  v_item_count integer;
  v_fee_per_event integer;
  v_total_amount integer;
  v_registration_id uuid;
  v_registration_code text;
  v_constraint_name text;
  v_limit record;
  v_booked_count integer;
begin
  if length(v_name) < 2 then
    raise exception 'Please enter your name.';
  end if;

  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Please enter a valid email address.';
  end if;

  begin
    v_dob := v_dob_raw::date;
  exception when others then
    raise exception 'Please enter a valid date of birth.';
  end;

  if v_gender not in ('Male', 'Female') then
    raise exception 'Please select your gender.';
  end if;

  if length(v_institution) < 2 then
    raise exception 'Please enter your institution name.';
  end if;

  if length(regexp_replace(v_contact, '\D', '', 'g')) < 10 then
    raise exception 'Please enter a valid 10-digit contact number.';
  end if;

  if v_category not in ('student', 'faculty_or_others') then
    raise exception 'Please choose Student or Faculty or others.';
  end if;

  select coalesce(array_agg(btrim(val)), '{}')
  into v_events
  from jsonb_array_elements_text(coalesce(p_payload->'selected_events', '[]'::jsonb)) as t(val)
  where btrim(val) <> '';

  select coalesce(array_agg(btrim(val)), '{}')
  into v_games
  from jsonb_array_elements_text(coalesce(p_payload->'selected_games', '[]'::jsonb)) as t(val)
  where btrim(val) <> '';

  v_item_count := coalesce(array_length(v_events, 1), 0) + coalesce(array_length(v_games, 1), 0);
  if v_item_count = 0 then
    raise exception 'Please select at least one event or game.';
  end if;

  v_has_hackathon := exists (
    select 1
    from unnest(coalesce(v_events, '{}')) as e
    where upper(btrim(e)) = 'HACKATHON'
  );

  if v_has_hackathon then
    v_team_name := nullif(btrim(coalesce(p_payload->>'hackathon_team_name', '')), '');
    if v_team_name is null or length(v_team_name) < 2 then
      raise exception 'Please enter your Hackathon group / team name.';
    end if;

    v_raw_members := coalesce(p_payload->'hackathon_members', '[]'::jsonb);
    if jsonb_typeof(v_raw_members) <> 'array' or jsonb_array_length(v_raw_members) > 3 then
      raise exception 'Hackathon teams can have at most 3 additional members (4 members total including team lead).';
    end if;

    v_members := '[]'::jsonb;
    for v_member in select * from jsonb_array_elements(v_raw_members)
    loop
      v_member_name := btrim(coalesce(v_member->>'name', ''));
      v_member_phone := btrim(coalesce(v_member->>'phone', ''));

      -- Skip completely blank optional member rows
      if v_member_name = '' and v_member_phone = '' then
        continue;
      end if;

      if length(v_member_name) < 2 then
        raise exception 'Please enter the full name for every added Hackathon team member.';
      end if;
      if length(regexp_replace(v_member_phone, '\D', '', 'g')) < 10 then
        raise exception 'Please enter a valid 10-digit phone number for every added Hackathon team member.';
      end if;

      v_members := v_members || jsonb_build_array(
        jsonb_build_object(
          'name', v_member_name,
          'phone', v_member_phone
        )
      );
    end loop;
  else
    v_team_name := null;
    v_members := '[]'::jsonb;
  end if;

  v_has_project_expo := exists (
    select 1
    from unnest(coalesce(v_events, '{}')) as e
    where upper(btrim(e)) = 'PROJECT EXPO'
  );

  if v_has_project_expo then
    v_pe_team_name := nullif(btrim(coalesce(p_payload->>'project_expo_team_name', '')), '');
    if v_pe_team_name is null or length(v_pe_team_name) < 2 then
      raise exception 'Please enter your Project Expo team / project name.';
    end if;

    v_pe_category := lower(nullif(btrim(coalesce(p_payload->>'project_expo_category', '')), ''));
    if v_pe_category is null or v_pe_category not in ('software', 'hardware') then
      raise exception 'Please select Hardware or Software for your Project Expo entry.';
    end if;

    v_raw_members := coalesce(p_payload->'project_expo_members', '[]'::jsonb);
    if jsonb_typeof(v_raw_members) <> 'array' or jsonb_array_length(v_raw_members) > 3 then
      raise exception 'Project Expo teams can have at most 3 additional members (4 members total including team lead).';
    end if;

    v_pe_members := '[]'::jsonb;
    for v_member in select * from jsonb_array_elements(v_raw_members)
    loop
      v_member_name := btrim(coalesce(v_member->>'name', ''));
      v_member_phone := btrim(coalesce(v_member->>'phone', ''));

      if v_member_name = '' and v_member_phone = '' then
        continue;
      end if;

      if length(v_member_name) < 2 then
        raise exception 'Please enter the full name for every Project Expo team member.';
      end if;
      if length(regexp_replace(v_member_phone, '\D', '', 'g')) < 10 then
        raise exception 'Please enter a valid 10-digit phone number for every Project Expo team member.';
      end if;

      v_pe_members := v_pe_members || jsonb_build_array(
        jsonb_build_object(
          'name', v_member_name,
          'phone', v_member_phone
        )
      );
    end loop;

    if jsonb_array_length(v_pe_members) < 1 then
      raise exception 'Project Expo requires at least 2 members (Team Lead + 1 member).';
    end if;
  else
    v_pe_team_name := null;
    v_pe_category := null;
    v_pe_members := '[]'::jsonb;
  end if;

  if v_utr_number !~ '^[A-Z0-9]{6,32}$' then
    raise exception 'Please enter a valid UPI Transaction / UTR ID.';
  end if;

  if v_proof_path is null then
    raise exception 'Please upload your payment proof screenshot.';
  end if;

  if exists (
    select 1
    from public.registrations
    where upper(regexp_replace(btrim(utr_number), '\s+', '', 'g')) = v_utr_number
  ) then
    raise exception 'This UPI Transaction / UTR ID has already been used for another registration. Reuse of UTR is not allowed.';
  end if;

  -- Enforce backend-only booking limits atomically (rejected rows free up seats)
  select coalesce(array_agg(distinct upper(btrim(item))), '{}')
  into v_all_selected_upper
  from unnest(coalesce(v_events, '{}') || coalesce(v_games, '{}')) as item
  where btrim(item) <> '';

  for v_limit in
    select l.event_key, l.event_label, l.max_slots, l.match_names
    from public.event_booking_limits l
    where exists (
      select 1
      from unnest(l.match_names) as m
      where upper(btrim(m)) = any(v_all_selected_upper)
    )
    order by l.event_key
  loop
    perform pg_advisory_xact_lock(hashtext('yuga_booking_limit:' || v_limit.event_key));

    select count(*)
    into v_booked_count
    from public.registrations r
    where r.status <> 'rejected'
      and exists (
        select 1
        from unnest(coalesce(r.selected_events, '{}') || coalesce(r.selected_games, '{}')) as reg_item
        where upper(btrim(reg_item)) in (
          select upper(btrim(m))
          from unnest(v_limit.match_names) as m
        )
      );

    if v_booked_count >= v_limit.max_slots then
      raise exception 'Bookings are full for "%". Please remove it and try again.', v_limit.event_label;
    end if;
  end loop;

  v_fee_per_event := case
    when v_category = 'student' then 50
    else 150
  end;

  select count(*)
  into v_other_item_count
  from unnest(coalesce(v_events, '{}')) as e
  where upper(btrim(e)) not in ('HACKATHON', 'PROJECT EXPO');

  v_other_item_count := v_other_item_count + coalesce(array_length(v_games, 1), 0);
  v_total_amount :=
    (v_other_item_count * v_fee_per_event)
    + (case when v_has_hackathon then 200 else 0 end)
    + (case when v_has_project_expo then (1 + jsonb_array_length(v_pe_members)) * 50 else 0 end);

  if v_amount_paid_label = '' then
    v_amount_paid_label := case
      when v_category = 'student' then 'For Students - ₹50'
      else 'For Faculty - ₹150'
    end;
  end if;

  v_registration_code := 'YUGA26-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  begin
    insert into public.registrations (
      registration_code,
      name,
      email,
      dob,
      gender,
      institution,
      contact_number,
      participant_category,
      selected_events,
      selected_games,
      hackathon_team_name,
      hackathon_members,
      project_expo_team_name,
      project_expo_category,
      project_expo_members,
      fee_per_event,
      total_amount,
      amount_paid_label,
      utr_number,
      payment_proof_path
    ) values (
      v_registration_code,
      v_name,
      v_email,
      v_dob,
      v_gender,
      v_institution,
      v_contact,
      v_category,
      v_events,
      v_games,
      v_team_name,
      v_members,
      v_pe_team_name,
      v_pe_category,
      v_pe_members,
      v_fee_per_event,
      v_total_amount,
      v_amount_paid_label,
      v_utr_number,
      v_proof_path
    )
    returning id into v_registration_id;
  exception when unique_violation then
    get stacked diagnostics v_constraint_name = CONSTRAINT_NAME;
    if v_constraint_name = 'idx_registrations_utr_number_unique'
       or sqlerrm ilike '%utr_number%' then
      raise exception 'This UPI Transaction / UTR ID has already been used for another registration. Reuse of UTR is not allowed.';
    end if;
    raise;
  end;

  return jsonb_build_object(
    'registration_id', v_registration_id,
    'registration_code', v_registration_code,
    'fee_per_event', v_fee_per_event,
    'total_amount', v_total_amount,
    'selected_events', to_jsonb(v_events),
    'selected_games', to_jsonb(v_games),
    'hackathon_team_name', v_team_name,
    'hackathon_members', v_members,
    'project_expo_team_name', v_pe_team_name,
    'project_expo_category', v_pe_category,
    'project_expo_members', v_pe_members,
    'utr_number', v_utr_number,
    'status', 'pending_verification',
    'created_at', now()
  );
end;
$$;

grant execute on function public.submit_yuga_registration(jsonb) to anon, authenticated;

-- 6. Organizer admin access, RLS policies & check-in / payment verification RPC
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

drop policy if exists "Users can read own admin membership" on public.admin_users;
create policy "Users can read own admin membership"
  on public.admin_users
  for select
  to authenticated
  using (auth.uid() = user_id);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

grant execute on function public.is_admin() to authenticated;

grant usage on schema public to anon, authenticated;
grant select on table public.admin_users to authenticated;
grant select, update on table public.registrations to authenticated;

drop policy if exists "Admins can view registrations" on public.registrations;
create policy "Admins can view registrations"
  on public.registrations
  for select
  to authenticated
  using (public.is_admin());

grant select, insert, update, delete on table public.event_booking_limits to authenticated;

drop policy if exists "Admins can manage event booking limits" on public.event_booking_limits;
create policy "Admins can manage event booking limits"
  on public.event_booking_limits
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can update registrations" on public.registrations;
create policy "Admins can update registrations"
  on public.registrations
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can view payment proofs" on storage.objects;
create policy "Admins can view payment proofs"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'payment-proofs' and public.is_admin());

create or replace function public.admin_update_registration(
  p_registration_id uuid,
  p_status text default null,
  p_event_name text default null,
  p_attended boolean default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.registrations%rowtype;
  v_next_status text;
  v_next_verified_at timestamptz;
  v_next_attended text[];
  v_next_checked_in_at timestamptz;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: organizer access required.';
  end if;

  select *
  into v_row
  from public.registrations
  where id = p_registration_id
  for update;

  if not found then
    raise exception 'Registration record not found.';
  end if;

  v_next_status := v_row.status;
  v_next_verified_at := v_row.verified_at;
  v_next_attended := coalesce(v_row.attended_events, '{}');
  v_next_checked_in_at := v_row.checked_in_at;

  if p_status is not null then
    if p_status not in ('pending_verification', 'verified', 'rejected') then
      raise exception 'Invalid payment status: %.', p_status;
    end if;
    v_next_status := p_status;
    v_next_verified_at := case
      when p_status = 'verified' then coalesce(v_row.verified_at, now())
      else null
    end;
  end if;

  if p_event_name is not null then
    if not (p_event_name = any(coalesce(v_row.selected_events, '{}') || coalesce(v_row.selected_games, '{}'))) then
      raise exception 'Delegate is not registered for "%".', p_event_name;
    end if;

    if coalesce(p_attended, true) then
      if not (p_event_name = any(v_next_attended)) then
        v_next_attended := array_append(v_next_attended, p_event_name);
      end if;
      v_next_checked_in_at := coalesce(v_next_checked_in_at, now());
    else
      v_next_attended := array_remove(v_next_attended, p_event_name);
    end if;
  end if;

  update public.registrations
  set
    status = v_next_status,
    verified_at = v_next_verified_at,
    attended_events = v_next_attended,
    checked_in_at = v_next_checked_in_at
  where id = p_registration_id
  returning * into v_row;

  return to_jsonb(v_row);
end;
$$;

grant execute on function public.admin_update_registration(uuid, text, text, boolean) to authenticated;
