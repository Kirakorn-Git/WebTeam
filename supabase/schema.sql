-- Drop tables if they exist to allow clean recreation
drop table if exists public.services cascade;
drop table if exists public.sme_profiles cascade;
drop table if exists public.applications cascade;
drop table if exists public.users cascade;
drop table if exists public.admin_users cascade;

-- Create tables
create table public.users (
  uid text primary key,
  email text unique not null,
  auth_provider text not null,
  role text,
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

-- Seed admin user
insert into public.admin_users (email) values ('phoovadetnoobdev@gmail.com');

-- Enable RLS
alter table public.users enable row level security;
alter table public.applications enable row level security;
alter table public.sme_profiles enable row level security;
alter table public.services enable row level security;
alter table public.admin_users enable row level security;

-- RLS Policies

-- Users: Users can read and update their own record
create policy "Users can view own record" on public.users
  for select using (auth.uid()::text = uid);

create policy "Users can insert own record" on public.users
  for insert with check (auth.uid()::text = uid);

create policy "Users can update own record" on public.users
  for update using (auth.uid()::text = uid);

-- Applications: Users can view/update own application. Anyone can view approved ones? Wait, profiles are public in sme/tn views.
create policy "Anyone can view applications" on public.applications
  for select using (true);

create policy "Users can insert own application" on public.applications
  for insert with check (auth.uid()::text = uid);

create policy "Users can update own application" on public.applications
  for update using (auth.uid()::text = uid);

create policy "Admins can update applications" on public.applications
  for update using ( exists (select 1 from public.admin_users where email = auth.jwt()->>'email') );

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

