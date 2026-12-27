# LECCIONES.md — detailing-app

> Se alimenta al cerrar cada tarea con gates verdes (máx. una entrada por tarea).
> La destilación periódica migra antipatrones a ANTIPATRONES.md global del harness.

| fecha | task | tipo | qué pasó | por qué | regla nueva |
|---|---|---|---|---|---|
| 2026-12-27 | TASK-001..003 | lección | `exactOptionalPropertyTypes: true` rompió builds al pasar Zod optionals con `undefined` vía spread a tipos con `?` | Con strict máximo, `prop?: T` no acepta `undefined` implícito; los spreads de datos parseados generan `T \| undefined` | Al definir puertos/contratos de repos, escribir `prop?: T \| undefined` y construir los patches con spreads condicionales en vez de pasar el objeto parseado directo |
| 2026-12-27 | TASK-004..008 | lección | Componentes vendored de affectUI y rutas Next 16 fallaron type-check con `exactOptionalPropertyTypes`/`noUncheckedIndexedAccess` y `searchParams` sin `await` | El tsconfig estricto del repo es más severo que el de librerías externas y Next 16 expone `searchParams`/`params` como `Promise`; los componentes con hooks requieren `'use client'` explícito | Al vendorizar componentes externos, ajustar solo los 1-2 puntos incompatibles en vez de relajar el tsconfig global; en App Router tipar `searchParams: Promise<...>` y marcar `'use client'` en todo componente con hooks |
