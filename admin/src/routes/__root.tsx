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
import { adminSupabase, signOutAdmin, adminSession } from "@/lib/adminAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogIn, LogOut, User as UserIcon, Building2, GraduationCap, PartyPopper, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast, Toaster } from "sonner";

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
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isCheckingRole, setIsCheckingRole] = useState(true);

  useEffect(() => {
    adminSupabase.auth.getSession().then(({ data: { session } }) => {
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
    } = adminSupabase.auth.onAuthStateChange((event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        checkUserStatus(currentUser);
      } else {
        setIsCheckingRole(false);
        setUserRole(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const checkUserStatus = async (currentUser: User) => {
    try {
      setIsCheckingRole(true);
      const session = adminSession.get();
      if (!session || currentUser.email !== session) {
        const path = window.location.pathname;
        if (!["/admin/login"].includes(path)) {
          window.location.href = "/admin/login";
        }
        return;
      }

      // Fetch user role
      const { data: userData } = await adminSupabase
        .from("users")
        .select("role")
        .eq("uid", currentUser.id)
        .maybeSingle();
      
      setUserRole(userData?.role || "ADMIN"); // Default to ADMIN if in admin_users but not in users table yet
    } catch (err) {
      console.error("Error in checkUserStatus:", err);
      const path = window.location.pathname;
      if (!["/admin/login"].includes(path)) {
        window.location.href = "/admin/login";
      }
    } finally {
      setIsCheckingRole(false);
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen flex flex-col">
        <SiteHeader user={user} role={userRole} />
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
        <Toaster />
      </div>
    </QueryClientProvider>
  );
}

function SiteHeader({ user, role }: { user: User | null; role: string | null }) {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        <div className="flex items-center gap-6 shrink-0">
          <Link to="/admin/dashboard" className="flex items-center gap-2 font-bold">
            <span className="grid h-8 w-8 place-items-center rounded-lg text-primary-foreground" style={{ background: "var(--gradient-hero)" }}>
              B
            </span>
            <span className="text-foreground text-lg hidden sm:inline">Botnoi Academy Admin</span>
          </Link>
          {user && (
            <nav className="hidden md:flex gap-4 text-sm font-medium">
              <Link to="/admin/dashboard" className="text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>
                Applicants
              </Link>
              <Link to="/admin/teams" className="text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>
                Teams
              </Link>
              <Link to="/admin/services" className="text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>
                Services
              </Link>
              <Link to="/admin/projects" className="text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>
                Projects
              </Link>
              <Link to="/admin/chat" className="text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>
                Messages
              </Link>
              {role === "ADMIN" && (
                <Link to="/admin/users" className="text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>
                  Users
                </Link>
              )}
            </nav>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <Button variant="ghost" size="sm" onClick={async () => { await signOutAdmin(); window.location.href = "/admin/login"; }} className="text-muted-foreground hover:text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          ) : (
            <Button size="sm" asChild style={{ background: "var(--gradient-hero)" }}>
              <Link to="/admin/login">
                <LogIn className="mr-2 h-4 w-4" />
                Admin Login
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
