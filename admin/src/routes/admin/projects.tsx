import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { adminSupabase, adminSession } from "@/lib/adminAuth";
import { CheckCircle2, Clock, XCircle, Loader2, Building2, User, Briefcase, Zap, Star, Rocket, Gem, Check, ChevronDown, MessageCircle, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/admin/projects")({
  head: () => ({ meta: [{ title: "Manage SME Projects — Admin Portal" }] }),
  component: AdminProjects,
});

function AdminProjects() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<any[]>([]);
  const [mentors, setMentors] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isStartingChat, setIsStartingChat] = useState<string | null>(null);

  useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    try {
      const email = adminSession.get();
      if (!email) {
        navigate({ to: "/admin/login" });
        return;
      }

      const { data: { user } } = await adminSupabase.auth.getUser();
      if (!user) {
        navigate({ to: "/admin/login" });
        return;
      }

      const { data: userData } = await adminSupabase
        .from("users")
        .select("uid, role, email")
        .eq("uid", user.id)
        .single();
      
      setCurrentUser(userData);
      fetchMentors();
      fetchProjects();
    } catch (err) {
      navigate({ to: "/admin/login" });
    }
  };

  const handleChatWithSME = async (smeUid: string, serviceId: string, projectId: string) => {
    if (!currentUser) return;
    setIsStartingChat(projectId);
    try {
      // In this context, the Mentor is the 'tn_uid' in the conversation logic
      // Check if conversation exists
      const { data: existing } = await adminSupabase
        .from('conversations')
        .select('conversation_id')
        .eq('sme_uid', smeUid)
        .eq('tn_uid', currentUser.uid)
        .eq('service_id', serviceId)
        .maybeSingle();

      let conversationId = existing?.conversation_id;

      if (!conversationId) {
        const { data: newConv, error } = await adminSupabase
          .from('conversations')
          .insert({
            sme_uid: smeUid,
            tn_uid: currentUser.uid,
            service_id: serviceId,
            last_message_at: new Date().toISOString()
          })
          .select('conversation_id')
          .single();
        
        if (error) throw error;
        conversationId = newConv.conversation_id;
      }

      // Use absolute URL for the main web app (handle different dev ports)
      const baseUrl = window.location.port === '5174' 
        ? window.location.origin.replace(':5174', ':5173') 
        : window.location.port === '8080'
          ? window.location.origin.replace(':8080', ':8081')
          : window.location.origin;
        
      window.open(`${baseUrl}/chat/${conversationId}`, '_blank');
    } catch (error) {
      console.error(error);
      toast.error("Failed to start chat");
    } finally {
      setIsStartingChat(null);
    }
  };

  const fetchMentors = async () => {
    const { data } = await adminSupabase
      .from("users")
      .select("uid, email, role")
      .eq("role", "MENTOR");
    
    if (data) {
      const uids = data.map(m => m.uid);
      const { data: profiles } = await adminSupabase
        .from("sme_profiles")
        .select("uid, full_name, company_name")
        .in("uid", uids);
      
      const enrichedMentors = data.map(m => {
        const profile = profiles?.find(p => p.uid === m.uid);
        return {
          ...m,
          full_name: profile?.full_name || profile?.company_name || m.email
        };
      });
      setMentors(enrichedMentors);
    }
  };

  const fetchProjects = async () => {
    setLoading(true);
    try {
      // Fetch projects first - Only hired projects (New System)
      const { data: projectsData, error: projectsError } = await adminSupabase
        .from("sme_projects")
        .select("*")
        .not("service_id", "is", null)
        .order("created_at", { ascending: false });
        
      if (projectsError) throw projectsError;
      
      if (!projectsData || projectsData.length === 0) {
        setProjects([]);
        return;
      }

      // Collect all unique UIDs to fetch profiles in one go
      const uids = new Set<string>();
      projectsData.forEach(p => {
        if (p.sme_uid) uids.add(p.sme_uid);
        if (p.mentor_uid) uids.add(p.mentor_uid);
      });

      // Fetch profiles for all involved UIDs
      const { data: profilesData, error: profilesError } = await adminSupabase
        .from("sme_profiles")
        .select("uid, full_name, company_name, business_type")
        .in("uid", Array.from(uids));

      if (profilesError) throw profilesError;

      // Fetch services if any
      const serviceIds = projectsData.map(p => p.service_id).filter(Boolean);
      let servicesData: any[] = [];
      if (serviceIds.length > 0) {
        const { data: sData } = await adminSupabase
          .from("services")
          .select("service_id, title, slug")
          .in("service_id", serviceIds);
        servicesData = sData || [];
      }

      // Create a map for quick lookup
      const profileMap = new Map(profilesData?.map(p => [p.uid, p]));
      const serviceMap = new Map(servicesData?.map(s => [s.service_id, s]));

      // Manually join the data
      const enrichedProjects = projectsData.map(p => ({
        ...p,
        sme: profileMap.get(p.sme_uid),
        mentor: profileMap.get(p.mentor_uid),
        service: p.service_id ? serviceMap.get(p.service_id) : null
      }));

      setProjects(enrichedProjects);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (projectId: string, status: string, mentorUid?: string) => {
    let confirmMsg = "";
    if (status === 'pending') confirmMsg = 'Move this project back to Pending Review?';
    else if (status === 'waiting') confirmMsg = 'Confirm setting this project to Waiting?';
    else if (status === 'accepted') confirmMsg = 'Set project as Active/In Progress?';
    else if (status === 'completed') confirmMsg = 'Mark project as completed?';
    else if (status === 'cancelled') confirmMsg = 'Cancel this project?';
    
    if (confirmMsg && !confirm(confirmMsg)) return;
    
    try {
      const updateData: any = { status };
      if (mentorUid) updateData.mentor_uid = mentorUid;
      if (status === 'accepted') updateData.accepted_at = new Date().toISOString();
      if (status === 'completed') updateData.completed_at = new Date().toISOString();

      const { error } = await adminSupabase
        .from("sme_projects")
        .update(updateData)
        .eq("project_id", projectId);

      if (error) throw error;
      
      toast.success(`Project ${status}`);
      fetchProjects(); // Refresh to get enriched data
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
      case 'waiting': return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Waiting Mentor</Badge>;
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
                          {project.service_id && (
                            <Badge className="bg-primary/10 text-primary border-primary/20 font-black">
                              HIRED
                            </Badge>
                          )}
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
                      {project.status === 'waiting' && (currentUser?.role === 'ADMIN' || currentUser?.uid === project.mentor_uid) && (
                        <Button 
                          onClick={() => handleUpdateStatus(project.project_id, 'accepted')}
                          className="rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          <Check className="mr-2 h-4 w-4" /> {currentUser?.uid === project.mentor_uid ? 'Confirm & Accept' : 'Admin Accept'}
                        </Button>
                      )}
                      {(project.status === 'pending' || project.status === 'accepted' || (project.status === 'waiting' && currentUser?.role === 'ADMIN') || project.status === 'completed' || project.status === 'cancelled') && (currentUser?.role === 'ADMIN' || currentUser?.uid === project.mentor_uid) && (
                        <div className="flex gap-2">
                          <Select onValueChange={(val) => handleUpdateStatus(project.project_id, val)} value={project.status}>
                            <SelectTrigger className="w-[160px] rounded-xl font-bold bg-zinc-900 text-white h-10 border-none shadow-lg">
                              <SelectValue placeholder="Update Status" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-2 shadow-xl">
                              <SelectItem value="pending" className="font-bold text-zinc-600">Pending Review</SelectItem>
                              <SelectItem value="waiting" className="font-bold text-yellow-600">Waiting Confirmation</SelectItem>
                              <SelectItem value="accepted" className="font-bold text-blue-600">Active / In Progress</SelectItem>
                              <SelectItem value="completed" className="font-bold text-green-600">Mark Completed</SelectItem>
                              <SelectItem value="cancelled" className="font-bold text-red-600">Cancel Project</SelectItem>
                            </SelectContent>
                          </Select>
                          
                          {(currentUser?.uid === project.mentor_uid || currentUser?.role === 'ADMIN') && project.service_id && (
                            <Button 
                              variant="outline" 
                              className="rounded-xl font-bold border-2"
                              onClick={() => handleChatWithSME(project.sme_uid, project.service_id, project.project_id)}
                              disabled={isStartingChat === project.project_id}
                            >
                              {isStartingChat === project.project_id ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4 mr-2" />}
                              Chat with SME
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="grid gap-8 md:grid-cols-[1fr_300px]">
                    <div className="space-y-6">
                      {project.service && (
                        <div className="bg-zinc-50 rounded-2xl p-4 border border-zinc-100 mb-4">
                          <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Hired Service</h4>
                          <a 
                            href={`${window.location.port === '5174' ? window.location.origin.replace(':5174', ':5173') : window.location.port === '8080' ? window.location.origin.replace(':8080', ':8081') : window.location.origin}/services/${project.mentor_uid}/${project.service.slug}`} 
                            target="_blank" 
                            rel="noreferrer"
                            className="font-black text-zinc-900 hover:text-primary transition-colors flex items-center gap-2 group"
                          >
                            {project.service.title}
                            <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </a>
                        </div>
                      )}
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
                        <div className="flex flex-col items-start md:items-end gap-2">
                          <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Assigned Mentor</h4>
                          {project.mentor ? (
                            <div className="flex flex-col gap-3 w-full">
                              <div className="flex items-center gap-3 p-3 rounded-2xl bg-primary/5 border border-primary/10">
                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                                  {project.mentor.full_name?.[0]}
                                </div>
                                <div className="flex-1">
                                  <p className="font-bold text-zinc-900 text-sm">{project.mentor.full_name}</p>
                                  <p className="text-xs text-zinc-500">
                                    {project.status === 'waiting' ? 'Pending Confirmation' : 'Project Lead'}
                                  </p>
                                </div>
                                {currentUser?.role === 'ADMIN' && (project.status === 'pending' || project.status === 'waiting') ? (
                                  <Select onValueChange={(val) => handleUpdateStatus(project.project_id, 'waiting', val)}>
                                    <SelectTrigger className="w-8 h-8 p-0 border-none bg-transparent shadow-none hover:bg-zinc-100 rounded-full">
                                      <ChevronDown className="h-4 w-4 text-zinc-400" />
                                    </SelectTrigger>
                                    <SelectContent align="end" className="rounded-xl border-2 shadow-xl">
                                      {mentors.map(m => (
                                        <SelectItem key={m.uid} value={m.uid} className="rounded-lg py-2.5 font-medium">
                                          {m.full_name}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                ) : null}
                              </div>
                              {project.service && (
                                <Button variant="outline" size="sm" className="w-full rounded-xl text-xs font-bold" asChild>
                                  <a href={`${window.location.port === '5174' ? window.location.origin.replace(':5174', ':5173') : window.location.port === '8080' ? window.location.origin.replace(':8080', ':8081') : window.location.origin}/services/${project.mentor_uid}/${project.service.slug}`} target="_blank" rel="noreferrer">
                                    View Service Details <ExternalLink className="ml-2 h-3 w-3" />
                                  </a>
                                </Button>
                              )}
                            </div>
                          ) : (
                          <div className="space-y-3">
                            <div className="text-sm text-zinc-400 italic mb-2">No mentor assigned yet</div>
                            {currentUser?.role === 'ADMIN' && (
                              <Select onValueChange={(val) => handleUpdateStatus(project.project_id, 'waiting', val)}>
                                <SelectTrigger className="rounded-xl border-2 bg-white font-bold h-11">
                                  <SelectValue placeholder="Select a mentor..." />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-2 shadow-xl">
                                  {mentors.map(m => (
                                    <SelectItem key={m.uid} value={m.uid} className="rounded-lg py-2.5 font-medium">
                                      {m.full_name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          </div>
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