-- ==========================================
-- คำสั่งสำหรับลบข้อมูลและโครงสร้างเดิมทั้งหมด (Cleanup Script)
-- วิธีใช้: คัดลอกและวางรันใน Supabase SQL Editor
-- ==========================================

-- 1. ลบ Triggers
drop trigger if exists on_auth_user_created on auth.users cascade;
drop trigger if exists enforce_team_mentor_role on public.teams cascade;
drop trigger if exists enforce_team_member_tn_role on public.team_members cascade;

-- 2. ลบ Functions
drop function if exists public.handle_new_user() cascade;
drop function if exists public.check_team_mentor_role() cascade;
drop function if exists public.check_team_member_tn_role() cascade;

-- 3. ลบ Tables (เรียงลำดับตามความสัมพันธ์)
drop table if exists public.comments cascade;
drop table if exists public.reviews cascade;
drop table if exists public.messages cascade;
drop table if exists public.conversations cascade;
drop table if exists public.todos cascade;
drop table if exists public.assignments cascade;
drop table if exists public.team_members cascade;
drop table if exists public.teams cascade;
drop table if exists public.services cascade;
drop table if exists public.sme_profiles cascade;
drop table if exists public.applications cascade;
drop table if exists public.admin_users cascade;
drop table if exists public.users cascade;

-- 4. ลบ Publication (ถ้ามี)
drop publication if exists supabase_realtime;

-- 5. ล้าง Buckets (ถ้าต้องการลบไฟล์ใน Storage ด้วย)
-- delete from storage.objects where bucket_id = 'services';
-- delete from storage.buckets where id = 'services';
