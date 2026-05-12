-- ==========================================
-- Full Project Schema: Botnoi Academy
-- Consolidated into one file
-- ==========================================

-- 1. Tables Setup
-- ==========================================

-- Function: ตรวจสอบสิทธิ์ Admin (Security Definer เพื่อป้องกัน Recursion)
create or replace function public.is_admin()
returns boolean language plpgsql security definer as $$
begin
  return exists (
    select 1 from public.users
    where uid = auth.uid()::text and role = 'ADMIN'
  ) or exists (
    select 1 from public.admin_users
    where email = auth.jwt()->>'email'
  );
end;
$$;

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
  package_plan text default 'Free',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.sme_projects (
  project_id uuid primary key default gen_random_uuid(),
  sme_uid text not null references public.users(uid) on delete cascade,
  mentor_uid text references public.users(uid) on delete set null,
  service_id uuid references public.services(service_id) on delete set null,
  description text not null,
  requirements text[] default '{}',
  package_plan text not null,
  status text default 'pending' check (status in ('pending', 'waiting', 'accepted', 'completed', 'cancelled')),
  accepted_at timestamp with time zone,
  completed_at timestamp with time zone,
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

create table public.teams (
  team_id uuid primary key default gen_random_uuid(),
  name text not null,
  mentor_uid text not null references public.users(uid) on delete restrict,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  UNIQUE(mentor_uid)
);

create table public.team_members (
  team_id uuid references public.teams(team_id) on delete cascade,
  uid text references public.users(uid) on delete cascade,
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  PRIMARY KEY (team_id, uid)
);

create table public.assignments (
  assignment_id uuid primary key default gen_random_uuid(),
  team_id uuid references public.teams(team_id) on delete cascade,
  assigned_to text references public.users(uid) on delete cascade,
  assigned_by text references public.users(uid) on delete cascade,
  title text not null,
  description text,
  status text default 'todo' check (status in ('todo', 'doing', 'done')),
  due_date date,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.todos (
  todo_id uuid primary key default gen_random_uuid(),
  uid text references public.users(uid) on delete cascade,
  assignment_id uuid references public.assignments(assignment_id) on delete set null,
  title text not null,
  status text default 'todo' check (status in ('todo', 'doing', 'done')),
  due_date date,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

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

create table public.admin_users (
  email text primary key
);

-- Seed Initial Data
insert into public.admin_users (email) values ('phoovadetnoobdev@gmail.com');

-- 2. Row Level Security (RLS)
-- ==========================================

alter table public.users enable row level security;
alter table public.applications enable row level security;
alter table public.sme_profiles enable row level security;
alter table public.services enable row level security;
alter table public.admin_users enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.assignments enable row level security;
alter table public.todos enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;
alter table public.comments enable row level security;

-- Users RLS
create policy "Users view own record" on public.users for select using (auth.uid()::text = uid);
create policy "Admins view all users" on public.users for select using (public.is_admin());
create policy "Users insert own record" on public.users for insert with check (auth.uid()::text = uid);
create policy "Admins insert users" on public.users for insert with check (public.is_admin());
create policy "Users update own record" on public.users for update using (auth.uid()::text = uid);
create policy "Admins update users" on public.users for update using (public.is_admin());

-- Admin Users RLS
create policy "Public read admin_users" on public.admin_users for select using (true);

-- Applications RLS
create policy "Anyone view applications" on public.applications for select using (true);
create policy "Users manage own application" on public.applications for all using (auth.uid()::text = uid);
create policy "Admins manage all applications" on public.applications for all using (public.is_admin());

-- Teams & Members RLS
create policy "Authenticated users view teams" on public.teams for select using (auth.uid() is not null);
create policy "Mentors manage own team" on public.teams for all using (mentor_uid = auth.uid()::text);
create policy "Admins manage all teams" on public.teams for all 
  using (public.is_admin())
  with check (public.is_admin());

create policy "Authenticated users view team members" on public.team_members for select using (auth.uid() is not null);
create policy "Mentors manage members in own team" on public.team_members for all using (exists (select 1 from public.teams where team_id = team_members.team_id and mentor_uid = auth.uid()::text));
create policy "Admins manage all members" on public.team_members for all 
  using (public.is_admin())
  with check (public.is_admin());

-- Assignments & Todos RLS
create policy "Authenticated users view assignments" on public.assignments for select using (auth.uid() is not null);
create policy "Mentors manage assignments" on public.assignments for all using (assigned_by = auth.uid()::text);
create policy "Interns update own assignments" on public.assignments for update using (assigned_to = auth.uid()::text);

create policy "Interns manage own todos" on public.todos for all using (uid = auth.uid()::text);
create policy "Mentors view intern todos" on public.todos for select using (exists (select 1 from public.team_members join public.teams on team_members.team_id = teams.team_id where team_members.uid = todos.uid and teams.mentor_uid = auth.uid()::text));

-- SME & Services RLS
create policy "Public view SME profiles" on public.sme_profiles for select using (true);
create policy "SME manage own profile" on public.sme_profiles for all using (uid = auth.uid()::text);

create policy "Public view services" on public.services for select using (true);
create policy "Users manage own services" on public.services for all using (uid = auth.uid()::text);

-- Chat & Reviews RLS
create policy "Participants view conversations" on public.conversations for select using (tn_uid = auth.uid()::text or sme_uid = auth.uid()::text or public.is_admin());
create policy "Participants manage conversations" on public.conversations for all using (tn_uid = auth.uid()::text or sme_uid = auth.uid()::text or public.is_admin());

create policy "Participants view messages" on public.messages for select using (exists (select 1 from public.conversations where conversation_id = messages.conversation_id and (tn_uid = auth.uid()::text or sme_uid = auth.uid()::text)) or public.is_admin());
create policy "Participants send messages" on public.messages for insert with check (exists (select 1 from public.conversations where conversation_id = messages.conversation_id and (tn_uid = auth.uid()::text or sme_uid = auth.uid()::text)) or public.is_admin());

create policy "Public view reviews" on public.reviews for select using (true);
create policy "SME manage own reviews" on public.reviews for all using (sme_uid = auth.uid()::text);

create policy "Public view projects" on public.sme_projects for select using (true);
create policy "SME manage own projects" on public.sme_projects for all using (sme_uid = auth.uid()::text or mentor_uid = auth.uid()::text or public.is_admin());

create policy "Public view comments" on public.comments for select using (true);
create policy "Auth users post comments" on public.comments for insert with check (auth.uid() is not null);
create policy "Owners delete own comments" on public.comments for update using (auth.uid()::text = author_uid);

-- 3. Functions & Triggers
-- ==========================================

-- Trigger: Ensure Mentor Role
create or replace function public.check_team_mentor_role()
returns trigger language plpgsql security definer as $$
begin
  if not exists (select 1 from public.users where uid = new.mentor_uid and role = 'MENTOR') then
    raise exception 'mentor_uid must have role MENTOR';
  end if;
  return new;
end;
$$;

create trigger enforce_team_mentor_role before insert or update on public.teams
  for each row execute procedure public.check_team_mentor_role();

-- Trigger: Ensure TN Role for Members
create or replace function public.check_team_member_tn_role()
returns trigger language plpgsql security definer as $$
begin
  if not exists (select 1 from public.users where uid = new.uid and role = 'TN') then
    raise exception 'uid must have role TN';
  end if;
  return new;
end;
$$;

create trigger enforce_team_member_tn_role before insert on public.team_members
  for each row execute procedure public.check_team_member_tn_role();

-- Trigger: Auto-create User Profile on Signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.users (uid, email, auth_provider, role, created_at)
  values (new.id::text, new.email, coalesce(new.raw_app_meta_data->>'provider', 'email'), null, now())
  on conflict (uid) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 4. Storage & Realtime
-- ==========================================

-- Realtime Setup
-- ตรวจสอบและสร้าง publication หากยังไม่มี
do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
end $$;

-- เพิ่มตารางเข้าไปใน publication
alter publication supabase_realtime add table public.messages, public.assignments, public.todos;

-- Bucket Setup (Manual in Dashboard is safer, but SQL provided)
-- insert into storage.buckets (id, name, public) values ('services', 'services', true) on conflict (id) do nothing;
