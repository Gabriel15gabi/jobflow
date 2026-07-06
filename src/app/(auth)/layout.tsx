import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Link href="/" className="text-xl font-bold text-foreground">
            JobFlow <span className="text-primary">AI</span>
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}
