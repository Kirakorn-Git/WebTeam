import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Loader2, ChevronLeft, MapPin, Mail, Phone, Briefcase, Star, Clock, CheckCircle2, Users, Building2, Zap, Rocket, Gem, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarkdownRenderer } from "@/components/editor/MarkdownRenderer";
import { ReviewSection } from "@/components/reviews/ReviewSection";
import { getOrCreateConversation } from "@/lib/chat";
import { fetchServiceReviews } from "@/lib/reviews";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

const REQUIREMENT_OPTIONS = [
  { id: "line_oa", label: "LINE Official Account" },
  { id: "line_chatbot", label: "LINE Chatbot" },
  { id: "website", label: "Website" },
  { id: "admin_dashboard", label: "Admin Dashboard" },
  { id: "data_analytics", label: "Data Analytics" },
];

export const Route = createFileRoute("/services/$userId/$slug")({
  head: () => ({ meta: [{ title: "Service Details — Botnoi Academy" }] }),
  component: ServiceDetail,
});

async function fetchServiceData(userId: string, slug: string) {
  // 1. Fetch the service
  const { data: service, error: serviceError } = await supabase
    .from("services")
    .select("*")
    .eq("uid", userId)
    .eq("slug", slug)
    .single();

  if (serviceError) throw serviceError;

  // 2. Fetch team info if this service belongs to a team
  let { data: team } = await supabase
    .from("teams")
    .select("*, team_members(uid)")
    .eq("mentor_uid", userId)
    .maybeSingle();

  if (!team) {
    const { data: memberData } = await supabase
      .from("team_members")
      .select("team_id")
      .eq("uid", userId)
      .maybeSingle();
    
    if (memberData) {
      const { data: teamData } = await supabase
        .from("teams")
        .select("*, team_members(uid)")
        .eq("team_id", memberData.team_id)
        .maybeSingle();
      team = teamData;
    }
  }

  // 3. Fetch team members details
  let teamMembers: any[] = [];
  if (team && team.team_members && team.team_members.length > 0) {
    const memberUids = team.team_members.map((m: any) => m.uid);
    const { data: members } = await supabase
      .from("applications")
      .select("uid, full_name, track")
      .in("uid", memberUids);
    teamMembers = members || [];
  }

  // 4. Fetch the user info (Provider display)
  // Try applications first (TNs)
  const { data: app } = await supabase
    .from("applications")
    .select("full_name, about, phone, track")
    .eq("uid", userId)
    .maybeSingle();

  // Then try sme_profiles (SMEs/Mentors)
  const { data: smeProfile } = await supabase
    .from("sme_profiles")
    .select("full_name, company_name, description, phone")
    .eq("uid", userId)
    .maybeSingle();

  const { data: user } = await supabase
    .from("users")
    .select("email, role")
    .eq("uid", userId)
    .maybeSingle();

  // 5. Fetch reviews
  const { reviews, comments } = await fetchServiceReviews(service.service_id);

  return { 
    service, 
    user: { 
      full_name: app?.full_name || smeProfile?.full_name || smeProfile?.company_name || "Botnoi Provider",
      about: app?.about || smeProfile?.description || "",
      phone: app?.phone || smeProfile?.phone || "",
      track: app?.track || user?.role || "General",
      email: user?.email 
    }, 
    team, 
    teamMembers,
    reviews, 
    comments 
  };
}

function ServiceDetail() {
  const { userId, slug } = Route.useParams();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [role, setRole] = useState<string>("");
  const [isStartingChat, setIsStartingChat] = useState(false);
  
  // Hiring state
  const [isHireModalOpen, setIsHireModalOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [selectedRequirements, setSelectedRequirements] = useState<string[]>([]);
  const [smeProfile, setSmeProfile] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setCurrentUser(session.user);
        supabase.from('users').select('role').eq('uid', session.user.id).single().then(({ data }) => {
          if (data) setRole(data.role);
        });
        supabase.from('sme_profiles').select('*').eq('uid', session.user.id).maybeSingle().then(({ data }) => {
          if (data) setSmeProfile(data);
        });
      }
    });
  }, []);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["service", userId, slug],
    queryFn: () => fetchServiceData(userId, slug),
  });

  const hireTeamMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser || !data?.service) return;

      const { error } = await supabase
        .from("sme_projects")
        .insert({
          sme_uid: currentUser.id,
          mentor_uid: data.team?.mentor_uid || data.service.uid,
          service_id: data.service.service_id,
          description,
          requirements: selectedRequirements,
          package_plan: smeProfile?.package_plan || "Free",
          status: "pending"
        });

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Hiring request submitted! Waiting for admin review.");
      setIsHireModalOpen(false);
      setDescription("");
      setSelectedRequirements([]);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to submit hiring request");
    }
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !data || !data.service) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50">
        <h2 className="text-2xl font-bold text-zinc-800">Service Not Found</h2>
        <p className="mt-2 text-zinc-500">The service you're looking for doesn't exist or has been removed.</p>
        <Button className="mt-6" onClick={() => navigate({ to: "/" })}>Return Home</Button>
      </div>
    );
  }

  const { service, user, team, teamMembers } = data;
  const fullName = team?.name || user?.full_name || "Botnoi Student";
  const trackLabel = team ? "TEAM" : (user?.track ? user.track.replace("-", " ").toUpperCase() : "TRAINEE");
  const chatTargetUid = team?.mentor_uid || userId;

  return (
    <div className="min-h-screen bg-zinc-50 pb-20">
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center">
          <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-zinc-900 -ml-3" asChild>
            <Link to={`/profile?userId=${userId}`}>
              <ChevronLeft className="h-5 w-5 mr-1" /> Back to Profile
            </Link>
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          {/* Left Column: Service Details */}
          <div className="space-y-8">
            <h1 className="text-3xl md:text-4xl font-black text-zinc-900 leading-tight">
              {service.title}
            </h1>

            {/* Gallery */}
            {service.images && service.images.length > 0 ? (
              <div className="space-y-4">
                <div className="aspect-video w-full overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-100">
                  <img src={service.images[0]} alt={service.title} className="h-full w-full object-cover" />
                </div>
                {service.images.length > 1 && (
                  <div className="grid grid-cols-4 gap-4">
                    {service.images.slice(1).map((img: string, i: number) => (
                      <div key={i} className="aspect-video overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
                        <img src={img} alt={`Gallery ${i+1}`} className="h-full w-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="aspect-video w-full overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-100 flex items-center justify-center">
                <Briefcase className="h-16 w-16 text-zinc-300" />
              </div>
            )}

            {/* Description */}
            <div className="bg-white rounded-3xl p-8 border border-zinc-200 shadow-sm">
              <h2 className="text-xl font-bold text-zinc-900 mb-4 pb-4 border-b border-zinc-100">About This Service</h2>
              {service.description_md ? (
                <MarkdownRenderer content={service.description_md} />
              ) : (
                <p className="text-zinc-700 leading-relaxed whitespace-pre-wrap">{service.description}</p>
              )}
            </div>

            {/* Team Members Section */}
            {team && teamMembers.length > 0 && (
              <div className="bg-white rounded-3xl p-8 border border-zinc-200 shadow-sm">
                <h2 className="text-xl font-bold text-zinc-900 mb-6 flex items-center gap-2">
                  <Users className="h-6 w-6 text-primary" />
                  Team Members (Trainees)
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {teamMembers.map((member: any) => (
                    <Link 
                      key={member.uid} 
                      to={`/profile?userId=${member.uid}`}
                      className="flex items-center gap-3 p-3 rounded-2xl border border-zinc-100 hover:border-primary/50 hover:bg-primary/5 transition-all group"
                    >
                      <div className="h-10 w-10 rounded-full bg-zinc-100 flex items-center justify-center font-bold text-zinc-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                        {member.full_name[0]}
                      </div>
                      <div>
                        <div className="font-bold text-sm text-zinc-900">{member.full_name}</div>
                        <div className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                          {member.track?.replace("-", " ")}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Pricing & Provider */}
          <div className="space-y-6">
            {/* Pricing Card */}
            <div className="bg-white rounded-3xl p-8 border border-zinc-200 shadow-xl shadow-zinc-200/50 sticky top-24">
              <div className="text-zinc-500 font-bold uppercase tracking-widest text-sm mb-2">Starting Price</div>
              <div className="text-4xl font-black text-zinc-900">
                ฿{service.price.toLocaleString()}
              </div>
              
              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-3 text-sm text-zinc-600 font-medium">
                  <Clock className="h-5 w-5 text-primary" /> Delivery time varies
                </div>
                <div className="flex items-center gap-3 text-sm text-zinc-600 font-medium">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" /> High-quality guarantee
                </div>
              </div>

              {role === "SME" ? (
                <div className="space-y-4">
                  <Button 
                    size="lg" 
                    className="w-full mt-8 rounded-xl font-black text-xl shadow-xl hover:scale-[1.05] transition-all text-white h-16" 
                    style={{ background: "var(--gradient-hero)" }}
                    onClick={() => setIsHireModalOpen(true)}
                  >
                    Hire this team
                  </Button>
                  <Button 
                    variant="outline"
                    className="w-full rounded-xl font-bold"
                    onClick={async () => {
                      if (!currentUser) return;
                      setIsStartingChat(true);
                      try {
                        const convId = await getOrCreateConversation(currentUser.id, chatTargetUid, service.service_id);
                        navigate({ to: `/chat/${convId}` });
                      } catch (error) {
                        toast.error("Failed to start chat");
                      } finally {
                        setIsStartingChat(false);
                      }
                    }}
                    disabled={isStartingChat}
                  >
                    {isStartingChat ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <MessageCircle className="mr-2 h-5 w-5" />}
                    Chat with Team
                  </Button>
                </div>
              ) : currentUser ? (
                <Button 
                  size="lg" 
                  className="w-full mt-8 rounded-xl font-bold text-lg shadow-lg hover:scale-[1.02] transition-transform text-white" 
                  style={{ background: "var(--gradient-hero)" }}
                  onClick={async () => {
                    if (!currentUser) return;
                    setIsStartingChat(true);
                    try {
                      // Chat target is the Mentor if it's a team service
                      const convId = await getOrCreateConversation(currentUser.id, chatTargetUid, service.service_id);
                      navigate({ to: `/chat/${convId}` });
                    } catch (error) {
                      toast.error("Failed to start chat");
                    } finally {
                      setIsStartingChat(false);
                    }
                  }}
                  disabled={isStartingChat}
                >
                  {isStartingChat ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
                  Contact Provider
                </Button>
              ) : (
                <Button size="lg" className="w-full mt-8 rounded-xl font-bold text-lg shadow-lg hover:scale-[1.02] transition-transform text-white" style={{ background: "var(--gradient-hero)" }} asChild>
                  <a href={`mailto:${user?.email || ""}?subject=Inquiry about ${service.title}`}>
                    Email Provider
                  </a>
                </Button>
              )}
            </div>

            {/* Provider Info */}
            <div className="bg-white rounded-3xl p-6 border border-zinc-200 shadow-sm">
              <div className="flex items-center gap-4 mb-6">
                <div className="h-16 w-16 rounded-full bg-zinc-100 flex items-center justify-center font-black text-2xl text-zinc-400">
                  {fullName[0]}
                </div>
                <div>
                  <div className="font-bold text-zinc-900 text-lg">{fullName}</div>
                  <div className="text-xs font-bold text-primary mt-0.5 px-2 py-0.5 bg-primary/10 rounded-md inline-block uppercase tracking-wider">
                    {trackLabel}
                  </div>
                </div>
              </div>

              <p className="text-sm text-zinc-600 line-clamp-3 mb-6">
                {team ? `This service is provided by ${team.name}, led by a Mentor and a team of talented Trainees.` : (user?.about || "Top talent from Botnoi Academy.")}
              </p>

              <div className="space-y-3 pt-6 border-t border-zinc-100">
                {user?.email && (
                  <div className="flex items-center gap-3 text-sm text-zinc-700">
                    <Mail className="h-4 w-4 text-zinc-400" /> {user.email}
                  </div>
                )}
                {user?.phone && (
                  <div className="flex items-center gap-3 text-sm text-zinc-700">
                    <Phone className="h-4 w-4 text-zinc-400" /> {user.phone}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <ReviewSection 
          serviceId={service.service_id}
          serviceOwnerUid={userId}
          reviews={data.reviews}
          comments={data.comments}
          currentUserUid={currentUser?.id}
          currentUserRole={role}
          onReviewAdded={() => refetch()}
        />

        {/* Other Services */}
        {data.otherServices && data.otherServices.length > 0 && (
          <div className="mt-20 border-t border-zinc-200 pt-16">
            <h3 className="text-2xl font-black text-zinc-900 mb-8">More from {fullName}</h3>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {data.otherServices.map((s: any) => (
                <Link 
                  key={s.slug} 
                  to={`/services/${userId}/${s.slug}`}
                  className="group overflow-hidden flex flex-col rounded-[2rem] border-2 border-border bg-card shadow-sm transition-all hover:-translate-y-2 hover:border-primary hover:shadow-xl"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-secondary/30 relative shrink-0">
                    {s.images && s.images.length > 0 ? (
                      <img src={s.images[0]} alt={s.title} className="h-full w-full object-cover transition-transform group-hover:scale-110" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <Briefcase className="h-8 w-8 opacity-20" />
                      </div>
                    )}
                    <div className="absolute top-4 right-4">
                      <div className="bg-background/90 text-foreground font-black px-3 py-1 rounded-full text-xs shadow-sm backdrop-blur">
                        ฿{s.price.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <h4 className="line-clamp-2 text-base font-black text-foreground group-hover:text-primary transition-colors flex-1">
                      {s.title}
                    </h4>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>

      <Dialog open={isHireModalOpen} onOpenChange={setIsHireModalOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto rounded-[2rem]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black">Hire This Team</DialogTitle>
            <DialogDescription>
              Submit your project requirements to {fullName}. Our team will review and get back to you.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-zinc-500 text-xs font-bold uppercase tracking-wider">SME Information</Label>
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-bold text-zinc-900">{smeProfile?.company_name || "Loading..."}</p>
                    <p className="text-xs text-zinc-500">{smeProfile?.full_name}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Your Plan</Label>
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-primary/5 border border-primary/10">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    {smeProfile?.package_plan === 'Pro SME' ? <Gem className="h-5 w-5 text-primary" /> :
                     smeProfile?.package_plan === 'Pro' ? <Rocket className="h-5 w-5 text-primary" /> :
                     smeProfile?.package_plan === 'Basic' ? <Star className="h-5 w-5 text-primary" /> :
                     <Zap className="h-5 w-5 text-primary" />}
                  </div>
                  <div>
                    <p className="font-bold text-primary">{smeProfile?.package_plan || "Free"} Plan</p>
                    <p className="text-xs text-zinc-500">Service cost depends on your plan</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="font-bold">Project Description</Label>
              <Textarea 
                id="description"
                placeholder="Describe your project goals, target audience, and any specific features you need..."
                className="min-h-[150px] rounded-2xl border-2 focus-visible:ring-primary"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="space-y-3">
              <Label className="font-bold">Specific Requirements</Label>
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
                    onClick={() => {
                      setSelectedRequirements(prev => 
                        prev.includes(opt.id) ? prev.filter(r => r !== opt.id) : [...prev, opt.id]
                      );
                    }}
                  >
                    <Checkbox 
                      id={opt.id} 
                      checked={selectedRequirements.includes(opt.id)}
                      onCheckedChange={() => {
                        setSelectedRequirements(prev => 
                          prev.includes(opt.id) ? prev.filter(r => r !== opt.id) : [...prev, opt.id]
                        );
                      }}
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
                variant="outline"
                onClick={() => setIsHireModalOpen(false)}
                className="rounded-xl font-bold"
              >
                Cancel
              </Button>
              <Button 
                onClick={() => hireTeamMutation.mutate()}
                disabled={!description || selectedRequirements.length === 0 || hireTeamMutation.isPending}
                className="rounded-xl font-black px-8 shadow-lg"
                style={{ background: "var(--gradient-hero)" }}
              >
                {hireTeamMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Confirm Hiring Request
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
