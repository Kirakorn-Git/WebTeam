import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Loader2, ArrowLeft, Calendar, LayoutList, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";

export const Route = createFileRoute("/mentor/team/$internUid")({
  head: () => ({ meta: [{ title: "Intern Tracking — Botnoi Academy" }] }),
  component: InternTrackingPage,
});

function InternTrackingPage() {
  const { internUid } = Route.useParams();
  const [loading, setLoading] = useState(true);
  const [intern, setIntern] = useState<any>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [todos, setTodos] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, [internUid]);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch intern details
      const { data: user, error: userError } = await supabase
        .from("users")
        .select("*")
        .eq("uid", internUid)
        .maybeSingle();
      
      if (userError) throw userError;
      setIntern(user);

      // Fetch assignments
      const { data: assignData, error: assignError } = await supabase
        .from("assignments")
        .select("*")
        .eq("assigned_to", internUid)
        .order("created_at", { ascending: false });
      
      if (assignError) throw assignError;
      setAssignments(assignData || []);

      // Fetch todos
      const { data: todoData, error: todoError } = await supabase
        .from("todos")
        .select("*")
        .eq("uid", internUid)
        .order("created_at", { ascending: false });
      
      if (todoError) throw todoError;
      setTodos(todoData || []);

    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load tracking data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!intern) {
    return <div className="p-8 text-center text-muted-foreground">Intern not found.</div>;
  }

  const doneAssignments = assignments.filter(a => a.status === "done").length;
  const progressPercent = assignments.length === 0 ? 0 : Math.round((doneAssignments / assignments.length) * 100);

  return (
    <div className="min-h-screen bg-muted/30 py-8 px-6">
      <div className="max-w-4xl mx-auto">
        <Link to="/mentor/team" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Team
        </Link>
        
        <div className="bg-card border rounded-3xl p-8 shadow-sm mb-8 flex flex-col md:flex-row md:items-center gap-6">
          <div className="h-20 w-20 rounded-full bg-primary/10 text-primary flex items-center justify-center font-black text-3xl shrink-0">
            {intern.full_name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-black tracking-tight">{intern.full_name}</h1>
            <p className="text-muted-foreground">{intern.email}</p>
          </div>
          <div className="md:w-64 bg-muted/50 p-4 rounded-2xl">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium">Assignment Progress</span>
              <span className="font-bold">{progressPercent}%</span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Assignments Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <LayoutList className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold">งานที่มอบหมาย (Assignments)</h2>
            </div>
            
            {assignments.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed rounded-xl bg-card text-muted-foreground text-sm">
                No assignments yet.
              </div>
            ) : (
              assignments.map(a => (
                <div key={a.assignment_id} className="bg-card border rounded-xl p-5 shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg leading-tight">{a.title}</h3>
                    <StatusBadge status={a.status} />
                  </div>
                  {a.description && <p className="text-sm text-muted-foreground mb-4">{a.description}</p>}
                  
                  {a.status === "doing" && (
                    <div className="mb-3 flex items-center gap-2">
                      <Progress value={60} className="h-1.5 flex-1" />
                      <span className="text-xs font-medium text-blue-600">Doing</span>
                    </div>
                  )}

                  <div className="flex items-center text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3 mr-1" />
                    Due: {a.due_date ? new Date(a.due_date).toLocaleDateString('en-GB') : "No date"}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Todos Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="h-5 w-5 text-amber-500" />
              <h2 className="text-xl font-bold">Todo ของตัวเอง (Personal)</h2>
            </div>

            {todos.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed rounded-xl bg-card text-muted-foreground text-sm">
                No personal todos yet.
              </div>
            ) : (
              todos.map(t => (
                <div key={t.todo_id} className="bg-card border rounded-xl p-4 shadow-sm flex items-start gap-3">
                  <div className={`mt-0.5 h-4 w-4 rounded-sm border shrink-0 flex items-center justify-center ${t.status === 'done' ? 'bg-primary border-primary text-primary-foreground' : 'border-input'}`}>
                    {t.status === 'done' && <CheckCircle2 className="h-3 w-3" />}
                  </div>
                  <div>
                    <h3 className={`font-medium ${t.status === 'done' ? 'line-through text-muted-foreground' : ''}`}>{t.title}</h3>
                    {t.status === 'doing' && <span className="text-xs text-amber-600 font-medium bg-amber-100 px-1.5 py-0.5 rounded-sm mt-1 inline-block">Doing</span>}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'done':
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">Done</span>;
    case 'doing':
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">Doing</span>;
    default:
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-zinc-100 text-zinc-800 border border-zinc-200">Todo</span>;
  }
}
