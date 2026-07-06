import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ size = "md", className }: { size?: "sm" | "md"; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span
        className={cn(
          "flex items-center justify-center rounded-lg bg-primary text-primary-foreground",
          size === "md" ? "h-7 w-7" : "h-6 w-6"
        )}
      >
        <Zap size={size === "md" ? 14 : 12} fill="currentColor" strokeWidth={0} />
      </span>
      <span
        className={cn(
          "font-bold tracking-tight text-foreground",
          size === "md" ? "text-[17px]" : "text-[15px]"
        )}
      >
        jobflow<span className="text-accent">.</span>
      </span>
    </span>
  );
}
