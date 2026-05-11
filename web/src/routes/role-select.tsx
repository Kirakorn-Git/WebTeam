import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";
import { GraduationCap, Building2, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/role-select")({
  head: () => ({ meta: [{ title: "Choose Your Role — Botnoi Academy" }] }),
  component: RoleSelectPage,
});

function RoleSelectPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSelectRole = async (role: "TN" | "SME") => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error("Please log in first");
        navigate({ to: "/login" });
        return;
      }

      // Update user metadata in Supabase Auth
      const { error: updateError } = await supabase.auth.updateUser({
        data: { role: role }
      });

      if (updateError) throw updateError;

      // Upsert into users table
      const { error: dbError } = await supabase
        .from("users")
        .upsert({ 
          uid: user.id, 
          email: user.email,
          auth_provider: user.app_metadata.provider || "email",
          role: role 
        });

      if (dbError) throw dbError;

      localStorage.setItem(`user_role_${user.id}`, role);
      toast.success("Role selected successfully!");

      if (role === "TN") {
        navigate({ to: "/apply" });
      } else {
        navigate({ to: "/sme-register" });
      }

    } catch (err: any) {
      console.error("Role selection error:", err);
      toast.error(err.message || "Failed to save role");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-6 py-12">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-[20%] -left-[10%] h-[50%] w-[50%] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-[10%] -right-[10%] h-[40%] w-[40%] rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="text-center mb-10 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl text-primary-foreground shadow-lg" style={{ background: "var(--gradient-hero)" }}>
          <span className="text-3xl font-black">B</span>
        </div>
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl mb-4">
          Who are you?
        </h1>
        <p className="text-lg text-muted-foreground">
          Select your path to continue your journey with Botnoi Academy.
        </p>
      </div>

      <div className="grid w-full max-w-4xl gap-6 sm:grid-cols-2 animate-in fade-in slide-in-from-bottom-8 duration-700">
        {/* Student / TN Path */}
        <Card className="group relative overflow-hidden rounded-3xl border-2 transition-all hover:border-primary hover:shadow-2xl hover:shadow-primary/20">
          <CardHeader className="text-center space-y-4 pb-4">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-110">
              <GraduationCap className="h-10 w-10" />
            </div>
            <CardTitle className="text-2xl font-bold">🎓 TN (Trainee)</CardTitle>
            <CardDescription className="text-base h-12">
              For students and learners who want to develop skills and find internships.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center pb-8">
            <Button 
              size="lg" 
              className="w-full rounded-xl" 
              disabled={loading}
              onClick={() => handleSelectRole("TN")}
            >
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Select TN"}
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </CardContent>
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
        </Card>

        {/* SME Path */}
        <Card className="group relative overflow-hidden rounded-3xl border-2 transition-all hover:border-blue-500 hover:shadow-2xl hover:shadow-blue-500/20">
          <CardHeader className="text-center space-y-4 pb-4">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-500/10 text-blue-500 transition-transform group-hover:scale-110">
              <Building2 className="h-10 w-10" />
            </div>
            <CardTitle className="text-2xl font-bold">💼 SME / General</CardTitle>
            <CardDescription className="text-base h-12">
              For businesses and individuals looking for services and talent.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center pb-8">
            <Button 
              size="lg" 
              variant="outline"
              className="w-full rounded-xl border-2 hover:bg-blue-500 hover:text-white hover:border-blue-500" 
              disabled={loading}
              onClick={() => handleSelectRole("SME")}
            >
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Select SME"}
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </CardContent>
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-blue-500/5 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
        </Card>
      </div>

      <div className="mt-12 text-center text-sm text-muted-foreground animate-in fade-in duration-1000">
        Changed your mind? <Link to="/login" className="text-primary hover:underline font-medium">Return to log in</Link>
      </div>
    </div>
  );
}
