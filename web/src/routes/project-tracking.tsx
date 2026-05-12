import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { 
  Loader2, Briefcase, Clock, CheckCircle2, 
  Building2, ArrowRight, Star, Rocket, Gem, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/project-tracking")({
  head: () => ({ meta: [{ title: "My Projects — Botnoi Academy" }] }),
  component: ProjectTrackingList,
});

async function fetchSMEProjects() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) return [];

  const { data: projectsData, error: projectsError } = await supabase
    .from("sme_projects")
    .select("*")
    .eq("sme_uid", session.user.id)
    .order("created_at", { ascending: false });

  if (projectsError) throw projectsError;
  if (!projectsData || projectsData.length === 0) return [];

  // Fetch mentor profiles
  const mentorUids = Array.from(new Set(projectsData.map(p => p.mentor_uid).filter(Boolean)));
  const serviceIds = Array.from(new Set(projectsData.map(p => p.service_id).filter(Boolean)));
  
  const { data: mentorProfiles } = await supabase
    .from("sme_profiles")
    .select("uid, full_name, company_name")
    .in("uid", mentorUids);

  const { data: hiredServices } = await supabase
    .from("services")
    .select("service_id, title")
    .in("service_id", serviceIds);

  const profileMap = new Map(mentorProfiles?.map(p => [p.uid, p]));
  const serviceMap = new Map(hiredServices?.map(s => [s.service_id, s]));

  return projectsData.map(p => ({
    ...p,
    mentor: p.mentor_uid ? profileMap.get(p.mentor_uid) : null,
    service: p.service_id ? serviceMap.get(p.service_id) : null
  }));
}

function ProjectTrackingList() {
  const navigate = useNavigate();

  const { data: projects, isLoading } = useQuery({
    queryKey: ["sme-projects-all"],
    queryFn: fetchSMEProjects,
    enabled: typeof window !== "undefined"
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'waiting': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'accepted': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-700 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-zinc-100 text-zinc-700 border-zinc-200';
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

  return (
    <div className="bg-zinc-50 min-h-screen pb-20">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black text-zinc-900 tracking-tight">Project Tracking</h1>
            <p className="text-zinc-500 mt-2">Monitor and manage all your submitted projects.</p>
          </div>
          <Button variant="outline" className="rounded-xl font-bold" asChild>
            <Link to="/jobs">Submit New Project</Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        ) : projects && projects.length > 0 ? (
          <div className="grid gap-6">
            {projects.map((project: any) => (
              <Link 
                key={project.project_id} 
                to={`/project-tracking/${project.project_id}`}
                className="block group bg-white rounded-[2rem] border-2 border-zinc-100 hover:border-primary/20 hover:shadow-xl transition-all p-8"
              >
                <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-3">
                      <Badge className={cn("rounded-lg font-bold text-xs uppercase tracking-wider px-3 py-1 border", getStatusColor(project.status))}>
                        {project.status === 'waiting' ? 'Waiting Confirmation' : project.status}
                      </Badge>
                      <span className="text-sm text-zinc-400 font-medium">Submitted {new Date(project.created_at).toLocaleDateString()}</span>
                    </div>
                    
                    <h3 className="text-xl font-bold text-zinc-900 line-clamp-2 leading-relaxed">
                      {project.service ? (
                        <span className="flex items-center gap-2">
                          <Badge className="bg-primary/10 text-primary border-primary/20 shrink-0">HIRED</Badge>
                          {project.service.title}
                        </span>
                      ) : project.description}
                    </h3>

                    {project.service && (
                      <p className="text-sm text-zinc-500 line-clamp-2 italic">
                        Requirement: {project.description}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2 pt-2">
                      {project.requirements?.map((req: string) => (
                        <span key={req} className="text-xs font-bold text-zinc-500 bg-zinc-50 px-3 py-1 rounded-lg border border-zinc-100 capitalize">
                          {req.replace(/_/g, ' ')}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col items-start md:items-end gap-4 shrink-0 border-l md:pl-8 border-zinc-100">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="rounded-lg py-1 px-3 bg-white border-2 flex items-center gap-1.5">
                        {getPackageIcon(project.package_plan)}
                        <span className="font-bold">{project.package_plan}</span>
                      </Badge>
                    </div>

                    <div className="space-y-1 md:text-right">
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Mentor</p>
                      {project.mentor ? (
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-xs">
                            {project.mentor.full_name?.[0]}
                          </div>
                          <span className="text-sm font-black text-zinc-900">{project.mentor.full_name}</span>
                        </div>
                      ) : (
                        <p className="text-sm font-bold text-zinc-400 italic">Assigning...</p>
                      )}
                    </div>

                    <div className="mt-2 text-primary font-black text-sm flex items-center gap-2 group-hover:translate-x-1 transition-transform">
                      View Tracking Details <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-[3rem] p-20 text-center border-2 border-dashed border-zinc-200">
            <div className="h-20 w-20 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Briefcase className="h-10 w-10 text-zinc-200" />
            </div>
            <h3 className="text-2xl font-black text-zinc-900">No projects yet</h3>
            <p className="text-zinc-500 mt-2 mb-8">Submit your first project requirements to get started.</p>
            <Button size="lg" className="rounded-xl font-bold px-8 shadow-lg" style={{ background: "var(--gradient-hero)" }} asChild>
              <Link to="/jobs">Explore Marketplace</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
