# JobFlow AI

Un tracker de candidaturas de empleo full-stack (Next.js + MongoDB) con un motor de matching por IA
y un motor de automatización propio — como Make/Zapier, pero especializado en tu búsqueda de trabajo.

Nace de un problema real: gestionar decenas de candidaturas, adaptar la carta de presentación a
cada oferta y no perder el hilo de los seguimientos. En lugar de usar Make/Zapier para eso, aquí
el motor de automatización está construido a mano — disparadores, pasos encadenados y un log de
ejecuciones, todo modelado en MongoDB.

## Características

- **Kanban de candidaturas** con drag & drop entre estados (wishlist → aplicado → entrevista → oferta / rechazado).
- **Matching por IA**: pega la descripción de una oferta y obtén un score de compatibilidad contra
  tu perfil, con habilidades que coinciden y las que faltan.
- **Generador de cartas de presentación** a partir de la oferta y tu perfil.
- **Motor de automatización propio**: workflows con un disparador (nueva candidatura, cambio de
  estado, recordatorio vencido, manual) y una cadena de pasos (calcular match, generar carta, crear
  recordatorio, cambiar estado, notificar). Cada ejecución queda registrada con su resultado
  paso a paso.
- **Cron real en producción**: un [Vercel Cron](vercel.json) diario dispara de verdad el
  procesamiento de recordatorios vencidos — no todo en este proyecto es simulado.
- **Analíticas**: funnel por estado, distribución del score de match y candidaturas por semana.
- **Perfil + CV**: sube un PDF y se extraen automáticamente las habilidades detectadas.
- **Notificaciones in-app** generadas por las automatizaciones (incluye un canal "email simulado").

### Sobre la IA

El matching y la generación de contenido son **deterministas y simulados** (comparación de
keywords contra un diccionario de skills, plantillas de carta) — no hay coste ni dependencia de una
API key, y el proyecto funciona igual de bien en local que desplegado. La lógica vive en
[`src/lib/ai/matching.ts`](src/lib/ai/matching.ts) y [`src/lib/ai/coverLetter.ts`](src/lib/ai/coverLetter.ts),
aisladas justo para que sea trivial sustituirlas por una llamada real a Claude u OpenAI.

## Stack técnico

- **Next.js 16** (App Router, Route Handlers, Server Actions)
- **MongoDB Atlas** + Mongoose
- **Auth.js (NextAuth v5)** con credenciales (email/contraseña) y roles
- **Tailwind CSS v4** + design system propio
- **@dnd-kit** para el kanban, **recharts** para las gráficas
- **Zod** para validación, **pdf-parse-fork** para leer CVs
- **Vitest** para tests unitarios, **GitHub Actions** para CI

## Puesta en marcha

1. Instala dependencias:

   ```bash
   npm install
   ```

2. Crea un cluster gratuito en [MongoDB Atlas](https://cloud.mongodb.com) y copia la cadena de conexión.

3. Copia el archivo de entorno y complétalo:

   ```bash
   cp .env.local.example .env.local
   ```

   - `MONGODB_URI`: tu cadena de conexión de Atlas.
   - `AUTH_SECRET`: genera uno con `openssl rand -base64 32`.

4. (Opcional pero recomendado) Genera datos de demo — un usuario, 5 candidaturas realistas y 2
   workflows ya configurados:

   ```bash
   npm run seed
   ```

   Credenciales de demo tras el seed: `demo@jobflow.ai` / `demo1234` (también accesibles desde el
   botón **"Ver demo en vivo"** de la landing).

5. Arranca el servidor de desarrollo:

   ```bash
   npm run dev
   ```

## Tests

```bash
npm run test    # vitest — motor de matching, generador de cartas, analíticas
npm run lint    # eslint
npm run build   # type-check + build de producción
```

## Despliegue (Vercel)

1. Importa el repo en Vercel y define las variables de entorno (`MONGODB_URI`, `AUTH_SECRET`,
   `AUTH_URL` con tu dominio de Vercel).
2. El archivo [`vercel.json`](vercel.json) ya registra el cron diario de recordatorios. Si quieres
   protegerlo, añade una variable `CRON_SECRET` — Vercel la envía automáticamente como header
   `Authorization` a las rutas de cron.

## Estructura relevante

```
src/
  app/                  rutas (App Router) — landing, auth, dashboard, API
  components/ui/        design system (Button, Card, Badge, Input...)
  lib/ai/                motor de matching y generación de contenido (simulado)
  lib/automation/        motor de ejecución de workflows
  models/                esquemas de Mongoose
scripts/seed.ts          datos de demo
vercel.json              cron de recordatorios
```
