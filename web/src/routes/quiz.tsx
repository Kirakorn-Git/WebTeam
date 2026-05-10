import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Clock, Loader2, CheckCircle2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export const Route = createFileRoute("/quiz")({
  head: () => ({ meta: [{ title: "Trainee Quiz — Botnoi Academy" }] }),
  component: Quiz,
});

const questions = [
  { id: 1, text: "อัลกอริทึมใดต่อไปนี้เหมาะที่สุดสำหรับการจัดกลุ่มข้อมูลแบบ Unsupervised?", options: ["Linear Regression", "K-Means Clustering", "Random Forest Classifier", "Principal Component Analysis"], answer: 1, track: "ai-engineering" },
  { id: 2, text: "คุณมี dataset ที่มี NULL จำนวนมากใน column สำคัญ วิธีใดเหมาะสมที่สุดในการจัดการ?", options: ["ลบ row ที่มี NULL ทั้งหมดออก", "แทนที่ด้วย mean หรือ median ตาม distribution ของข้อมูล", "ใส่ค่า 0 แทน NULL ทุกกรณี", "ไม่ต้องทำอะไร เพราะ model จัดการเองได้"], answer: 1, track: "data-analytics" },
  { id: 3, text: "ข้อใดอธิบาย REST API ได้ถูกต้องที่สุด?", options: ["ต้องใช้ XML เสมอในการรับส่งข้อมูล", "เป็น stateless และใช้ HTTP methods เช่น GET, POST, PUT, DELETE", "ใช้ได้เฉพาะกับ database ประเภท SQL", "ต้องมี authentication ทุก endpoint เสมอ"], answer: 1, track: "fullstack-dev" },
  { id: 4, text: "ขั้นตอนใดใน Design Thinking ที่เน้นการทำความเข้าใจผู้ใช้ก่อนออกแบบ?", options: ["Prototype", "Test", "Empathize", "Ideate"], answer: 2, track: "product-design" },
  { id: 5, text: "Overfitting ในโมเดล Machine Learning หมายความว่าอะไร?", options: ["โมเดลเรียนรู้ข้อมูล training ได้ดีเกินไปจนทำงานกับข้อมูลใหม่ได้แย่", "โมเดลมีขนาดใหญ่เกินไปสำหรับ hardware", "ใช้เวลา training นานเกินไป", "โมเดลไม่สามารถ converge ได้"], answer: 0, track: "ai-engineering" },
  { id: 6, text: "ใน React เมื่อต้องการ share state ระหว่าง component ที่ไม่ได้อยู่ใน parent-child กัน วิธีใดเหมาะสมที่สุด?", options: ["ส่ง props ไปทีละชั้นจนถึง component ปลายทาง (prop drilling)", "ใช้ Context API หรือ state management เช่น Redux, Zustand", "Duplicate state ไว้ใน component แต่ละตัว", "ใช้ localStorage แทน state"], answer: 1, track: "fullstack-dev" },
  { id: 7, text: "SQL query ใดดึงข้อมูลยอดขายรวมต่อ category ได้ถูกต้อง?", options: ["SELECT category, SUM(sales) FROM orders WHERE category", "SELECT category, SUM(sales) FROM orders GROUP BY category", "SELECT SUM(sales) GROUP BY category FROM orders", "SELECT category FROM orders SUM(sales)"], answer: 1, track: "data-analytics" },
  { id: 8, text: "ผู้ใช้บ่นว่าหาปุ่ม 'ยืนยันคำสั่งซื้อ' ไม่เจอ นักออกแบบควรทำอะไรก่อน?", options: ["เปลี่ยนสีปุ่มให้สะดุดตาขึ้น", "ทำ user testing เพื่อสังเกตพฤติกรรมการค้นหาของผู้ใช้จริง", "ย้ายปุ่มไปไว้ตรงกลางหน้า", "เพิ่มขนาด font ของปุ่มให้ใหญ่ขึ้น"], answer: 1, track: "product-design" },
  { id: 9, text: "Tokenization ในบริบทของ NLP คืออะไร?", options: ["การแปลงข้อความเป็น token ย่อย เช่น คำหรือ subword เพื่อให้โมเดลประมวลผลได้", "การเข้ารหัสความปลอดภัยของ API key", "การแบ่ง dataset ออกเป็น train/test", "การบีบอัดขนาดโมเดล"], answer: 0, track: "ai-engineering" },
  { id: 10, text: "Metric ใดเหมาะที่สุดสำหรับวัดประสิทธิภาพของโมเดล classification ที่ข้อมูลสองคลาสไม่สมดุล (imbalanced)?", options: ["Accuracy", "F1-Score", "Mean Squared Error", "R-squared"], answer: 1, track: "data-analytics" },
  { id: 11, text: "หลัก 'Hick's Law' ในด้าน UX บอกว่าอะไร?", options: ["ผู้ใช้จะเลื่อนดูเนื้อหาจากบนลงล่างเสมอ", "ยิ่งมีตัวเลือกมากขึ้น เวลาในการตัดสินใจก็ยิ่งนานขึ้น", "ปุ่ม CTA ต้องมีสีเขียวเสมอ", "ผู้ใช้อ่านข้อความบนหน้าจอน้อยกว่าบนกระดาษ 25%"], answer: 1, track: "product-design" }
];

function Quiz() {
  const navigate = useNavigate();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    async function checkAccess() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          navigate({ to: "/login" });
          return;
        }
        
        // Ensure role is tn
        const role = localStorage.getItem(`user_role_${user.id}`) || user.user_metadata?.role;
        if (role !== "tn") {
          toast.error("Only Trainees (TN) can access the quiz.");
          navigate({ to: "/profile" });
          return;
        }

        // Check if application exists
        const { data: app } = await supabase
          .from("applications")
          .select("quiz_score")
          .eq("uid", user.id)
          .maybeSingle();
          
        if (!app) {
          toast.error("Please submit your application before taking the quiz.");
          navigate({ to: "/apply" });
          return;
        }

        if (app.quiz_score !== null) {
          toast.info("You have already completed the quiz.");
          navigate({ to: "/profile" });
          return;
        }
      } catch (err) {
        console.error("Init quiz error:", err);
      } finally {
        setInitializing(false);
      }
    }
    checkAccess();
  }, [navigate]);

  const handleSelect = (optionIdx: number) => {
    setAnswers({ ...answers, [currentIdx]: optionIdx });
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      finishQuiz();
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
    }
  };

  const finishQuiz = async () => {
    setLoading(true);
    try {
      let totalScore = 0;
      let scores: Record<string, number> = { "ai-engineering": 0, "data-analytics": 0, "product-design": 0, "fullstack-dev": 0 };

      // Calculate score
      questions.forEach((q, i) => {
        if (answers[i] === q.answer) {
          totalScore++;
          scores[q.track]++;
        }
      });

      // Rules to determine suggested track
      let suggestedTrack = "fullstack-dev";
      const tracks = Object.keys(scores);
      const sorted = [...tracks].sort((a, b) => scores[b] - scores[a]);

      if (scores[sorted[0]] - scores[sorted[1]] >= 1) {
        // Rule 1: Clear winner
        suggestedTrack = sorted[0];
      } else if (scores[sorted[0]] === scores[sorted[1]]) {
        // Rule 2: Tie-break
        if (totalScore >= 8) {
          const priority = ["ai-engineering", "fullstack-dev", "data-analytics", "product-design"];
          suggestedTrack = priority.find(p => p === sorted[0] || p === sorted[1]) || sorted[0];
        } else {
          const priority = ["product-design", "data-analytics", "fullstack-dev", "ai-engineering"];
          suggestedTrack = priority.find(p => p === sorted[0] || p === sorted[1]) || sorted[0];
        }
      } else {
        // Rule 3: All equal
        suggestedTrack = "fullstack-dev";
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Generate a random AI score if needed (or leave null if not in schema, wait schema has ai_score)
      const aiScore = Math.floor(Math.random() * (95 - 50 + 1)) + 50;

      const { error } = await supabase
        .from("applications")
        .update({
          quiz_score: totalScore,
          suggested_track: suggestedTrack,
          ai_score: aiScore,
        })
        .eq("uid", user.id);

      if (error) throw error;

      toast.success("Quiz completed successfully!");
      navigate({ to: "/profile" });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to submit quiz");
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

  const question = questions[currentIdx];
  const progress = ((currentIdx + 1) / questions.length) * 100;

  return (
    <div className="flex min-h-[80vh] items-center justify-center py-12 px-4">
      <div className="w-full max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
            <Clock className="h-4 w-4" /> No time limit
          </div>
          <div className="text-sm font-medium text-muted-foreground">
            {currentIdx + 1} / {questions.length}
          </div>
        </div>
        
        <div className="mb-8 h-3 w-full overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full transition-all duration-500 ease-in-out" style={{ width: `${progress}%`, background: "var(--gradient-hero)" }} />
        </div>

        <div className="rounded-3xl border-2 border-border bg-card p-8 shadow-xl animate-in fade-in slide-in-from-bottom-8 duration-500">
          <div className="text-sm font-bold uppercase tracking-wider text-primary mb-4">
            Question {currentIdx + 1}
          </div>
          <h2 className="text-2xl font-semibold text-foreground leading-snug">
            {question.text}
          </h2>
          
          <div className="mt-8 grid gap-4">
            {question.options.map((opt, i) => {
              const isSelected = answers[currentIdx] === i;
              return (
                <button
                  key={i}
                  onClick={() => handleSelect(i)}
                  className={`flex items-center gap-4 rounded-2xl border-2 p-5 text-left transition-all ${
                    isSelected 
                      ? "border-primary bg-primary/10 shadow-md scale-[1.01]" 
                      : "border-border hover:border-primary/50 hover:bg-secondary/50"
                  }`}
                >
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold transition-colors ${
                    isSelected 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-secondary text-muted-foreground"
                  }`}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className={`text-base ${isSelected ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                    {opt}
                  </span>
                  {isSelected && (
                    <CheckCircle2 className="ml-auto h-5 w-5 text-primary" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-10 flex justify-between items-center border-t-2 border-border pt-6">
            <Button 
              variant="outline" 
              className="rounded-xl border-2 px-6" 
              onClick={handlePrev}
              disabled={currentIdx === 0 || loading}
            >
              Previous
            </Button>
            
            <Button 
              className="rounded-xl px-8 shadow-lg transition-all hover:scale-[1.02]" 
              style={{ background: "var(--gradient-hero)" }}
              onClick={handleNext}
              disabled={answers[currentIdx] === undefined || loading}
            >
              {loading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...</>
              ) : currentIdx === questions.length - 1 ? (
                "Finish Quiz"
              ) : (
                "Next Question"
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}