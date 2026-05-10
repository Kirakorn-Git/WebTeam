import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Sparkles,
  Users,
  Trophy,
  Briefcase,
  GraduationCap,
  Brain,
  Kanban,
  Home,
  Building2,
  Clock,
  Mail,
  MapPin,
  CheckCircle2,
  Quote,
  Calendar,
  School,
  Globe,
  Eye,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
});

const stats = [
  { value: "1,023", label: "นักศึกษาฝึกงานทั้งหมด", icon: GraduationCap },
  { value: "78", label: "สถาบันการศึกษา", icon: School },
  { value: "9", label: "ประเทศทั่วโลก", icon: Globe },
  { value: "810", label: "ผู้เข้าชมเว็บไซต์", icon: Eye },
];

const positions = [
  "AI Researcher & Development",
  "AI NLP",
  "Data Science",
  "AI Agent Builder",
  "UX/UI Designer",
  "Graphic Design",
  "Marketing",
  "DevOps",
  "Frontend Developer",
  "Backend Developer",
  "Mobile Developer",
  "Tester",
  "3D Developer",
  "Business & Operation Support",
  "บัญชี",
];

const formats = [
  { icon: Home, title: "Work From Home", desc: "ฝึกงาน Online 100% จากที่ไหนก็ได้ทั่วประเทศ" },
  { icon: Building2, title: "เข้าออฟฟิศ (ไม่บังคับ)", desc: "สำหรับน้องที่อยู่ กทม. เข้าทำงานที่ออฟฟิศอโศกได้ตามสะดวก" },
  { icon: Clock, title: "ระยะเวลา", desc: "ขั้นต่ำ 2 เดือน ขยายได้ตามความต้องการ" },
];

const eligibility = [
  "นักศึกษาฝึกงานและสหกิจศึกษา (ป.ตรี / ป.โท)",
  "นักเรียนระดับมัธยมศึกษา และผู้ที่สำเร็จการศึกษาแล้ว",
  "ชาวไทยและต่างชาติ",
  "ไม่จำกัดว่าต้องฝึกตามหลักสูตรหรือสมัครใจ",
];

const steps = [
  { n: "1", title: "เลือกตำแหน่ง", desc: "ที่เหมาะกับตัวเอง" },
  { n: "2", title: "เตรียม Resume", desc: "และ Portfolio หากมี" },
  { n: "3", title: "ส่งเมล", desc: "trainee@botnoigroup.com" },
  { n: "4", title: "กรอก Form", desc: "เพิ่มเติมที่ระบบส่งให้" },
  { n: "5", title: "รอผล", desc: "ประมาณ 2–3 สัปดาห์" },
];

const lifeItems = [
  { icon: "🏆", title: "งานพิเศษ & อีเวนต์", desc: "Hackathon, AI Workshop, Company Showcase และงานเทคต่าง ๆ" },
  { icon: "👥", title: "สโมสรนักศึกษาบอทน้อย", desc: "ชุมชนน้อง ๆ ทุกรุ่น จัดกิจกรรม แชร์ความรู้ ข้ามสถาบัน" },
  { icon: "🎮", title: "กิจกรรมร่วมกัน", desc: "เกม, Quiz, Sharing Session, Friday Chill ทุกสัปดาห์" },
  { icon: "📁", title: "ผลงานจริงใส่ Portfolio", desc: "ทุกตำแหน่งได้ทำโปรเจกต์จริง" },
];

const testimonials = [
  { name: "ภวรัญชน์ จินตมุทธา", role: "UX/UI · มศว", quote: "ได้รู้เคล็ดลับการใช้ Figma ที่ไม่เคยรู้ ประสบการณ์ Hackathon และการเทสบอต" },
  { name: "พัทธนันท์ ปราณีรัชต์เลิศ", role: "AI Agent · จุฬาฯ", quote: "สนุกดี ได้เรียนรู้สิ่งใหม่ WFH ไม่เสียเวลาเดินทาง" },
  { name: "พชร จันทะนูศร", role: "Data Science · KMITL", quote: "เปิดโลกด้านการนำข้อมูลไปใช้ในธุรกิจจริง เห็นมุมมองใหม่ ๆ ในสายอาชีพ" },
  { name: "วีรเดช แตงอ่อน", role: "AI R&D · ม.บูรพา", quote: "พี่ ๆ เชื่อใจให้ลงมือทำโปรเจกต์ใหญ่ ได้ลองใช้ AI โมเดลใหม่ ๆ อย่างเต็มที่" },
];

function Index() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-soft)" }} />
        <div className="absolute -top-40 right-0 -z-10 h-[500px] w-[500px] rounded-full opacity-30 blur-3xl" style={{ background: "var(--gradient-hero)" }} />
        <div className="mx-auto max-w-7xl px-6 py-20 md:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
              <Sparkles className="h-3.5 w-3.5" /> BOTNOI Academy · โปรแกรมฝึกงาน
            </span>
            <h1 className="mt-5 text-5xl font-bold leading-tight tracking-tight text-foreground md:text-6xl">
              ก้าวออกจาก <span className="bg-clip-text text-transparent" style={{ backgroundImage: "var(--gradient-hero)" }}>ตำรา</span>
              <br />สู่โลกการทำงานจริง
            </h1>
            <p className="mt-5 text-lg text-muted-foreground">
              พื้นที่แห่งการเรียนรู้สำหรับคนรุ่นใหม่ ผ่าน <strong className="text-foreground">Project-based Learning</strong> —
              ยืดหยุ่นทั้ง WFH 100% และ Hybrid พร้อมโอกาสได้ลงมือทำโปรเจกต์จริงกับลูกค้าชั้นนำ
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="shadow-lg" style={{ background: "var(--gradient-hero)" }}>
                <Link to="/apply">สมัครฝึกงาน <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="#positions">ดูตำแหน่งที่เปิดรับ</a>
              </Button>
            </div>
          </div>

          <div className="mt-16 grid grid-cols-2 gap-4 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-2xl border border-border bg-card p-5" style={{ boxShadow: "var(--shadow-card)" }}>
                <s.icon className="mb-2 h-5 w-5 text-primary" />
                <div className="text-3xl font-bold text-foreground">{s.value}</div>
                <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">สถิติเครือข่าย 2023 — กลางปี 2026</p>
        </div>
      </section>

      {/* Formats */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="text-3xl font-bold tracking-tight text-foreground">รูปแบบการฝึกงาน</h2>
        <p className="mt-2 text-muted-foreground">เลือกได้ตามสะดวก ไม่บังคับว่าต้องเข้าออฟฟิศ</p>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {formats.map((f) => (
            <div key={f.title} className="rounded-2xl border border-border bg-card p-6" style={{ boxShadow: "var(--shadow-card)" }}>
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-semibold text-foreground">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Positions */}
      <section id="positions" className="border-y border-border bg-secondary/30">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-foreground">ตำแหน่งที่เปิดรับ</h2>
              <p className="mt-2 text-muted-foreground">เปิดรับ 15 ตำแหน่งในรอบนี้</p>
            </div>
            <span className="rounded-full bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary">15 ตำแหน่ง</span>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {positions.map((p) => (
              <span key={p} className="rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground" style={{ boxShadow: "var(--shadow-card)" }}>
                {p}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Eligibility */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">เปิดรับใครบ้าง?</h2>
            <p className="mt-2 text-muted-foreground">
              ขอเพียงมี <strong className="text-foreground">"ความตั้งใจ"</strong> และ <strong className="text-foreground">"วินัย"</strong> เราพร้อมเติบโตไปด้วยกัน!
            </p>
          </div>
          <ul className="space-y-3">
            {eligibility.map((e) => (
              <li key={e} className="flex items-start gap-3 rounded-xl border border-border bg-card p-4" style={{ boxShadow: "var(--shadow-card)" }}>
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span className="text-foreground">{e}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Steps */}
      <section className="border-y border-border bg-secondary/30">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">ขั้นตอนการสมัคร</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-5">
            {steps.map((s) => (
              <div key={s.n} className="rounded-2xl border border-border bg-card p-5" style={{ boxShadow: "var(--shadow-card)" }}>
                <div className="grid h-10 w-10 place-items-center rounded-full text-sm font-bold text-white" style={{ background: "var(--gradient-hero)" }}>
                  {s.n}
                </div>
                <h3 className="mt-3 font-semibold text-foreground">{s.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Button asChild size="lg" style={{ background: "var(--gradient-hero)" }}>
              <Link to="/apply">เริ่มสมัครเลย <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Phases */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <h2 className="text-3xl font-bold tracking-tight text-foreground">3 Phase ของเส้นทาง Trainee</h2>
        <p className="mt-2 text-muted-foreground">ออกแบบให้ผู้เรียนเติบโตตั้งแต่วันแรก จนกลายเป็น Alumni & Mentor</p>

      </section>

      {/* Life at Botnoi */}
      <section className="border-y border-border bg-secondary/30">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">ชีวิตในบอทน้อย</h2>
          <p className="mt-2 text-muted-foreground">มากกว่าแค่ฝึกงาน</p>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {lifeItems.map((l) => (
              <div key={l.title} className="rounded-2xl border border-border bg-card p-6" style={{ boxShadow: "var(--shadow-card)" }}>
                <div className="text-3xl">{l.icon}</div>
                <h3 className="mt-3 font-semibold text-foreground">{l.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{l.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="text-3xl font-bold tracking-tight text-foreground">เสียงจาก Trainee</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {testimonials.map((t) => (
            <div key={t.name} className="rounded-2xl border border-border bg-card p-6" style={{ boxShadow: "var(--shadow-card)" }}>
              <Quote className="h-6 w-6 text-primary/40" />
              <p className="mt-3 text-foreground">"{t.quote}"</p>
              <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
                <div className="grid h-10 w-10 place-items-center rounded-full text-sm font-bold text-white" style={{ background: "var(--gradient-hero)" }}>
                  {t.name[0]}
                </div>
                <div>
                  <div className="font-semibold text-foreground">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Partnership */}
      <section className="border-y border-border bg-secondary/30">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">ความร่วมมือกับสถาบันการศึกษา</h2>
          <p className="mt-2 text-muted-foreground">สำหรับอาจารย์ เจ้าหน้าที่คณะ หรือมหาวิทยาลัยที่สนใจ</p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { icon: "📤", title: "ส่งนักศึกษาฝึกงาน / สหกิจ", desc: "รับเข้าโปรเจกต์ AI ระดับ Production" },
              { icon: "🎓", title: "จัดอบรม / Workshop", desc: "AI, NLP, Chatbot และเทคโนโลยีล่าสุด" },
              { icon: "📋", title: "วิพากย์หลักสูตร", desc: "ร่วมพัฒนาหลักสูตรให้ตรงตลาดงาน AI" },
            ].map((c) => (
              <div key={c.title} className="rounded-2xl border border-border bg-card p-6" style={{ boxShadow: "var(--shadow-card)" }}>
                <div className="text-3xl">{c.icon}</div>
                <h3 className="mt-3 font-semibold text-foreground">{c.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <section className="border-y border-border bg-secondary/30">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-14 md:grid-cols-3">
          {[
            { icon: Brain, title: "AI ช่วยคัดกรอง", desc: "วิเคราะห์ Resume ตามสายงานพร้อม score" },
            { icon: Users, title: "Mentor 1:1", desc: "feedback จริงทุกสัปดาห์ในโปรเจกต์จริง" },
            { icon: Briefcase, title: "Job Board", desc: "บริษัทเข้าถึงโปรไฟล์ TN ได้โดยตรง" },
          ].map((f) => (
            <div key={f.title} className="flex gap-4">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary">
                <f.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="mx-auto max-w-7xl px-6 py-16">
        <div className="rounded-3xl border border-border bg-card p-8 md:p-12" style={{ boxShadow: "var(--shadow-card)", background: "var(--gradient-soft)" }}>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">ติดต่อเรา</h2>
          <p className="mt-2 font-semibold text-foreground">BOTNOI Group</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <p className="text-foreground">21 อาคารอโศก, 253 ถ.อโศกมนตรี, แขวงคลองเตยเหนือ, เขตวัฒนา, กรุงเทพฯ 10110</p>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <a className="text-primary hover:underline" href="mailto:trainee@botnoigroup.com">trainee@botnoigroup.com</a>
            </div>
          </div>
          <div className="mt-8">
            <Button asChild size="lg" style={{ background: "var(--gradient-hero)" }}>
              <Link to="/apply">สมัครฝึกงานเลย <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
