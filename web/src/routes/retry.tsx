import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/mock/PageHeader";
import { PlayCircle, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/retry")({
  head: () => ({ meta: [{ title: "หน้าแก้ตัว — Botnoi Academy" }] }),
  component: Retry,
});

const lessons = [
  { title: "พื้นฐาน Unsupervised Learning", duration: "8:24" },
  { title: "K-Means Clustering ทีละขั้น", duration: "12:10" },
  { title: "เลือก algorithm ให้เหมาะกับ task", duration: "6:45" },
];

function Retry() {
  return (
    <div>
      <div className="mx-auto grid max-w-6xl gap-6 px-6 pb-16 lg:grid-cols-[2fr_1fr]">
        <div className="overflow-hidden rounded-2xl border border-border bg-card" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="relative grid aspect-video place-items-center bg-gradient-to-br from-primary to-primary-glow">
            <PlayCircle className="h-20 w-20 text-white/90" />
            <span className="absolute bottom-3 right-3 rounded bg-black/50 px-2 py-1 text-xs text-white">12:10</span>
          </div>
          <div className="p-6">
            <h2 className="text-xl font-semibold text-foreground">K-Means Clustering ทีละขั้น</h2>
            <p className="mt-1 text-sm text-muted-foreground">บทเรียนแนะนำสำหรับข้อที่คุณตอบผิด</p>
            <div className="mt-5 flex gap-2">
              <Button asChild style={{ background: "var(--gradient-hero)" }}>
                <Link to="/quiz"><RotateCcw className="mr-1 h-4 w-4" /> กลับไปทำแบบทดสอบ</Link>
              </Button>
              <Button variant="outline">บันทึกไว้ดูทีหลัง</Button>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4" style={{ boxShadow: "var(--shadow-card)" }}>
          <h3 className="mb-3 px-2 font-semibold text-foreground">บทเรียนที่เกี่ยวข้อง</h3>
          <div className="space-y-1">
            {lessons.map((l) => (
              <div key={l.title} className="flex items-center gap-3 rounded-lg p-2 hover:bg-secondary">
                <div className="grid h-10 w-10 place-items-center rounded-md bg-primary/10 text-primary">
                  <PlayCircle className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-foreground">{l.title}</div>
                  <div className="text-xs text-muted-foreground">{l.duration}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}