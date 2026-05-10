import { createFileRoute, useNavigate, Link, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { adminSupabase, adminSession } from "@/lib/adminAuth";
import { Check, ChevronLeft, Loader2, User, Phone, Mail, GraduationCap, Briefcase, Sparkles, Building2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/applicant/$uid")({
  head: () => ({ meta: [{ title: "Applicant Details — Admin Portal" }] }),
  component: ApplicantDetail,
});

function ApplicantDetail() {
  const { uid } = Route.useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [app, setApp] = useState<any>(null);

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
      fetchApp();
    } catch (err) {
      navigate({ to: "/admin/login" });
    }
  };

  const fetchApp = async () => {
    setLoading(true);
    try {
      const { data, error } = await adminSupabase
        .from("applications")
        .select(`*, users(email)`)
        .eq("uid", uid)
        .single();
        
      if (error) throw error;
      setApp(data);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load application details");
      navigate({ to: "/admin/dashboard" });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!confirm("Approve this applicant?")) return;
    
    try {
      const { error } = await adminSupabase
        .from("applications")
        .update({ status: "approved" })
        .eq("uid", uid);

      if (error) throw error;
      
      toast.success("Applicant approved");
      setApp({ ...app, status: "approved" });
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to approve");
    }
  };

  if (loading || !app) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-900" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="bg-zinc-950 text-white py-4 px-6 sticky top-0 z-10 shadow-md flex items-center justify-between">
        <div className="max-w-4xl mx-auto w-full flex items-center gap-4">
          <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white" asChild>
            <Link to="/admin/dashboard"><ChevronLeft className="h-6 w-6" /></Link>
          </Button>
          <span className="font-semibold text-lg">Applicant Detail</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex items-start justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 rounded-full bg-zinc-200 flex items-center justify-center text-3xl font-black text-zinc-600">
              {app.full_name.charAt(0)}
            </div>
            <div>
              <h1 className="text-3xl font-black text-zinc-900">{app.full_name}</h1>
              <div className="flex gap-4 text-zinc-500 mt-1 text-sm">
                <span className="flex items-center gap-1"><Mail className="h-4 w-4" /> {app.users?.email || "No email"}</span>
                <span className="flex items-center gap-1"><Phone className="h-4 w-4" /> {app.phone || "No phone"}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            {app.status === "pending" ? (
              <span className="inline-flex px-3 py-1 rounded-full text-sm font-semibold bg-amber-100 text-amber-800">
                Pending Approval
              </span>
            ) : (
              <span className="inline-flex px-3 py-1 rounded-full text-sm font-semibold bg-emerald-100 text-emerald-800">
                Approved
              </span>
            )}
            {app.status === "pending" && (
              <Button onClick={handleApprove} className="mt-2 bg-zinc-900 hover:bg-zinc-800 text-white shadow-lg">
                <Check className="h-4 w-4 mr-2" /> Approve
              </Button>
            )}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 space-y-6">
            <Section title="About Me" icon={<User className="h-5 w-5" />}>
              <p className="text-zinc-700 whitespace-pre-wrap leading-relaxed">{app.about || "No summary provided."}</p>
            </Section>
            
            <Section title="Education" icon={<GraduationCap className="h-5 w-5" />}>
              {app.education ? (
                <div className="p-4 rounded-xl bg-zinc-100 border border-zinc-200">
                  <div className="font-bold text-zinc-900">{app.education.institution}</div>
                  <div className="text-zinc-600">{app.education.degree}</div>
                  <div className="text-sm text-zinc-500 mt-1">Class of {app.education.year}</div>
                </div>
              ) : (
                <p className="text-zinc-500">No education details.</p>
              )}
            </Section>
          </div>

          <div className="space-y-6">
            <Section title="Scores & Track" icon={<Briefcase className="h-5 w-5" />}>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-zinc-500 mb-1 font-medium">Suggested Track</div>
                  <div className="px-3 py-1.5 bg-zinc-100 text-zinc-900 font-bold rounded-lg uppercase tracking-wide text-sm inline-block">
                    {app.suggested_track || "Not set"}
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1 bg-zinc-100 rounded-xl p-4 text-center border border-zinc-200">
                    <div className="text-xs text-zinc-500 font-bold uppercase mb-1">AI Score</div>
                    <div className="text-2xl font-black text-zinc-900">{app.ai_score || "-"}</div>
                  </div>
                  <div className="flex-1 bg-zinc-100 rounded-xl p-4 text-center border border-zinc-200">
                    <div className="text-xs text-zinc-500 font-bold uppercase mb-1">Quiz</div>
                    <div className="text-2xl font-black text-zinc-900">{app.quiz_score || "-"}</div>
                  </div>
                </div>
              </div>
            </Section>

            <Section title="Skills" icon={<Sparkles className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {app.skills?.length > 0 ? (
                  app.skills.map((s: string, i: number) => (
                    <span key={i} className="px-3 py-1 bg-zinc-100 border border-zinc-200 rounded-full text-xs font-semibold text-zinc-700">
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-zinc-500">No skills listed.</span>
                )}
              </div>
            </Section>
          </div>
        </div>
      </main>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm">
      <div className="flex items-center gap-2 font-bold text-zinc-900 mb-4 pb-3 border-b border-zinc-100">
        {icon}
        {title}
      </div>
      {children}
    </div>
  );
}
