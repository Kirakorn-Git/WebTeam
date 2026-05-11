import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminSupabase, SUPABASE_URL, SUPABASE_ANON_KEY } from "@/lib/adminAuth";
import { Users, UserPlus, Shield, Loader2, Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/users")({
  head: () => ({ meta: [{ title: "Manage Users — Admin Portal" }] }),
  component: AdminUsers,
});

function AdminUsers() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);
  const [adminEmails, setAdminEmails] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  
  // Add Role Modal
  const [addOpen, setAddOpen] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [selectedRole, setSelectedRole] = useState("MENTOR");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    checkAuthAndFetch();
  }, []);

  const checkAuthAndFetch = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await adminSupabase.auth.getSession();
      if (!session) {
        window.location.href = "/admin/login";
        return;
      }

      const { data: userData } = await adminSupabase
        .from("users")
        .select("role")
        .eq("uid", session.user.id)
        .maybeSingle();

      if (userData?.role !== "ADMIN") {
        // Fallback to admin_users check
        const { data: adminUser } = await adminSupabase
          .from("admin_users")
          .select("email")
          .eq("email", session.user.email)
          .single();

        if (!adminUser) {
          setIsAuthorized(false);
          setLoading(false);
          return;
        }
      }

      setIsAuthorized(true);
      await fetchData();
    } catch (err) {
      console.error(err);
      setIsAuthorized(false);
      setLoading(false);
    }
  };

  const fetchData = async () => {
    try {
      // Fetch users
      const { data: usersData, error: usersError } = await adminSupabase
        .from("users")
        .select("uid, email, role, created_at")
        .order("created_at", { ascending: false });
      
      if (usersError) throw usersError;
      setUsers(usersData || []);

      // Fetch admin_users
      const { data: adminsData, error: adminsError } = await adminSupabase
        .from("admin_users")
        .select("email");
        
      if (adminsError) throw adminsError;
      setAdminEmails(adminsData?.map(a => a.email) || []);
      
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to fetch users. Make sure RLS policies are applied.");
    } finally {
      setLoading(false);
    }
  };

  const [mode, setMode] = useState<"create" | "assign">("create");
  const [passwordInput, setPasswordInput] = useState("");

  const handleAddRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !selectedRole) return;
    if (mode === "create" && !passwordInput) return;
    
    setIsSubmitting(true);
    try {
      let finalUid = "";

      if (mode === "create") {
        // Create user in Auth using a temporary client to avoid logging out the admin
        const { createClient } = await import("@supabase/supabase-js");
        const tempClient = createClient(
          SUPABASE_URL,
          SUPABASE_ANON_KEY,
          { auth: { persistSession: false } }
        );
        
        const { data: authData, error: authError } = await tempClient.auth.signUp({
          email: emailInput,
          password: passwordInput,
        });

        if (authError) throw new Error(authError.message);
        if (!authData.user) throw new Error("Failed to create user in Auth.");
        
        finalUid = authData.user.id;

        // Upsert into public.users — trigger may have already created the row
        const { error: insertError } = await adminSupabase.from("users").upsert({
          uid: finalUid,
          email: emailInput,
          auth_provider: "email",
          role: selectedRole,
        }, { onConflict: "uid" });

        if (insertError) {
          console.error("DB Insert Error:", insertError);
          throw new Error("User created in Auth, but failed to save in public.users. Make sure you applied the latest SQL RLS policy.");
        }
      }

      // Handle Admin role
      if (selectedRole === "ADMIN") {
        const { error } = await adminSupabase.from("admin_users").insert({ email: emailInput });
        if (error && error.code !== "23505") throw error; // Ignore already exists
        toast.success(mode === "create" ? "Admin user created successfully!" : "Admin role granted.");
      } 
      // Handle other roles (if assign mode, we need to update existing)
      else if (mode === "assign") {
        const { data, error } = await adminSupabase.from("users").update({ role: selectedRole }).eq("email", emailInput).select();
        if (error) throw error;
        if (!data || data.length === 0) throw new Error("User has not registered yet. Ask them to sign up first.");
        toast.success(`${selectedRole} role granted.`);
      } else {
        toast.success(`${selectedRole} created successfully!`);
      }

      setAddOpen(false);
      setEmailInput("");
      setPasswordInput("");
      fetchData();
    } catch (err: any) {
      toast.error(err.message || "Failed to process request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredUsers = users.filter(u => 
    u.email?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (u.role || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (adminEmails.includes(u.email) && "admin".includes(searchQuery.toLowerCase()))
  );

  if (isAuthorized === false) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center p-6 text-center">
        <Shield className="h-12 w-12 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-zinc-900">Access Denied</h2>
        <p className="text-zinc-500 mt-2 max-w-md">
          You do not have permission to manage users. This page is restricted to System Administrators only.
        </p>
        <Button className="mt-6" onClick={() => window.location.href = "/admin/dashboard"}>
          Back to Dashboard
        </Button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-900" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-zinc-900">Manage Users</h1>
            <p className="text-zinc-500 mt-1">View all registered users and assign roles.</p>
          </div>
          <Button className="bg-zinc-900 text-white hover:bg-zinc-800 shrink-0" onClick={() => setAddOpen(true)}>
            <UserPlus className="h-4 w-4 mr-2" /> Add Admin / Mentor
          </Button>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-zinc-100 flex items-center gap-2 bg-zinc-50/50">
            <Search className="h-4 w-4 text-zinc-400" />
            <Input 
              placeholder="Search users by name, email, or role..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="border-none shadow-none bg-transparent focus-visible:ring-0 px-0"
            />
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-50 text-zinc-500 font-medium">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">System Role</th>
                  <th className="px-6 py-4">Admin Status</th>
                  <th className="px-6 py-4">Joined At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredUsers.map(user => {
                  const isAdmin = adminEmails.includes(user.email);
                  return (
                    <tr key={user.uid} className="hover:bg-zinc-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-zinc-900">{user.email}</div>
                        <div className="text-xs text-zinc-500">UID: {user.uid.substring(0, 8)}...</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium uppercase tracking-wider
                          ${user.role === 'MENTOR' ? 'bg-blue-100 text-blue-800' : 
                            user.role === 'SME' ? 'bg-amber-100 text-amber-800' :
                            user.role === 'TN' ? 'bg-emerald-100 text-emerald-800' : 
                            'bg-zinc-100 text-zinc-800'}`}>
                          {user.role || 'STUDENT'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {isAdmin ? (
                          <span className="inline-flex items-center text-xs font-semibold text-purple-600 bg-purple-50 px-2.5 py-0.5 rounded-full">
                            <Shield className="h-3 w-3 mr-1" /> Admin
                          </span>
                        ) : (
                          <span className="text-zinc-400 text-xs">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-zinc-500">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-zinc-500">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add Role Modal */}
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Admin or Mentor</DialogTitle>
              <DialogDescription>Create a new user or grant permissions to an existing one.</DialogDescription>
            </DialogHeader>

            <div className="flex gap-2 p-1 bg-zinc-100 rounded-lg mb-2">
              <button
                className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${mode === "create" ? "bg-white shadow-sm text-zinc-900" : "text-zinc-500 hover:text-zinc-900"}`}
                onClick={() => setMode("create")}
              >
                Create New
              </button>
              <button
                className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${mode === "assign" ? "bg-white shadow-sm text-zinc-900" : "text-zinc-500 hover:text-zinc-900"}`}
                onClick={() => setMode("assign")}
              >
                Assign Existing
              </button>
            </div>

            <form onSubmit={handleAddRole} className="space-y-4">
              <div className="space-y-2">
                <Label>Email Address</Label>
                <Input type="email" required value={emailInput} onChange={e => setEmailInput(e.target.value)} placeholder="user@botnoi.ai" />
                {mode === "assign" && <p className="text-[10px] text-zinc-500">For Mentors (SME), they must have already registered an account.</p>}
              </div>

              {mode === "create" && (
                <div className="space-y-2">
                  <Label>Password</Label>
                  <Input type="password" required value={passwordInput} onChange={e => setPasswordInput(e.target.value)} placeholder="Minimum 6 characters" minLength={6} />
                </div>
              )}

              <div className="space-y-2">
                <Label>Role to Grant</Label>
                <Select value={selectedRole} onValueChange={setSelectedRole} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MENTOR">Mentor (พี่เลี้ยง TN)</SelectItem>
                    <SelectItem value="TN">TN (เด็กฝึกงาน)</SelectItem>
                    <SelectItem value="SME">SME (ผู้จ้างงาน)</SelectItem>
                    <SelectItem value="ADMIN">System Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={!emailInput || (mode === "create" && !passwordInput) || isSubmitting}>
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : mode === "create" ? "Create & Assign" : "Assign Role"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

      </div>
    </div>
  );
}
