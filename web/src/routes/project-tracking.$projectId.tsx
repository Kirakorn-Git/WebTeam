import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { 
  Loader2, ChevronLeft, Briefcase, Clock, CheckCircle2, 
  MessageCircle, Building2, User, Users, ExternalLink,
  Star, Rocket, Gem, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { getOrCreateConversation } from "@/lib/chat";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/project-tracking/$projectId")({
  head: () => ({ meta: [{ title: "Project Tracking — Botnoi Academy" }] }),
  component: ProjectTrackingDetail,
});

async function fetchProjectDetail(projectId: string) {
  // 1. Fetch project
  const { data: project, error: projectError } = await supabase
    .from("sme_projects")
    .select("*")
    .eq("project_id", projectId)
    .single();

  if (projectError) throw projectError;

  // 2. Fetch SME profile
  const { data: sme } = await supabase
    .from("sme_profiles")
    .select("*")
    .eq("uid", project.sme_uid)
    .single();

  // 3. Fetch Mentor profile and Team/Service info
  let mentor = null;
  let team = null;
  let teamMembers: any[] = [];
  let teamService: any = null;

  if (project.mentor_uid) {
    const { data: mentorProfile } = await supabase
      .from("sme_profiles")
      .select("*")
      .eq("uid", project.mentor_uid)
      .maybeSingle();
    
    mentor = mentorProfile;

    // Fetch team
    const { data: teamData } = await supabase
      .from("teams")
      .select("*")
      .eq("mentor_uid", project.mentor_uid)
      .maybeSingle();
    
    if (teamData) {
      team = teamData;
      // Fetch team members
      const { data: members } = await supabase
        .from("team_members")
        .select("uid")
        .eq("team_id", teamData.team_id);
      
      if (members && members.length > 0) {
        const uids = members.map(m => m.uid);
        const { data: memberProfiles } = await supabase
          .from("applications")
          .select("uid, full_name, track")
          .in("uid", uids);
        teamMembers = memberProfiles || [];
      }

      // Fetch the "Team Service" - either explicitly hired or latest from mentor
      if (project.service_id) {
        const { data: service } = await supabase
          .from("services")
          .select("*")
          .eq("service_id", project.service_id)
          .single();
        teamService = service;
      } else {
        const { data: services } = await supabase
          .from("services")
          .select("*")
          .eq("uid", project.mentor_uid)
          .order("created_at", { ascending: false });
        
        if (services && services.length > 0) {
          teamService = services[0];
        }
      }
    }
  }

  return { project, sme, mentor, team, teamMembers, teamService };
}

function ProjectTrackingDetail() {
  const { projectId } = Route.useParams();
  const navigate = useNavigate();
  const [isStartingChat, setIsStartingChat] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["project-detail", projectId],
    queryFn: () => fetchProjectDetail(projectId),
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50">
        <h2 className="text-2xl font-bold text-zinc-800">Project Not Found</h2>
        <Button className="mt-6" onClick={() => navigate({ to: "/profile" })}>Back to Profile</Button>
      </div>
    );
  }

  const { project, sme, mentor, team, teamMembers, teamService } = data;

  const handleStartChat = async () => {
    if (!mentor) return;
    setIsStartingChat(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        navigate({ to: "/login" });
        return;
      }
      const convId = await getOrCreateConversation(session.user.id, mentor.uid, project.project_id);
      navigate({ to: `/chat/${convId}` });
    } catch (error) {
      toast.error("Failed to start chat");
    } finally {
      setIsStartingChat(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'waiting': return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Waiting Mentor</Badge>;
      case 'accepted': return <Badge className="bg-blue-100 text-blue-700 border-blue-200">Active</Badge>;
      case 'completed': return <Badge className="bg-green-100 text-green-700 border-green-200">Completed</Badge>;
      case 'cancelled': return <Badge className="bg-red-100 text-red-700 border-red-200">Cancelled</Badge>;
      default: return <Badge className="bg-zinc-100 text-zinc-700 border-zinc-200">Pending Review</Badge>;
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
    <div className="min-h-screen bg-zinc-50 pb-20">
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center">
          <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-zinc-900 -ml-3" onClick={() => navigate({ to: "/profile" })}>
            <ChevronLeft className="h-5 w-5 mr-1" /> Back to Profile
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="space-y-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl md:text-4xl font-black text-zinc-900">Project Tracking</h1>
                  {getStatusBadge(project.status)}
                </div>
                <p className="text-zinc-500 flex items-center gap-2">
                  <Clock className="h-4 w-4" /> Submitted on {new Date(project.created_at).toLocaleDateString()}
                </p>
              </div>
              <Badge variant="outline" className="rounded-xl border-2 py-1.5 px-4 bg-white shadow-sm flex items-center gap-2">
                {getPackageIcon(project.package_plan)}
                <span className="font-bold">{project.package_plan} Plan</span>
              </Badge>
            </div>

            <div className="bg-white rounded-[2.5rem] p-8 md:p-10 border border-zinc-200 shadow-sm">
              <h2 className="text-xl font-black text-zinc-900 mb-8 flex items-center gap-2">
                <Clock className="h-6 w-6 text-primary" /> Project Status
              </h2>
              <div className="relative">
                <div className="absolute left-[15px] top-0 bottom-0 w-0.5 bg-zinc-100"></div>
                <div className="space-y-10 relative">
                  <div className="flex items-start gap-6">
                    <div className={cn(
                      "h-8 w-8 rounded-full flex items-center justify-center shrink-0 z-10",
                      project.status !== 'pending' ? "bg-emerald-500 text-white" : "bg-white border-2 border-primary ring-4 ring-primary/10"
                    )}>
                      {project.status !== 'pending' ? <CheckCircle2 className="h-5 w-5" /> : <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />}
                    </div>
                    <div>
                      <h4 className="font-black text-zinc-900">Project Submitted</h4>
                      <p className="text-sm text-zinc-500 mt-1">SME has submitted the project requirements for review.</p>
                      <p className="text-[10px] font-bold text-zinc-400 mt-2 uppercase tracking-widest">{new Date(project.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-6">
                    <div className={cn(
                      "h-8 w-8 rounded-full flex items-center justify-center shrink-0 z-10",
                      project.status === 'accepted' || project.status === 'completed' ? "bg-emerald-500 text-white" : 
                      project.status === 'waiting' ? "bg-white border-2 border-primary ring-4 ring-primary/10" : "bg-zinc-100 text-zinc-400"
                    )}>
                      {project.status === 'accepted' || project.status === 'completed' ? <CheckCircle2 className="h-5 w-5" /> : <div className="h-2 w-2 rounded-full bg-primary" />}
                    </div>
                    <div>
                      <h4 className={cn("font-black", project.status === 'pending' ? "text-zinc-400" : "text-zinc-900")}>Mentor Assigned & Reviewing</h4>
                      <p className="text-sm text-zinc-500 mt-1">A lead mentor is reviewing the project scope and team availability.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-6">
                    <div className={cn(
                      "h-8 w-8 rounded-full flex items-center justify-center shrink-0 z-10",
                      project.status === 'completed' ? "bg-emerald-500 text-white" : 
                      project.status === 'accepted' ? "bg-white border-2 border-primary ring-4 ring-primary/10" : "bg-zinc-100 text-zinc-400"
                    )}>
                      {project.status === 'completed' ? <CheckCircle2 className="h-5 w-5" /> : <div className="h-2 w-2 rounded-full bg-primary" />}
                    </div>
                    <div>
                      <h4 className={cn("font-black", project.status !== 'accepted' && project.status !== 'completed' ? "text-zinc-400" : "text-zinc-900")}>Development In Progress</h4>
                      <p className="text-sm text-zinc-500 mt-1">The team is actively working on your project deliverables.</p>
                      {project.accepted_at && (
                        <p className="text-[10px] font-bold text-zinc-400 mt-2 uppercase tracking-widest">Started: {new Date(project.accepted_at).toLocaleDateString()}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-6">
                    <div className={cn(
                      "h-8 w-8 rounded-full flex items-center justify-center shrink-0 z-10",
                      project.status === 'completed' ? "bg-emerald-500 text-white shadow-lg shadow-emerald-200" : "bg-zinc-100 text-zinc-400"
                    )}>
                      {project.status === 'completed' ? <CheckCircle2 className="h-5 w-5" /> : <div className="h-2 w-2 rounded-full bg-zinc-300" />}
                    </div>
                    <div>
                      <h4 className={cn("font-black", project.status !== 'completed' ? "text-zinc-400" : "text-zinc-900")}>Project Completed</h4>
                      <p className="text-sm text-zinc-500 mt-1">Final deliverables have been handed over and project is closed.</p>
                      {project.completed_at && (
                        <p className="text-[10px] font-bold text-zinc-400 mt-2 uppercase tracking-widest">Finished: {new Date(project.completed_at).toLocaleDateString()}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[2.5rem] p-8 md:p-10 border border-zinc-200 shadow-sm">
              <h2 className="text-xl font-black text-zinc-900 mb-6 flex items-center gap-2">
                <Briefcase className="h-6 w-6 text-primary" /> Project Description & Requirements
              </h2>
              <div className="prose prose-zinc max-w-none">
                <p className="text-zinc-700 text-lg leading-relaxed whitespace-pre-wrap">
                  {project.description}
                </p>
              </div>

              <div className="mt-10 pt-8 border-t border-zinc-100">
                <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-4">Requirements</h3>
                <div className="flex flex-wrap gap-2">
                  {project.requirements.map((req: string) => (
                    <Badge key={req} variant="secondary" className="rounded-xl py-1.5 px-4 bg-zinc-50 text-zinc-600 border border-zinc-100 capitalize">
                      {req.replace(/_/g, ' ')}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Team Service Link */}
            {teamService && (
              <div className="bg-primary/5 rounded-[2.5rem] p-8 border-2 border-primary/10 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                  <Rocket className="h-24 w-24 text-primary" />
                </div>
                <div className="relative z-10">
                  <h3 className="text-primary font-black text-xl mb-2">Assigned Team Service</h3>
                  <p className="text-zinc-600 mb-6 max-w-md">Your project is being handled by {team?.name || mentor?.full_name}. View their service details and portfolio.</p>
                  <Button asChild className="rounded-xl font-bold px-6 shadow-lg" style={{ background: "var(--gradient-hero)" }}>
                    <Link to={`/services/${teamService.uid}/${teamService.slug}`}>
                      View Team Details <ExternalLink className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <div className="bg-white rounded-[2.5rem] p-8 border border-zinc-200 shadow-sm">
              <h3 className="text-lg font-black text-zinc-900 mb-6">Assigned Mentor</h3>
              {mentor ? (
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center font-black text-primary text-2xl">
                      {mentor.full_name?.[0] || mentor.company_name?.[0]}
                    </div>
                    <div>
                      <Link to={`/profile?userId=${mentor.uid}`} className="font-black text-zinc-900 hover:text-primary transition-colors text-lg underline decoration-dotted underline-offset-4">
                        {mentor.full_name}
                      </Link>
                      <p className="text-sm text-zinc-500">{team?.name || "Project Lead"}</p>
                    </div>
                  </div>
                  
                  <Button className="w-full rounded-xl font-bold py-6 shadow-md" style={{ background: "var(--gradient-hero)" }} onClick={handleStartChat} disabled={isStartingChat}>
                    {isStartingChat ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <MessageCircle className="h-5 w-5 mr-2" />}
                    Chat with Team (Mentor)
                  </Button>
                </div>
              ) : (
                <div className="text-center py-6 text-zinc-400 italic">
                  <Clock className="h-8 w-8 mx-auto mb-2 opacity-20" />
                  Assigning mentor...
                </div>
              )}
            </div>

            {teamMembers.length > 0 && (
              <div className="bg-white rounded-[2.5rem] p-8 border border-zinc-200 shadow-sm">
                <h3 className="text-lg font-black text-zinc-900 mb-6 flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" /> Team Members
                </h3>
                <div className="space-y-4">
                  {teamMembers.map((member: any) => (
                    <Link key={member.uid} to={`/profile?userId=${member.uid}`} className="flex items-center gap-3 p-2 rounded-2xl hover:bg-zinc-50 transition-colors">
                      <div className="h-10 w-10 rounded-full bg-zinc-100 flex items-center justify-center font-bold text-zinc-400 text-sm">
                        {member.full_name?.[0]}
                      </div>
                      <div>
                        <p className="font-bold text-zinc-900 text-sm">{member.full_name}</p>
                        <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{member.track?.replace('-', ' ')}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-zinc-900 rounded-[2.5rem] p-8 text-white shadow-xl">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" /> SME Client
              </h3>
              <div className="space-y-1">
                <p className="font-black text-xl">{sme?.company_name}</p>
                <p className="text-zinc-400 text-sm">{sme?.business_type}</p>
              </div>
              <div className="mt-6 pt-6 border-t border-white/10 text-sm text-zinc-400">
                <p>Project ID: <span className="font-mono uppercase">{project.project_id.slice(0, 8)}</span></p>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
