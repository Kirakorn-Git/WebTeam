import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Users, FileText, CheckCircle, Clock, Building2, Briefcase } from "lucide-react";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/mentor/team")({
  head: () => ({ meta: [{ title: "My Team — Botnoi Academy" }] }),
  component: MentorTeamPage,
});

function MentorTeamPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [team, setTeam] = useState<any>(null);
  const [interns, setInterns] = useState<any[]>([]);
  const [hiredProjects, setHiredProjects] = useState<any[]>([]);
  const [progressData, setProgressData] = useState<Record<string, { total: number; done: number }>>({});
  
  // Assign task modal
  const [assignOpen, setAssignOpen] = useState(false);
  const [selectedIntern, setSelectedIntern] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");

  useEffect(() => {
    fetchTeamData();
  }, []);

  const fetchTeamData = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate({ to: "/login" });
        return;
      }

      // Fetch team where user is mentor
      const { data: teamData, error: teamError } = await supabase
        .from("teams")
        .select("*")
        .eq("mentor_uid", user.id)
        .maybeSingle();

      if (teamError) throw teamError;
      if (!teamData) {
        setTeam(null);
        setLoading(false);
        return;
      }

      setTeam(teamData);

      // Fetch hired projects for this mentor (New System only)
      const { data: projects, error: projectsError } = await supabase
        .from("sme_projects")
        .select(`
          *,
          sme:sme_uid(company_name, full_name, business_type),
          service:service_id(title)
        `)
        .eq("mentor_uid", user.id)
        .not("service_id", "is", null)
        .order("created_at", { ascending: false });
      
      if (!projectsError) {
        setHiredProjects(projects || []);
      }

      // Fetch members
      const { data: members, error: membersError } = await supabase
        .from("team_members")
        .select("uid")
        .eq("team_id", teamData.team_id);
      
      if (membersError) throw membersError;

      if (members && members.length > 0) {
        const uids = members.map(m => m.uid);
        const { data: users, error: usersError } = await supabase
          .from("users")
          .select("uid, email, full_name")
          .in("uid", uids);
        
        if (usersError) throw usersError;
        setInterns(users || []);

        // Fetch progress for these interns (assignments only for mentor view)
        const { data: assignments, error: assignError } = await supabase
          .from("assignments")
          .select("assigned_to, status")
          .eq("team_id", teamData.team_id);
        
        if (!assignError && assignments) {
          const pData: Record<string, { total: number; done: number }> = {};
          uids.forEach(uid => { pData[uid] = { total: 0, done: 0 }; });
          
          assignments.forEach(a => {
            if (pData[a.assigned_to]) {
              pData[a.assigned_to].total++;
              if (a.status === "done") pData[a.assigned_to].done++;
            }
          });
          setProgressData(pData);
        }
      } else {
        setInterns([]);
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load team data");
    } finally {
      setLoading(false);
    }
  };

  const handleAssignTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIntern || !taskTitle || !team) return;
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase.from("assignments").insert({
        team_id: team.team_id,
        assigned_to: selectedIntern,
        assigned_by: user?.id,
        title: taskTitle,
        description: taskDesc,
        due_date: taskDueDate || null,
        status: "todo",
      });

      if (error) throw error;
      toast.success("Task assigned successfully");
      setAssignOpen(false);
      setTaskTitle("");
      setTaskDesc("");
      setTaskDueDate("");
      setSelectedIntern("");
      fetchTeamData();
    } catch (err: any) {
      toast.error("Failed to assign task");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!team) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12 text-center">
        <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold">No Team Assigned</h2>
        <p className="text-muted-foreground mt-2">You have not been assigned to mentor any team yet.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 py-8 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight">{team.name}</h1>
            <p className="text-muted-foreground mt-1">Manage your team and track intern progress.</p>
          </div>
          <Button onClick={() => setAssignOpen(true)} style={{ background: "var(--gradient-hero)" }} className="shadow-lg hover:scale-105 transition-all">
            <FileText className="h-4 w-4 mr-2" /> มอบหมายงาน
          </Button>
        </div>

        {/* Hired Projects Section */}
        <div className="mb-12">
          <h2 className="text-xl font-black mb-6 flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" /> Hired Projects (งานที่ถูกจ้าง)
          </h2>
          {hiredProjects.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {hiredProjects.map((project) => (
                <div key={project.project_id} className="bg-white rounded-3xl p-6 border-2 border-zinc-100 hover:border-primary/20 transition-all shadow-sm group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={cn(
                          "rounded-lg font-bold text-[10px] uppercase tracking-wider px-2 py-0.5 border",
                          project.status === 'accepted' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                          project.status === 'completed' ? 'bg-green-100 text-green-700 border-green-200' :
                          'bg-yellow-100 text-yellow-700 border-yellow-200'
                        )}>
                          {project.status === 'waiting' ? 'Waiting Confirmation' : project.status}
                        </Badge>
                        <span className="text-[10px] text-zinc-400 font-medium">
                          {new Date(project.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="font-black text-zinc-900 line-clamp-1">{project.service?.title || "Custom Project"}</h3>
                      <p className="text-xs text-zinc-500 flex items-center gap-1 mt-1 font-bold">
                        <Building2 className="h-3 w-3" /> {project.sme?.company_name || project.sme?.full_name}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" className="rounded-xl font-bold text-primary hover:bg-primary/5" asChild>
                      <Link to={`/project-tracking/${project.project_id}`}>
                        Details
                      </Link>
                    </Button>
                  </div>
                  <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100 text-xs text-zinc-600 leading-relaxed italic line-clamp-2">
                    "{project.description}"
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-10 text-center border-2 border-dashed border-zinc-100">
              <p className="text-zinc-400 font-medium italic">ยังไม่มีงานที่ถูกจ้างในขณะนี้</p>
            </div>
          )}
        </div>

        <h2 className="text-xl font-black mb-6 flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" /> Intern Progress (ความคืบหน้าของทีม)
        </h2>
        <div className="grid gap-6">
          {interns.map((intern) => {
            const p = progressData[intern.uid] || { total: 0, done: 0 };
            const progressPercent = p.total === 0 ? 0 : Math.round((p.done / p.total) * 100);
            
            return (
              <div key={intern.uid} className="bg-card border rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center gap-6">
                <div className="flex items-center gap-4 md:w-1/3">
                  <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg shrink-0">
                    {intern.full_name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{intern.full_name}</h3>
                    <p className="text-sm text-muted-foreground">{intern.email}</p>
                  </div>
                </div>
                
                <div className="flex-1 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-muted-foreground">Progress</span>
                    <span className="font-bold">{progressPercent}%</span>
                  </div>
                  <Progress value={progressPercent} className="h-2" />
                  <div className="flex gap-4 text-xs text-muted-foreground mt-2">
                    <span className="flex items-center"><CheckCircle className="h-3 w-3 mr-1 text-emerald-500" /> {p.done} Done</span>
                    <span className="flex items-center"><Clock className="h-3 w-3 mr-1 text-amber-500" /> {p.total - p.done} Pending</span>
                  </div>
                </div>
                
                <div className="md:w-auto flex flex-col gap-2 shrink-0 mt-4 md:mt-0">
                  <Button variant="outline" asChild className="w-full">
                    <Link to={`/mentor/team/${intern.uid}`}>View Tracking</Link>
                  </Button>
                </div>
              </div>
            );
          })}
          
          {interns.length === 0 && (
            <div className="text-center py-12 border-2 border-dashed rounded-2xl bg-card">
              <p className="text-muted-foreground font-medium">There are no interns in your team yet.</p>
            </div>
          )}
        </div>

        {/* Assign Task Modal */}
        <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>มอบหมายงาน (Assign Task)</DialogTitle>
              <DialogDescription>Create a new task for an intern in your team.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAssignTask} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Intern</Label>
                <Select value={selectedIntern} onValueChange={setSelectedIntern} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an Intern" />
                  </SelectTrigger>
                  <SelectContent>
                    {interns.map(intern => (
                      <SelectItem key={intern.uid} value={intern.uid}>{intern.full_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Task Title</Label>
                <Input required value={taskTitle} onChange={e => setTaskTitle(e.target.value)} placeholder="e.g. Design Login UI" />
              </div>
              <div className="space-y-2">
                <Label>Description (Optional)</Label>
                <Input value={taskDesc} onChange={e => setTaskDesc(e.target.value)} placeholder="Task details..." />
              </div>
              <div className="space-y-2">
                <Label>Due Date (Optional)</Label>
                <Input type="date" value={taskDueDate} onChange={e => setTaskDueDate(e.target.value)} />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setAssignOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={!selectedIntern || !taskTitle}>Assign Task</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

      </div>
    </div>
  );
}
