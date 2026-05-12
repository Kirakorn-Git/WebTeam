import { createFileRoute, Link, useSearch, useNavigate } from "@tanstack/react-router";
import React, { useEffect, useState, useRef } from "react";
import { User, Award, Target, TrendingUp, Github, Linkedin, Globe, Mail, Phone, GraduationCap, Briefcase, Sparkles, Pencil, Link2, Loader2, Clock, CheckCircle2, XCircle, Plus, Trash2, ExternalLink, Image as ImageIcon, Camera, Upload, X, MapPin, Building2, Zap, Star, Rocket, Gem, MessageCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { uploadImage } from "@/lib/storage";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { MarkdownEditor } from "@/components/editor/MarkdownEditor";
import { cn } from "@/lib/utils";
import { getOrCreateConversation } from "@/lib/chat";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile — Botnoi Academy" }] }),
  validateSearch: (search: Record<string, unknown>): { userId?: string } => {
    return {
      userId: (search.userId as string) || undefined,
    };
  },
  component: Profile,
});

async function fetchUserProfile(targetUserId?: string) {
  let uid = targetUserId;
  let isOwner = false;
  
  if (!uid) {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return null;
    uid = session.user.id;
    isOwner = true;
  } else {
    const { data: { session } } = await supabase.auth.getSession();
    isOwner = session?.user?.id === uid;
  }

  // Get user role
  const { data: user } = await supabase.from("users").select("role, email").eq("uid", uid).maybeSingle();
  const role = user?.role || "TN";
  const userEmail = user?.email || "";

  if (role === "SME" || role === "MENTOR") {
    const { data: sme } = await supabase.from("sme_profiles").select("*").eq("uid", uid).maybeSingle();
    return { type: "sme", role, isOwner, email: userEmail, uid, data: sme };
  } else {
    const { data: tn } = await supabase.from("applications").select("*").eq("uid", uid).maybeSingle();
    return { type: "tn", role, isOwner, email: userEmail, uid, data: tn };
  }
}

async function fetchServices(userId: string) {
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("uid", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

async function fetchSMEProjects(userId: string) {
  // Fetch projects first
  const { data: projectsData, error: projectsError } = await supabase
    .from("sme_projects")
    .select("*")
    .eq("sme_uid", userId)
    .not("service_id", "is", null) // Only show hired projects
    .order("created_at", { ascending: false });

  if (projectsError) throw projectsError;
  if (!projectsData || projectsData.length === 0) return [];

  // Collect unique mentor UIDs
  const mentorUids = Array.from(new Set(projectsData.map(p => p.mentor_uid).filter(Boolean)));

  if (mentorUids.length === 0) {
    return projectsData.map(p => ({ ...p, mentor: null }));
  }

  // Fetch mentor profiles
  const { data: mentorProfiles, error: profilesError } = await supabase
    .from("sme_profiles")
    .select("uid, full_name, company_name")
    .in("uid", mentorUids);

  if (profilesError) throw profilesError;

  const profileMap = new Map(mentorProfiles?.map(p => [p.uid, p]));

  // Enrich projects with mentor data
  return projectsData.map(p => ({
    ...p,
    mentor: p.mentor_uid ? profileMap.get(p.mentor_uid) : null
  }));
}

function Profile() {
  const { userId } = useSearch({ from: "/profile" });
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: profile, isLoading: isProfileLoading } = useQuery({
    queryKey: ["profile", userId],
    queryFn: () => fetchUserProfile(userId),
    enabled: typeof window !== "undefined"
  });

  const profileUserId = profile?.uid;
  const isOwner = profile?.isOwner;
  const isSMEView = profile?.type === "sme";
  const isTNView = profile?.type === "tn";
  const appData = profile?.data;

  const { data: services, isLoading: isServicesLoading } = useQuery({
    queryKey: ["services", profileUserId],
    queryFn: () => fetchServices(profileUserId!),
    enabled: typeof window !== "undefined" && !!profileUserId && isTNView && appData?.status === "approved" && !!appData?.track,
  });

  const { data: projects, isLoading: isProjectsLoading } = useQuery({
    queryKey: ["sme-projects", profileUserId],
    queryFn: () => fetchSMEProjects(profileUserId!),
    enabled: typeof window !== "undefined" && !!profileUserId && isSMEView,
  });

  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);

  const deleteServiceMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("services").delete().eq("service_id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services", profileUserId] });
      toast.success("Service deleted successfully");
    },
  });

  if (isProfileLoading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile || !appData) {
    return (
      <div className="flex flex-col h-[400px] items-center justify-center space-y-4">
        <p className="text-lg text-muted-foreground">Profile not found.</p>
        {isOwner && (
          <Button asChild style={{ background: "var(--gradient-hero)" }}>
            <Link to="/role-select">Complete Registration</Link>
          </Button>
        )}
      </div>
    );
  }

  if (isSMEView) {
    return <SMEProfileView sme={appData} email={profile.email} isOwner={isOwner} projects={projects} isLoadingProjects={isProjectsLoading} />;
  }

  // TN Variables
  const status = appData.status || "pending";
  const track = appData.track;
  const trackLabel = appData.track ? appData.track.replace("-", " ").toUpperCase() : "";
  const fullName = appData.full_name || "Botnoi Student";
  const email = profile.email || "";
  const phone = appData.phone || "";
  const about = appData.about || "";
  const skills = appData.skills || [];
  const education = appData.education;
  const aiScore = appData.ai_score || 0;
  const quizScore = appData.quiz_score || 0;

  const isPending = status === "pending";
  const isApprovedNoTrack = status === "approved" && !track;
  const isApprovedTrackSet = status === "approved" && !!track;

  return (
    <div className="bg-zinc-50 min-h-screen pb-20">
      {/* TN State 1: Pending Banner */}
      {isOwner && isPending && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-3 text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-medium text-amber-800">
            <Clock className="h-4 w-4" /> 
            ⏳ Awaiting admin approval — we'll notify you once reviewed.
          </p>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
          {/* Sidebar */}
          <aside className="space-y-6">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-zinc-200 text-center flex flex-col items-center">
              <div className="h-32 w-32 overflow-hidden rounded-full border-4 border-zinc-100 shadow-md">
                <div className="grid h-full w-full place-items-center bg-primary text-5xl font-black text-white" style={{ background: "var(--gradient-hero)" }}>
                  {fullName[0]}
                </div>
              </div>
              <h1 className="mt-4 text-2xl font-black text-zinc-900">{fullName}</h1>
              
              {/* TN State 3: Track Badge */}
              {isApprovedTrackSet && (
                <div className="mt-3 inline-flex rounded-xl bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary">
                  🎯 Track: {trackLabel}
                </div>
              )}

              <div className="mt-6 flex flex-col gap-3 w-full border-t border-zinc-100 pt-6 text-left">
                <div className="flex items-center gap-3 text-zinc-500 text-sm font-medium">
                  <Mail className="h-4 w-4 text-zinc-400" /> {email}
                </div>
                {phone && (
                  <div className="flex items-center gap-3 text-zinc-500 text-sm font-medium">
                    <Phone className="h-4 w-4 text-zinc-400" /> {phone}
                  </div>
                )}
              </div>

              {/* TN State 2: Onboarding CTA */}
              {isOwner && isApprovedNoTrack && (
                <div className="mt-8 w-full">
                  <Button size="lg" className="w-full rounded-xl font-bold shadow-lg hover:scale-[1.02] transition-transform" asChild style={{ background: "var(--gradient-hero)" }}>
                    <Link to="/onboarding">Select Your Track →</Link>
                  </Button>
                </div>
              )}
            </div>
          </aside>

          {/* Main Content */}
          <main className="space-y-6">
            <ProfileSection title="About Me" icon={<User className="h-5 w-5" />}>
              <p className="text-zinc-600 leading-relaxed whitespace-pre-wrap">{about || "No description provided."}</p>
            </ProfileSection>

            <ProfileSection title="Skills" icon={<Sparkles className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {skills.length > 0 ? skills.map((s: string, i: number) => (
                  <span key={i} className="rounded-full bg-zinc-100 border border-zinc-200 px-4 py-1 text-xs font-bold text-zinc-700">
                    {s}
                  </span>
                )) : (
                  <span className="text-zinc-400 text-sm">No skills listed.</span>
                )}
              </div>
            </ProfileSection>

            <ProfileSection title="Education" icon={<GraduationCap className="h-5 w-5" />}>
              {education ? (
                <div className="rounded-2xl bg-zinc-50 border border-zinc-100 p-5">
                  <div className="font-black text-lg text-zinc-900">{education.institution}</div>
                  <div className="text-sm font-bold text-zinc-600 mt-1">{education.degree}</div>
                  <div className="text-xs font-medium text-zinc-400 mt-1">Class of {education.year}</div>
                </div>
              ) : (
                <p className="text-zinc-400 text-sm">No education listed.</p>
              )}
            </ProfileSection>

            <ProfileSection title="Scores" icon={<Target className="h-5 w-5" />}>
              <div className="grid gap-4 sm:grid-cols-2">
                <CircularScore label="AI Score" value={aiScore} max={100} color="text-primary" />
                <CircularScore label="Quiz Score" value={quizScore} max={11} color="text-amber-500" />
              </div>
            </ProfileSection>

            {/* TN State 3: Services Section */}
            {isApprovedTrackSet ? (
              <ProfileSection 
                title="My Services" 
                icon={<Briefcase className="h-5 w-5" />}
                action={isOwner && (
                  <Button size="sm" className="rounded-full shadow-md" onClick={() => { setEditingService(null); setIsServiceModalOpen(true); }} style={{ background: "var(--gradient-hero)" }}>
                    <Plus className="mr-1 h-4 w-4" /> Add Service
                  </Button>
                )}
              >
                {isServicesLoading ? (
                  <div className="flex justify-center py-10">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : services && services.length > 0 ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {services.map((service: any) => (
                      <div key={service.service_id} className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition-all hover:shadow-md">
                        <div className="aspect-video w-full overflow-hidden bg-zinc-100">
                          {service.images && service.images.length > 0 ? (
                            <img src={service.images[0]} alt={service.title} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-zinc-300">
                              <ImageIcon className="h-10 w-10 opacity-50" />
                            </div>
                          )}
                        </div>
                        <div className="p-5">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="line-clamp-1 font-bold text-zinc-900">{service.title}</h4>
                            <Badge variant="secondary" className="shrink-0 bg-emerald-50 text-emerald-700 font-black">
                              ฿{service.price.toLocaleString()}
                            </Badge>
                          </div>
                          <div className="mt-2 line-clamp-2 text-xs text-zinc-500 leading-relaxed">
                            {service.description_md ? service.description_md.replace(/[#_*\[\]()`]/g, '').slice(0, 150) + "..." : "No description"}
                          </div>
                          <div className="mt-5 flex items-center justify-between gap-2">
                            <Button size="sm" variant="outline" className="h-8 px-3 text-xs rounded-lg" asChild>
                              <Link to={`/services/${profileUserId}/${service.slug}`}>
                                View Public Page <ExternalLink className="ml-1.5 h-3 w-3" />
                              </Link>
                            </Button>
                            {isOwner && (
                              <div className="flex gap-1">
                                <Button size="icon" variant="ghost" className="h-8 w-8 text-zinc-400 hover:text-primary hover:bg-primary/5" onClick={() => { setEditingService(service); setIsServiceModalOpen(true); }}>
                                  <Pencil className="h-3.5 w-3.5" />
                                </Button>
                                <Button size="icon" variant="ghost" className="h-8 w-8 text-zinc-400 hover:text-destructive hover:bg-destructive/5" onClick={() => deleteServiceMutation.mutate(service.service_id)}>
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border-2 border-dashed border-zinc-200 py-12 text-center bg-zinc-50/50">
                    <Briefcase className="mx-auto h-10 w-10 text-zinc-300" />
                    <p className="mt-3 text-sm font-semibold text-zinc-500">No services listed yet.</p>
                    {isOwner && (
                      <Button variant="link" className="mt-1 text-primary font-bold" onClick={() => { setEditingService(null); setIsServiceModalOpen(true); }}>
                        Create your first service →
                      </Button>
                    )}
                  </div>
                )}
              </ProfileSection>
            ) : isPending ? (
              <div className="rounded-3xl bg-amber-50 border border-amber-100 p-8 text-center text-amber-800">
                <Clock className="mx-auto h-8 w-8 mb-3 text-amber-500" />
                <h3 className="font-bold mb-1">Your services will be available after approval.</h3>
                <p className="text-sm opacity-80">Once your application is approved and you select a track, you can list services here.</p>
              </div>
            ) : null}
          </main>
        </div>
      </div>

      {isOwner && profileUserId && (
        <ServiceModal 
          isOpen={isServiceModalOpen} 
          onClose={() => setIsServiceModalOpen(false)} 
          userId={profileUserId} 
          editingService={editingService}
          fullName={fullName}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ["services", profileUserId] });
            setIsServiceModalOpen(false);
          }}
        />
      )}
    </div>
  );
}

// ==========================================
// SME Profile View
// ==========================================
function SMEProfileView({ sme, email, isOwner, projects, isLoadingProjects }: any) {
  const navigate = useNavigate();
  const [isStartingChat, setIsStartingChat] = useState(false);

  const getPackageIcon = (plan: string) => {
    switch (plan) {
      case 'Basic': return <Star className="h-4 w-4 text-yellow-500" />;
      case 'Pro': return <Rocket className="h-4 w-4 text-blue-500" />;
      case 'Pro SME': return <Gem className="h-4 w-4 text-purple-500" />;
      default: return <Zap className="h-4 w-4 text-zinc-500" />;
    }
  };

  const getPackageColor = (plan: string) => {
    switch (plan) {
      case 'Basic': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'Pro': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Pro SME': return 'bg-purple-50 text-purple-700 border-purple-200';
      default: return 'bg-zinc-100 text-zinc-600 border-zinc-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'waiting': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'accepted': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-700 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-zinc-100 text-zinc-700 border-zinc-200';
    }
  };

  const handleStartChat = async (mentorUid: string, projectId: string) => {
    if (!isOwner) return;
    setIsStartingChat(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        navigate({ to: "/login" });
        return;
      }
      
      // We use the projectId as the service_id for project-related chats
      const convId = await getOrCreateConversation(session.user.id, mentorUid, projectId);
      navigate({ to: `/chat/${convId}` });
    } catch (error) {
      console.error(error);
      toast.error("Failed to start chat");
    } finally {
      setIsStartingChat(false);
    }
  };

  return (
    <div className="bg-zinc-50 min-h-screen pb-20">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="bg-white rounded-3xl shadow-sm border border-zinc-200 overflow-hidden">
          <div className="h-32 bg-zinc-100 w-full" style={{ background: "var(--gradient-hero)" }}></div>
          <div className="px-8 pb-8">
            <div className="-mt-16 flex justify-between items-end mb-6">
              <div className="h-32 w-32 overflow-hidden rounded-2xl border-4 border-white shadow-lg bg-white grid place-items-center">
                <span className="text-5xl font-black text-zinc-300">{sme.full_name?.[0] || sme.company_name?.[0] || "S"}</span>
              </div>
              {isOwner && (
                <div className="flex gap-2">
                  <Button variant="outline" className="rounded-xl font-bold" asChild>
                    <Link to="/sme-plans">
                      Change Plan
                    </Link>
                  </Button>
                </div>
              )}
            </div>
            
            <div className="grid gap-8 md:grid-cols-[1fr_300px]">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-black text-zinc-900">{sme.company_name}</h1>
                  <Badge className={cn("rounded-lg flex items-center gap-1.5 py-1 px-3 border", getPackageColor(sme.package_plan || 'Free'))}>
                    {getPackageIcon(sme.package_plan || 'Free')}
                    <span className="font-bold">{sme.package_plan || 'Free'} Plan</span>
                  </Badge>
                </div>
                <div className="text-lg font-medium text-zinc-500 flex items-center gap-2 mt-1">
                  <Building2 className="h-5 w-5" /> {sme.business_type}
                </div>
                
                <div className="mt-8">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-3">About the Company</h3>
                  <p className="text-zinc-700 leading-relaxed whitespace-pre-wrap">{sme.description}</p>
                </div>

                <div className="mt-12">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-black text-zinc-900 flex items-center gap-2">
                      <Briefcase className="h-6 w-6 text-primary" /> Project Tracking
                    </h3>
                    <Button variant="ghost" size="sm" className="font-bold text-primary hover:text-primary/80" asChild>
                      <Link to="/project-tracking">
                        View All <ArrowRight className="ml-1 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                  
                  {isLoadingProjects ? (
                    <div className="flex py-10 items-center justify-center">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : projects && projects.length > 0 ? (
                    <div className="space-y-4">
                      {projects.map((project: any) => (
                        <Link 
                          key={project.project_id} 
                          to={`/project-tracking/${project.project_id}`}
                          className="block p-6 rounded-2xl border-2 border-zinc-100 hover:border-primary/20 hover:shadow-md transition-all group bg-white"
                        >
                          <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge className={cn("rounded-lg font-bold text-[10px] uppercase tracking-wider px-2 py-0.5 border", getStatusColor(project.status))}>
                                  {project.status === 'waiting' ? 'Waiting Confirmation' : project.status}
                                </Badge>
                                <span className="text-xs text-zinc-400 font-medium">Submitted {new Date(project.created_at).toLocaleDateString()}</span>
                              </div>
                              <p className="text-zinc-700 line-clamp-2 text-sm leading-relaxed mb-4">{project.description}</p>
                              
                              {project.status === 'completed' && project.completed_at && (
                                <div className="flex items-center gap-2 text-emerald-600 text-xs font-bold mb-4">
                                  <CheckCircle2 className="h-4 w-4" /> Finished on {new Date(project.completed_at).toLocaleDateString()}
                                </div>
                              )}
                            </div>
                            
                            <div className="md:text-right flex flex-col items-start md:items-end gap-2 shrink-0">
                              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Assigned Mentor</p>
                              {project.mentor ? (
                                <div className="flex items-center gap-2">
                                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-xs">
                                    {project.mentor.full_name?.[0]}
                                  </div>
                                  <span className="text-sm font-black text-zinc-900">
                                    {project.mentor.full_name}
                                  </span>
                                </div>
                              ) : (
                                <p className="text-sm font-bold text-zinc-400 italic">Assigning...</p>
                              )}
                              <div className="mt-2 text-primary font-bold text-xs flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                View Details <ArrowRight className="h-3 w-3" />
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap gap-2 pt-4 border-t border-zinc-50">
                            {project.requirements?.map((req: string) => (
                              <span key={req} className="text-[10px] font-bold text-zinc-500 bg-zinc-50 px-2 py-1 rounded-md capitalize">
                                {req.replace(/_/g, ' ')}
                              </span>
                            ))}
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="p-10 rounded-3xl border-2 border-dashed border-zinc-100 text-center">
                      <p className="text-zinc-400 font-medium italic">No projects yet. Go to Marketplace to submit requirements.</p>
                      <Button variant="link" className="mt-2 font-bold text-primary" asChild>
                        <Link to="/jobs">Explore Marketplace</Link>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="space-y-6">
                <div className="bg-zinc-50 rounded-2xl p-6 border border-zinc-100">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-4">Contact Info</h3>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-zinc-700 text-sm font-medium">
                      <User className="h-4 w-4 text-zinc-400" /> {sme.full_name}
                    </div>
                    <div className="flex items-center gap-3 text-zinc-700 text-sm font-medium">
                      <Mail className="h-4 w-4 text-zinc-400" /> {sme.email || email}
                    </div>
                    {sme.phone && (
                      <div className="flex items-center gap-3 text-zinc-700 text-sm font-medium">
                        <Phone className="h-4 w-4 text-zinc-400" /> {sme.phone}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// Reusable UI Components
// ==========================================
function ProfileSection({ title, icon, action, children }: { title: string; icon: React.ReactNode; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-zinc-100 text-zinc-600">
            {icon}
          </div>
          <h2 className="text-xl font-black text-zinc-900">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function CircularScore({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const percentage = max > 0 ? (value / max) * 100 : 0;
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex items-center gap-6 rounded-2xl bg-zinc-50 border border-zinc-100 p-6">
      <div className="relative h-24 w-24">
        <svg className="h-full w-full" viewBox="0 0 100 100">
          <circle className="text-zinc-200 stroke-current" strokeWidth="8" fill="transparent" r={radius} cx="50" cy="50" />
          <circle 
            className={`${color} stroke-current transition-all duration-1000 ease-out`} 
            strokeWidth="8" 
            strokeDasharray={circumference} 
            strokeDashoffset={strokeDashoffset} 
            strokeLinecap="round" 
            fill="transparent" 
            r={radius} 
            cx="50" 
            cy="50" 
            transform="rotate(-90 50 50)"
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center font-black text-xl text-zinc-900">
          {value}<span className="text-[10px] text-zinc-400 font-bold">/{max}</span>
        </div>
      </div>
      <div>
        <div className="text-xs font-bold uppercase tracking-widest text-zinc-500">{label}</div>
        <div className="text-xl font-black text-zinc-900 mt-1">{Math.round(percentage)}%</div>
      </div>
    </div>
  );
}

// ==========================================
// Service Modal Component
// ==========================================
function ServiceModal({ isOpen, onClose, userId, editingService, fullName, onSuccess }: any) {
  const [formData, setFormData] = useState({
    title: "",
    description_md: "",
    price: "",
    images: [] as string[],
  });

  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    if (formData.images.length + files.length > 5) {
      toast.error("Maximum 5 images allowed");
      return;
    }

    try {
      setUploading(true);
      const newUrls = [...formData.images];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`File ${file.name} exceeds 5MB limit`);
          continue;
        }
        const url = await uploadImage(file, "services");
        newUrls.push(url);
      }
      
      setFormData({ ...formData, images: newUrls });
      toast.success("Images uploaded successfully!");
    } catch (err: any) {
      toast.error("Upload failed: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    if (editingService) {
      setFormData({
        title: editingService.title,
        description_md: editingService.description_md || "",
        price: editingService.price.toString(),
        images: editingService.images || [],
      });
    } else {
      setFormData({
        title: "",
        description_md: "",
        price: "",
        images: [],
      });
    }
  }, [editingService, isOpen]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const slug = editingService?.slug || `${formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.random().toString(36).substring(2, 8)}`;

    const payload = {
      uid: userId,
      title: formData.title,
      description_md: formData.description_md,
      price: parseFloat(formData.price),
      images: formData.images,
      slug,
    };

    try {
      if (editingService) {
        const { error } = await supabase.from("services").update(payload).eq("service_id", editingService.service_id);
        if (error) throw error;
        toast.success("Service updated!");
      } else {
        const { error } = await supabase.from("services").insert(payload);
        if (error) throw error;
        toast.success("Service added!");
      }
      onSuccess();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{editingService ? "Edit Service" : "Add New Service"}</DialogTitle>
          <DialogDescription>
            Showcase your skills and offer services to SMEs.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Service Title</Label>
            <Input id="title" placeholder="e.g. รับทำแชทบอท" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="price">Starting Price (THB)</Label>
            <Input id="price" type="number" placeholder="5000" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <MarkdownEditor value={formData.description_md} onChange={(val) => setFormData({ ...formData, description_md: val })} />
          </div>
          <div className="space-y-2">
            <Label>Images (Max 5, max 5MB each)</Label>
            <div className="grid grid-cols-5 gap-2">
              {formData.images.map((url, idx) => (
                <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-zinc-200">
                  <img src={url} alt="Uploaded" className="h-full w-full object-cover" />
                  <Button type="button" variant="destructive" size="icon" className="absolute right-1 top-1 h-5 w-5 rounded-full" onClick={() => {
                    const newImages = [...formData.images];
                    newImages.splice(idx, 1);
                    setFormData({ ...formData, images: newImages });
                  }}>
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
              {formData.images.length < 5 && (
                <div 
                  className="aspect-square cursor-pointer overflow-hidden rounded-xl border-2 border-dashed border-zinc-300 transition-colors hover:border-primary/50 bg-zinc-50 flex flex-col items-center justify-center text-zinc-400"
                  onClick={() => inputRef.current?.click()}
                >
                  {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-6 w-6" />}
                </div>
              )}
            </div>
            <input type="file" ref={inputRef} className="hidden" accept="image/png, image/jpeg, image/webp" multiple onChange={handleFileUpload} />
          </div>
          <DialogFooter className="pt-4 border-t border-zinc-100">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting || uploading} style={{ background: "var(--gradient-hero)" }}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Service
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
