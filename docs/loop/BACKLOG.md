# Backlog del loop

Lo que el loop puede tomar, en orden: `node tools/loop.mjs turno` da la primera tarea abierta, sin frenar y sin
reclamar. El dueño lo dirige desde aquí: la directiva, el orden y lo que entra o sale. Formato de una tarea (lo
comprueba `node tools/loop.mjs check`):

```
- [ ] **ID** título
  - Terminada cuando: lo que se puede comprobar al cerrarla.
  - Frenada: (opcional) lo que espera de afuera; mientras esté, no se toma.
```

Al cerrarla: `- [x]` y la línea termina en `— #P`. Un intento que no llegó deja `  - Intento N: …` debajo.

## Directiva

Consolidar el soporte de la jurisdicción chilena que trajo el PR #1 antes de ampliarlo: que cada fuente avise cuando
cambie de forma o deje de responder, y que lo que el asistente cita de ella esté probado contra datos reales. La
estabilidad va antes que el alcance: un arreglo del producto que la puerta o una fuente muestren rota pasa delante de
cualquier tarea nueva. Lo que no está aquí no se hace por iniciativa propia: se propone en el «Siguiente» de la entrada.

## Tareas

- [x] **CANARIO-CL** Un canario de las fuentes chilenas, como el de la búsqueda web — #5
  - Terminada cuando: `scripts/chile-legal-canary.mjs` (sobre `backend/dist`, como `scripts/websearch-canary.mjs`) hace una búsqueda conocida en BCN, el Tribunal Constitucional, los Tribunales Tributarios y Aduaneros y los Tribunales Ambientales y una lectura en Ley Chile, e imprime por fuente solo el resultado y el tipo de falla (`ok`, `bloqueada`, `cambió de forma`, `sin resultados`, `no responde`), nunca consultas ni textos; sale distinto de 0 si alguna cambió de forma o no trae resultados; la comprobación de forma es una función con pruebas contra los fixtures de `backend/src/lib/chileLegal/__tests__/fixtures/` que fallan si a un fixture le falta un campo que el cliente lee; corrió en vivo desde la sesión y la entrada dice qué respondió cada fuente; y `docs/chile-legal-research.md` dice cómo correrlo.
- [x] **CANARIO-PERIODICO** Correr el canario de las fuentes chilenas en cada iteración del loop — #8
  - Terminada cuando: cada iteración corre `scripts/chile-legal-canary.mjs` sin que se lo pidan, desde `node tools/loop.mjs`, en el paso que ya deja compilado `backend/dist`, y sin alargar la puerta más de lo que tarda el canario; la entrada de la bitácora lleva el resultado por fuente (`ok`, `bloqueada`, `cambió de forma`, `sin resultados`, `no responde`), y `cierre` exige ese campo; una fuente que `cambió de forma` o viene `sin resultados` hace que `turno` ponga primero una tarea de reparación, antes de la siguiente del backlog (la directiva: la estabilidad va antes que el alcance), con una prueba en `tools/` que le inyecta esa salida y ve que pasa delante; `bloqueada` y `no responde` solo se anotan (Ley Chile responde 401 fuera de Chile); y `docs/loop/LOOP.md` dice cuándo corre el canario y qué hace el loop con cada resultado. Es la cadencia del loop porque Actions no corre en el fork y el loop no crea tareas programadas (pedido del dueño, 2026-12-21, a partir del «Siguiente» del loop 1).
- [x] **MUTACION-A** Que la mutación mecánica vuelva a dar un puntaje real con vitest 5 — #11
  - Terminada cuando: `@stryker-mutator/core` y `@stryker-mutator/vitest-runner` están fijados en una versión exacta que lee los resultados de vitest 5; `npm run test:mutation --prefix backend` corre sobre los módulos de `backend/stryker.config.json` y da un puntaje real (no el 0.00 de todos los mutantes «survived»); si una prueba no corre dentro del sandbox de Stryker, se aísla solo en esa corrida (en la puerta normal sigue corriendo igual, sin saltarla, quitarla ni debilitarla); `thresholds.break` sale del puntaje medido; y `.github/workflows/mutation.yml`, `backend/stryker.config.json` y `docs/test-depth.md` dejan de decir que está bloqueada.
  - Destrabada por el dueño (2026-12-22, «carga las 3 tareas de mike»), aunque el `peerDependency` de `@stryker-mutator/vitest-runner` 10.2.0 (publicada el 2026-12-18) siga diciendo `vitest >=2`, igual que la 10.1.1, y no diga en papel que soporta vitest 5. Medido el 2026-12-22 desde la sesión en la nube, sin commitear: con 10.2.0 instalada con `--no-save`, `stryker run --mutate src/lib/privateIp.ts` instrumentó 182 mutantes, y en la corrida inicial vitest 5 sí devolvió sus resultados (nombró la prueba que falló). La única que falló fue `backend/src/lib/llm/pi/pi.cloud.test.ts:537` («refuses the configured region while the shared AWS config file could supply an endpoint»), que dentro del sandbox cae con «The pending stream has been canceled» y en la puerta pasa.
- [x] **MUTACION-B** Que el loop use la mutación mecánica en lugar de la mutación a mano — #16
  - Terminada cuando: la iteración corre `npm run test:mutation --prefix backend` cuando su diff toca los módulos de `mutate` de `backend/stryker.config.json`, sus pruebas o la configuración de Stryker (una corrida tarda unos 13 minutos: no en cada iteración), y una que no llega a `thresholds.break` no se fusiona; `node tools/loop.mjs` lo decide con una prueba en `tools/loop.test.mjs`; y `docs/loop/LOOP.md` §5 y la skill usan esa mitad mecánica en lugar de la mutación a mano en esos casos. Sale de partir MUTACION (loop 3).
- [x] **CANARIO-CRUCE** Que `cierre` compruebe el campo «Canario» contra lo que dijo la puerta — #17
  - Terminada cuando: `node tools/loop.mjs cierre N` sale distinto de 0 si el campo `- Canario:` de la entrada N no es el que la puerta sellada dejó en `.git/loop/canario.json` (o, si el paso no aplicó, en `canario-linea-base.json`), y lo dice; una prueba en `tools/loop.test.mjs` le inyecta un campo que no coincide y lo ve rojo, y otra uno que coincide y lo ve pasar; y `docs/loop/LOOP.md` §4 lo dice. Hoy `cierre` solo revisa el formato del campo (`tools/loop.mjs`, `leerCanario`), como dejó anotado la revisión del loop 2 en su «Siguiente».
- [x] **CANARIO-GUARDADO** El canario de las fuentes chilenas informa un error del servidor como lo que es — #15
  - Terminada cuando: `scripts/chile-legal-canary.mjs` pide con la misma guarda de red que los clientes del backend (`guardedFetch`) y no con el `fetch` global; una respuesta de error del servidor (un estado HTTP de error, o un 200 cuyo cuerpo es un error, como el que puede dar el TTA) sale con un resultado propio que lo nombra, nunca como `cambió de forma` ni como `ok`; pruebas con fixtures de esas respuestas lo comprueban; el loop solo lo anota, como `bloqueada` y `no responde`; y `docs/chile-legal-research.md` y `docs/loop/LOOP.md` §4 dicen el resultado nuevo. Lo dejó anotado la revisión del loop 1.
- [ ] **LEYCHILE-VIVO** El parser del XML de Ley Chile, probado contra XML real
  - Terminada cuando: un fixture tomado de una respuesta real de `www.leychile.cl/Consulta/obtxml` para una norma con títulos, párrafos y artículos anidados está en `backend/src/lib/chileLegal/__tests__/fixtures/`, la búsqueda de un artículo pasa sobre él, y la viñeta del parser en «Limits and known gaps» de `docs/chile-legal-research.md` se actualiza.
  - Frenada: Ley Chile responde 401 desde fuera de Chile (probado desde la sesión en la nube el 2026-12-10). Hace falta que el dueño traiga el XML desde Chile o una salida de red chilena.
- [ ] **UI-ES** Interfaz en español
  - Terminada cuando: la tarea se partió en pasos con su propio criterio, que juntos cubren toda la interfaz (alcance que eligió el dueño el 2026-12-22: toda, no solo las pantallas principales); y una nota en `docs/` dice con qué librería o mecanismo se traduce, cómo convive con el upstream sin que cada actualización pise los textos, y qué queda en inglés. Hoy toda la interfaz está en inglés (`docs/chile-legal-research.md`).
