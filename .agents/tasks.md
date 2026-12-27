# detailing-app — tasks.md

> Una tarea = un scope estricto. Los agentes implementan solo dentro de scope.
> El humano marca done cambiando `- [ ]` por `- [x]`.

## TASK-001: Inicializar base modular, esquema Drizzle y seed inicial
- [ ]
- difficulty: T3
- description: Crear estructura modular (`src/core`, `src/db/schema`, `src/modules`, `src/adapters`) sobre PostgreSQL (Supabase) con Drizzle (`snake_case` en DB, `camelCase` en TS, UUID y `created_at` en toda tabla). Definir `clients`, `vehicles` (`plate` única), `services` (`category`: `quick_wash` | `detailing`, duración en minutos y precio base), `work_bays` (espacios/boxes con tipo soportado), `appointments`, `site_theme`, `site_pages`, `page_sections`, `content_revisions`, `message_templates`, `messages` y `audit_log`, más seed realista.
- scope: package.json, drizzle.config.ts, src/core/**, src/db/**
- acceptance: `npx tsc --noEmit && npx drizzle-kit push && npm run db:seed` finaliza con exit code 0 y las tablas contienen servicios de lavado rápido y detailing, bahías y bloques CMS iniciales.

## TASK-002: Implementar casos de uso del CMS por bloques y revisiones
- [ ]
- difficulty: T3
- description: Implementar el dominio `cms` con validación Zod para `site_theme` y bloques (`hero`, `services_grid`, `before_after`, `pricing_cards`, `testimonials`, `faq`, `cta_banner`). Exponer casos de uso `upsertSection`, `reorderSections`, `updateThemeTokens`, `publishPage` y `rollbackRevision` con escritura en `audit_log`.
- scope: src/modules/cms/**, specs/cms-builder.feature
- acceptance: `npm test src/modules/cms` pasa validación Zod de bloques, flujo draft/publish y rollback a una revisión previa.

## TASK-003: Implementar catálogo, bahías de trabajo, reservas y CRM
- [ ]
- difficulty: T3
- description: Implementar casos de uso puros en `catalog` (`services` y `work_bays` con disponibilidad/bloqueo manual de recursos), `booking` (cálculo de slots libres según duración del servicio y capacidad de `work_bays` diferenciando `quick_wash` y `detailing`, más máquina de estados `pendiente -> confirmado -> en_proceso -> listo_para_retirar -> entregado | cancelado`) y `crm` (`clients`, `vehicles` por patente e historial).
- scope: src/modules/catalog/**, src/modules/booking/**, src/modules/crm/**, specs/booking.feature, specs/vehicle-portal.feature
- acceptance: `npm test src/modules/catalog src/modules/booking src/modules/crm` valida no solapamiento por bahía, bloqueo de slots, transiciones de estado y búsqueda de historial por `plate`.

## TASK-004: Construir servidor MCP propio sobre casos de uso compartidos
- [ ]
- difficulty: T2
- description: Crear el adaptador MCP exponiendo resources (`site://theme`, `site://pages/{slug}`, `catalog://services`, `booking://rules`, `booking://work_bays`, `messaging://templates`) y tools mapeadas 1:1 a `src/modules/**`. Incluir auth por scope (`read_only`, `cms_editor`, `ops_admin`), soporte de `dryRun` y registro automático en `audit_log`.
- scope: src/adapters/mcp/**, package.json
- acceptance: `npm test src/adapters/mcp` verifica ejecución en modo `dryRun` y real, rechazo por scope inválido y trazabilidad en `audit_log`.

## TASK-005: Renderizar landing dinámica con UI de botones responsive
- [ ]
- difficulty: T2
- description: Construir la landing pública usando Shadcn UI y Lucide Icons, inyectando `site_theme` como CSS variables y renderizando `page_sections` desde `src/modules/cms/`. Priorizar diseño moderno, mobile-first, `'use client'` mínimo y botones/tarjetas táctiles (`min-h-11`) con CTA directo a reservar.
- scope: src/app/(public)/page.tsx, src/app/(public)/layout.tsx, src/components/modules/cms/**, src/components/ui/**
- acceptance: `npx tsc --noEmit && npm run build` pasan sin errores y la home renderiza bloques dinámicos sin scroll horizontal en `390x844` y `1440x900`.

## TASK-006: Implementar flujo de reserva por botones y portal del vehículo
- [ ]
- difficulty: T2
- description: Crear `/reservar` como flujo guiado con botones grandes (seleccionar servicio -> elegir día y chip de horario/disponibilidad real por bahía -> datos de cliente y patente -> confirmar) usando Server Actions con contrato `{ success, data?, error? }`. Crear `/mi-vehiculo` para ver estado actual, historial y avisos por patente o código.
- scope: src/app/(public)/reservar/**, src/app/(portal)/mi-vehiculo/**, src/adapters/web/booking/**, src/components/modules/booking/**
- acceptance: `npm test && npm run build` pasan y un usuario puede consultar disponibilidad real, completar una reserva y verificar su estado en `/mi-vehiculo` desde móvil y desktop.

## TASK-007: Implementar módulo de mensajería y plantillas editables
- [ ]
- difficulty: T2
- description: Implementar `messaging` con interfaz `NotificationProvider` (proveedor inicial mock + generador de enlace `wa.me` listo para enchufar WhatsApp API o email), plantillas editables con variables (`{nombre}`, `{vehiculo}`, `{patente}`, `{servicio}`, `{hora}`) y registro de cada aviso/notificación en `messages`.
- scope: src/modules/messaging/**, specs/messaging.feature
- acceptance: `npm test src/modules/messaging` verifica interpolación de variables, generación de enlace de aviso y persistencia en `messages`.

## TASK-008: Construir dashboard admin con reservas, recursos, CRM y avisos
- [ ]
- difficulty: T2
- description: Crear `/admin` con vistas intuitivas de botones (`min-h-11`): agenda diaria de `appointments` con acciones en 1 toque (`Confirmar`, `Iniciar`, `Listo para retirar`, `Entregado`, `Avisar`), grilla de disponibilidad y bloqueo de `work_bays`/slots, base de `clients` y `vehicles` con historial, envío de avisos al cliente y KPIs básicos. Todos los wrappers web devuelven `{ success, data?, error? }`.
- scope: src/app/(admin)/admin/**, src/modules/analytics/**, src/adapters/web/admin/**, src/components/modules/admin/**, specs/admin-crm.feature
- acceptance: `npx tsc --noEmit && npm run lint && npm run build` pasan y desde `/admin` se pueden gestionar estados de turnos, bloquear/liberar bahías, ver clientes/autos y disparar avisos registrados en `messages`.
