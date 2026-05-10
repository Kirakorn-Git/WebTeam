import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { PartyPopper, Brain, BarChart3, Palette, Code2, Loader2, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export const Route = createFileRoute("/onboarding")({
  head: () => ({ meta: [{ title: "Choose Track — Botnoi Academy" }] }),
  component: Onboarding,
});

const tracks = [
  { id: "ai-engineering", icon: Brain, name: "AI Engineering", desc: "NLP, ML, Generative AI" },
  { id: "data-analytics", icon: BarChart3, name: "Data Analytics", desc: "SQL, Dashboard, Insight" },
  { id: "product-design", icon: Palette, name: "Product Design", desc: "UX Research, Figma, UI" },
  { id: "fullstack-dev", icon: Code2, name: "Full-stack Dev", desc: "React, Node, Cloud" },
];

function Onboarding() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [app, setApp] = useState<any>(null);
  const [selectedTrack, setSelectedTrack] = useState<string>("");

  useEffect(() => {
    async function init() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          navigate({ to: "/login" });
          return;
        }

        const { data: application, error } = await supabase
          .from("applications")
          .select("*")
          .eq("uid", user.id)
          .single();

        if (error || !application) {
          toast.error("Application not found.");
          navigate({ to: "/profile" });
          return;
        }

        if (application.status !== "approved") {
          toast.error("Your application is not approved yet.");
          navigate({ to: "/profile" });
          return;
        }

        if (application.track) {
          toast.info("You have already selected a track.");
          navigate({ to: "/profile" });
          return;
        }

        setApp(application);
        // Pre-select the suggested track
        if (application.suggested_track) {
          setSelectedTrack(application.suggested_track);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [navigate]);

  const handleSubmit = async () => {
    if (!selectedTrack) {
      toast.error("Please select a track");
      return;
    }
    
    setSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not logged in");

      const { error } = await supabase
        .from("applications")
        .update({ track: selectedTrack })
        .eq("uid", user.id);

      if (error) throw error;

      toast.success("Track selected successfully! Welcome to the team.");
      navigate({ to: "/profile" });
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to save track");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 pb-20">
      <div className="mx-auto max-w-4xl px-6 pt-16 text-center animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl shadow-xl shadow-primary/20 text-white mb-6" style={{ background: "var(--gradient-hero)" }}>
          <PartyPopper className="h-10 w-10" />
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-zinc-900 tracking-tight">Congratulations! 🎉</h1>
        <p className="mt-4 text-lg text-zinc-600 max-w-2xl mx-auto leading-relaxed">
          Your application has been approved. Based on your quiz results, we have a suggested track for you. Please confirm or choose the path you want to pursue.
        </p>
      </div>

      <div className="mx-auto max-w-4xl px-6 py-12 animate-in fade-in slide-in-from-bottom-12 duration-700 delay-150">
        <div className="grid gap-4 sm:grid-cols-2">
          {tracks.map((t) => {
            const isSelected = selectedTrack === t.id;
            const isSuggested = app?.suggested_track === t.id;

            return (
              <button
                key={t.id}
                onClick={() => setSelectedTrack(t.id)}
                className={`relative flex items-start gap-5 rounded-3xl border-2 p-6 text-left transition-all duration-300 ${
                  isSelected 
                    ? "border-primary bg-primary/5 shadow-lg scale-[1.02]" 
                    : "border-zinc-200 bg-white hover:border-primary/40 hover:bg-zinc-50 hover:-translate-y-1"
                }`}
              >
                {isSuggested && (
                  <div className="absolute -top-3 -right-3 bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-md flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> Suggested
                  </div>
                )}
                <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl transition-colors ${
                  isSelected ? "text-white shadow-md" : "bg-zinc-100 text-zinc-500"
                }`} style={isSelected ? { background: "var(--gradient-hero)" } : {}}>
                  <t.icon className="h-7 w-7" />
                </div>
                <div className="flex-1 mt-1">
                  <div className={`text-lg font-black ${isSelected ? "text-primary" : "text-zinc-900"}`}>{t.name}</div>
                  <div className="text-sm text-zinc-500 font-medium mt-1 leading-relaxed">{t.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-12 flex justify-center">
          <Button 
            size="lg" 
            className="rounded-xl px-12 py-6 text-lg font-bold shadow-xl transition-all hover:scale-[1.02]" 
            style={{ background: "var(--gradient-hero)" }}
            onClick={handleSubmit}
            disabled={!selectedTrack || submitting}
          >
            {submitting && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
            Confirm Track & Start Journey →
          </Button>
        </div>
      </div>
    </div>
  );
}