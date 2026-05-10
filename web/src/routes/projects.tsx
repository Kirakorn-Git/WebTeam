import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/mock/PageHeader";
import { Calendar, Users, MessageCircle } from "lucide-react";

export const Route = createFileRoute("/projects")({
  head: () => ({ meta: [{ title: "Projects — Botnoi Academy" }] }),
  component: Projects,
});

const projects = [
  {
    name: "Customer Support Chatbot v2", track: "AI", progress: 72, members: 4,
    mentor: "พั้นช์", deadline: "20 พ.ค.", comment: "เริ่มเทรน intent ใหม่ได้ดีมาก ลองเพิ่ม fallback flow ด้วย",
  },
  {
    name: "Voice Analytics Dashboard", track: "Data", progress: 45, members: 3,
    mentor: "ข้าวโอ๊ต", deadline: "1 มิ.ย.", comment: "อย่าลืม normalize timezone ก่อน aggregate",
  },
  {
    name: "Botnoi Academy Landing Redesign", track: "Design", progress: 90, members: 2,
    mentor: "แก้ม", deadline: "10 พ.ค.", comment: "เกือบเสร็จแล้ว เหลือ responsive mobile",
  },
];

function Projects() {
  return (
    <div>
      <div className="mx-auto grid max-w-7xl gap-5 px-6 pb-16 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <div key={p.name} className="rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-1" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-start justify-between">
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">{p.track}</span>
              <span className="text-xs text-muted-foreground">{p.progress}%</span>
            </div>
            <h3 className="mt-3 text-lg font-semibold text-foreground">{p.name}</h3>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full" style={{ width: `${p.progress}%`, background: "var(--gradient-hero)" }} />
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Users className="h-3 w-3" />{p.members} คน</span>
              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{p.deadline}</span>
              <span>Mentor: <span className="text-foreground">{p.mentor}</span></span>
            </div>
            <div className="mt-4 flex gap-2 rounded-lg bg-secondary/50 p-3 text-sm">
              <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <p className="text-muted-foreground">"{p.comment}"</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}