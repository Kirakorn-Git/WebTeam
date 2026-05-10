import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://utlbohehifxbommwarvm.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV0bGJvaGVoaWZ4Ym9tbXdhcnZtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgyMjkyNjMsImV4cCI6MjA5MzgwNTI2M30._Mjuj7VJKnJTUdIiX-h2zlgX3RK8qyIeqm8vwLRP3hU";

if (!SUPABASE_ANON_KEY) {
  console.warn("VITE_SUPABASE_ANON_KEY is missing. Please add it to your .env file.");
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY || "missing-key");

export const signInWithGoogle = async () => {
  if (!SUPABASE_ANON_KEY) {
    throw new Error("Supabase key is missing. Check your .env file.");
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
      redirectTo: window.location.origin + "/role-select",
    },
  });
  if (error) throw error;
};

export const signUpWithEmail = async (email: string, password: string, fullName: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });
  if (error) throw error;
  return data;
};

export const signInWithEmail = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const resetPassword = async (email: string) => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth?reset=true`,
  });
  if (error) throw error;
};

export const updatePassword = async (password: string) => {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
};

export const resendConfirmationEmail = async (email: string) => {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: {
      emailRedirectTo: window.location.origin,
    },
  });
  if (error) throw error;
};

