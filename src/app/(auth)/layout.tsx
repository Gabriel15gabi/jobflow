import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-background px-4">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_35%_at_50%_0%,rgba(79,70,229,0.07),transparent)]"
      />
      <div className="animate-slide-up relative w-full max-w-sm">
        <div className="mb-8 text-center">
          <Link href="/" className="text-xl font-bold tracking-tight text-foreground">
            JobFlow<span className="text-accent">AI</span>
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}
