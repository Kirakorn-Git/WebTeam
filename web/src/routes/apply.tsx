import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { User, Phone, Mail, GraduationCap, Sparkles, FileText, Loader2, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export const Route = createFileRoute("/apply")({
  head: () => ({ meta: [{ title: "Apply for TN — Botnoi Academy" }] }),
  component: Apply,
});

function Apply() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  
  // Form State
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [about, setAbout] = useState("");
  const [skills, setSkills] = useState("");
  const [education, setEducation] = useState({ institution: "", degree: "", year: "" });
  
  useEffect(() => {
    async function init() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          navigate({ to: "/login" });
          return;
        }
        
        // Ensure role is tn
        const role = localStorage.getItem(`user_role_${user.id}`) || user.user_metadata?.role;
        if (role !== "tn") {
          toast.error("Only Trainees (TN) can access the application.");
          navigate({ to: "/profile" });
          return;
        }

        // Pre-fill email and name
        setEmail(user.email || "");
        setFullName(user.user_metadata?.full_name || "");

        // Check if already applied
        const { data: app } = await supabase
          .from("applications")
          .select("status")
          .eq("uid", user.id)
          .maybeSingle();
          
        if (app) {
          toast.info("You have already submitted an application.");
          navigate({ to: "/profile" });
        }
      } catch (err) {
        console.error("Init apply error:", err);
      } finally {
        setInitializing(false);
      }
    }
    init();
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const skillsArray = skills.split(",").map(s => s.trim()).filter(Boolean);

      const { error } = await supabase.from("applications").insert({
        uid: user.id,
        full_name: fullName,
        phone,
        about,
        skills: skillsArray,
        education,
        status: "pending",
        ai_score: null, // to be populated later or via DB triggers if any
        quiz_score: null,
      });

      if (error) throw error;
      
      toast.success("Application saved. Let's take the quiz!");
      navigate({ to: "/quiz" });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to submit application");
    } finally {
      setLoading(false);
    }
  };

  if (initializing) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="text-center mb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl mb-4">
          Trainee Application
        </h1>
        <p className="text-lg text-muted-foreground">
          Tell us about yourself to start your journey.
        </p>
      </div>

      <div className="rounded-3xl border-2 border-border bg-card p-8 shadow-xl animate-in fade-in slide-in-from-bottom-8 duration-700">
        <form className="grid gap-8" onSubmit={submit}>
          
          <Section icon={<User className="h-4 w-4" />} title="Personal Information">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label>Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input required className="pl-9 rounded-xl" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input disabled className="pl-9 rounded-xl bg-secondary/50" value={email} />
                </div>
              </div>
              <div className="grid gap-2 md:col-span-2">
                <Label>Phone</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input className="pl-9 rounded-xl" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>
            </div>
            <div className="grid gap-2">
              <Label>About Me</Label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Textarea 
                  required 
                  rows={4} 
                  className="pl-9 rounded-xl" 
                  placeholder="Tell us about your background and goals..."
                  value={about} 
                  onChange={(e) => setAbout(e.target.value)} 
                />
              </div>
            </div>
          </Section>

          <Section icon={<GraduationCap className="h-4 w-4" />} title="Education">
            <div className="grid gap-3 rounded-2xl border-2 border-border bg-secondary/30 p-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label className="text-xs font-semibold uppercase">Institution</Label>
                  <Input 
                    required 
                    className="rounded-xl bg-background" 
                    placeholder="University Name"
                    value={education.institution} 
                    onChange={(e) => setEducation({ ...education, institution: e.target.value })} 
                  />
                </div>
                <div className="grid gap-2">
                  <Label className="text-xs font-semibold uppercase">Degree / Major</Label>
                  <Input 
                    required 
                    className="rounded-xl bg-background" 
                    placeholder="e.g. Computer Science"
                    value={education.degree} 
                    onChange={(e) => setEducation({ ...education, degree: e.target.value })} 
                  />
                </div>
                <div className="grid gap-2 md:col-span-2">
                  <Label className="text-xs font-semibold uppercase">Graduation Year</Label>
                  <Input 
                    required 
                    className="rounded-xl bg-background" 
                    placeholder="e.g. 2025"
                    value={education.year} 
                    onChange={(e) => setEducation({ ...education, year: e.target.value })} 
                  />
                </div>
              </div>
            </div>
          </Section>

          <Section icon={<Sparkles className="h-4 w-4" />} title="Skills">
            <div className="grid gap-2">
              <Label>Comma-separated list</Label>
              <Textarea 
                rows={2} 
                className="rounded-xl" 
                placeholder="React, Node.js, Python, Figma..."
                value={skills} 
                onChange={(e) => setSkills(e.target.value)} 
              />
              <div className="flex flex-wrap gap-2 pt-2">
                {skills.split(",").map((s) => s.trim()).filter(Boolean).map((s, i) => (
                  <span key={i} className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </Section>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 border-t-2 border-border pt-6 mt-2">
            <Button type="button" variant="outline" className="rounded-xl border-2" onClick={() => navigate({ to: "/" })} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" className="rounded-xl shadow-lg hover:scale-[1.02] transition-all" disabled={loading} style={{ background: "var(--gradient-hero)" }}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Continue to Quiz
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Section({ icon, title, action, children }: { icon: React.ReactNode; title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="grid gap-5">
      <div className="flex items-center justify-between border-b-2 border-border pb-3">
        <div className="flex items-center gap-3 text-base font-bold tracking-tight text-foreground">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary/10 text-primary">
            {icon}
          </span>
          {title}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
