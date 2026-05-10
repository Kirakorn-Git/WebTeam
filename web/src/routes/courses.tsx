import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/mock/PageHeader";
import { PlayCircle, Clock, BookOpen } from "lucide-react";

export const Route = createFileRoute("/courses")({
  head: () => ({ meta: [{ title: "Courses — Botnoi Academy" }] }),
  component: Courses,
});

const courses = [
  { title: "Generative AI พื้นฐาน", lessons: 24, duration: "6 ชม.", progress: 80, level: "Intermediate" },
  { title: "Prompt Engineering for Production", lessons: 12, duration: "3 ชม.", progress: 100, level: "Advanced" },
  { title: "SQL for Data Analyst", lessons: 18, duration: "5 ชม.", progress: 30, level: "Beginner" },
  { title: "Figma Auto Layout Mastery", lessons: 9, duration: "2 ชม.", progress: 0, level: "Beginner" },
  { title: "Building LLM Agents", lessons: 16, duration: "4 ชม.", progress: 55, level: "Advanced" },
  { title: "Storytelling with Data", lessons: 10, duration: "3 ชม.", progress: 0, level: "Intermediate" },
];

function Courses() {
  return (
    <div>
      <div className="mx-auto grid max-w-7xl gap-5 px-6 pb-16 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <div key={c.title} className="group overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="relative grid aspect-video place-items-center bg-gradient-to-br from-primary to-primary-glow">
              <PlayCircle className="h-12 w-12 text-white/90 transition-transform group-hover:scale-110" />
              <span className="absolute right-3 top-3 rounded bg-black/40 px-2 py-0.5 text-[10px] font-medium text-white">{c.level}</span>
            </div>
            <div className="p-5">
              <h3 className="font-semibold text-foreground">{c.title}</h3>
              <div className="mt-2 flex gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" />{c.lessons} บท</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{c.duration}</span>
              </div>
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-muted-foreground">{c.progress === 100 ? "เรียนจบ" : "ความคืบหน้า"}</span>
                  <span className="font-medium text-foreground">{c.progress}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                  <div className={`h-full rounded-full ${c.progress === 100 ? "bg-success" : ""}`} style={c.progress < 100 ? { width: `${c.progress}%`, background: "var(--gradient-hero)" } : { width: "100%" }} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}