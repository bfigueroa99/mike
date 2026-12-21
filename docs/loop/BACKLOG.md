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
- [ ] **LEYCHILE-VIVO** El parser del XML de Ley Chile, probado contra XML real
  - Terminada cuando: un fixture tomado de una respuesta real de `www.leychile.cl/Consulta/obtxml` para una norma con títulos, párrafos y artículos anidados está en `backend/src/lib/chileLegal/__tests__/fixtures/`, la búsqueda de un artículo pasa sobre él, y la viñeta del parser en «Limits and known gaps» de `docs/chile-legal-research.md` se actualiza.
  - Frenada: Ley Chile responde 401 desde fuera de Chile (probado desde la sesión en la nube el 2026-12-10). Hace falta que el dueño traiga el XML desde Chile o una salida de red chilena.
- [ ] **UI-ES** Interfaz en español
  - Terminada cuando: el dueño decidió alcance y enfoque, y la tarea se partió en pasos con su propio criterio.
  - Frenada: hoy toda la interfaz de mike está en inglés (`docs/chile-legal-research.md`); traducirla es una decisión de producto grande (librería, alcance, cómo convive con el upstream). Espera al dueño.
- [ ] **MUTACION** Volver a tener mutación mecánica en la puerta
  - Terminada cuando: `npm run test:mutation --prefix backend` corre sobre un módulo y da su puntaje, y `docs/loop/LOOP.md` §5 y la skill usan esa mitad mecánica en lugar de la mutación a mano.
  - Frenada: `@stryker-mutator/vitest-runner` 10.1.1, la última publicada, no lee los resultados de vitest 5 (`.github/workflows/mutation.yml`). Se destraba cuando `npm view @stryker-mutator/vitest-runner version` muestre una versión que diga soportar vitest 5.
