import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/mock/PageHeader";
import { Button } from "@/components/ui/button";
import { Plus, MessageSquare, Paperclip } from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Kanban — Botnoi Academy" }] }),
  component: Dashboard,
});

type Card = { title: string; tag: string; priority: string; due?: string; comments?: number; files?: number };
const columns: { name: string; color: string; count: number; cards: Card[] }[] = [
  {
    name: "Todo", color: "bg-muted-foreground", count: 3,
    cards: [
      { title: "อ่าน documentation Botnoi Voice API", tag: "Onboarding", priority: "low", due: "พรุ่งนี้" },
      { title: "ตั้งค่า dev environment + repo", tag: "Setup", priority: "med" },
      { title: "นัด 1:1 กับ mentor พั้นช์", tag: "Meeting", priority: "low", due: "ศุกร์" },
    ],
  },
  {
    name: "Doing", color: "bg-primary", count: 2,
    cards: [
      { title: "สร้าง intent classifier สำหรับ chatbot ลูกค้า", tag: "AI", priority: "high", due: "8 พ.ค.", comments: 3, files: 2 },
      { title: "เก็บ dataset จาก customer log", tag: "Data", priority: "med", comments: 1 },
    ],
  },
  {
    name: "Review", color: "bg-warning", count: 1,
    cards: [
      { title: "Prototype หน้า admin v1", tag: "Design", priority: "med", comments: 5 },
    ],
  },
  {
    name: "Done", color: "bg-success", count: 4,
    cards: [
      { title: "Setup project repo + CI", tag: "Setup", priority: "low" },
      { title: "อ่าน paper Whisper + report", tag: "Research", priority: "med" },
    ],
  },
];

const priorityColor = {
  high: "bg-destructive/10 text-destructive",
  med: "bg-warning/10 text-warning",
  low: "bg-success/10 text-success",
} as const;

function Dashboard() {
  return (
    <div>
      <div className="mx-auto max-w-7xl px-6 pb-16">
        <div className="grid gap-4 md:grid-cols-4">
          {columns.map((col) => (
            <div key={col.name} className="rounded-2xl border border-border bg-secondary/30 p-3">
              <div className="mb-3 flex items-center gap-2 px-2">
                <span className={`h-2 w-2 rounded-full ${col.color}`} />
                <span className="text-sm font-semibold text-foreground">{col.name}</span>
                <span className="rounded bg-secondary px-1.5 text-xs text-muted-foreground">{col.count}</span>
              </div>
              <div className="space-y-2">
                {col.cards.map((card) => (
                  <div key={card.title} className="cursor-grab rounded-xl border border-border bg-card p-3 transition-shadow hover:shadow-md">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">{card.tag}</span>
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${priorityColor[card.priority as keyof typeof priorityColor]}`}>
                        {card.priority}
                      </span>
                    </div>
                    <div className="mt-2 text-sm font-medium text-foreground">{card.title}</div>
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{card.due ?? ""}</span>
                      <div className="flex gap-2">
                        {card.comments && <span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" />{card.comments}</span>}
                        {card.files && <span className="flex items-center gap-1"><Paperclip className="h-3 w-3" />{card.files}</span>}
                      </div>
                    </div>
                  </div>
                ))}
                <button className="w-full rounded-xl border border-dashed border-border py-2 text-xs text-muted-foreground hover:bg-secondary">
                  + เพิ่ม
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}