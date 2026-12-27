# LECCIONES.md — detailing-app

> Se alimenta al cerrar cada tarea con gates verdes (máx. una entrada por tarea).
> La destilación periódica migra antipatrones a ANTIPATRONES.md global del harness.

| fecha | task | tipo | qué pasó | por qué | regla nueva |
|---|---|---|---|---|---|
| 2026-12-27 | TASK-001..003 | lección | `exactOptionalPropertyTypes: true` rompió builds al pasar Zod optionals con `undefined` vía spread a tipos con `?` | Con strict máximo, `prop?: T` no acepta `undefined` implícito; los spreads de datos parseados generan `T \| undefined` | Al definir puertos/contratos de repos, escribir `prop?: T \| undefined` y construir los patches con spreads condicionales en vez de pasar el objeto parseado directo |
