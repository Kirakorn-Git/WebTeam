import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { Loader2, Plus, Calendar, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

export const Route = createFileRoute("/intern/dashboard")({
  head: () => ({ meta: [{ title: "Task Dashboard — Botnoi Academy" }] }),
  component: InternDashboard,
});

const COLUMNS = ["todo", "doing", "done"];

function InternDashboard() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  
  // Data
  const [assignments, setAssignments] = useState<any[]>([]);
  const [todos, setTodos] = useState<any[]>([]);

  // Todo Modal
  const [todoOpen, setTodoOpen] = useState(false);
  const [newTodoTitle, setNewTodoTitle] = useState("");
  const [newTodoDate, setNewTodoDate] = useState("");

  useEffect(() => {
    fetchData();
    
    // Subscribe to assignments
    const channel = supabase.channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'assignments' },
        () => { fetchData(); } // Re-fetch on any assignment change (mentors adding tasks)
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUser(user);

      const { data: assignData } = await supabase
        .from("assignments")
        .select("*")
        .eq("assigned_to", user.id)
        .order("created_at", { ascending: false });
      
      const { data: todoData } = await supabase
        .from("todos")
        .select("*")
        .eq("uid", user.id)
        .order("created_at", { ascending: false });

      setAssignments(assignData || []);
      setTodos(todoData || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch data.");
    } finally {
      setLoading(false);
    }
  };

  const onDragEndAssignments = async (result: DropResult) => {
    if (!result.destination) return;
    const { source, destination, draggableId } = result;

    if (source.droppableId !== destination.droppableId) {
      const newStatus = destination.droppableId;
      const id = draggableId.replace("assign-", "");
      
      // Optimistic update
      setAssignments(prev => prev.map(a => a.assignment_id === id ? { ...a, status: newStatus } : a));

      // DB update
      await supabase.from("assignments").update({ status: newStatus }).eq("assignment_id", id);
    }
  };

  const onDragEndTodos = async (result: DropResult) => {
    if (!result.destination) return;
    const { source, destination, draggableId } = result;

    if (source.droppableId !== destination.droppableId) {
      const newStatus = destination.droppableId;
      const id = draggableId.replace("todo-", "");
      
      // Optimistic update
      setTodos(prev => prev.map(t => t.todo_id === id ? { ...t, status: newStatus } : t));

      // DB update
      await supabase.from("todos").update({ status: newStatus }).eq("todo_id", id);
    }
  };

  const handleCreateTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoTitle || !user) return;
    
    try {
      const { error } = await supabase.from("todos").insert({
        uid: user.id,
        title: newTodoTitle,
        status: "todo",
        due_date: newTodoDate || null,
      });
      if (error) throw error;
      toast.success("Todo created");
      setTodoOpen(false);
      setNewTodoTitle("");
      setNewTodoDate("");
      fetchData();
    } catch (err) {
      toast.error("Failed to create todo");
    }
  };

  const isOverdue = (dateString: string | null) => {
    if (!dateString) return false;
    return new Date(dateString).getTime() < new Date().getTime();
  };

  if (loading) return <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="min-h-screen bg-muted/30 p-6">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Section 1: Assignments */}
        <section>
          <div className="mb-6">
            <h2 className="text-3xl font-black tracking-tight">งานที่ได้รับมอบหมาย (Assignments)</h2>
            <p className="text-muted-foreground mt-1">Tasks assigned to you by your Mentor. Drag cards to update your progress.</p>
          </div>
          
          <DragDropContext onDragEnd={onDragEndAssignments}>
            <div className="grid md:grid-cols-3 gap-6">
              {COLUMNS.map(col => {
                const columnTasks = assignments.filter(a => a.status === col);
                return (
                  <div key={col} className="bg-muted/50 rounded-2xl p-4 flex flex-col h-[500px]">
                    <div className="flex items-center justify-between mb-4 px-2">
                      <h3 className="font-bold text-lg capitalize">{col}</h3>
                      <span className="bg-background text-foreground text-xs font-bold px-2 py-1 rounded-full">{columnTasks.length}</span>
                    </div>
                    
                    <Droppable droppableId={col}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className={`flex-1 overflow-y-auto space-y-3 p-2 rounded-xl transition-colors ${snapshot.isDraggingOver ? 'bg-primary/5' : ''}`}
                        >
                          {columnTasks.map((task, index) => (
                            <Draggable key={`assign-${task.assignment_id}`} draggableId={`assign-${task.assignment_id}`} index={index}>
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={`bg-card border rounded-xl p-4 shadow-sm select-none ${snapshot.isDragging ? 'shadow-lg ring-2 ring-primary scale-[1.02]' : ''}`}
                                >
                                  <h4 className="font-bold mb-1">{task.title}</h4>
                                  {task.description && <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{task.description}</p>}
                                  
                                  {task.due_date && (
                                    <div className={`flex items-center text-xs mt-3 font-medium ${isOverdue(task.due_date) && task.status !== 'done' ? 'text-destructive' : 'text-muted-foreground'}`}>
                                      {isOverdue(task.due_date) && task.status !== 'done' ? <AlertCircle className="h-3 w-3 mr-1" /> : <Calendar className="h-3 w-3 mr-1" />}
                                      {new Date(task.due_date).toLocaleDateString('en-GB')}
                                    </div>
                                  )}
                                </div>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </div>
                );
              })}
            </div>
          </DragDropContext>
        </section>

        <hr className="border-border" />

        {/* Section 2: Personal Todos */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
            <div>
              <h2 className="text-3xl font-black tracking-tight">Todo ส่วนตัว (Personal Tasks)</h2>
              <p className="text-muted-foreground mt-1">Manage your own tasks and sub-tasks independently.</p>
            </div>
            <Button onClick={() => setTodoOpen(true)} className="shrink-0">
              <Plus className="h-4 w-4 mr-2" /> New Todo
            </Button>
          </div>

          <DragDropContext onDragEnd={onDragEndTodos}>
            <div className="grid md:grid-cols-3 gap-6">
              {COLUMNS.map(col => {
                const columnTasks = todos.filter(t => t.status === col);
                return (
                  <div key={col} className="bg-muted/50 rounded-2xl p-4 flex flex-col h-[400px]">
                    <div className="flex items-center justify-between mb-4 px-2">
                      <h3 className="font-bold text-lg capitalize">{col}</h3>
                      <span className="bg-background text-foreground text-xs font-bold px-2 py-1 rounded-full">{columnTasks.length}</span>
                    </div>
                    
                    <Droppable droppableId={col}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className={`flex-1 overflow-y-auto space-y-3 p-2 rounded-xl transition-colors ${snapshot.isDraggingOver ? 'bg-primary/5' : ''}`}
                        >
                          {columnTasks.map((todo, index) => (
                            <Draggable key={`todo-${todo.todo_id}`} draggableId={`todo-${todo.todo_id}`} index={index}>
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={`bg-card border rounded-xl p-4 shadow-sm select-none ${snapshot.isDragging ? 'shadow-lg ring-2 ring-primary scale-[1.02]' : ''}`}
                                >
                                  <h4 className="font-medium text-sm">{todo.title}</h4>
                                  {todo.due_date && (
                                    <div className="flex items-center text-[10px] mt-2 text-muted-foreground">
                                      <Calendar className="h-3 w-3 mr-1" />
                                      {new Date(todo.due_date).toLocaleDateString('en-GB')}
                                    </div>
                                  )}
                                </div>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </div>
                );
              })}
            </div>
          </DragDropContext>
        </section>

        {/* Create Todo Modal */}
        <Dialog open={todoOpen} onOpenChange={setTodoOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>สร้าง Todo ใหม่</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateTodo} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input required value={newTodoTitle} onChange={e => setNewTodoTitle(e.target.value)} placeholder="What needs to be done?" />
              </div>
              <div className="space-y-2">
                <Label>Due Date (Optional)</Label>
                <Input type="date" value={newTodoDate} onChange={e => setNewTodoDate(e.target.value)} />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setTodoOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={!newTodoTitle}>Create</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

      </div>
    </div>
  );
}
