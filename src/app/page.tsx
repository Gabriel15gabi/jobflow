import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { demoLoginAction } from "@/lib/actions/auth";
import {
  Workflow,
  Target,
  BarChart3,
  FileText,
  Bell,
  Sparkles,
  ArrowRight,
  Plus,
  Cpu,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Target,
    title: "Matching por IA",
    description:
      "Pega una oferta y obtén un score de compatibilidad contra tu perfil, con las habilidades que coinciden y las que faltan.",
  },
  {
    icon: Workflow,
    title: "Motor de automatización",
    description:
      "Workflows tipo Make/Zapier: un disparador encadena acciones automáticas sobre tus candidaturas.",
  },
  {
    icon: FileText,
    title: "Generador de cartas",
    description:
      "Borradores de carta de presentación generados a partir de la oferta y tu perfil.",
  },
  {
    icon: BarChart3,
    title: "Analíticas",
    description:
      "Funnel de candidaturas, tasa de respuesta y distribución de scores de match.",
  },
  {
    icon: Bell,
    title: "Notificaciones",
    description:
      "Registro de eventos y recordatorios generados por tus automatizaciones.",
  },
  {
    icon: Sparkles,
    title: "100% autocontenido",
    description:
      "IA simulada de forma determinista — sin API keys, lista para enchufar Claude u OpenAI reales.",
  },
];

const steps = [
  {
    icon: Plus,
    title: "Añade la oferta",
    description: "Pega la descripción del puesto que te interesa.",
  },
  {
    icon: Cpu,
    title: "La IA calcula el match",
    description: "Score de compatibilidad y gaps de habilidades al instante.",
  },
  {
    icon: Zap,
    title: "El workflow hace el resto",
    description: "Carta generada, recordatorios programados, todo registrado.",
  },
];

export default function Home() {
  return (
    <div className="flex-1 bg-white">
      <header className="sticky top-0 z-30 border-b border-border bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="text-[17px] font-bold tracking-tight">
            JobFlow<span className="text-accent">AI</span>
          </span>
          <nav className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/login"
              className="px-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
            >
              Iniciar sesión
            </Link>
            <Link href="/register">
              <Button size="sm">Crear cuenta</Button>
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_45%_at_50%_0%,rgba(79,70,229,0.08),transparent)]"
        />
        <div className="relative mx-auto max-w-6xl px-6 pb-20 pt-16 text-center sm:pb-28 sm:pt-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-1.5 text-xs font-medium text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Next.js 16 · MongoDB · Motor de IA propio
          </span>

          <h1 className="mx-auto mt-8 max-w-3xl text-4xl font-bold tracking-tighter text-foreground sm:text-6xl">
            Tu búsqueda de empleo,{" "}
            <span className="text-accent">en piloto automático</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base text-muted sm:text-lg">
            Tracker de candidaturas con matching por IA y un motor de
            automatización propio — como Make, pero especializado en encontrar
            tu próximo trabajo.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <form action={demoLoginAction} className="w-full sm:w-auto">
              <Button size="lg" type="submit" className="w-full sm:w-auto">
                Ver demo en vivo <ArrowRight size={16} />
              </Button>
            </form>
            <Link href="/register" className="w-full sm:w-auto">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                Crear cuenta gratis
              </Button>
            </Link>
          </div>

          <p className="mt-6 text-xs text-muted">
            Sin tarjeta, sin API keys — la demo se genera con datos reales de ejemplo.
          </p>
        </div>
      </section>

      <section className="border-t border-border bg-background">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-6">
            {steps.map((step, index) => (
              <div key={step.title} className="relative text-center sm:text-left">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground sm:mx-0">
                  <step.icon size={18} />
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-muted">
                  Paso {index + 1}
                </p>
                <h3 className="mt-1 font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-muted">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-white">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
          <div className="mx-auto mb-12 max-w-xl text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Todo lo que automatiza por ti
            </h2>
            <p className="mt-3 text-muted">
              Cada pieza construida a mano: sin servicios externos, todo el motor
              vive en el propio proyecto.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-border bg-white p-6 transition-all hover:border-accent/40 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent transition-transform group-hover:scale-110">
                  <feature.icon size={19} />
                </div>
                <h3 className="mt-4 font-semibold">{feature.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-8 text-center text-sm text-muted sm:flex-row sm:text-left">
          <span className="font-semibold text-foreground">
            JobFlow<span className="text-accent">AI</span>
          </span>
          <span>Next.js · MongoDB · Tailwind · Automatización de IA hecha a mano</span>
        </div>
      </footer>
    </div>
  );
}
