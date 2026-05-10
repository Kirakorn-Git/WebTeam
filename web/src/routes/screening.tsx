import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/mock/PageHeader";
import { Brain, CheckCircle2, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/screening")({
  head: () => ({ meta: [{ title: "AI Screening — Botnoi Academy" }] }),
  component: Screening,
});

const candidates = [
  { name: "วราภรณ์ แสนดี", track: "AI", score: 92, reason: "ประสบการณ์ NLP / chatbot ตรงสาย, GPA สูง", status: "strong" },
  { name: "ธนา ใจกล้า", track: "Data", score: 81, reason: "เคยทำ dashboard และ SQL คล่อง", status: "strong" },
  { name: "ปริม ใสสะอาด", track: "Design", score: 74, reason: "Portfolio Figma แน่น แต่ขาด research", status: "ok" },
  { name: "นพดล มั่นคง", track: "AI", score: 58, reason: "พื้นฐาน Python ยังน้อย ไม่มีโปรเจกต์ ML", status: "weak" },
  { name: "อรยา รุ่งเรือง", track: "Data", score: 88, reason: "Statistics + Python notebook ครบ", status: "strong" },
];

const colorMap = {
  strong: "text-success bg-success/10",
  ok: "text-warning bg-warning/10",
  weak: "text-destructive bg-destructive/10",
} as const;

function Screening() {
  return (
    <div>
      <div className="mx-auto max-w-7xl px-6 pb-16">
        <div className="overflow-hidden rounded-2xl border border-border bg-card" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="flex items-center gap-2 border-b border-border bg-secondary/40 px-6 py-3 text-sm">
            <Brain className="h-4 w-4 text-primary" />
            <span className="font-medium text-foreground">AI Engine v2.3</span>
            <span className="text-muted-foreground">· วิเคราะห์ {candidates.length} ใบสมัคร</span>
          </div>
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr className="border-b border-border">
                <th className="px-6 py-3 font-medium">ชื่อ</th>
                <th className="px-6 py-3 font-medium">สายงาน</th>
                <th className="px-6 py-3 font-medium">Score</th>
                <th className="px-6 py-3 font-medium">เหตุผลจาก AI</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((c) => (
                <tr key={c.name} className="border-b border-border last:border-0 hover:bg-secondary/30">
                  <td className="px-6 py-4 font-medium text-foreground">{c.name}</td>
                  <td className="px-6 py-4"><span className="rounded bg-secondary px-2 py-0.5 text-xs">{c.track}</span></td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-32 overflow-hidden rounded-full bg-secondary">
                        <div className="h-full rounded-full" style={{ width: `${c.score}%`, background: "var(--gradient-hero)" }} />
                      </div>
                      <span className="font-semibold text-foreground">{c.score}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{c.reason}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${colorMap[c.status as keyof typeof colorMap]}`}>
                      {c.status === "weak" ? <AlertTriangle className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
                      {c.status === "strong" ? "เหมาะสมมาก" : c.status === "ok" ? "พอผ่าน" : "ยังไม่พร้อม"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}