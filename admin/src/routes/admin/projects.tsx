import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { adminSupabase, adminSession } from "@/lib/adminAuth";
import { CheckCircle2, Clock, XCircle, Loader2, Building2, User, Briefcase, Zap, Star, Rocket, Gem, Check } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/projects")({
  head: () => ({ meta: [{ title: "Manage SME Projects — Admin Portal" }] }),
  component: AdminProjects,
});

function AdminProjects() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<any[]>([]);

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
      fetchProjects();
    } catch (err) {
      navigate({ to: "/admin/login" });
    }
  };

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const { data, error } = await adminSupabase
        .from("sme_projects")
        .select(`
          *,
          sme:sme_profiles!sme_uid(company_name, full_name, business_type),
          mentor:sme_profiles!mentor_uid(full_name, company_name)
        `)
        .order("created_at", { ascending: false });
        
      if (error) throw error;
      setProjects(data || []);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (projectId: string, status: string) => {
    const confirmMsg = status === 'accepted' ? 'Accept this project?' : 'Mark project as completed?';
    if (!confirm(confirmMsg)) return;
    
    try {
      const updateData: any = { status };
      if (status === 'accepted') updateData.accepted_at = new Date().toISOString();
      if (status === 'completed') updateData.completed_at = new Date().toISOString();

      const { error } = await adminSupabase
        .from("sme_projects")
        .update(updateData)
        .eq("project_id", projectId);

      if (error) throw error;
      
      toast.success(`Project ${status}`);
      setProjects(projects.map(p => p.project_id === projectId ? { ...p, ...updateData } : p));
    } catch (err: any) {
      console.error(err);
      toast.error(`Failed to ${status} project`);
    }
  };

  const getPackageIcon = (plan: string) => {
    switch (plan) {
      case 'Basic': return <Star className="h-4 w-4 text-yellow-500" />;
      case 'Pro': return <Rocket className="h-4 w-4 text-blue-500" />;
      case 'Pro SME': return <Gem className="h-4 w-4 text-purple-500" />;
      default: return <Zap className="h-4 w-4 text-zinc-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'accepted': return <Badge className="bg-blue-100 text-blue-700 border-blue-200">Active</Badge>;
      case 'completed': return <Badge className="bg-green-100 text-green-700 border-green-200">Completed</Badge>;
      case 'cancelled': return <Badge className="bg-red-100 text-red-700 border-red-200">Cancelled</Badge>;
      default: return <Badge className="bg-zinc-100 text-zinc-700 border-zinc-200">Pending</Badge>;
    }
  };

  return (
    <div className="bg-zinc-50 min-h-screen pb-20">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black text-zinc-900 tracking-tight">SME Projects</h1>
            <p className="text-zinc-500 mt-2">Manage and track project requests from SMEs.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-xl font-bold" onClick={fetchProjects}>
              Refresh
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        ) : projects.length > 0 ? (
          <div className="grid gap-6">
            {projects.map((project) => (
              <Card key={project.project_id} className="rounded-3xl border-2 overflow-hidden hover:border-primary/20 transition-all shadow-sm">
                <CardHeader className="bg-zinc-50/50 border-b">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-2xl bg-white border-2 flex items-center justify-center shadow-sm font-black text-zinc-400">
                        {project.sme?.company_name?.[0] || "S"}
                      </div>
                      <div>
                        <CardTitle className="text-xl font-black text-zinc-900 flex items-center gap-2">
                          {project.sme?.company_name}
                          {getStatusBadge(project.status)}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-2">
                          <Building2 className="h-3 w-3" /> {project.sme?.business_type || "Business"} • Submitted {new Date(project.created_at).toLocaleDateString()}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="rounded-lg flex items-center gap-1.5 py-1 px-3 bg-white border-2">
                        {getPackageIcon(project.package_plan)}
                        <span className="font-bold">{project.package_plan} Plan</span>
                      </Badge>
                      {project.status === 'pending' && (
                        <Button 
                          onClick={() => handleUpdateStatus(project.project_id, 'accepted')}
                          className="rounded-xl font-bold"
                          style={{ background: "var(--gradient-hero)" }}
                        >
                          <Check className="mr-2 h-4 w-4" /> Accept Project
                        </Button>
                      )}
                      {project.status === 'accepted' && (
                        <Button 
                          onClick={() => handleUpdateStatus(project.project_id, 'completed')}
                          className="rounded-xl font-bold bg-green-600 hover:bg-green-700 text-white"
                        >
                          <CheckCircle2 className="mr-2 h-4 w-4" /> Complete Project
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="grid gap-8 md:grid-cols-[1fr_300px]">
                    <div className="space-y-6">
                      <div>
                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Project Description</h4>
                        <p className="text-zinc-700 leading-relaxed whitespace-pre-wrap">
                          {project.description}
                        </p>
                      </div>
                      
                      <div>
                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Requirements</h4>
                        <div className="flex flex-wrap gap-2">
                          {project.requirements.map((req: string) => (
                            <Badge key={req} variant="secondary" className="rounded-lg py-1 px-3 bg-zinc-100 text-zinc-600 capitalize">
                              {req.replace(/_/g, ' ')}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6 border-l pl-8">
                      <div>
                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Assigned Mentor</h4>
                        {project.mentor ? (
                          <div className="flex items-center gap-3 p-3 rounded-2xl bg-primary/5 border border-primary/10">
                            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                              {project.mentor.full_name?.[0]}
                            </div>
                            <div>
                              <p className="font-bold text-zinc-900 text-sm">{project.mentor.full_name}</p>
                              <p className="text-xs text-zinc-500">Project Lead</p>
                            </div>
                          </div>
                        ) : (
                          <div className="text-sm text-zinc-400 italic">No mentor assigned yet</div>
                        )}
                      </div>

                      <div className="pt-4 border-t border-zinc-100">
                        <div className="flex justify-between text-xs mb-2">
                          <span className="text-zinc-400 font-medium">Project ID:</span>
                          <span className="text-zinc-500 font-mono uppercase">{project.project_id.slice(0, 8)}</span>
                        </div>
                        {project.accepted_at && (
                          <div className="flex justify-between text-xs mb-2">
                            <span className="text-zinc-400 font-medium">Accepted On:</span>
                            <span className="text-zinc-500">{new Date(project.accepted_at).toLocaleDateString()}</span>
                          </div>
                        )}
                        {project.completed_at && (
                          <div className="flex justify-between text-xs">
                            <span className="text-zinc-400 font-medium">Completed On:</span>
                            <span className="text-zinc-500">{new Date(project.completed_at).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-[3rem] p-20 text-center border-2 border-dashed border-zinc-200">
            <div className="h-20 w-20 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Clock className="h-10 w-10 text-zinc-200" />
            </div>
            <h3 className="text-2xl font-black text-zinc-900">No projects found</h3>
            <p className="text-zinc-500 mt-2">SME project submissions will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}