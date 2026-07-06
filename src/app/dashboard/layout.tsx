import Link from "next/link";
import { auth } from "@/auth";
import { logoutAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/Button";
import { NavLinks } from "./NavLinks";
import { MobileNav } from "./MobileNav";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { LogOut } from "lucide-react";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-60 flex-col border-r border-border bg-white px-4 py-6 sm:flex">
        <Link href="/" className="mb-8 px-3 text-[17px] font-bold tracking-tight">
          JobFlow<span className="text-accent">AI</span>
        </Link>
        <NavLinks />
        <div className="mt-auto rounded-xl bg-background p-3 text-xs text-muted">
          <p className="font-medium text-foreground">{session?.user?.name}</p>
          <p className="mt-0.5 capitalize">{session?.user?.role}</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-white/80 px-4 py-3 backdrop-blur-md sm:px-6">
          <Link href="/" className="text-[15px] font-bold tracking-tight sm:hidden">
            JobFlow<span className="text-accent">AI</span>
          </Link>
          <div className="hidden text-sm text-muted sm:block">
            Hola, <span className="font-medium text-foreground">{session?.user?.name}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <NotificationBell />
            <form action={logoutAction}>
              <Button type="submit" variant="ghost" size="sm" aria-label="Cerrar sesión">
                <LogOut size={16} />
                <span className="hidden sm:inline">Salir</span>
              </Button>
            </form>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-32 pt-6 sm:px-6 sm:pb-10">
          {children}
        </main>
      </div>

      <MobileNav />
    </div>
  );
}
