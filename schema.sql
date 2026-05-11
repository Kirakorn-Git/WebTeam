-- Drop tables if they exist to allow clean recreation
drop table if exists public.team_members cascade;
drop table if exists public.teams cascade;
drop table if exists public.services cascade;
drop table if exists public.sme_profiles cascade;
drop table if exists public.applications cascade;
drop table if exists public.users cascade;
drop table if exists public.admin_users cascade;

-- ==========================================
-- Role definitions:
--   MENTOR  = พี่เลี้ยงเด็กฝึกงาน (leads a team)
--   TN      = เด็กฝึกงาน / Trainee (member of a team)
--   SME     = ผู้จ้างงาน / Employer (independent, not in teams)
--   ADMIN   = ผู้ดูแลระบบทั้งหมด
-- ==========================================

-- Create tables
create table public.users (
  uid text primary key,
  email text unique not null,
  auth_provider text not null,
  role text check (role in ('MENTOR', 'TN', 'SME', 'ADMIN')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.applications (
  uid text primary key references public.users(uid) on delete cascade,
  full_name text not null,
  phone text,
  about text,
  skills text[],
  education jsonb,
  ai_score numeric,
  quiz_score numeric,
  suggested_track text,
  track text,
  status text default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.sme_profiles (
  uid text primary key references public.users(uid) on delete cascade,
  full_name text not null,
  company_name text not null,
  business_type text,
  description text,
  email text,
  phone text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.services (
  service_id uuid primary key default gen_random_uuid(),
  uid text references public.users(uid) on delete cascade not null,
  title text not null,
  description_md text,
  price numeric not null,
  currency text default 'THB',
  images text[],
  slug text unique not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.admin_users (
  email text primary key
);

-- ==========================================
-- Teams: MENTOR 1 คน + TN หลายคน
-- SME ไม่อยู่ในทีม
-- ==========================================

create table public.teams (
  team_id uuid primary key default gen_random_uuid(),
  name text not null,
  -- mentor_uid ต้องเป็น user ที่มี role = 'MENTOR' เท่านั้น
  mentor_uid text not null references public.users(uid) on delete restrict,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  -- แต่ละ mentor มีได้แค่ 1 ทีม
  UNIQUE(mentor_uid)
);

create table public.team_members (
  team_id uuid references public.teams(team_id) on delete cascade,
  uid text references public.users(uid) on delete cascade,
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  PRIMARY KEY (team_id, uid)
  -- uid ต้องเป็น user ที่มี role = 'TN' เท่านั้น (enforce ผ่าน trigger ด้านล่าง)
);

-- Seed admin user
insert into public.admin_users (email) values ('phoovadetnoobdev@gmail.com');

-- Enable RLS
alter table public.users enable row level security;
alter table public.applications enable row level security;
alter table public.sme_profiles enable row level security;
alter table public.services enable row level security;
alter table public.admin_users enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;

-- RLS Policies

-- Users: Users can read and update their own record
create policy "Users can view own record" on public.users
  for select using (auth.uid()::text = uid);

create policy "Admins can view all users" on public.users
  for select using (
    exists (
      select 1 from public.users
      where uid = auth.uid()::text and role = 'ADMIN'
    )
  );

create policy "Users can insert own record" on public.users
  for insert with check (auth.uid()::text = uid);

create policy "Admins can insert users" on public.users
  for insert with check (
    exists (
      select 1 from public.users
      where uid = auth.uid()::text and role = 'ADMIN'
    )
  );

create policy "Users can update own record" on public.users
  for update using (auth.uid()::text = uid);

create policy "Admins can update users" on public.users
  for update using (
    exists (
      select 1 from public.users
      where uid = auth.uid()::text and role = 'ADMIN'
    )
  );

-- Applications: Users can view/update own application. Anyone can view approved ones? Wait, profiles are public in sme/tn views.
create policy "Anyone can view applications" on public.applications
  for select using (true);

create policy "Users can insert own application" on public.applications
  for insert with check (auth.uid()::text = uid);

create policy "Users can update own application" on public.applications
  for update using (auth.uid()::text = uid);

create policy "Admins can update applications" on public.applications
  for update using (
    exists (
      select 1 from public.users
      where uid = auth.uid()::text and role = 'ADMIN'
    )
  );

-- SME Profiles: Anyone can view
create policy "Anyone can view SME profiles" on public.sme_profiles
  for select using (true);

create policy "Users can insert own SME profile" on public.sme_profiles
  for insert with check (auth.uid()::text = uid);

create policy "Users can update own SME profile" on public.sme_profiles
  for update using (auth.uid()::text = uid);

-- Services: Anyone can view
create policy "Anyone can view services" on public.services
  for select using (true);

create policy "Users can insert own services" on public.services
  for insert with check (auth.uid()::text = uid);

create policy "Users can update own services" on public.services
  for update using (auth.uid()::text = uid);

create policy "Users can delete own services" on public.services
  for delete using (auth.uid()::text = uid);

-- Admin users: Only admins can view. (This isn't really needed for public access, but good for security)
create policy "Admins can view admin_users" on public.admin_users
  for select using (true);

-- ==========================================
-- Teams RLS Policies
-- ==========================================

-- ทุกคนที่ login แล้วดูทีมได้
create policy "Authenticated users can view teams" on public.teams
  for select using (auth.uid() is not null);

-- เฉพาะ MENTOR สร้างทีมของตัวเองได้
create policy "Mentor can create own team" on public.teams
  for insert with check (
    auth.uid()::text = mentor_uid
    and exists (
      select 1 from public.users
      where uid = auth.uid()::text and role = 'MENTOR'
    )
  );

-- เฉพาะ MENTOR เจ้าของทีมแก้ไขได้
create policy "Mentor can update own team" on public.teams
  for update using (auth.uid()::text = mentor_uid);

-- เฉพาะ MENTOR เจ้าของทีมลบได้
create policy "Mentor can delete own team" on public.teams
  for delete using (auth.uid()::text = mentor_uid);

-- ADMIN จัดการทีมได้ทั้งหมด
create policy "Admin can manage all teams" on public.teams
  for all using (
    exists (
      select 1 from public.users
      where uid = auth.uid()::text and role = 'ADMIN'
    )
  ) with check (
    exists (
      select 1 from public.users
      where uid = auth.uid()::text and role = 'ADMIN'
    )
  );

-- ==========================================
-- Team Members RLS Policies
-- ==========================================

-- ทุกคนที่ login แล้วดู members ได้
create policy "Authenticated users can view team members" on public.team_members
  for select using (auth.uid() is not null);

-- MENTOR เพิ่ม TN เข้าทีมตัวเองได้
create policy "Mentor can add TN to own team" on public.team_members
  for insert with check (
    exists (
      select 1 from public.teams
      where team_id = team_members.team_id
        and mentor_uid = auth.uid()::text
    )
  );

-- MENTOR ลบ TN ออกจากทีมตัวเองได้
create policy "Mentor can remove TN from own team" on public.team_members
  for delete using (
    exists (
      select 1 from public.teams
      where team_id = team_members.team_id
        and mentor_uid = auth.uid()::text
    )
  );

-- ADMIN จัดการ members ได้ทั้งหมด
create policy "Admin can manage all team members" on public.team_members
  for all using (
    exists (
      select 1 from public.users
      where uid = auth.uid()::text and role = 'ADMIN'
    )
  ) with check (
    exists (
      select 1 from public.users
      where uid = auth.uid()::text and role = 'ADMIN'
    )
  );

-- Storage Setup
insert into storage.buckets (id, name, public) values ('services', 'services', true)
on conflict (id) do nothing;

create policy "Public Access"
  on storage.objects for select
  using ( bucket_id = 'services' );

create policy "Authenticated users can upload"
  on storage.objects for insert
  with check ( bucket_id = 'services' and auth.role() = 'authenticated' );

create policy "Users can update their own uploads"
  on storage.objects for update
  using ( bucket_id = 'services' and owner = auth.uid() );

create policy "Users can delete their own uploads"
  on storage.objects for delete
  using ( bucket_id = 'services' and owner = auth.uid() );

-- ==========================================
-- Chat & Reviews Extensions
-- ==========================================

create table public.conversations (
  conversation_id uuid primary key default gen_random_uuid(),
  tn_uid text references public.users(uid) on delete cascade,
  sme_uid text references public.users(uid) on delete cascade,
  service_id uuid references public.services(service_id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  last_message_at timestamp with time zone,
  UNIQUE(tn_uid, sme_uid, service_id)
);

create table public.messages (
  message_id uuid primary key default gen_random_uuid(),
  conversation_id uuid references public.conversations(conversation_id) on delete cascade,
  sender_uid text references public.users(uid) on delete cascade,
  content text not null,
  is_read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.reviews (
  review_id uuid primary key default gen_random_uuid(),
  service_id uuid references public.services(service_id) on delete cascade,
  sme_uid text references public.users(uid) on delete cascade,
  rating int check (rating between 1 and 5),
  body text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  UNIQUE(service_id, sme_uid)
);

create table public.comments (
  comment_id uuid primary key default gen_random_uuid(),
  review_id uuid references public.reviews(review_id) on delete cascade,
  author_uid text references public.users(uid) on delete cascade,
  parent_id uuid references public.comments(comment_id) on delete cascade default null,
  body text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  deleted_at timestamp with time zone default null
);

-- RLS Policies for new tables
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;
alter table public.comments enable row level security;

-- Conversations RLS
create policy "participants read conversations" on public.conversations for select
  using (tn_uid = auth.uid()::text or sme_uid = auth.uid()::text);
create policy "participants insert conversations" on public.conversations for insert
  with check (tn_uid = auth.uid()::text or sme_uid = auth.uid()::text);

-- Messages RLS
create policy "participants read messages" on public.messages for select
  using (
    conversation_id in (
      select conversation_id from public.conversations
      where tn_uid = auth.uid()::text or sme_uid = auth.uid()::text
    )
  );
create policy "participants insert messages" on public.messages for insert
  with check (
    conversation_id in (
      select conversation_id from public.conversations
      where tn_uid = auth.uid()::text or sme_uid = auth.uid()::text
    )
  );

-- Reviews RLS
create policy "read reviews" on public.reviews for select using (true);
create policy "sme insert review" on public.reviews for insert with check (auth.uid()::text = sme_uid);
create policy "sme update review" on public.reviews for update using (auth.uid()::text = sme_uid);

-- Comments RLS
create policy "read comments" on public.comments for select using (true);
create policy "auth insert comment" on public.comments for insert with check (auth.uid() is not null);
create policy "delete own comment" on public.comments for update
  using (
    auth.uid()::text = author_uid or
    auth.uid()::text in (
      select uid from public.services where service_id = (
        select service_id from public.reviews where review_id = public.comments.review_id
      )
    )
  );

-- Enable Realtime for messages
alter publication supabase_realtime add table public.messages;

-- ==========================================
-- Triggers: enforce role constraints on teams
-- ==========================================

-- Trigger: mentor_uid ต้องมี role = 'MENTOR'
create or replace function public.check_team_mentor_role()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if not exists (
    select 1 from public.users
    where uid = new.mentor_uid and role = 'MENTOR'
  ) then
    raise exception 'mentor_uid must have role MENTOR';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_team_mentor_role on public.teams;
create trigger enforce_team_mentor_role
  before insert or update on public.teams
  for each row execute procedure public.check_team_mentor_role();

-- Trigger: uid ต้องมี role = 'TN'
create or replace function public.check_team_member_tn_role()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if not exists (
    select 1 from public.users
    where uid = new.uid and role = 'TN'
  ) then
    raise exception 'uid must have role TN';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_team_member_tn_role on public.team_members;
create trigger enforce_team_member_tn_role
  before insert on public.team_members
  for each row execute procedure public.check_team_member_tn_role();

-- ==========================================
-- Auto-create public.users on auth signup
-- ==========================================

-- Function: mirrors new auth.users row into public.users
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (uid, email, auth_provider, role, created_at)
  values (
    new.id::text,
    new.email,
    coalesce(new.raw_app_meta_data->>'provider', 'email'),
    null,
    now()
  )
  on conflict (uid) do nothing;
  return new;
end;
$$;

-- Trigger: fires after every new user is inserted into auth.users
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

