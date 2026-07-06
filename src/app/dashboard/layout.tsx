import Link from "next/link";
import { auth } from "@/auth";
import { logoutAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/Button";
import { NavLinks } from "./NavLinks";
import { NotificationBell } from "@/components/notifications/NotificationBell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 flex-col border-r border-border bg-white p-5 sm:flex">
        <Link href="/" className="mb-8 text-lg font-bold">
          JobFlow <span className="text-primary">AI</span>
        </Link>
        <NavLinks />
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border bg-white px-6 py-3">
          <div className="text-sm text-muted">
            {session?.user?.name} <span className="text-slate-300">·</span>{" "}
            <span className="capitalize">{session?.user?.role}</span>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <form action={logoutAction}>
              <Button type="submit" variant="ghost" size="sm">
                Cerrar sesión
              </Button>
            </form>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
