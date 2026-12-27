# AGENTS.md — detailing-app

> Contrato de este repo para TODOS los agentes (Claude, Gemini, OpenCode).
> CLAUDE.md y GEMINI.md son symlinks a este archivo: editá solo acá.
> Trabajá EXCLUSIVAMENTE dentro de este repo. No leas ni toques otros proyectos.

## Proyecto
Web app modular (turnero, landing dinámica estilo CMS, portal del vehículo y dashboard admin) para un lavadero y taller de detailing con dos flujos: **Quick Washing** (alta frecuencia, corto) y **Detailing Treatments** (larga duración), asignados por bahía/box (`work_bay`). Incluye un servidor MCP propio desde el día 0 para editar contenido, tema, servicios y operación sin redeploy.

## Docs y tasks del agente (`.agents/`)
Todo lo que el agente necesita vive en `.agents/` — buscar acá primero, no en la raíz.
- `.agents/AGENTS.md` — este contrato (fuente única; CLAUDE.md y GEMINI.md son symlinks)
- `.agents/tasks.md` — fuente de verdad de las `TASK-NNN` (scope, acceptance, checkbox done)
- `.agents/docs/ARCHITECTURE.md` y `.agents/docs/DATABASE.md` — docs técnicos
- `.agents/LECCIONES.md` — lecciones por tarea

Antes de empezar una tarea: leé `.agents/AGENTS.md` + la TASK activa en `.agents/tasks.md` + `.agents/docs/`.

## Stack
TypeScript (strict), Next.js (App Router, RSC, Server Actions), React, Tailwind CSS, Shadcn UI, Lucide Icons, PostgreSQL (Supabase), Drizzle ORM, Zod, `@modelcontextprotocol/sdk`, gestor `npm`.

## Comandos
- setup: `npm install`
- test: `npm test` (propuesto — verificar)
- lint: `npx tsc --noEmit && npm run lint`
- db: `npx drizzle-kit push`
- run: `npm run dev`

## Estructura (destino)
- `.agents/` — docs, tasks y lecciones del agente (ver sección anterior)
- `specs/` — archivos Gherkin `.feature` y specs por tarea (`TASK-NNN.md`)
- `src/core/` — conexión DB, config, auth, permisos, errores y `audit_log`
- `src/db/schema/` — definiciones Drizzle (`snake_case` en DB, `camelCase` en TS)
- `src/modules/` — casos de uso puros, schemas Zod y repositorios (`cms`, `catalog`, `booking`, `crm`, `messaging`, `analytics`)
- `src/adapters/web/` — Server Actions / handlers que envuelven `src/modules/`
- `src/adapters/mcp/` — servidor MCP (tools + resources) mapeado 1:1 a `src/modules/`
- `src/components/ui/` — primitivos Shadcn UI
- `src/components/modules/` — bloques CMS y componentes de dominio
- `src/app/` — rutas App Router separadas en `(public)`, `(portal)` y `(admin)`

## Convenciones
- **Lógica única:** ninguna regla de negocio ni query directa de negocio vive en `src/app/`, Server Components ni handlers MCP; todo pasa por `src/modules/<feature>/` con validación Zod.
- **Tipado y dependencias:** TypeScript estricto, prohibido `any`; no instalar nuevas dependencias sin confirmación explícita.
- **Contrato de respuesta:** Server Actions (y wrappers web) devuelven siempre `{ success: boolean; data?: T; error?: string }`.
- **Base de datos:** tablas y columnas en `snake_case`, exports TS en `camelCase`; toda tabla incluye `id` (UUID) y `created_at`. Entidades canónicas: `clients`, `vehicles` (`plate` única), `services`, `work_bays`, `appointments`.
- **CMS data-driven y UI de botones:** no hardcodear textos comerciales, precios, horarios ni colores en TSX (usar `site_theme` + `page_sections`). Usar `'use client'` solo si hace falta estado, eventos o APIs del browser; priorizar botones y chips táctiles (`min-h-11`) en móvil (`390px`) y desktop (`1440px`).
- **MCP y no especulación:** toda mutación MCP valida scope, soporta `dryRun` y escribe en `audit_log`. Si faltan reglas de negocio o campos de DB, preguntar antes de escribir código.

## Scope por defecto
No tocar sin tarea explícita: `.agents/**` (contrato, tasks, docs y lecciones del agente), `src/db/migrations/` (migraciones ya aplicadas), `.github/`, `.env*`, configuración de despliegue/infra y archivos fuera del `scope` declarado en la `TASK-NNN` activa.

## Gotchas
<!-- Vacío por ahora: documentar aquí trampas reales cuando aparezcan -->

## Lecciones
Al cerrar una tarea con gates verdes, añade a `.agents/LECCIONES.md`: fecha / task / tipo (lección|antipatrón|error) / qué pasó / por qué / regla nueva. Máximo una entrada por tarea.
