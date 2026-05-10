-- Add policy for Admins to view all users
CREATE POLICY "Admins can view all users" ON public.users
  FOR SELECT USING ( EXISTS (SELECT 1 FROM public.admin_users WHERE email = auth.jwt()->>'email') );

-- Add policy for Admins to update all users (e.g., change role to sme)
CREATE POLICY "Admins can update all users" ON public.users
  FOR UPDATE USING ( EXISTS (SELECT 1 FROM public.admin_users WHERE email = auth.jwt()->>'email') );

-- Add policy for Admins to insert new admins into admin_users table
CREATE POLICY "Admins can insert admin_users" ON public.admin_users
  FOR INSERT WITH CHECK ( EXISTS (SELECT 1 FROM public.admin_users WHERE email = auth.jwt()->>'email') );

-- Add policy for Admins to delete admins
CREATE POLICY "Admins can delete admin_users" ON public.admin_users
  FOR DELETE USING ( EXISTS (SELECT 1 FROM public.admin_users WHERE email = auth.jwt()->>'email') );

-- Add policy for Admins to insert into all users
CREATE POLICY "Admins can insert all users" ON public.users
  FOR INSERT WITH CHECK ( EXISTS (SELECT 1 FROM public.admin_users WHERE email = auth.jwt()->>'email') );
