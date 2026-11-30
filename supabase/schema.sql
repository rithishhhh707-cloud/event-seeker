-- ==========================================
-- Pulse: Supabase Database Schema
-- Run this in the Supabase SQL Editor
-- ==========================================

-- 1. PROFILES TABLE
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null default '',
  email text not null default '',
  role text not null check (role in ('student', 'admin')) default 'student',
  created_at timestamptz not null default now()
);

-- 2. EVENTS TABLE
create table if not exists public.events (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text not null,
  category text not null check (category in ('Hackathon', 'Workshop', 'Symposium', 'Cultural')),
  event_date date not null,
  start_time text not null,
  venue text not null,
  total_seats integer not null check (total_seats >= 0),
  available_seats integer not null check (available_seats >= 0 and available_seats <= total_seats),
  created_at timestamptz not null default now(),
  image_url text
);

-- 3. REGISTRATIONS TABLE
create table if not exists public.registrations (
  id uuid default gen_random_uuid() primary key,
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint unique_event_user unique (event_id, user_id)
);

-- 4. PROFILE AUTOMATION TRIGGER
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    case when lower(new.email) = 'admin@test.com' then 'admin' else 'student' end
  )
  on conflict (id) do update
  set full_name = coalesce(excluded.full_name, profiles.full_name),
      email = excluded.email,
      role = case when lower(excluded.email) = 'admin@test.com' then 'admin' else profiles.role end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5. RPC: register_for_event (Atomic seat decrement)
create or replace function public.register_for_event(p_event_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_available integer;
  v_reg_id uuid;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  if exists (select 1 from public.registrations where event_id = p_event_id and user_id = v_user_id) then
    raise exception 'already registered';
  end if;

  -- Atomically decrement seat
  update public.events
  set available_seats = available_seats - 1
  where id = p_event_id and available_seats > 0
  returning available_seats into v_available;

  if not found then
    raise exception 'event full';
  end if;

  insert into public.registrations (event_id, user_id)
  values (p_event_id, v_user_id)
  returning id into v_reg_id;

  return json_build_object(
    'success', true,
    'registration_id', v_reg_id,
    'event_id', p_event_id,
    'available_seats', v_available
  );
end;
$$;

-- 6. TRIGGER: Restore seat on registration deletion
create or replace function public.handle_registration_deletion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.events
  set available_seats = least(total_seats, available_seats + 1)
  where id = old.event_id;
  return old;
end;
$$;

drop trigger if exists on_registration_deleted on public.registrations;
create trigger on_registration_deleted
  after delete on public.registrations
  for each row execute function public.handle_registration_deletion();

-- 7. ROW LEVEL SECURITY (RLS)
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.registrations enable row level security;

-- Admin check helper
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Profiles Policies
drop policy if exists "Users can read own profile or admin reads all" on public.profiles;
create policy "Users can read own profile or admin reads all"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Events Policies
drop policy if exists "Anyone can read events" on public.events;
create policy "Anyone can read events"
  on public.events for select
  using (true);

drop policy if exists "Admin can insert events" on public.events;
create policy "Admin can insert events"
  on public.events for insert
  with check (public.is_admin());

drop policy if exists "Admin can update events" on public.events;
create policy "Admin can update events"
  on public.events for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin can delete events" on public.events;
create policy "Admin can delete events"
  on public.events for delete
  using (public.is_admin());

-- Registrations Policies
drop policy if exists "Users can view own registrations or admin views all" on public.registrations;
create policy "Users can view own registrations or admin views all"
  on public.registrations for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users can insert own registration" on public.registrations;
create policy "Users can insert own registration"
  on public.registrations for insert
  with check (auth.uid() = user_id);

drop policy if exists "Admin or owner can delete registration" on public.registrations;
create policy "Admin or owner can delete registration"
  on public.registrations for delete
  using (auth.uid() = user_id or public.is_admin());

-- 8. STORAGE BUCKET: event-images
insert into storage.buckets (id, name, public)
values ('event-images', 'event-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public Access event-images" on storage.objects;
create policy "Public Access event-images"
  on storage.objects for select
  using (bucket_id = 'event-images');

drop policy if exists "Admin Upload event-images" on storage.objects;
create policy "Admin Upload event-images"
  on storage.objects for insert
  with check (
    bucket_id = 'event-images' and
    public.is_admin()
  );

drop policy if exists "Admin Update event-images" on storage.objects;
create policy "Admin Update event-images"
  on storage.objects for update
  using (
    bucket_id = 'event-images' and
    public.is_admin()
  );

drop policy if exists "Admin Delete event-images" on storage.objects;
create policy "Admin Delete event-images"
  on storage.objects for delete
  using (
    bucket_id = 'event-images' and
    public.is_admin()
  );
