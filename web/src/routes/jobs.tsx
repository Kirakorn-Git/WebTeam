import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, MapPin, Search, Sparkles, Filter, Loader2, ArrowRight, Star, ExternalLink, Image as ImageIcon, Plus, CheckCircle2, User, Briefcase, Zap, Rocket, Gem } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/jobs")({
  head: () => ({ meta: [{ title: "Service Marketplace — Botnoi Academy" }] }),
  component: Jobs,
});

async function fetchMarketplaceServices() {
  // 1. Fetch all services
  const { data: services, error: servicesError } = await supabase
    .from("services")
    .select("*")
    .order("created_at", { ascending: false });

  if (servicesError || !services) return [];

  const uids = [...new Set(services.map(s => s.uid))];

  // 2. Fetch user info from applications (for TNs)
  const { data: apps } = await supabase
    .from("applications")
    .select("uid, full_name, track")
    .in("uid", uids);

  // 3. Fetch user info from sme_profiles (for SMEs/Mentors if they have one)
  const { data: smeProfiles } = await supabase
    .from("sme_profiles")
    .select("uid, full_name, company_name")
    .in("uid", uids);

  // 4. Fetch user roles from users table
  const { data: users } = await supabase
    .from("users")
    .select("uid, role")
    .in("uid", uids);

  // 5. Merge data
  return services.map(service => {
    const app = apps?.find(a => a.uid === service.uid);
    const smeProfile = smeProfiles?.find(s => s.uid === service.uid);
    const user = users?.find(u => u.uid === service.uid);

    let displayName = "Botnoi Student";
    let displayTrack = "General";

    if (app) {
      displayName = app.full_name;
      displayTrack = app.track || "Trainee";
    } else if (smeProfile) {
      displayName = smeProfile.company_name || smeProfile.full_name;
      displayTrack = user?.role === "MENTOR" ? "Mentor" : "SME";
    } else if (user) {
      displayName = user.role || "Provider";
      displayTrack = user.role || "General";
    }

    return {
      ...service,
      tn_name: displayName,
      tn_track: displayTrack,
      role: user?.role,
    };
  });
}

async function fetchMentors() {
  const { data: mentors, error } = await supabase
    .from("users")
    .select("uid, email")
    .eq("role", "MENTOR");

  if (error) throw error;
  if (!mentors) return [];

  const mentorUids = mentors.map(m => m.uid);

  const { data: smeProfiles } = await supabase
    .from("sme_profiles")
    .select("uid, full_name, company_name, business_type")
    .in("uid", mentorUids);

  return mentors.map(m => {
    const profile = smeProfiles?.find(p => p.uid === m.uid);
    return {
      uid: m.uid,
      name: profile?.full_name || profile?.company_name || "Mentor",
      email: m.email,
      business_type: profile?.business_type || "Expert"
    };
  });
}

const TRACKS = ["All", "AI Engineering", "Data Analytics", "Product Design", "Full-stack Dev"];
const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

const REQUIREMENT_OPTIONS = [
  { id: "line_oa", label: "LINE Official Account" },
  { id: "line_chatbot", label: "LINE Chatbot" },
  { id: "website", label: "Website" },
  { id: "admin_dashboard", label: "Admin Dashboard" },
  { id: "data_analytics", label: "Data Analytics" },
];

function Jobs() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTrack, setSelectedTrack] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  
  // SME Project Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [step, setStep] = useState(1); // 1: Requirements, 2: Service Selection
  const [description, setDescription] = useState("");
  const [selectedRequirements, setSelectedRequirements] = useState<string[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [selectedMentorUid, setSelectedMentorUid] = useState<string | null>(null);

  const { data: currentUser } = useQuery({
    queryKey: ["current-user"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      
      const { data: profile } = await supabase
        .from("sme_profiles")
        .select("*")
        .eq("uid", user.id)
        .maybeSingle();
      
      const { data: userData } = await supabase
        .from("users")
        .select("role")
        .eq("uid", user.id)
        .maybeSingle();

      return { ...user, profile, role: userData?.role };
    },
    enabled: typeof window !== "undefined"
  });

  const { data: services, isLoading } = useQuery({
    queryKey: ["marketplace-services"],
    queryFn: fetchMarketplaceServices,
  });

  const isSME = currentUser?.role === "SME";

  const createProjectMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser?.id) return;

      const { error } = await supabase
        .from("sme_projects")
        .insert({
          sme_uid: currentUser.id,
          service_id: selectedServiceId,
          mentor_uid: selectedMentorUid,
          description,
          requirements: selectedRequirements,
          package_plan: currentUser.profile?.package_plan || "Free",
          status: "pending" // Admin will review and assign mentor/service later
        });

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("ส่งความต้องการโปรเจกต์และเลือกทีมสำเร็จแล้ว! กรุณารอทีมงานตรวจสอบ");
      setIsModalOpen(false);
      setStep(1);
      setDescription("");
      setSelectedRequirements([]);
      setSelectedServiceId(null);
      setSelectedMentorUid(null);
      queryClient.invalidateQueries({ queryKey: ["sme-projects"] });
    },
    onError: (err: any) => {
      toast.error(err.message || "ไม่สามารถส่งความต้องการได้");
    }
  });

  const filteredAndSortedServices = useMemo(() => {
    if (!services) return [];
    
    let result = services.filter(s => {
      const matchesSearch = s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            s.tn_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (s.description_md || "").toLowerCase().includes(searchQuery.toLowerCase());
                            
      const matchesTrack = selectedTrack === "All" || s.tn_track.replace("-", " ").toLowerCase() === selectedTrack.toLowerCase();
      
      return matchesSearch && matchesTrack;
    });

    result.sort((a, b) => {
      if (sortBy === "price_asc") return a.price - b.price;
      if (sortBy === "price_desc") return b.price - a.price;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    return result;
  }, [services, searchQuery, selectedTrack, sortBy]);

  const toggleRequirement = (id: string) => {
    setSelectedRequirements(prev => 
      prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]
    );
  };

  return (
    <div className="bg-secondary/5 min-h-screen">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-12 space-y-4 text-center">
          <h1 className="text-4xl font-black tracking-tight text-foreground md:text-5xl">
            Talent <span className="text-primary">&</span> Service Marketplace
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            ค้นหานักศึกษาที่มีศักยภาพหรือเลือกใช้บริการระดับมืออาชีพจากเหล่า Trainee ของ Botnoi Academy
          </p>
        </div>

        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex-1 flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                className="pl-12 h-12 rounded-xl border-2 focus-visible:ring-primary shadow-sm text-base" 
                placeholder="Search by title, name, or keywords..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            {isSME && (
              <Button 
                onClick={() => setIsModalOpen(true)}
                size="lg"
                className="rounded-xl font-bold h-12 px-6 shadow-md hover:shadow-lg transition-all"
                style={{ background: "var(--gradient-hero)" }}
              >
                <Plus className="mr-2 h-5 w-5" /> ส่งความต้องการโปรเจกต์
              </Button>
            )}
          </div>
          
          <div className="flex flex-wrap gap-4">
            <Select value={selectedTrack} onValueChange={setSelectedTrack}>
              <SelectTrigger className="w-[180px] h-12 rounded-xl border-2">
                <SelectValue placeholder="Filter by Track" />
              </SelectTrigger>
              <SelectContent>
                {TRACKS.map(track => (
                  <SelectItem key={track} value={track}>{track}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px] h-12 rounded-xl border-2">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map(opt => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="animate-in fade-in duration-500">
          {isLoading ? (
              <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
              </div>
            ) : filteredAndSortedServices && filteredAndSortedServices.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredAndSortedServices.map((service) => (
                  <Link 
                    key={service.service_id} 
                    to={`/services/${service.uid}/${service.slug}`}
                    className="group overflow-hidden flex flex-col rounded-[2rem] border-2 border-border bg-card shadow-sm transition-all hover:-translate-y-2 hover:border-primary hover:shadow-xl"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-secondary/30 relative shrink-0">
                      {service.images && service.images.length > 0 ? (
                        <img src={service.images[0]} alt={service.title} className="h-full w-full object-cover transition-transform group-hover:scale-110" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <ImageIcon className="h-12 w-12 opacity-20" />
                        </div>
                      )}
                      <div className="absolute top-4 right-4">
                        <Badge className="bg-background/90 text-foreground font-black px-3 py-1 backdrop-blur shadow-sm">
                          ฿{service.price.toLocaleString()}
                        </Badge>
                      </div>
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <div className="mb-2 flex items-center gap-2">
                        <Badge variant="secondary" className="bg-primary/5 text-primary text-[10px] font-bold uppercase tracking-wider capitalize">
                          {service.tn_track.replace("-", " ")}
                        </Badge>
                      </div>
                      <h4 className="line-clamp-2 text-lg font-black text-foreground group-hover:text-primary transition-colors">
                        {service.title}
                      </h4>
                      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground leading-relaxed flex-1">
                        {service.description_md ? service.description_md.replace(/[#_*[\]()`]/g, '').slice(0, 150) : "No description"}
                      </p>
                      
                      <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-primary/10 overflow-hidden text-[10px] font-bold text-primary border border-primary/20 flex items-center justify-center">
                            {service.tn_name[0]?.toUpperCase()}
                          </div>
                          <span className="text-xs font-bold text-foreground line-clamp-1">
                            {service.tn_name}
                          </span>
                        </div>
                        <ArrowRight className="h-4 w-4 text-primary opacity-0 -translate-x-2 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="rounded-full bg-secondary p-6 mb-4">
                  <Search className="h-10 w-10 text-muted-foreground/50" />
                </div>
                <h3 className="text-xl font-bold">ไม่พบผลลัพธ์ที่ตรงกับเงื่อนไข</h3>
                <p className="text-muted-foreground">ลองค้นหาด้วยคำอื่น หรือเลือกหมวดหมู่ที่แตกต่างออกไป</p>
              </div>
            )}
        </div>
      </div>

      <Dialog open={isModalOpen} onOpenChange={(open) => {
        setIsModalOpen(open);
        if (!open) {
          setStep(1);
          setDescription("");
          setSelectedRequirements([]);
          setSelectedServiceId(null);
          setSelectedMentorUid(null);
        }
      }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2rem]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black">
              {step === 1 ? "ส่งความต้องการโปรเจกต์ (Submit Project Requirements)" : "เลือกทีมที่คุณต้องการจ้าง (Select Your Team)"}
            </DialogTitle>
            <DialogDescription>
              {step === 1 
                ? "ระบุรายละเอียดโปรเจกต์ที่คุณต้องการ เพื่อให้ทีมงานช่วยตรวจสอบ" 
                : "เลือกบริการจาก Mentor ที่คุณสนใจร่วมงานด้วย"}
            </DialogDescription>
          </DialogHeader>

          {step === 1 ? (
            <div className="space-y-6 py-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-zinc-500 text-xs font-bold uppercase tracking-wider">SME Information</Label>
                  <div className="flex items-center gap-3 p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Building2 className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-bold text-zinc-900">{currentUser?.profile?.company_name || "Loading..."}</p>
                      <p className="text-xs text-zinc-500">{currentUser?.profile?.full_name}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Your Plan</Label>
                  <div className="flex items-center gap-3 p-4 rounded-2xl bg-primary/5 border border-primary/10">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      {currentUser?.profile?.package_plan === 'Pro SME' ? <Gem className="h-5 w-5 text-primary" /> :
                       currentUser?.profile?.package_plan === 'Pro' ? <Rocket className="h-5 w-5 text-primary" /> :
                       currentUser?.profile?.package_plan === 'Basic' ? <Star className="h-5 w-5 text-primary" /> :
                       <Zap className="h-5 w-5 text-primary" />}
                    </div>
                    <div>
                      <p className="font-bold text-primary">{currentUser?.profile?.package_plan || "Free"} Plan</p>
                      <p className="text-xs text-zinc-500">Based on your current subscription</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="font-bold text-lg">Project Description (รายละเอียดโปรเจกต์)</Label>
                <Textarea 
                  id="description"
                  placeholder="ระบุเป้าหมายของโปรเจกต์, กลุ่มเป้าหมาย และฟีเจอร์สำคัญที่ต้องการ..."
                  className="min-h-[150px] rounded-2xl border-2 focus-visible:ring-primary text-base"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="space-y-3">
                <Label className="font-bold text-lg">Specific Requirements (ความต้องการเพิ่มเติม)</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {REQUIREMENT_OPTIONS.map((opt) => (
                    <div 
                      key={opt.id}
                      className={cn(
                        "flex items-center space-x-3 p-4 rounded-2xl border-2 transition-all cursor-pointer",
                        selectedRequirements.includes(opt.id) 
                          ? "border-primary bg-primary/5 shadow-sm" 
                          : "border-zinc-100 hover:border-zinc-200"
                      )}
                      onClick={() => toggleRequirement(opt.id)}
                    >
                      <Checkbox 
                        id={opt.id} 
                        checked={selectedRequirements.includes(opt.id)}
                        onCheckedChange={() => toggleRequirement(opt.id)}
                        className="rounded-md border-2"
                      />
                      <Label 
                        htmlFor={opt.id} 
                        className="flex-1 cursor-pointer font-bold text-zinc-700"
                      >
                        {opt.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <DialogFooter className="pt-4">
                <Button 
                  onClick={() => setStep(2)}
                  disabled={!description || selectedRequirements.length === 0}
                  className="w-full sm:w-auto rounded-xl font-bold h-12 px-8 shadow-lg"
                  style={{ background: "var(--gradient-hero)" }}
                >
                  ถัดไป: เลือกทีมงาน (Next: Select Team)
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <div className="space-y-6 py-4">
              <div className="grid gap-6 sm:grid-cols-2 max-h-[500px] overflow-y-auto p-1">
                {services?.filter(s => s.role === 'MENTOR').map((service) => (
                  <div 
                    key={service.service_id}
                    className={cn(
                      "group overflow-hidden flex flex-col rounded-3xl border-2 transition-all cursor-pointer relative",
                      selectedServiceId === service.service_id 
                        ? "border-primary ring-2 ring-primary/20 shadow-lg scale-[1.02]" 
                        : "border-zinc-100 hover:border-zinc-200"
                    )}
                    onClick={() => {
                      setSelectedServiceId(service.service_id);
                      setSelectedMentorUid(service.uid);
                    }}
                  >
                    <div className="aspect-video w-full overflow-hidden bg-zinc-100 relative">
                      {service.images && service.images.length > 0 ? (
                        <img src={service.images[0]} alt={service.title} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-zinc-300">
                          <ImageIcon className="h-10 w-10 opacity-50" />
                        </div>
                      )}
                      <div className="absolute top-3 right-3">
                        <Badge className="bg-white/90 text-zinc-900 font-black backdrop-blur shadow-sm text-[10px]">
                          ฿{service.price.toLocaleString()}
                        </Badge>
                      </div>
                      {selectedServiceId === service.service_id && (
                        <div className="absolute inset-0 bg-primary/10 flex items-center justify-center">
                          <div className="bg-primary text-white p-2 rounded-full shadow-lg">
                            <CheckCircle2 className="h-6 w-6" />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex flex-col flex-1 bg-white">
                      <div className="mb-2">
                        <Badge variant="secondary" className="bg-primary/5 text-primary text-[9px] font-bold uppercase tracking-wider">
                          {service.tn_track.replace("-", " ")}
                        </Badge>
                      </div>
                      <h4 className="line-clamp-2 font-black text-zinc-900 group-hover:text-primary transition-colors text-sm leading-tight">
                        {service.title}
                      </h4>
                      <div className="mt-auto pt-4 flex items-center gap-2">
                        <div className="h-6 w-6 rounded-full bg-primary/10 text-[10px] font-bold text-primary flex items-center justify-center border border-primary/20">
                          {service.tn_name[0]}
                        </div>
                        <span className="text-[11px] font-bold text-zinc-500 truncate">{service.tn_name}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {services?.filter(s => s.role === 'MENTOR').length === 0 && (
                  <div className="col-span-full py-20 text-center text-zinc-400">
                    <p>ไม่พบรายการบริการจาก Mentor ในขณะนี้</p>
                  </div>
                )}
              </div>

              <DialogFooter className="pt-4 gap-3 flex flex-col sm:flex-row">
                <Button 
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="rounded-xl font-bold h-12"
                >
                  ย้อนกลับ (Back)
                </Button>
                <Button 
                  onClick={() => createProjectMutation.mutate()}
                  disabled={!selectedServiceId || createProjectMutation.isPending}
                  className="flex-1 rounded-xl font-bold h-12 shadow-lg hover:shadow-xl transition-all"
                  style={{ background: "var(--gradient-hero)" }}
                >
                  {createProjectMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  ยืนยันการจ้างงานและส่งรายละเอียด
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}