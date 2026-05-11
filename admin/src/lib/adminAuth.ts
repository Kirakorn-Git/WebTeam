import { createClient } from "@supabase/supabase-js";

// We create a separate Supabase client instance specifically for the admin portal.
// By using a different storageKey, it won't overwrite or conflict with the public user's session.
export const SUPABASE_URL = "https://utlbohehifxbommwarvm.supabase.co";
export const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV0bGJvaGVoaWZ4Ym9tbXdhcnZtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgyMjkyNjMsImV4cCI6MjA5MzgwNTI2M30._Mjuj7VJKnJTUdIiX-h2zlgX3RK8qyIeqm8vwLRP3hU";

export const adminSupabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storageKey: "admin-auth-token",
  },
});

export const adminSession = {
  get: () => localStorage.getItem("adminSession"),
  set: (email: string) => localStorage.setItem("adminSession", email),
  clear: () => localStorage.removeItem("adminSession"),
};

export const signInAdmin = async (email: string, password: string) => {
  const { data, error } = await adminSupabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  
  // Verify role in users table
  const { data: userRecord, error: userError } = await adminSupabase
    .from("users")
    .select("role, email")
    .eq("uid", data.user.id)
    .single();

  if (userError || !userRecord || !['ADMIN', 'MENTOR'].includes(userRecord.role)) {
    // Fallback: check admin_users table for backward compatibility or initial setup
    const { data: adminUser } = await adminSupabase
      .from("admin_users")
      .select("email")
      .eq("email", data.user.email)
      .single();

    if (!adminUser) {
      await adminSupabase.auth.signOut();
      throw new Error("Access denied: You do not have permission to access the Admin Portal.");
    }
  }
  
  adminSession.set(data.user.email);
  return data;
};

export const signOutAdmin = async () => {
  await adminSupabase.auth.signOut();
  adminSession.clear();
};
