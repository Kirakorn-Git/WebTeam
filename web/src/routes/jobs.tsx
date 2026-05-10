import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, MapPin, Search, Sparkles, Filter, Loader2, ArrowRight, Star, ExternalLink, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/jobs")({
  head: () => ({ meta: [{ title: "Service Marketplace — Botnoi Academy" }] }),
  component: Jobs,
});

async function fetchMarketplaceServices() {
  // 1. Fetch all approved applications with a track
  const { data: apps, error: appsError } = await supabase
    .from("applications")
    .select("uid, full_name, track")
    .eq("status", "approved")
    .not("track", "is", null);

  if (appsError || !apps || apps.length === 0) return [];

  const validUids = apps.map(a => a.uid);

  // 2. Fetch all services belonging to these approved TNs
  const { data: services, error: servicesError } = await supabase
    .from("services")
    .select("*")
    .in("uid", validUids)
    .order("created_at", { ascending: false });

  if (servicesError || !services) return [];

  // 3. Merge data
  return services.map(service => {
    const app = apps.find(a => a.uid === service.uid);
    return {
      ...service,
      tn_name: app?.full_name || "Botnoi Student",
      tn_track: app?.track || "General",
    };
  });
}

const TRACKS = ["All", "AI Engineering", "Data Analytics", "Product Design", "Full-stack Dev"];
const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

function Jobs() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTrack, setSelectedTrack] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  
  const { data: services, isLoading } = useQuery({
    queryKey: ["marketplace-services"],
    queryFn: fetchMarketplaceServices,
  });

  const filteredAndSortedServices = useMemo(() => {
    if (!services) return [];
    
    let result = services.filter(s => {
      const matchesSearch = s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            s.tn_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            s.description.toLowerCase().includes(searchQuery.toLowerCase());
                            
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
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              className="pl-12 h-12 rounded-xl border-2 focus-visible:ring-primary shadow-sm text-base" 
              placeholder="Search by title, name, or keywords..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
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
                        {service.description}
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
    </div>
  );
}