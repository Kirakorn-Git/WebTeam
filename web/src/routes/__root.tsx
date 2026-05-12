import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { supabase, signInWithGoogle, signOut } from "@/lib/supabase";
import { getUnreadCount } from "@/lib/chat";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogIn, LogOut, User as UserIcon, Building2, GraduationCap, PartyPopper, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import logo from "@/asset/botnoiacademy_logo.svg";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Botnoi Academy — Internship Platform" },
      { name: "description", content: "เส้นทางจากนักศึกษาสู่ Trainee เต็มตัว — สมัคร เรียนรู้ ทำงานจริง กับ Botnoi Academy" },
      { name: "author", content: "Botnoi Academy" },
      { property: "og:title", content: "Botnoi Academy" },
      { property: "og:description", content: "Internship & TN platform mockup" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const [user, setUser] = useState<User | null>(null);
  const [isCheckingRole, setIsCheckingRole] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        checkUserStatus(currentUser);
      } else {
        setIsCheckingRole(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        checkUserStatus(currentUser);
      } else {
        setIsCheckingRole(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const checkUserStatus = async (currentUser: User) => {
    try {
      setIsCheckingRole(true);
      const userId = currentUser.id;
      
      // 1. Check LocalStorage first (instant & resilient)
      const localRole = localStorage.getItem(`user_role_${userId}`);
      if (localRole) {
        setIsCheckingRole(false);
        return;
      }

      // 2. Check user metadata from the current user object (no network call!)
      if (currentUser.user_metadata?.role) {
        localStorage.setItem(`user_role_${userId}`, currentUser.user_metadata.role);
        setIsCheckingRole(false);
        return;
      }

      // 3. Fallback to users table (last resort)
      const { data: userRecord } = await supabase
        .from("users")
        .select("role")
        .eq("uid", userId)
        .maybeSingle();

      if (userRecord?.role) {
        localStorage.setItem(`user_role_${userId}`, userRecord.role);
      } else {
        const path = window.location.pathname;
        if (!["/role-select", "/login", "/signup", "/reset-password"].includes(path)) {
          window.location.href = "/role-select";
        }
      }
    } catch (err) {
      console.error("Error in checkUserStatus:", err);
      const path = window.location.pathname;
      if (!["/role-select", "/login", "/signup", "/reset-password"].includes(path)) {
        window.location.href = "/role-select";
      }
    } finally {
      setIsCheckingRole(false);
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen flex flex-col">
        <SiteHeader user={user} />
        <main className="flex-1">
          {isCheckingRole ? (
            <div className="flex h-[60vh] items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <Outlet />
          )}
        </main>
        <SiteFooter />
      </div>
    </QueryClientProvider>
  );
}

const navLinks = [
  { to: "/", label: "Home", roles: ["all"] },
  { to: "/intern-reviews", label: "Reviews", roles: ["all"] },
  { to: "/stats", label: "Stats", roles: ["all"] },
  { to: "/jobs", label: "Marketplace", roles: ["all"] },
  { to: "/apply", label: "Apply TN", roles: ["TN"] },
  { to: "/quiz", label: "Quiz", roles: ["TN"] },
  { to: "/onboarding", label: "Select Track", roles: ["TN"] },
  { to: "/intern/dashboard", label: "Task Dashboard", roles: ["TN"] },
  { to: "/project-tracking", label: "Project Tracking", roles: ["SME"] },
  { to: "/sme-register", label: "SME Register", roles: ["SME"] },
  { to: "/mentor/team", label: "My Team", roles: ["MENTOR"] },
  { to: "/chat", label: "Messages", roles: ["TN", "SME", "MENTOR"] },
  { to: "/profile", label: "Profile", roles: ["TN", "SME", "MENTOR"] },
] as const;

function SiteHeader({ user }: { user: User | null }) {
  const [localRole, setLocalRole] = useState<string | null>(null);
  const [progress, setProgress] = useState<any>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      const role = localStorage.getItem(`user_role_${user.id}`) || user.user_metadata?.role;
      setLocalRole(role);
      
      async function fetchProgress() {
        const cacheKey = `user_progress_${user.id}`;
        const cached = localStorage.getItem(cacheKey);
        if (cached) setProgress(JSON.parse(cached));

        if (role === "TN") {
          const { data: app } = await supabase.from("applications").select("uid, quiz_score, track").eq("uid", user.id).maybeSingle();
          const newProgress = {
            hasApplication: !!app,
            hasQuizScore: app?.quiz_score !== null && app?.quiz_score !== undefined,
            hasTrack: !!app?.track
          };
          setProgress(newProgress);
          localStorage.setItem(cacheKey, JSON.stringify(newProgress));
        } else if (role === "SME" || role === "MENTOR") {
          const { data: sme } = await supabase.from("sme_profiles").select("uid").eq("uid", user.id).maybeSingle();
          const newProgress = { hasSmeProfile: !!sme };
          setProgress(newProgress);
          localStorage.setItem(cacheKey, JSON.stringify(newProgress));
        }

        if (role === "TN" || role === "SME" || role === "MENTOR") {
          getUnreadCount(user.id).then(count => setUnreadCount(count));
        }
      }
      fetchProgress();
    } else {
      setLocalRole(null);
      setProgress(null);
      setUnreadCount(0);
    }
  }, [user]);

  const userRole = localRole || "STUDENT";
  
  const filteredLinks = navLinks.filter(link => {
    if (!user && !link.roles.includes("all")) return false; // Unauth only sees "all"
    
    if (!link.roles.includes("all") && !link.roles.includes(userRole as any)) return false;

    if (progress) {
      if (link.to === "/apply" && progress.hasApplication) return false;
      if (link.to === "/quiz" && progress.hasQuizScore) return false;
      if (link.to === "/onboarding" && progress.hasTrack) return false;
      if (link.to === "/sme-register" && userRole === "SME" && progress.hasSmeProfile) return false;
    }

    return true;
  });

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-6 py-3">
        <Link to="/" className="flex items-center gap-2 font-bold shrink-0">
          <img src={logo} alt="Botnoi Academy" className="h-8 w-auto" />
          <span className="text-foreground text-lg hidden sm:inline">Botnoi Academy</span>
        </Link>
        <nav className="ml-4 flex flex-1 flex-wrap gap-1 overflow-x-auto text-sm items-center">
          {filteredLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="relative rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground whitespace-nowrap"
              activeProps={{ className: "rounded-md px-3 py-1.5 bg-primary/10 text-primary font-medium" }}
              activeOptions={{ exact: l.to === "/" }}
            >
              {l.label}
              {l.to === "/chat" && unreadCount > 0 && (
                <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-background">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <div className="flex items-center gap-3">
              <Link to="/profile" className="transition-opacity hover:opacity-80">
                <Avatar className="h-8 w-8 border border-border">
                  <AvatarImage src={user.user_metadata.avatar_url} alt={user.user_metadata.full_name} />
                  <AvatarFallback><UserIcon className="h-4 w-4" /></AvatarFallback>
                </Avatar>
              </Link>
              <Button variant="ghost" size="sm" onClick={signOut} className="text-muted-foreground hover:text-destructive hidden sm:flex">
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </div>
          ) : (
            <Button size="sm" asChild style={{ background: "var(--gradient-hero)" }}>
              <Link to="/login">
                <LogIn className="mr-2 h-4 w-4" />
                Sign In
              </Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-secondary/30">
      <div className="mx-auto max-w-7xl px-6 py-6 text-sm text-muted-foreground">
        © {new Date().getFullYear()} Botnoi Academy — Internship Platform Mockup
      </div>
    </footer>
  );
}
