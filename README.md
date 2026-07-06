# JobFlow

Tracker de candidaturas de empleo con matching por IA y un motor de automatización propio, construido con Next.js 16 y MongoDB.

Lo empecé para resolver un problema que tenía de verdad: llevaba mi búsqueda de empleo en una hoja de cálculo y perdía el hilo de los seguimientos, las cartas de presentación y qué ofertas encajaban conmigo. Vengo de trabajar con Make y Zapier para automatizar procesos, así que en lugar de conectar herramientas externas decidí construir el motor de automatización desde cero: disparadores, pasos encadenados y un registro de ejecuciones, todo modelado en MongoDB.

Se puede probar sin registro desde el botón "Ver demo en vivo" de la landing, que entra con una cuenta poblada de datos de ejemplo.

## Qué hace

- Kanban de candidaturas con drag and drop entre estados (wishlist, aplicado, entrevista, oferta, rechazado). En móvil las columnas se deslizan en horizontal y el arrastre se activa con pulsación larga.
- Matching contra tu perfil: pegas la descripción de una oferta y obtienes un score de compatibilidad, con las habilidades que coinciden y las que faltan.
- Generador de borradores de carta de presentación a partir de la oferta y tu perfil.
- Workflows de automatización: eliges un disparador (nueva candidatura, cambio de estado, recordatorio vencido o manual) y una cadena de pasos (calcular match, generar carta, crear recordatorio, cambiar estado, notificar). Cada ejecución queda registrada paso a paso con su resultado.
- Analíticas: funnel por estado, distribución de scores y candidaturas creadas por semana.
- Perfil con subida de CV en PDF, del que se extraen las habilidades detectadas.
- Notificaciones in-app generadas por las automatizaciones.
- Un cron diario en producción (Vercel Cron) procesa los recordatorios vencidos y dispara los workflows correspondientes.
- Modo claro y oscuro, con detección de la preferencia del sistema.

## Sobre la IA

El matching y la generación de contenido son deterministas: comparación de keywords contra un diccionario de skills con sinónimos, y plantillas para las cartas. No hay dependencia de ninguna API externa, con lo que el proyecto funciona igual en local que desplegado y no genera costes.

Fue una decisión deliberada. La lógica vive aislada en `src/lib/ai/matching.ts` y `src/lib/ai/coverLetter.ts` con la misma interfaz que tendría un cliente real, de forma que sustituirla por llamadas a Claude o a OpenAI es cuestión de cambiar esos dos módulos sin tocar el resto de la aplicación.

## Stack

- Next.js 16 (App Router, Route Handlers, Server Actions)
- MongoDB Atlas con Mongoose
- Auth.js v5 con credenciales y roles
- Tailwind CSS v4, con design system propio y tema claro/oscuro por variables CSS
- dnd-kit para el kanban y recharts para las gráficas
- Zod para validación, pdf-parse-fork para leer los CVs
- Vitest para tests unitarios y GitHub Actions para CI

## Desarrollo local

Requisitos: Node 20+ y un cluster de MongoDB (el tier gratuito de Atlas sirve).

```bash
npm install
cp .env.local.example .env.local
```

En `.env.local`:

- `MONGODB_URI`: cadena de conexión de Atlas.
- `AUTH_SECRET`: cualquier secreto largo. Se puede generar con `openssl rand -base64 32`.

Con eso configurado:

```bash
npm run seed   # opcional: usuario demo, 5 candidaturas y 2 workflows de ejemplo
npm run dev
```

Credenciales del usuario demo tras el seed: `demo@jobflow.ai` / `demo1234`.

## Tests y calidad

```bash
npm run test    # vitest: motor de matching, generador de cartas, analíticas
npm run lint
npm run build
```

El CI de GitHub Actions ejecuta lint, tests y build en cada push.

## Despliegue

Pensado para Vercel:

1. Importar el repositorio y definir `MONGODB_URI`, `AUTH_SECRET` y `AUTH_URL` (el dominio de producción).
2. `vercel.json` ya registra el cron diario de recordatorios. Para protegerlo, basta con definir `CRON_SECRET`; Vercel lo envía como header a la ruta del cron y esta lo valida.
3. En Atlas, permitir el acceso de red desde cualquier IP, ya que las IPs de Vercel son dinámicas.

## Estructura

```
src/
  app/              rutas: landing, auth, dashboard y API
  components/ui/    design system (Button, Card, Badge, Input, Logo...)
  lib/ai/           matching y generación de contenido
  lib/automation/   motor de ejecución de workflows
  models/           esquemas de Mongoose
scripts/seed.ts     datos de demo
vercel.json         cron de recordatorios
```
