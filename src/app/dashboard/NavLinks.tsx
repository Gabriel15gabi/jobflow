"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutGrid, Workflow, BarChart3, User } from "lucide-react";

export const NAV_LINKS = [
  { href: "/dashboard", label: "Candidaturas", icon: LayoutGrid },
  { href: "/dashboard/workflows", label: "Automatizaciones", icon: Workflow },
  { href: "/dashboard/analytics", label: "Analíticas", icon: BarChart3 },
  { href: "/dashboard/profile", label: "Perfil", icon: User },
];

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {NAV_LINKS.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-accent-soft text-accent"
                : "text-muted hover:bg-zinc-100 hover:text-foreground"
            )}
          >
            <link.icon size={18} strokeWidth={active ? 2.4 : 2} />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
