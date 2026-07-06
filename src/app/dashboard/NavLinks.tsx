"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutGrid, Workflow, BarChart3, User } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Candidaturas", icon: LayoutGrid },
  { href: "/dashboard/workflows", label: "Automatizaciones", icon: Workflow },
  { href: "/dashboard/analytics", label: "Analíticas", icon: BarChart3 },
  { href: "/dashboard/profile", label: "Perfil", icon: User },
];

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {links.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active ? "bg-primary/10 text-primary" : "text-muted hover:bg-slate-100"
            )}
          >
            <link.icon size={18} />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
