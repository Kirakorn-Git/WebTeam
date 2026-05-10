import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { adminSupabase, adminSession } from "@/lib/adminAuth";
import { Eye, Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({ meta: [{ title: "Admin Dashboard — Botnoi Academy" }] }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [apps, setApps] = useState<any[]>([]);

  useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    try {
      const session = adminSession.get();
      if (!session) {
        navigate({ to: "/admin/login" });
        return;
      }
      // verify session via supabase
      const { data: { user } } = await adminSupabase.auth.getUser();
      if (!user || user.email !== session) {
        adminSession.clear();
        navigate({ to: "/admin/login" });
        return;
      }
      fetchApps();
    } catch (err) {
      navigate({ to: "/admin/login" });
    }
  };

  const fetchApps = async () => {
    setLoading(true);
    try {
      const { data, error } = await adminSupabase
        .from("applications")
        .select("*")
        .order("created_at", { ascending: false });
        
      if (error) throw error;
      setApps(data || []);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load applications");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (uid: string) => {
    if (!confirm("Are you sure you want to approve this applicant?")) return;
    
    try {
      const { error } = await adminSupabase
        .from("applications")
        .update({ status: "approved" })
        .eq("uid", uid);

      if (error) throw error;
      
      toast.success("Applicant approved");
      setApps(apps.map(a => a.uid === uid ? { ...a, status: "approved" } : a));
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to approve");
    }
  };


  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-900" />
      </div>
    );
  }

  const pendingCount = apps.filter(a => a.status === "pending").length;
  const approvedCount = apps.filter(a => a.status === "approved").length;

  return (
    <div className="min-h-screen bg-zinc-50">
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <StatCard label="Pending Approval" value={pendingCount} color="text-amber-500" />
          <StatCard label="Approved" value={approvedCount} color="text-emerald-500" />
          <StatCard label="Total Applications" value={apps.length} color="text-zinc-900" />
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-100 text-zinc-500 font-medium">
              <tr>
                <th className="px-6 py-4 text-left">Applicant</th>
                <th className="px-6 py-4 text-left">Track</th>
                <th className="px-6 py-4 text-left">Scores</th>
                <th className="px-6 py-4 text-left">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {apps.map((a) => (
                <tr key={a.uid} className="hover:bg-zinc-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-zinc-100 flex items-center justify-center font-bold text-zinc-700">
                        {a.full_name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-medium text-zinc-900">{a.full_name}</div>
                        <div className="text-xs text-zinc-500">{a.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-800 uppercase tracking-wider">
                      {a.suggested_track || "N/A"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-zinc-500 text-xs">
                    <div>AI: <span className="font-semibold text-zinc-900">{a.ai_score || "-"}</span></div>
                    <div>Quiz: <span className="font-semibold text-zinc-900">{a.quiz_score || "-"}</span></div>
                  </td>
                  <td className="px-6 py-4">
                    {a.status === "pending" ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                        Pending
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                        Approved
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="outline" className="border-zinc-200" asChild>
                        <Link to={`/admin/applicant/${a.uid}`}>
                          <Eye className="h-4 w-4 mr-1" /> View
                        </Link>
                      </Button>
                      {a.status === "pending" && (
                        <Button size="sm" className="bg-zinc-900 hover:bg-zinc-800 text-white" onClick={() => handleApprove(a.uid)}>
                          <Check className="h-4 w-4 mr-1" /> Approve
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {apps.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">
                    No applications found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm">
      <div className="text-sm font-medium text-zinc-500 mb-2">{label}</div>
      <div className={`text-4xl font-black ${color}`}>{value}</div>
    </div>
  );
}
