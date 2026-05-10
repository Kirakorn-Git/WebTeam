-- ทีม
CREATE TABLE teams (
  team_id     uuid primary key default gen_random_uuid(),
  name        text not null,
  mentor_uid  uuid references auth.users(id) on delete cascade,
  created_at  timestamp with time zone default now()
);

-- สมาชิกในทีม (intern)
CREATE TABLE team_members (
  team_id   uuid references teams(team_id) on delete cascade,
  uid       uuid references auth.users(id) on delete cascade,
  joined_at timestamp with time zone default now(),
  PRIMARY KEY (team_id, uid)
);

-- งานที่ mentor/admin มอบหมาย
CREATE TABLE assignments (
  assignment_id  uuid primary key default gen_random_uuid(),
  team_id        uuid references teams(team_id) on delete cascade,
  assigned_to    uuid references auth.users(id) on delete cascade,   -- intern uid
  assigned_by    uuid references auth.users(id) on delete cascade,   -- mentor/admin uid
  title          text not null,
  description    text,
  status         text default 'todo',          -- "todo"|"doing"|"done"
  due_date       date,
  created_at     timestamp with time zone default now()
);

-- todo list ที่ intern สร้างเอง
CREATE TABLE todos (
  todo_id       uuid primary key default gen_random_uuid(),
  uid           uuid references auth.users(id) on delete cascade,       -- intern uid
  assignment_id uuid references assignments(assignment_id) on delete set null,
  title         text not null,
  status        text default 'todo',             -- "todo"|"doing"|"done"
  due_date      date,
  created_at    timestamp with time zone default now()
);

-- Setup Row Level Security (RLS)

ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

-- Note: We assume "admin" users bypass RLS or are handled via `admin_users` table checks. 
-- In a real production DB, you'd use a service role key for admins or create a specific function `is_admin()`.
-- For this setup, we will allow anyone to read if they are authenticated, but write restrictions will apply.

-- 1. Teams Policy
-- Anyone can view teams (or mentors can see all teams, interns can see their team)
CREATE POLICY "Enable read access for authenticated users" ON teams FOR SELECT TO authenticated USING (true);
CREATE POLICY "Mentors can create teams" ON teams FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Mentors can update their teams" ON teams FOR UPDATE TO authenticated USING (auth.uid() = mentor_uid);

-- 2. Team Members Policy
CREATE POLICY "Enable read access for authenticated users" ON team_members FOR SELECT TO authenticated USING (true);
CREATE POLICY "Mentors can manage team members" ON team_members FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM teams WHERE teams.team_id = team_members.team_id AND teams.mentor_uid = auth.uid())
);
-- Admins can do anything anyway via service key or we can add a permissive policy.

-- 3. Assignments Policy
CREATE POLICY "Enable read access for all" ON assignments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Mentors can insert assignments" ON assignments FOR INSERT TO authenticated WITH CHECK (
  auth.uid() = assigned_by
);
CREATE POLICY "Mentors can update assignments" ON assignments FOR UPDATE TO authenticated USING (
  auth.uid() = assigned_by OR auth.uid() = assigned_to
);
CREATE POLICY "Mentors can delete assignments" ON assignments FOR DELETE TO authenticated USING (
  auth.uid() = assigned_by
);

-- 4. Todos Policy
CREATE POLICY "Interns can manage their own todos" ON todos FOR ALL TO authenticated USING (
  auth.uid() = uid
);
CREATE POLICY "Mentors can view intern todos" ON todos FOR SELECT TO authenticated USING (
  EXISTS (
    SELECT 1 FROM team_members 
    JOIN teams ON team_members.team_id = teams.team_id 
    WHERE team_members.uid = todos.uid AND teams.mentor_uid = auth.uid()
  )
);

-- Enable Realtime for kanban updates
ALTER PUBLICATION supabase_realtime ADD TABLE assignments;
ALTER PUBLICATION supabase_realtime ADD TABLE todos;
