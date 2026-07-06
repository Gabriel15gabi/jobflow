"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_LINKS } from "./NavLinks";

/**
 * Instagram-style floating bottom navigation, mobile only.
 * The dashboard <main> reserves bottom padding so content never hides behind it.
 */
export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-4 z-40 flex items-center justify-around rounded-2xl border border-border bg-white/90 py-2 shadow-[0_8px_30px_rgb(0,0,0,0.12)] backdrop-blur-md sm:hidden"
      style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      {NAV_LINKS.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-label={link.label}
            className={cn(
              "flex flex-col items-center gap-0.5 rounded-xl px-4 py-1.5 transition-colors",
              active ? "text-accent" : "text-muted active:text-foreground"
            )}
          >
            <link.icon size={22} strokeWidth={active ? 2.5 : 2} />
            <span
              className={cn(
                "h-1 w-1 rounded-full transition-opacity",
                active ? "bg-accent opacity-100" : "opacity-0"
              )}
            />
          </Link>
        );
      })}
    </nav>
  );
}
