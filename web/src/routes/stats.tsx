import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchInternStats } from "@/lib/intern-reviews-stats";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area, Legend
} from "recharts";
import { Users, School, Briefcase, TrendingUp, Award } from "lucide-react";

export const Route = createFileRoute("/stats")({
  component: StatsPage,
});

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#64748B"];

function StatsPage() {
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ["intern-stats"],
    queryFn: fetchInternStats,
  });

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <p className="text-red-500 font-medium">เกิดข้อผิดพลาดในการโหลดสถิติ</p>
        <p className="text-zinc-500 text-sm">โปรดลองใหม่อีกครั้งในภายหลัง</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      {/* Header Section */}
      <section className="bg-white border-b border-zinc-100 py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <Badge className="mb-4 bg-primary/10 text-primary hover:bg-primary/20 border-none px-4 py-1">
                Data & Insights
              </Badge>
              <h1 className="text-4xl font-bold tracking-tight text-zinc-900 md:text-5xl">
                สถิติการฝึกงาน <span className="text-primary">BOTNOI</span>
              </h1>
              <p className="mt-4 text-lg text-zinc-500 max-w-2xl">
                เจาะลึกข้อมูลประสบการณ์จากเหล่านักศึกษาฝึกงาน เพื่อความเข้าใจในภาพรวมของการเติบโตและทักษะที่ได้รับ
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-zinc-400 font-medium bg-zinc-50 px-4 py-2 rounded-full border border-zinc-100">
              <TrendingUp className="h-4 w-4 text-green-500" />
              อัปเดตข้อมูลล่าสุดเมื่อ {new Date().toLocaleDateString('th-TH')}
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 -mt-8">
        {/* Summary Cards */}
        <div className="grid gap-6 md:grid-cols-3 mb-10">
          <StatCard 
            title="จำนวนรีวิวทั้งหมด" 
            value={stats.summary.totalReviews} 
            icon={<Users className="h-6 w-6" />}
            color="bg-blue-500"
            description="รีวิวจากนักศึกษาทุกรุ่น"
          />
          <StatCard 
            title="สถาบันการศึกษา" 
            value={stats.summary.totalUniversities} 
            icon={<School className="h-6 w-6" />}
            color="bg-emerald-500"
            description="ความหลากหลายของสถาบัน"
          />
          <StatCard 
            title="ตำแหน่งงาน" 
            value={stats.summary.totalPositions} 
            icon={<Briefcase className="h-6 w-6" />}
            color="bg-orange-500"
            description="ครอบคลุมทุกสายงาน Tech"
          />
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Positions Bar Chart */}
          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="bg-white border-b border-zinc-50">
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" />
                ตำแหน่งยอดนิยม
              </CardTitle>
              <CardDescription>10 อันดับตำแหน่งงานที่มีผู้รีวิวมากที่สุด</CardDescription>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.positionDistribution} layout="vertical" margin={{ left: 40, right: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                    <XAxis type="number" hide />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      tick={{ fontSize: 12, fontWeight: 500 }} 
                      width={120}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip 
                      cursor={{ fill: '#f8fafc' }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar dataKey="value" fill="#3B82F6" radius={[0, 4, 4, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Monthly Trend Area Chart */}
          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="bg-white border-b border-zinc-50">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                แนวโน้มการเติบโต
              </CardTitle>
              <CardDescription>จำนวนรีวิวที่เพิ่มขึ้นในแต่ละเดือน (ย้อนหลัง)</CardDescription>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.monthlyTrend}>
                    <defs>
                      <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Area type="monotone" dataKey="count" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* University Pie Chart */}
          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="bg-white border-b border-zinc-50">
              <CardTitle className="flex items-center gap-2">
                <School className="h-5 w-5 text-primary" />
                สัดส่วนสถาบันการศึกษา
              </CardTitle>
              <CardDescription>การกระจายตัวของนักศึกษาจากมหาวิทยาลัยต่างๆ</CardDescription>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.universityDistribution}
                      cx="50%"
                      cy="45%"
                      innerRadius={80}
                      outerRadius={110}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {stats.universityDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Popular Skills Cloud */}
          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="bg-white border-b border-zinc-50">
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" />
                ทักษะที่ได้เรียนรู้
              </CardTitle>
              <CardDescription>สกิลที่ถูกพูดถึงบ่อยที่สุดในกลุ่มนักศึกษาฝึกงาน</CardDescription>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="flex flex-wrap gap-3 justify-center items-center h-full min-h-[200px]">
                {stats.popularSkills.map((skill, index) => {
                  const size = skill.count > 5 ? 'lg' : skill.count > 2 ? 'md' : 'sm';
                  return (
                    <Badge 
                      key={index} 
                      variant="secondary"
                      className={`
                        ${size === 'lg' ? 'px-6 py-3 text-base' : size === 'md' ? 'px-4 py-2 text-sm' : 'px-3 py-1 text-xs'}
                        rounded-full transition-all duration-300 hover:scale-110
                        bg-white border border-zinc-200 text-zinc-700 hover:bg-primary/5 hover:border-primary/20 hover:text-primary
                      `}
                    >
                      {skill.name}
                      <span className="ml-2 text-[10px] opacity-50">({skill.count})</span>
                    </Badge>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color, description }: { title: string, value: number, icon: React.ReactNode, color: string, description: string }) {
  return (
    <Card className="border-none shadow-sm overflow-hidden bg-white">
      <CardContent className="p-6">
        <div className="flex items-center gap-5">
          <div className={`${color} p-4 rounded-2xl text-white shadow-lg shadow-${color.split('-')[1]}-200`}>
            {icon}
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-400 mb-1">{title}</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-bold text-zinc-900">{value.toLocaleString()}</h3>
            </div>
            <p className="text-xs text-zinc-400 mt-1">{description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
