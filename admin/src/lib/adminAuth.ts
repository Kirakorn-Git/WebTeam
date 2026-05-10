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
  
  if (data.user.email !== "phoovadetnoobdev@gmail.com") {
    await adminSupabase.auth.signOut();
    throw new Error("Access denied");
  }

  // Verify against admin_users table
  const { data: adminUser, error: adminError } = await adminSupabase
    .from("admin_users")
    .select("email")
    .eq("email", data.user.email)
    .single();

  if (adminError || !adminUser) {
    await adminSupabase.auth.signOut();
    throw new Error("Access denied");
  }
  
  adminSession.set(data.user.email);
  return data;
};

export const signOutAdmin = async () => {
  await adminSupabase.auth.signOut();
  adminSession.clear();
};
