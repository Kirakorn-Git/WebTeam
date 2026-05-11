import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import { supabase } from "@/lib/supabase";
import { Check, Loader2, Star, Zap, Rocket, Gem, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute('/sme-plans')({
  component: SMEPlans,
});

const PLANS = [
  {
    id: 'Free',
    name: 'Free',
    price: 'ฟรี',
    description: 'เหมาะสำหรับธุรกิจที่เพิ่งเริ่มต้นและต้องการสร้างตัวตนบน LINE ก่อนเป็นอันดับแรก โดยไม่มีภาระค่าใช้จ่าย',
    icon: <Zap className="h-6 w-6 text-zinc-500" />,
    features: [
      'LINE Official Account — ตั้งค่าโปรไฟล์ร้าน',
      'การตอบข้อความลูกค้าแบบ manual',
      'คำแนะนำการใช้งาน LINE OA เบื้องต้น'
    ],
    target: 'ร้านค้าขนาดเล็ก ฟรีแลนซ์ หรือธุรกิจที่ต้องการทดลองใช้แพลตฟอร์ม',
    color: 'bg-zinc-100',
    borderColor: 'border-zinc-200',
    buttonVariant: 'outline' as const
  },
  {
    id: 'Basic',
    name: 'Basic',
    price: '฿999',
    description: 'เหมาะสำหรับธุรกิจที่มีลูกค้าเพิ่มขึ้นและต้องการระบบตอบกลับอัตโนมัติ ลดภาระการดูแล LINE ด้วยตัวเอง',
    icon: <Star className="h-6 w-6 text-yellow-500" />,
    features: [
      'ทุกอย่างจากแพ็กเกจ Free',
      'LINE Chatbot — ระบบตอบกลับอัตโนมัติ 24 ชั่วโมง',
      'ออกแบบ flow การสนทนาให้ตรงกับธุรกิจ',
      'แก้ไข Chatbot ได้ 2 ครั้งต่อเดือน'
    ],
    target: 'ร้านอาหาร ร้านค้าออนไลน์ หรือบริการที่ได้รับข้อความซ้ำ ๆ',
    color: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    buttonVariant: 'default' as const
  },
  {
    id: 'Pro',
    name: 'Pro',
    price: '฿1,999',
    description: 'แพ็กเกจยอดนิยม สำหรับธุรกิจที่ต้องการทั้ง LINE และเว็บไซต์เป็นช่องทางหลัก',
    icon: <Rocket className="h-6 w-6 text-blue-500" />,
    features: [
      'ทุกอย่างจากแพ็กเกจ Basic',
      'LINE Chatbot ขั้นสูง (การจอง, นัดหมาย)',
      'Website — เว็บไซต์แนะนำธุรกิจ/ร้านค้าออนไลน์ (Responsive)',
      'การดูแลและอัปเดตเว็บไซต์ 1 ครั้งต่อเดือน'
    ],
    target: 'ร้านอาหาร คลินิก ฟิตเนส หรือธุรกิจบริการที่ต้องการสร้างความน่าเชื่อถือ',
    color: 'bg-blue-50',
    borderColor: 'border-blue-200',
    popular: true,
    buttonVariant: 'default' as const
  },
  {
    id: 'Pro SME',
    name: 'Pro SME',
    price: '฿4,999',
    description: 'แพ็กเกจครบวงจรสำหรับเจ้าของธุรกิจที่ต้องการควบคุมทุกอย่างจากที่เดียว',
    icon: <Gem className="h-6 w-6 text-purple-500" />,
    features: [
      'ทุกอย่างจากแพ็กเกจ Pro',
      'LINE Chatbot อัจฉริยะเชื่อมต่อระบบหลังบ้าน',
      'Website พร้อมระบบสินค้า บทความ และ SEO',
      'Admin Dashboard — แผงควบคุมยอดขายและสต็อก',
      'Data Analytics — รายงานเชิงลึกรายสัปดาห์/เดือน',
      'Consultation จากทีมงาน 1 ครั้งต่อเดือน'
    ],
    target: 'ธุรกิจที่ต้องการ Scale เช่น ร้านอาหารหลายสาขา หรือสถานเสริมความงาม',
    color: 'bg-purple-50',
    borderColor: 'border-purple-200',
    buttonVariant: 'default' as const
  }
];

function SMEPlans() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [currentPlan, setCurrentPlan] = useState<string | null>(null);

  useEffect(() => {
    async function checkAuth() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate({ to: '/login' });
        return;
      }

      const { data: profile } = await supabase
        .from('sme_profiles')
        .select('package_plan')
        .eq('uid', user.id)
        .maybeSingle();

      if (profile) {
        setCurrentPlan(profile.package_plan);
      }
      setInitializing(false);
    }
    checkAuth();
  }, [navigate]);

  const selectPlan = async (planId: string) => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase
        .from('sme_profiles')
        .update({ package_plan: planId })
        .eq('uid', user.id);

      if (error) throw error;

      toast.success(`เลือกแพ็กเกจ ${planId} สำเร็จ`);
      navigate({ to: '/profile' });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to update package plan");
    } finally {
      setLoading(false);
    }
  };

  if (initializing) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 py-20 px-6">
      <div className="mx-auto max-w-7xl">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-black text-zinc-900 tracking-tight mb-4">เลือกแพ็กเกจที่ใช่สำหรับธุรกิจของคุณ</h1>
          <p className="text-lg text-zinc-600 max-w-3xl mx-auto">
            เราออกแบบแพ็กเกจให้เหมาะกับทุกขนาดธุรกิจ ทีมนักศึกษาผู้เชี่ยวชาญพร้อมดูแลคุณตั้งแต่วันแรก
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          {PLANS.map((plan) => (
            <div 
              key={plan.id}
              className={cn(
                "relative flex flex-col p-8 rounded-3xl bg-white border-2 transition-all duration-300 hover:shadow-xl",
                plan.borderColor,
                plan.popular ? "scale-105 shadow-lg border-blue-400 z-10" : "hover:scale-[1.02]"
              )}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-bold">
                  ยอดนิยม
                </div>
              )}
              
              <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-6", plan.color)}>
                {plan.icon}
              </div>

              <h3 className="text-2xl font-black text-zinc-900 mb-2">{plan.name}</h3>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-3xl font-black text-zinc-900">{plan.price}</span>
                {plan.price !== 'ฟรี' && <span className="text-zinc-500 font-medium">/ เดือน</span>}
              </div>

              <p className="text-sm text-zinc-600 mb-6 leading-relaxed">
                {plan.description}
              </p>

              <div className="space-y-4 mb-8 flex-1">
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">สิ่งที่ได้รับ</p>
                {plan.features.map((feature, i) => (
                  <div key={i} className="flex gap-3 text-sm text-zinc-700">
                    <Check className="h-5 w-5 text-green-500 shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <div className="pt-6 border-t border-zinc-100">
                <p className="text-xs font-medium text-zinc-500 mb-4">
                  <span className="font-bold text-zinc-700">เหมาะสำหรับ:</span> {plan.target}
                </p>
                <Button 
                  className="w-full rounded-xl font-bold py-6"
                  variant={plan.buttonVariant}
                  onClick={() => selectPlan(plan.id)}
                  disabled={loading || currentPlan === plan.id}
                  style={plan.popular ? { background: "var(--gradient-hero)" } : {}}
                >
                  {currentPlan === plan.id ? "ใช้งานอยู่" : loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "เลือกแพ็กเกจนี้"}
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Comparison Table */}
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-zinc-200 overflow-hidden">
          <h2 className="text-2xl font-black text-zinc-900 mb-8 text-center">เปรียบเทียบแพ็กเกจ</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-100">
                  <th className="py-4 px-6 text-left font-bold text-zinc-500">ฟีเจอร์</th>
                  {PLANS.map(plan => (
                    <th key={plan.id} className="py-4 px-6 text-center font-black text-zinc-900">{plan.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                <tr>
                  <td className="py-4 px-6 text-zinc-700 font-medium">LINE Official Account</td>
                  <td className="py-4 px-6 text-center text-green-500">✅</td>
                  <td className="py-4 px-6 text-center text-green-500">✅</td>
                  <td className="py-4 px-6 text-center text-green-500">✅</td>
                  <td className="py-4 px-6 text-center text-green-500">✅</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 text-zinc-700 font-medium">LINE Chatbot</td>
                  <td className="py-4 px-6 text-center text-zinc-300">—</td>
                  <td className="py-4 px-6 text-center text-green-500">✅</td>
                  <td className="py-4 px-6 text-center text-green-500">✅</td>
                  <td className="py-4 px-6 text-center text-green-500">✅</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 text-zinc-700 font-medium">Website</td>
                  <td className="py-4 px-6 text-center text-zinc-300">—</td>
                  <td className="py-4 px-6 text-center text-zinc-300">—</td>
                  <td className="py-4 px-6 text-center text-green-500">✅</td>
                  <td className="py-4 px-6 text-center text-green-500">✅</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 text-zinc-700 font-medium">Admin Dashboard</td>
                  <td className="py-4 px-6 text-center text-zinc-300">—</td>
                  <td className="py-4 px-6 text-center text-zinc-300">—</td>
                  <td className="py-4 px-6 text-center text-zinc-300">—</td>
                  <td className="py-4 px-6 text-center text-green-500">✅</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 text-zinc-700 font-medium">Data Analytics</td>
                  <td className="py-4 px-6 text-center text-zinc-300">—</td>
                  <td className="py-4 px-6 text-center text-zinc-300">—</td>
                  <td className="py-4 px-6 text-center text-zinc-300">—</td>
                  <td className="py-4 px-6 text-center text-green-500">✅</td>
                </tr>
                <tr className="bg-zinc-50/50">
                  <td className="py-4 px-6 text-zinc-900 font-bold">ราคา / เดือน</td>
                  {PLANS.map(plan => (
                    <td key={plan.id} className="py-4 px-6 text-center font-black text-zinc-900">{plan.price}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          
          <div className="mt-12 p-6 rounded-2xl bg-zinc-50 border border-zinc-100 flex gap-4 items-start">
            <Info className="h-6 w-6 text-zinc-400 shrink-0" />
            <p className="text-sm text-zinc-600 leading-relaxed italic">
              <span className="font-bold text-zinc-900">หมายเหตุ:</span> ทุกแพ็กเกจจะถูกจับคู่กับทีมนักศึกษาที่มีประสบการณ์ตรงกับสายธุรกิจของคุณโดยเฉพาะ ผ่านระบบ AI Matching ของเรา
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}