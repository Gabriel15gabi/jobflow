import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { demoLoginAction } from "@/lib/actions/auth";
import {
  Workflow,
  Target,
  BarChart3,
  FileText,
  Bell,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: Target,
    title: "Matching por IA",
    description:
      "Pega una oferta y obtén un score de compatibilidad contra tu perfil, con habilidades que coinciden y las que te faltan.",
  },
  {
    icon: Workflow,
    title: "Motor de automatización",
    description:
      "Crea workflows tipo Make/Zapier: cuando cambia el estado de una candidatura, encadena acciones automáticas.",
  },
  {
    icon: FileText,
    title: "Generador de cartas",
    description: "Borradores de carta de presentación generados a partir de la oferta y tu perfil.",
  },
  {
    icon: BarChart3,
    title: "Analíticas",
    description: "Funnel de candidaturas, tasa de respuesta y distribución de scores de match.",
  },
  {
    icon: Bell,
    title: "Notificaciones",
    description: "Registro de eventos y recordatorios generados por tus automatizaciones.",
  },
  {
    icon: Sparkles,
    title: "100% autocontenido",
    description: "IA simulada de forma determinista para la demo — lista para enchufar Claude u OpenAI reales.",
  },
];

export default function Home() {
  return (
    <div className="flex-1">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="text-lg font-bold">
            JobFlow <span className="text-primary">AI</span>
          </span>
          <nav className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-muted hover:text-foreground">
              Iniciar sesión
            </Link>
            <Link href="/register">
              <Button size="sm">Crear cuenta</Button>
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-20 text-center">
        <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
          Automatiza tu búsqueda de empleo con tu propio motor de IA
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">
          JobFlow AI es un tracker de candidaturas full-stack con matching por IA y un motor de
          automatización propio — como Make, pero especializado en encontrar tu próximo trabajo.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <form action={demoLoginAction}>
            <Button size="lg" type="submit">
              Ver demo en vivo
            </Button>
          </form>
          <Link href="/register">
            <Button size="lg" variant="secondary">
              Crear cuenta gratis
            </Button>
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title}>
              <CardContent className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <feature.icon size={20} />
                </div>
                <h3 className="font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <footer className="border-t border-border py-6 text-center text-sm text-muted">
        Construido con Next.js, MongoDB y una automatización de IA hecha a mano.
      </footer>
    </div>
  );
}
