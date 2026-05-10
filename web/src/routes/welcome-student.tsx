import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { GraduationCap, ArrowRight, MessageSquare, Sparkles, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/welcome-student")({
  head: () => ({ meta: [{ title: "Welcome Student — Botnoi Academy" }] }),
  component: WelcomeStudentPage,
});

function WelcomeStudentPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-6 py-12">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] h-[40%] w-[40%] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-[10%] -right-[10%] h-[40%] w-[40%] rounded-full bg-primary/5 blur-3xl" />
      </div>

      <Card className="w-full max-w-2xl overflow-hidden rounded-[2.5rem] border-2 shadow-2xl animate-in fade-in zoom-in duration-500">
        <div className="h-2 w-full" style={{ background: "var(--gradient-hero)" }} />
        <CardHeader className="pb-4 pt-10 text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl text-primary-foreground shadow-xl transition-transform hover:scale-110" style={{ background: "var(--gradient-hero)" }}>
            <MessageSquare className="h-10 w-10" />
          </div>
          <CardTitle className="text-3xl font-black tracking-tight md:text-4xl">
            ข้อความจาก <span className="text-primary">Botnoi Academy</span>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-8 px-10 py-6">
          <div className="rounded-3xl bg-secondary/30 p-8 border border-border/50 relative">
            <div className="absolute -top-3 -left-3 h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-lg">
              <Sparkles className="h-4 w-4" />
            </div>
            <p className="text-lg leading-relaxed text-foreground/90 font-medium italic">
              "ยินดีต้อนรับเข้าสู่ครอบครัว Botnoi! เราดีใจมากที่คุณเลือกเริ่มต้นเส้นทางอาชีพกับเรา 
              โปรแกรมฝึกงานของเราไม่ได้เป็นเพียงการทำงาน แต่คือการสร้างสรรค์นวัตกรรมร่วมกัน 
              กรุณากรอกข้อมูลการสมัครของคุณในขั้นตอนถัดไป เพื่อให้เราได้รู้จักคุณมากขึ้น"
            </p>
            <div className="mt-4 flex items-center gap-3 text-sm font-bold text-primary">
              <div className="h-8 w-8 rounded-full overflow-hidden border-2 border-primary/20">
                <div className="h-full w-full bg-primary/10 grid place-items-center">B</div>
              </div>
              <span>Botnoi Recruitment Team</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-2xl border border-border p-4 bg-background/50">
              <div className="mt-1 rounded-full bg-green-500/10 p-1">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              </div>
              <div>
                <h4 className="text-sm font-bold">ขั้นตอนการสมัคร</h4>
                <p className="text-xs text-muted-foreground">ใช้เวลาประมาณ 5-10 นาทีในการกรอกข้อมูล</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-border p-4 bg-background/50">
              <div className="mt-1 rounded-full bg-primary/10 p-1">
                <GraduationCap className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h4 className="text-sm font-bold">เตรียมข้อมูล</h4>
                <p className="text-xs text-muted-foreground">รูปถ่าย, ประวัติการศึกษา และ Portfolio (ถ้ามี)</p>
              </div>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-4 px-10 pb-12 pt-4">
          <Button 
            size="lg" 
            className="w-full rounded-2xl py-8 text-lg font-bold shadow-xl hover:scale-[1.02] transition-all" 
            style={{ background: "var(--gradient-hero)" }}
            onClick={() => navigate({ to: "/apply" })}
          >
            ไปที่หน้าสมัครฝึกงาน
            <ArrowRight className="ml-2 h-6 w-6" />
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            หากคุณต้องการเปลี่ยนบทบาท สามารถกลับไปที่ <Link to="/role-select" className="text-primary underline hover:text-primary/80">หน้าเลือกสถานะ</Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
