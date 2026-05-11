import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Building2, Phone, FileText, Loader2, Briefcase } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export const Route = createFileRoute("/sme-register")({
  head: () => ({ meta: [{ title: "SME Registration — Botnoi Academy" }] }),
  component: SMERegister,
});

function SMERegister() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  
  // Form State
  const [companyName, setCompanyName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");
  const [fullName, setFullName] = useState("");

  useEffect(() => {
    async function init() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          navigate({ to: "/login" });
          return;
        }

        // Verify role is SME
        const { data: userData } = await supabase.from("users").select("role").eq("uid", user.id).single();
        const role = userData?.role || user.user_metadata?.role;
        
        if (role !== "SME") {
          toast.error("Only SMEs can access this page.");
          navigate({ to: "/profile" });
          return;
        }

        setFullName(user.user_metadata?.full_name || "");

        // Check if already registered
        const { data: profile } = await supabase
          .from("sme_profiles")
          .select("uid")
          .eq("uid", user.id)
          .maybeSingle();

        if (profile) {
          toast.info("You have already registered your SME profile.");
          navigate({ to: "/profile" });
        }
      } catch (err) {
        console.error("Init SME register error:", err);
      } finally {
        setInitializing(false);
      }
    }
    init();
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase.from("sme_profiles").insert({
        uid: user.id,
        full_name: fullName,
        company_name: companyName,
        business_type: businessType,
        phone,
        description,
      });

      if (error) throw error;
      
      toast.success("SME Profile created successfully!");
      navigate({ to: "/sme-plans" });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to create SME profile");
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

  return (
    <div className="min-h-screen bg-zinc-50 pb-20">
      <div className="mx-auto max-w-3xl px-6 pt-16 text-center animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl shadow-xl shadow-primary/20 text-white mb-6" style={{ background: "var(--gradient-hero)" }}>
          <Building2 className="h-10 w-10" />
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-zinc-900 tracking-tight">Set up your SME Profile</h1>
        <p className="mt-4 text-lg text-zinc-600 max-w-2xl mx-auto leading-relaxed">
          Tell us about your business to connect with top tech talent and hire services.
        </p>
      </div>

      <div className="mx-auto max-w-3xl px-6 py-12 animate-in fade-in slide-in-from-bottom-12 duration-700 delay-150">
        <form className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-zinc-200" onSubmit={submit}>
          <div className="space-y-8">
            <div className="space-y-6">
              <h2 className="text-xl font-black text-zinc-900 border-b border-zinc-100 pb-4 flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" /> Business Details
              </h2>
              
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="companyName">Company Name</Label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                    <Input 
                      id="companyName" 
                      className="pl-9 rounded-xl bg-zinc-50 border-zinc-200" 
                      placeholder="e.g. Acme Corp"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      required 
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="businessType">Business Type / Industry</Label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                    <Input 
                      id="businessType" 
                      className="pl-9 rounded-xl bg-zinc-50 border-zinc-200" 
                      placeholder="e.g. E-commerce, Healthcare"
                      value={businessType}
                      onChange={(e) => setBusinessType(e.target.value)}
                      required 
                    />
                  </div>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="phone">Contact Phone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                    <Input 
                      id="phone" 
                      className="pl-9 rounded-xl bg-zinc-50 border-zinc-200" 
                      placeholder="+66 123 456 789"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required 
                    />
                  </div>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="description">Company Description</Label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                    <Textarea 
                      id="description" 
                      className="pl-9 rounded-xl bg-zinc-50 border-zinc-200 min-h-[120px]" 
                      placeholder="Briefly describe what your company does..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      required 
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-zinc-100">
              <Button 
                type="submit" 
                size="lg"
                className="w-full rounded-xl shadow-lg transition-all hover:scale-[1.02] font-bold text-lg" 
                disabled={loading}
                style={{ background: "var(--gradient-hero)" }}
              >
                {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
                Complete Profile
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
