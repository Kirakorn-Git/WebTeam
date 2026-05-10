import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { 
  Loader2, 
  MapPin, 
  Mail, 
  Phone, 
  Github, 
  Linkedin, 
  Globe, 
  GraduationCap, 
  Sparkles, 
  TrendingUp, 
  Target, 
  Briefcase,
  ArrowLeft,
  CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/tn/$userId")({
  head: () => ({ meta: [{ title: "Talent Profile — Botnoi Academy" }] }),
  component: TNProfile,
});

async function fetchTNProfile(userId: string) {
  // Fetch from applications table where TN information is stored
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("Error fetching TN profile:", error);
    return null;
  }
  return data;
}

function TNProfile() {
  const { userId } = useParams({ from: "/tn/$userId" });

  const { data: tn, isLoading } = useQuery({
    queryKey: ["tn-profile", userId],
    queryFn: () => fetchTNProfile(userId),
  });

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!tn) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 text-center px-6">
        <div className="rounded-full bg-secondary p-6">
          <GraduationCap className="h-12 w-12 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-bold">ไม่พบข้อมูลนักศึกษา</h2>
        <p className="text-muted-foreground">นักศึกษาคนนี้อาจยังไม่ได้กรอกข้อมูลหรือลบข้อมูลไปแล้ว</p>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/jobs">กลับหน้าหลัก</Link>
        </Button>
      </div>
    );
  }

  const skills = tn.skills ? tn.skills.split(",").map((s: string) => s.trim()).filter(Boolean) : [];

  return (
    <div className="bg-secondary/5 min-h-screen pb-20">
      <div className="mx-auto max-w-5xl px-6 py-8">
        <nav className="mb-8">
          <Button variant="ghost" asChild className="pl-0 hover:bg-transparent hover:text-primary">
            <Link to="/jobs">
              <ArrowLeft className="mr-2 h-4 w-4" /> กลับสู่หน้ารวมนักศึกษา
            </Link>
          </Button>
        </nav>

        <div className="grid gap-10 md:grid-cols-[300px_1fr]">
          {/* Sidebar Info */}
          <aside className="space-y-6">
            <div className="rounded-[2rem] bg-white p-8 shadow-sm border border-border text-center flex flex-col items-center">
              <div className="relative mb-6 h-40 w-40 overflow-hidden rounded-full border-4 border-primary/10 shadow-lg">
                {tn.photo_url ? (
                  <img src={tn.photo_url} alt={tn.full_name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-primary text-5xl font-bold text-white">
                    {tn.full_name?.[0] || "?"}
                  </div>
                )}
                {tn.status === "approved" && (
                  <div className="absolute bottom-2 right-2 rounded-full bg-white p-1">
                    <CheckCircle2 className="h-6 w-6 text-green-500" />
                  </div>
                )}
              </div>
              
              <h1 className="text-2xl font-black text-foreground">{tn.full_name}</h1>
              <div className="mt-2 inline-flex rounded-xl bg-primary/10 px-4 py-1 text-sm font-bold text-primary">
                {tn.track_label || "Botnoi Trainee"}
              </div>

              <div className="mt-8 flex w-full flex-col gap-4 text-left">
                {tn.email && (
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-secondary">
                      <Mail className="h-4 w-4" />
                    </div>
                    <span className="truncate">{tn.email}</span>
                  </div>
                )}
                {tn.phone && (
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-secondary">
                      <Phone className="h-4 w-4" />
                    </div>
                    <span>{tn.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-secondary">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <span>Bangkok, Thailand</span>
                </div>
              </div>

              <div className="mt-8 flex w-full justify-center gap-3 border-t border-border pt-8">
                {tn.links?.github && (
                  <a href={tn.links.github} target="_blank" rel="noreferrer" className="grid h-10 w-10 place-items-center rounded-xl bg-secondary transition-colors hover:bg-foreground hover:text-white">
                    <Github className="h-5 w-5" />
                  </a>
                )}
                {tn.links?.linkedin && (
                  <a href={tn.links.linkedin} target="_blank" rel="noreferrer" className="grid h-10 w-10 place-items-center rounded-xl bg-secondary transition-colors hover:bg-blue-600 hover:text-white">
                    <Linkedin className="h-5 w-5" />
                  </a>
                )}
                {tn.links?.portfolio && (
                  <a href={tn.links.portfolio} target="_blank" rel="noreferrer" className="grid h-10 w-10 place-items-center rounded-xl bg-secondary transition-colors hover:bg-primary hover:text-white">
                    <Globe className="h-5 w-5" />
                  </a>
                )}
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="space-y-6">
            <div className="rounded-[2rem] bg-white p-8 shadow-sm border border-border">
              <h3 className="mb-6 flex items-center gap-2 text-xl font-black">
                <Sparkles className="h-5 w-5 text-primary" /> About Me
              </h3>
              <p className="whitespace-pre-wrap text-muted-foreground leading-relaxed">
                {tn.summary || "ยังไม่มีข้อมูลแนะนำตัว"}
              </p>
            </div>

            <div className="rounded-[2rem] bg-white p-8 shadow-sm border border-border">
              <h3 className="mb-6 flex items-center gap-2 text-xl font-black">
                <TrendingUp className="h-5 w-5 text-primary" /> Skills & Expertise
              </h3>
              {skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {skills.map((s: string, i: number) => (
                    <span 
                      key={i} 
                      className="rounded-xl bg-secondary/50 px-4 py-2 text-sm font-bold border border-border"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">ยังไม่มีข้อมูลทักษะ</p>
              )}
            </div>

            <div className="rounded-[2rem] bg-white p-8 shadow-sm border border-border">
              <h3 className="mb-6 flex items-center gap-2 text-xl font-black">
                <GraduationCap className="h-5 w-5 text-primary" /> Education
              </h3>
              {tn.educations && tn.educations.length > 0 ? (
                <div className="space-y-6">
                  {tn.educations.map((edu: any, i: number) => (
                    <div key={i} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="h-3 w-3 rounded-full bg-primary mt-1.5" />
                        {i !== tn.educations.length - 1 && <div className="w-px h-full bg-border my-1" />}
                      </div>
                      <div className="pb-4">
                        <h4 className="text-lg font-bold text-foreground">{edu.school}</h4>
                        <p className="font-medium text-primary">{edu.degree}</p>
                        <p className="text-sm text-muted-foreground mt-1">{edu.year} • GPA {edu.gpa}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">ยังไม่มีข้อมูลการศึกษา</p>
              )}
            </div>

            <div className="rounded-[2rem] bg-white p-8 shadow-sm border border-border">
              <h3 className="mb-6 flex items-center gap-2 text-xl font-black">
                <Briefcase className="h-5 w-5 text-primary" /> Experience
              </h3>
              {tn.experiences && tn.experiences.length > 0 ? (
                <div className="space-y-6">
                  {tn.experiences.map((exp: any, i: number) => (
                    <div key={i} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="h-3 w-3 rounded-full bg-primary mt-1.5" />
                        {i !== tn.experiences.length - 1 && <div className="w-px h-full bg-border my-1" />}
                      </div>
                      <div className="pb-4">
                        <h4 className="text-lg font-bold text-foreground">{exp.role}</h4>
                        <p className="font-medium text-primary">{exp.org}</p>
                        <p className="text-sm text-muted-foreground mb-2">{exp.period}</p>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{exp.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">ยังไม่มีข้อมูลประสบการณ์ทำงาน</p>
              )}
            </div>
            
            <div className="rounded-[2rem] bg-white p-8 shadow-sm border border-border">
              <h3 className="mb-6 flex items-center gap-2 text-xl font-black">
                <Target className="h-5 w-5 text-primary" /> Scores
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col items-center justify-center p-6 bg-secondary/10 rounded-2xl">
                  <div className="text-4xl font-black text-primary">{tn.score || 0}</div>
                  <div className="text-sm font-bold text-muted-foreground mt-2 uppercase tracking-widest">AI Score</div>
                </div>
                <div className="flex flex-col items-center justify-center p-6 bg-amber-50 rounded-2xl">
                  <div className="text-4xl font-black text-amber-500">{tn.quiz_score || 0}<span className="text-xl text-amber-500/50">/11</span></div>
                  <div className="text-sm font-bold text-amber-600/80 mt-2 uppercase tracking-widest">Quiz Score</div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
