import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/mock/PageHeader";
import { Hash, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/community")({
  head: () => ({ meta: [{ title: "Community — Botnoi Academy" }] }),
  component: Community,
});

const channels = [
  { name: "general", count: 128, active: false },
  { name: "ai-ml", count: 64, active: true },
  { name: "data-analytics", count: 47 },
  { name: "design", count: 32 },
  { name: "career", count: 89 },
  { name: "random", count: 51 },
];

const messages = [
  { user: "พั้นช์", role: "Mentor", text: "สวัสดีทีม AI! สัปดาห์นี้เรามี workshop เรื่อง LLM fine-tuning นะครับ", time: "10:24", color: "bg-amber-500" },
  { user: "วราภรณ์", role: "TN03", text: "สนใจมากครับ ลงทะเบียนได้จากที่ไหนครับ?", time: "10:26", color: "bg-blue-500" },
  { user: "พั้นช์", role: "Mentor", text: "ลิงก์อยู่ใน #general เลยครับ จำกัด 20 ที่นั่ง", time: "10:27", color: "bg-amber-500" },
  { user: "ธนา", role: "TN05", text: "เพิ่งลอง LoRA กับ Llama 3 มาแชร์ผล benchmark ใน thread ด้านล่างนะครับ 🚀", time: "10:31", color: "bg-emerald-500" },
  { user: "อรยา", role: "TN02", text: "เจ๋งมาก! ขอ notebook ดูได้ไหม", time: "10:33", color: "bg-pink-500" },
];

function Community() {
  return (
    <div>
      <div className="mx-auto grid max-w-7xl gap-4 px-6 pb-16 md:grid-cols-[220px_1fr]">
        <aside className="rounded-2xl border border-border bg-card p-3" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Channels</div>
          <div className="space-y-0.5">
            {channels.map((c) => (
              <button key={c.name} className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm ${c.active ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:bg-secondary"}`}>
                <Hash className="h-4 w-4" />
                <span className="flex-1 text-left">{c.name}</span>
                <span className="text-xs">{c.count}</span>
              </button>
            ))}
          </div>
        </aside>
        <section className="flex flex-col rounded-2xl border border-border bg-card" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="border-b border-border px-6 py-3">
            <div className="flex items-center gap-2 font-semibold text-foreground"><Hash className="h-4 w-4" />ai-ml</div>
            <div className="text-xs text-muted-foreground">ห้องสำหรับสาย AI / ML · 64 สมาชิก</div>
          </div>
          <div className="space-y-5 p-6">
            {messages.map((m, i) => (
              <div key={i} className="flex gap-3">
                <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${m.color} text-sm font-semibold text-white`}>
                  {m.user[0]}
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="font-semibold text-foreground">{m.user}</span>
                    <span className="rounded bg-secondary px-1.5 text-[10px] text-muted-foreground">{m.role}</span>
                    <span className="text-xs text-muted-foreground">{m.time}</span>
                  </div>
                  <p className="mt-0.5 text-sm text-foreground">{m.text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-border p-3">
            <div className="flex gap-2">
              <Input placeholder="ส่งข้อความใน #ai-ml" />
              <Button size="icon" style={{ background: "var(--gradient-hero)" }}><Send className="h-4 w-4" /></Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}