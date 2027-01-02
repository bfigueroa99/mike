# Bitácora del loop

Una entrada por iteración, la más nueva al final, con la plantilla de `node tools/loop.mjs formato`; `node tools/loop.mjs
cierre N` comprueba su formato. Se lee por la cola (`tail -n 60`) o con `grep`, nunca entera. Lo que va en cada campo
y por qué: `docs/loop/LOOP.md` §7.

## Loop 1 · CANARIO-CL · 2026-12-11 · fusionado (#5)
- Qué: `scripts/chile-legal-canary.mjs` hace una búsqueda conocida en BCN, el TC, los TTA y los Tribunales Ambientales y lee el Código Civil en Ley Chile con los clientes del backend, y compara cada respuesta cruda con los campos que esos clientes leen (`backend/src/lib/chileLegal/shape.ts`); imprime por fuente solo `ok`, `bloqueada`, `cambió de forma`, `sin resultados` o `no responde`, y sale 1 si alguna cambió de forma o no trajo nada. `docs/chile-legal-research.md` dice cómo correrlo.
- Por qué: la primera tarea del backlog (directiva: que cada fuente avise cuando cambie de forma). Los clientes descartan en silencio el registro al que le falta un campo, así que un cambio de forma se veía como menos resultados.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 006d5efc03) (577 s), conteo backend 6973 → 7070; línea base VERDE (729 s). `shape.test.ts`: 97 pruebas, una por fixture y campo, que quitan el campo del fixture y esperan verlo reportado. Mutación dirigida: sin la comprobación de los campos de fila caen 32 pruebas; la mutación del revisor (cualquier lista puede venir `null`) sobrevivió a la primera versión y cae con la segunda (1 falla). En vivo desde la sesión en la nube: BCN ok (10), Ley Chile bloqueada (401), Tribunal Constitucional ok (5), Tribunales Tributarios y Aduaneros ok (10), Tribunales Ambientales ok (10); `chile-legal-canary: ok (4 of 5 sources checked)`, salida 0.
- Rinde: producto: un aviso nuevo de que una fuente chilena cambió, que antes solo se veía como menos resultados.
- Revisión: subagente (opus): encontró que la lista no pedía `highlightParagraphs[].full` del TC ni `detalle[].parametro.nombre` de la ficha (arreglado, con listas anidadas), que `meta.total`/`meta.last_page` darían falsa alarma (quitados: el cliente tiene respaldo), que la línea final decía `ok` sin haber comprobado nada (ahora dice cuántas fuentes comprobó) y un mutante vivo (cubierto). Quedó sin cambiar: el canario usa el `fetch` global y no `guardedFetch` (URLs fijas), y un 200 con cuerpo de error del TTA se leería como cambio de forma (no visto en vivo).
- Skills: test-driven-development, revision-adversaria, verification-before-completion.
- PR: #5
- Siguiente: correr el canario de forma periódica (Actions no corre en el fork: sería una tarea del dueño o del loop con su propia cadencia).
- Lección: L-2.


## Loop 2 · CANARIO-PERIODICO · 2026-12-21 · fusionado (#8)
- Qué: la puerta corre `scripts/chile-legal-canary.mjs` en cada iteración (paso `canario`, tras `backend-build`, sin frenarla) e imprime la línea `- Canario:` que ahora lleva cada entrada (`cierre` la exige desde la 2); una fuente que `cambió de forma` o vino `sin resultados` hace que `turno` tome `CANARIO` (id reservado nuevo) antes de la META periódica y del backlog; `bloqueada` y `no responde` solo se anotan. `docs/loop/LOOP.md` §1, §2 y §4 y la skill lo dicen.
- Por qué: la tarea CANARIO-PERIODICO (pedido del dueño, a partir del «Siguiente» del loop 1): Actions no corre en el fork y el loop no crea tareas programadas, así que la cadencia del canario es la del loop.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 2e607b52e5) (455 s), conteo backend 7070 → 7070, frontend 5170 → 5170; línea base VERDE (643 s). `node --test tools/loop.test.mjs`: 43 pasan, con pruebas que le inyectan al turno una entrada con una fuente rota y ven pasar CANARIO delante, y a la puerta un canario que se cae a medias. Mutación dirigida: sin el escalón CANARIO, sin exigir el campo, aceptando una salida sin resumen o dejando que «no corrió» tape una rota, cae una prueba en cada caso. En vivo, dentro de la puerta: `canario` (10 s) BCN ok (10), Ley Chile bloqueada, Tribunal Constitucional ok (3), Tribunales Tributarios y Aduaneros ok (10), Tribunales Ambientales ok (10).
- Rinde: loop — el aviso de una fuente chilena rota ya no depende de que alguien corra el canario, y su reparación pasa delante del backlog.
- Revisión: subagente (opus): encontró que un canario caído a medias (sale 1, como una fuente rota) pasaba por corrida entera, que una entrada «no corrió» tapaba una fuente rota anterior, que la línea base y el cambio pisaban el mismo `canario.json` y que el aviso de reparación ensuciaba la línea a copiar (arreglados, con pruebas); su mutación (aceptar cualquier código de salida) sobrevivía y ahora cae. Quedó sin cambiar: `cierre` valida el formato del campo pero no lo cruza con `.git/loop/canario.json`; con dos `Rinde: nada` y META pasada, el reposo va antes que CANARIO (a propósito, para no reparar en vacío: LOOP.md §4).
- Skills: test-driven-development, revision-adversaria, verification-before-completion.
- PR: #8
- Canario: BCN: ok (10); Ley Chile: bloqueada; Tribunal Constitucional: ok (3); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: que `cierre` cruce el campo «Canario» con `.git/loop/canario.json` de la puerta sellada (propuesta, no está en el backlog).


## Loop 3 · MUTACION-A · 2026-12-22 · fusionado (#11)
- Qué: `npm run test:mutation --prefix backend` vuelve a dar un puntaje real, 75.89, con los cinco módulos de seguridad. `@stryker-mutator/*` quedó fijado en 10.2.0 exacta, en `package.json` y en `bun.lock`, con una prueba que falla con un rango o con un `bun.lock` desfasado. `stryker.config.json` usa `vitest.pool: "forks"` e `inPlace`, y `thresholds.break` pasa de 69 a 75. Un `pretest:mutation` no deja arrancar con `backend/src` sucio. `docs/test-depth.md` y `mutation.yml` ya no dicen que está bloqueada.
- Por qué: la tarea MUTACION, que el dueño destrabó el 2026-12-22 (#10), aunque el peer de la 10.2.0 siga diciendo `vitest >=2`. No cabía en una iteración y se partió: esta es la A; la B (que el loop la use) queda abierta.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol d2f929489d) (472 s), con conteo backend 7070 → 7072 y frontend 5170 → 5170. La línea base salió VERDE (726 s). La primera puerta del cambio, sobre 013e5fe1, salió VERDE (619 s). `npm run test:mutation --prefix backend` imprimió «Final mutation score of 75.89 is greater than or equal to break threshold 69» y «Done in 12 minutes and 38 seconds»: access 79.02, downloadTokens 72.13, privateIp 65.73, citations 83.27, verifyCitations 70.11. Mutación dirigida, quitando cada ajuste de a uno:
  - sin `pool: forks` (el `threads` por defecto), la corrida inicial cae en `pi.cloud.test.ts` con «The pending stream has been canceled»;
  - sin `inPlace`, cae en `byokValidationCases.test.ts` («Cannot find module '../../../../packages/byok-validation/cases.json'»);
  - con `^10.2.0` en `package.json` caen las dos pruebas de `mutationHarnessPin.test.ts`, y con el `bun.lock` viejo cae una;
  - con `backend/src` sucio, `pretest:mutation` sale 1.
- Rinde: evidencia — la mutación mecánica de las librerías de seguridad (acceso, tokens, citas, guarda SSRF) vuelve a medir, tras tres meses dando 0.00.
- Revisión: subagente (opus). Encontró `bun.lock` todavía en 10.1.1, un pin exacto que nada hacía cumplir (su mutación, cambiar a `^10.2.0`, sobrevivía a la puerta), texto que exageraba («exactly as in the gate»), un piso salido de una sola corrida, el arrastre de `@babel/*` sin nombrar y el riesgo de `inPlace` sin guarda. Todo eso se arregló, con prueba donde cabía. Quedó sin cambiar: el `if:` de `mutation.yml` dice que corre en forks (cosmético).
- Skills: test-driven-development, revision-adversaria, verification-before-completion.
- PR: #11
- Canario: BCN: sin resultados; Ley Chile: ok (3147); Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: CANARIO (BCN vino sin resultados en las dos puertas del cambio, y ok en la línea base de minutos antes); después, MUTACION-B. Ley Chile respondió ok (3147) desde la nube: LEYCHILE-VIVO podría dejar de estar frenada (lo decide el dueño).


## Loop 4 · META · 2026-12-22 · sin fusionar
- Qué: nada del código. El arreglo era que `reclamar` aceptara `CANARIO` solo con una fuente rota en el último canario. Quedó fuera al integrar `dev`: #14, de una sesión del dueño fusionada mientras esta iteración corría, ya hace que `reclamar` acepte `CANARIO`, sin condición y con su propia prueba. Por el protocolo, si otra rama ya hace el cambio, el de esta iteración no entra.
- Por qué: hoy el canario vio `BCN: sin resultados`, `turno` dijo `turno: 4 CANARIO` y `reclamar 4 CANARIO` salió 64 sobre el `dev` de antes de #14. Se reclamó META para arreglarlo.
- Verificación: antes de integrar `dev`, `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 4de7bdbe54) (509 s), con 45 pruebas de `tools/loop.test.mjs`. La versión estricta cae sin el arreglo y con la mutación del revisor. Después de integrar #14, la puerta corre sobre el merge, que solo suma este registro a `dev`.
- Rinde: nada — `dev` ya traía el arreglo por #14.
- Revisión: subagente (opus). Confirmó el arreglo estricto; su mutación sobrevivía y se cubrió con una prueba antes de que llegara #14. Queda como propuesta, no hecha: si se quiere que `reclamar` niegue `CANARIO` cuando ninguna fuente está rota, la prueba de #14 («los ids reservados que da el turno se reclaman: CANARIO también») dice lo contrario a propósito, así que lo decide el dueño.
- Skills: test-driven-development, revision-adversaria, verification-before-completion.
- PR: #12
- Canario: BCN: sin resultados; Ley Chile: ok (3147); Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: CANARIO (reparar BCN). Antes de reclamar, `vecinas` y una búsqueda del cambio en las ramas que «PISA», no solo por el texto propio.
- Dueño: LEYCHILE-VIVO — el canario de la nube vio hoy `Ley Chile: ok (3147)` en las cinco puertas, no el 401 por el que está frenada: el dueño decide si se destraba. UI-ES — sigue esperando alcance y enfoque.


## Loop 5 · CANARIO · 2026-12-22 · fusionado (#15)
- Qué: el canario de las fuentes chilenas informa como `error del servidor` lo que es un error del servidor:
  - un 5xx;
  - un 4xx cuando también falla la raíz del sitio, con el estado (`HTTP 404, también la raíz`);
  - un 200 cuyo cuerpo es un error (`cuerpo de error`).

  Ninguno de los tres frena la corrida, y el canario agrega una línea `aviso`. Un 4xx solo en la búsqueda es un endpoint que se movió (`cambió de forma`). El canario pide con `guardedFetch`, como los clientes. La lógica por fuente pasó a `backend/src/lib/chileLegal/canary.ts`, con pruebas. El loop acepta el resultado nuevo y solo lo anota. Cierra también CANARIO-GUARDADO.
- Por qué: el turno dio CANARIO por `BCN: sin resultados`. Todo `datos.bcn.cl`, raíz incluida, responde la página 404 de nginx: el servidor está caído o retirado, no cambió de forma, y no hay código que repararle. Leerlo como «sin resultados» pedía una reparación imposible en cada turno. La regla del dueño para CANARIO-GUARDADO: un error del servidor no es «cambió de forma» ni «todo bien».
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 801c6d02d2) (475 s), con conteo backend 7072 → 7083. La línea base salió VERDE (539 s). La puerta anterior salió ROJA (diff-check: el fixture con CRLF) y se corrigió. Las pruebas de `shape.test.ts` y `canary.test.ts` cayeron primero (`chileErrorBody is not a function`, `Cannot find module '../canary'` y los resultados viejos). Hoy `src/lib/chileLegal/__tests__` da 151 pasan, y `tools/loop.test.mjs` da 62 pasan. Mutación dirigida: volver al `fetch` global y anular `errorBody` hace caer 2 de 6. En vivo, con `guardedFetch`: `BCN: error del servidor (HTTP 404, también la raíz)`; Ley Chile: ok (3147); TC: ok (5); TTA: ok (10); Ambientales: ok (10); `chile-legal-canary: aviso: error del servidor en BCN`; `ok (4 of 5 sources checked)`.
- Rinde: borde — un servidor caído deja de leerse como «sin resultados» (falla que el loop perseguía sin poder arreglar) y un endpoint movido sigue pidiendo reparación.
- Revisión: subagente (opus). Encontró varias cosas, todas arregladas, con prueba:
  - Todo 4xx pasaba a ser «error del servidor», y entonces un endpoint movido no pedía reparación. Ahora cuenta como error del servidor solo si también falla la raíz.
  - Un 200 con cuerpo de error y la lista vacía daba «sin resultados», y con resultados daba «ok».
  - Faltaban fixtures, y nada probaba el script: su mutación (`fetch` global y `errorBody = false`) sobrevivía, y ahora cae.
  - El resumen «ok» se leía como «todo bien»; ahora va precedido de la línea `aviso`.
  - Un comentario viejo en `tools/loop.mjs`.

  Quedó sin cambiar: una fuente caída para siempre solo se anota, nunca escala. Una página HTML de mantenimiento con 200 da «cambió de forma». En una POST (TTA, Ambientales), una redirección o una negativa de la guarda se lee «no responde».
- Skills: test-driven-development, derecho-chileno, revision-adversaria, verification-before-completion.
- PR: #15
- Canario: BCN: error del servidor (HTTP 404, también la raíz); Ley Chile: ok (3147); Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: CANARIO-CRUCE. BCN: mientras `datos.bcn.cl` no responda, la búsqueda de normas del producto falla para quien la use. Si no vuelve, hace falta otra fuente para la búsqueda, y eso lo decide el dueño.


## Loop 6 · MUTACION-B · 2026-12-22 · fusionado (#16)
- Qué: la puerta tiene un paso `mutacion` que corre `npm run test:mutation` en el backend cuando el diff toca alguno de estos:
  - un módulo de `mutate`;
  - una prueba del backend que lo importa o lo mockea, según la ruta resuelta (`tocaMutacion`);
  - lo que hace correr a Stryker (`stryker.config.json`, `backend/package.json` y su lockfile, la configuración de vitest).

  Un puntaje bajo `thresholds.break` deja la puerta roja. Con `backend/src` sin commitear, el paso sale `no-evaluado`. `check` exige que `MUTADOS` sea la lista `mutate`. `LOOP.md` §5, la skill y `docs/test-depth.md` lo dicen, y en esos casos el puntaje reemplaza la mutación a mano del autor.
- Por qué: la mitad B de MUTACION (pedido del dueño, 2026-12-22): que el loop use la mutación mecánica que volvió en el loop 3.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol ceb7d98e01) (499 s), con el paso `mutacion` no-aplica (el diff no lo dispara) y conteo backend 7083 → 7083. La línea base salió VERDE (512 s). Hay pruebas nuevas en `tools/loop.test.mjs` para el paso, el disparo por import, el tope y el requisito, y para `mutadosDesfasados`. Cayeron primero (`does not provide an export named 'MUTADOS'`, después `'tocaMutacion'`) y hoy dan 64 pasan. Sobre el repo real, 63 de 485 pruebas del backend disparan el paso. Mutación dirigida: sacar `stryker.config.json` de lo mirado, sacar las entradas de Stryker o resolver por nombre en vez de por ruta: en cada caso cae la prueba del paso. No evaluado: el paso corriendo de punta a punta dentro de una puerta, porque ningún diff de esta iteración lo dispara. Su orden se midió sola en el loop 3: sale 0 con 75.89 y 1 con privateIp solo (65.73).
- Rinde: loop — un cambio a las librerías de seguridad ya no se fusiona si baja el puntaje de mutación bajo el piso.
- Revisión: subagente (opus). Encontró:
  - `toca`, por nombres, dejaba fuera pruebas reales de los módulos (citationLimits, audit, documents.access…) y lo que hace correr a Stryker (`package.json`);
  - un `backend/src` sucio daba ROJO mudo;
  - faltaban pruebas del tope y del patrón `*.test.ts` (su mutación sobrevivía);
  - la skill decía 10 minutos y no decía «en lugar de».

  Todo eso se arregló: el disparo pasó a ser por import, con pruebas. Quedó sin cambiar: una importación indirecta (privateIp vía `mcp/client.ts`) no dispara el paso; un `mutate` con globs haría que `check` pida un glob en `MUTADOS`; y con el tope cumplido, la restauración de inPlace depende de que npm reenvíe la señal.
- Skills: test-driven-development, revision-adversaria, verification-before-completion.
- PR: #16
- Canario: BCN: error del servidor (HTTP 404, también la raíz); Ley Chile: ok (3147); Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: CANARIO-CRUCE.


## Loop 7 · CANARIO-CRUCE · 2026-12-22 · fusionado (#17)
- Qué: antes del merge, `cierre` compara el campo `- Canario:` de la entrada con la línea que fijó el sello. Esa línea es la del paso `canario` de la puerta sellada; si el paso no corrió, es la de la última línea base VERDE de un ancestro, que la puerta imprime al sellar. Si no coincide, sale 1 y dice las dos. Una línea base que no termina VERDE ya no deja su canario.
- Por qué: la tarea CANARIO-CRUCE (pedido del dueño, 2026-12-22), que dejó anotada la revisión del loop 2: `cierre` solo miraba el formato del campo.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol a0cedaf7f1) (481 s). La línea base salió VERDE (541 s). Las pruebas nuevas de `tools/loop.test.mjs` corren una puerta real con un canario falso de dos fuentes y el camino de la línea base; cayeron primero (esperaba 1, salió 0) y hoy dan 67 pasan. Mutación dirigida: hay tres, y cae una prueba en cada caso:
  - comparar solo la primera fuente;
  - ignorar la línea base;
  - dejar el canario de una base roja.

  En vivo, en este repo: con `- Canario: BCN: ok (10)` en esta entrada, `cierre 7` dijo «FALTA entrada 7: «Canario» dice «BCN: ok (10)» y la puerta sellada dijo «BCN: error del servidor (HTTP 404, también la raíz); Ley Chile: ok (3147); Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)»»; con la línea copiada, salió 0.
- Rinde: loop — la línea del canario de cada entrada ya no se puede escribir de memoria ni traer de otra puerta.
- Revisión: subagente (opus). Confirmó que leer la línea del sello es mejor que leer `canario.json`, porque ese archivo lo reescribe cualquier puerta. Encontró tres cosas, arregladas con pruebas: el respaldo leía un archivo vivo que otra línea base podía cambiar entre la puerta y el cierre; una base roja dejaba su canario; y sus dos mutaciones (sin línea base, solo la primera fuente) sobrevivían. Quedó sin cambiar: un sello anterior a este cambio no trae la línea, así que pide «no corrió» o la puerta otra vez; y un campo partido en dos líneas sale rojo.
- Skills: test-driven-development, revision-adversaria, verification-before-completion.
- PR: #17
- Canario: BCN: error del servidor (HTTP 404, también la raíz); Ley Chile: ok (3147); Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: el backlog queda sin tareas abiertas (LEYCHILE-VIVO y UI-ES siguen frenadas).


## Loop 8 · SONDEO · 2026-12-22 · fusionado (#18)
- Qué: primer sondeo. LEYCHILE-VIVO pierde su «Frenada:» y queda tomable para el turno siguiente. BCN volvió a responder.
- Por qué: el backlog no tenía tarea abierta y nunca hubo un sondeo (`turno`). Lo frenado que espera algo de afuera se prueba otra vez (skill §6.3).
- Verificación:
  - La puerta de `dev`: `node ../mike-linea-base/tools/loop.mjs puerta --linea-base` → puerta: VERDE (línea base de 5eb6943a18; pruebas {"backend":7083,"frontend":5171}) (862 s).
  - Las fuentes: el paso `canario` de esa línea base dio todas `ok`. BCN, que en las entradas 5 a 7 daba `error del servidor (HTTP 404, también la raíz)`, volvió con 10 resultados.
  - Lo frenado: la «Frenada:» de LEYCHILE-VIVO decía que Ley Chile responde 401 fuera de Chile. `curl -A "Mozilla/5.0" -H "Accept: application/xml, text/xml" "https://www.leychile.cl/Consulta/obtxml?opt=7&idNorma=172986"` desde la sesión en la nube → 200, 2913503 bytes, `<Norma … normaId="172986" …>`. El mismo `curl` sin User-Agent da 401, y la raíz `https://www.leychile.cl/` también. El canario, que pide con `guardedFetch`, leyó 3147 partes, como ya decía desde la entrada 5. UI-ES esperaba una decisión del dueño: la tomó en #13 mientras corría este sondeo, y llegó con `git merge --no-ff origin/dev`.
  - `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 143f98d078) (11 s), después de integrar `dev`; el diff solo toca `docs/loop/`.
- Rinde: evidencia — se quitó una «Frenada:» que ya no se cumplía, y BCN dejó de estar caída.
- Revisión: no aplica — el diff solo quita una línea del backlog; lo que la sostiene es la llamada en vivo de arriba.
- Skills: verification-before-completion.
- PR: #18
- Canario: BCN: ok (10); Ley Chile: ok (3147); Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: el backlog vuelve a tener UI-ES y LEYCHILE-VIVO abiertas. LEYCHILE-VIVO, con el fixture traído por el camino del backend (`fetchChileanNormText`), no con `curl` a secas: sin User-Agent, Ley Chile responde 401.


## Loop 9 · UI-ES · 2026-12-22 · fusionado (#19)
- Qué: el plan de la interfaz en español. `docs/interface-language.md` dice el mecanismo: un traductor sin dependencias nuevas en `@mike/client`, con el texto en inglés como clave, un catálogo `es.ts`, el idioma por despliegue (`es` por omisión) y una prueba del catálogo. También dice cómo convive con los merges del upstream, qué queda en inglés y la regla común de cada paso. UI-ES se partió en UI-ES-A a UI-ES-L, del marco de la app y el asistente (lo que más se ve) a una guarda final contra texto sin traducir, y cubren web, complemento de Word y app de escritorio.
- Por qué: la tarea UI-ES, destrabada por el dueño (#13, 2026-12-22: toda la interfaz). Se reclamó a mano porque `turno` daba LEYCHILE-VIVO (la destrabó el sondeo del loop 8), y esta corrida tenía el encargo de no tomarla.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 47c8a48be7) (662 s), con conteo backend 7083 → 7083 y frontend 5171 → 5171; antes de la revisión había salido VERDE (726 s) sobre la primera versión. La primera línea base salió ROJA (frontend-tests: 2 de `ChatHistoryContext.workspace.test.tsx`, un `findByText` que vence a los 1000 ms). Ese archivo solo dio 25 de 25 tres veces, y la segunda línea base salió VERDE (578 s): es intermitente bajo carga, no un `dev` roto. `node tools/loop.mjs check` → en orden. No aplica: e2e y capturas, porque no cambia nada de la interfaz; prueba que falla y mutación, porque solo cambian docs.
- Rinde: evidencia — la tarea más grande del backlog queda partida en doce pasos tomables, con un mecanismo decidido antes de tocar código.
- Revisión: subagente (opus). Encontró, y se arregló:
  - `desktop/` sin paso: ahora va en UI-ES-K.
  - `providers.tsx`, `site-logo.tsx` y `shared/views` sin paso que los nombrara: ahora los nombran A y C.
  - Textos del backend (exportaciones, «Untitled document») sin cubrir: ahora van en J, y lo guardado no se cambia.
  - Un `t()` que leyera `process.env` dentro de `@mike/client` rompía el complemento: ahora cada app arma su `t`, y el complemento suma su variable a `EnvironmentPlugin`.
  - La nota prometía de más sobre el upstream (el `import`, las pruebas nuevas en inglés, la guarda de L).
  - Faltaba decir la forma de los plurales y que `t()` solo recibe literales.

  Quedó sin cambiar: ninguna máquina detecta que se borre un paso o la nota (`check` sigue en orden), y las capturas son una comprobación a ojo.
- Skills: revision-adversaria, verification-before-completion.
- PR: #19
- Canario: BCN: ok (10); Ley Chile: ok (3147); Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: UI-ES-A, tomada a mano mientras LEYCHILE-VIVO esté primera. Propuesta: alargar o quitar el plazo de 1000 ms de `ChatHistoryContext.workspace.test.tsx`, que hizo roja una línea base.


## Loop 10 · UI-ES-A · 2026-12-22 · fusionado (#20)
- Qué: el marco que ve la persona en todas las pantallas ya está en español:
  - la barra lateral: navegación, proyectos recientes, historial, menú de la cuenta, y las filas de chat, proyecto, revisión y manual con sus menús;
  - la barra de título del escritorio y los controles de la cabecera;
  - la metadata de la app y las pantallas 404 y de error.

  El traductor, sin dependencias nuevas, está en `frontend/src/app/lib/i18n/` (`t`, `t.plural`, catálogo `es.ts`). El idioma va por despliegue con `NEXT_PUBLIC_UI_LANGUAGE` (`es` por omisión) y `<html lang>` lo sigue. Una prueba del catálogo falla si un texto no tiene entrada, si una entrada no se usa o si `t()` recibe algo que no es un literal.
- Por qué: UI-ES-A, el primer paso del plan (#19). Se reclamó a mano porque `turno` daba LEYCHILE-VIVO, y el encargo de esta corrida era no tomarla.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 9359f188dd) (654 s), con conteo frontend 5171 → 5194. La línea base salió VERDE (799 s).
  - La puerta anterior salió ROJA (imagenes). El traductor estaba en `packages/client`, y en la nube un contenedor no tiene red: `docker run node:22-slim npm view lodash version` corta por tiempo (124), también con `--network host`. Por eso el traductor pasó al frontend, y moverlo a `@mike/client` quedó en UI-ES-K.
  - Las pruebas nuevas cayeron primero: el traductor (`Failed to resolve import "./translator"`) y la de guardar «Untitled chat».
  - Mutación dirigida, cada una con su prueba caída: que `t()` devuelva siempre el inglés hace caer 4; quitar el mapeo al guardar hace caer 1.
  - 87 pruebas del frontend buscaban el texto en inglés. Se cambiaron al español sin saltarse ninguna; las que buscan textos de pantallas que aún no se traducen («Leave», «Retry» del aviso) quedaron en inglés.
  - E2E con la pila local (Supabase en Docker y Chromium del entorno): `auth-flows` da 4 de 5. Falla «login with valid credentials», y falla igual sobre `dev`: el onboarding queda en blanco con `next dev`. `chat-management` se saltó porque no hay clave de LLM.
  - Capturas a 1280 y a 390 de ancho: el asistente, el menú de la cuenta y la 404. El español entra sin cortarse ni encimarse.
- Rinde: producto — la barra lateral, los menús, la 404 y la pantalla de error se leen en español.
- Revisión: subagente (opus). Encontró, y se arregló con pruebas:
  - Renombrar un chat sin título sin cambiarlo guardaba «Chat sin título»: ahora se guarda «Untitled chat» y se muestra traducido.
  - Quedaban en inglés «(Shared)», los marcadores de respuesta de la fila, y los «New» y «Back» por omisión de la cabecera.
  - El escáner no veía `t (`, `t?.(` ni un `t` renombrado, y contaba lo que estaba en comentarios.
  - «Try again» y «Retry» daban el mismo texto.

  Su mutación (cambiar Ocultar por Mostrar) hizo caer 3 pruebas.
- Skills: test-driven-development, revision-adversaria, verification-before-completion, levantar-stack.
- PR: #20
- Canario: BCN: ok (10); Ley Chile: ok (3147); Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: UI-ES-B (el asistente), tomada a mano mientras LEYCHILE-VIVO esté primera. Los avisos de error («Couldn't load your recent projects», «Retry») siguen en inglés hasta UI-ES-I.
- Dueño: UI-ES-K — mover el traductor a `@mike/client` toca `packages/`, y entonces la puerta construye las imágenes Docker. Desde la sesión en la nube no se puede, porque los contenedores no tienen red. Hace falta una sesión con Docker y red, o decidir que el complemento tenga su propio catálogo.


## Loop 11 · UI-ES-B1 · 2026-12-22 · fusionado (#21)
- Qué: la pantalla del chat ya está en español:
  - la bienvenida, la caja del mensaje (textos de ayuda, enviar y detener) y el menú «+»;
  - el selector de modelo, y las acciones, el historial y los paneles laterales de la cabecera;
  - la capa para soltar archivos, los avisos de clave rechazada y de documento no disponible, y la burbuja de resaltado.

  La regla del «sin título» quedó en `lib/untitledChat.ts`, que comparten la barra lateral, el chat y su historial: «Untitled chat» y «New Chat» se guardan en inglés y se muestran traducidos. UI-ES-B se partió en B1 a B4.
- Por qué: UI-ES-B, el asistente, que es la pantalla que más usa la persona. Se reclamó a mano porque `turno` daba LEYCHILE-VIVO.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 42ecbc18a2) (596 s). Antes de la revisión había salido VERDE (698 s). La línea base salió VERDE.
  - Prueba nueva en `ChatView.actions.test.tsx`: renombrar sin cambiar el texto guarda «Untitled chat». Con el mutante de la revisión (sin `chatTitleToStore`), cae.
  - 88 pruebas del frontend buscaban el texto en inglés. Se cambió solo el texto que cada prueba no encontraba, sin saltarse ninguna; las que buscan textos de pantallas que siguen en inglés («Leave», «Rename» de la pestaña, «Saved Documents» del proyecto) no se tocaron.
  - E2E con la pila local: `assistant-streaming` («long assistant conversations can stream content», en el proyecto synthetic) pasó en 1,8 min, y `critical-path` dio 2 de 2 (se saltó 1 porque no hay clave de LLM). No evaluado: el resto de `assistant-streaming` y `connector-approval`.
  - Capturas a 1280 y a 390 de ancho: la bienvenida y el menú «+», sin cortes.
- Rinde: producto — la pantalla del chat se lee en español.
- Revisión: subagente (opus). Encontró, y se arregló:
  - Faltaba una prueba de que el chat guarda el «sin título» en inglés: su mutante sobrevivía.
  - Quedaban en inglés: «No Models», «Uploading», «Open {archivo}», el indicador de carga y «Updated» del historial (que ahora usa el idioma de la interfaz).
  - Un título guardado como «New Chat» se veía en inglés en el historial.

  Quedó sin cambiar: un manual sin nombre se envía como «Untitled playbook», que es un valor que viaja al backend.
- Skills: test-driven-development, revision-adversaria, verification-before-completion, levantar-stack.
- PR: #21
- Canario: BCN: ok (10); Ley Chile: ok (3147); Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: UI-ES-B2 (las respuestas del asistente), tomada a mano mientras LEYCHILE-VIVO esté primera.


## Loop 12 · UI-ES-B2 · 2026-12-22 · fusionado (#22)
- Qué: lo que muestra una respuesta del asistente ya está en español:
  - lo que pasa mientras trabaja: pensando, llamadas a conectores, búsquedas y lecturas de documentos, de la web y de jurisprudencia;
  - las citas y su verificación, las aprobaciones y preguntas, y las ediciones con «Aceptar todo» y «Rechazar todo»;
  - los subagentes y su estado, las etiquetas de actividad y el botón de copiar.

  Los conteos pasan por `t.plural` («1 resultado», «3 resultados»).
- Por qué: UI-ES-B2, del plan (#19). Se reclamó a mano porque `turno` daba LEYCHILE-VIVO.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 583f06d332) (603 s); las dos puertas anteriores de esta rama también salieron VERDE (737 s y 628 s). La línea base salió VERDE.
  - 65 pruebas del frontend buscaban el texto en inglés. Se cambiaron sin saltarse ninguna, y las comprobaciones negativas también se tradujeron, para que sigan probando algo.
  - Mutación dirigida: que el plural elija siempre «other» hace caer 10 pruebas.
  - E2E con la pila local, proyecto synthetic, los dos casos del asistente en `assistant-streaming`: el de contenido pasó (1,7 min). El de razonamiento falló primero porque buscaba «Thought process» y «Thinking...»; con la spec cambiada al español pasó (1,5 min).
  - No evaluado: capturas de una respuesta. Para tener una hace falta un modelo o el stub armado a mano, y las e2e que la arman no guardan capturas.
- Rinde: producto — los pasos de cada respuesta se leen en español.
- Revisión: subagente (opus). Encontró, y se arregló:
  - Tres comprobaciones negativas seguían en inglés y pasaban siempre («Created», «Edited», «Response copied», «Sorry, something went wrong.»). La mutación que eligió el revisor sobrevivía, y ahora cae.
  - Faltaba traducir «N times».
  - Algunas etiquetas no concordaban con 1 («Verificadas: 1 cita»).

  Quedó en inglés, porque es de otros pasos: el título del aviso «Couldn't copy this answer» (`packages/client`, UI-ES-I), la línea «Completed in N steps» y «Find stopped»/«Found» (`packages/ui`, UI-ES-I), y el «Sorry, something went wrong.» que guarda el flujo (`lib/assistantTurns.ts`, UI-ES-I).
- Skills: test-driven-development, revision-adversaria, verification-before-completion, levantar-stack.
- PR: #22
- Canario: BCN: ok (10); Ley Chile: bloqueada; Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: UI-ES-B3 (las ventanas y paneles del asistente).


## Loop 13 · UI-ES-B3 · 2026-12-22 · fusionado (#23)
- Qué: las ventanas y paneles del asistente ya están en español:
  - la tarjeta de preguntas y aprobaciones, y las acciones rápidas (la lista y el editor);
  - el panel de documentos y la confirmación para eliminar un archivo;
  - las ventanas de salir del chat y de acceso al chat, y el selector de flujos de trabajo;
  - el visor de casos, el menú «/» de flujos y la tarjeta de acción de conector, con sus campos y advertencias.

  El texto que la tarjeta de preguntas le devuelve a Mike («Approved: …», «Responses to Mike's questions») sigue en inglés, porque se envía. Una prueba que ya existía falla si cambia: con `t()` en «Approved» cae «shows the exact connector action and submits an approval decision».
- Por qué: UI-ES-B3, que cierra el asistente después de B1 (#21) y B2 (#22).
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol db79ac7653) (587 s); las dos puertas anteriores de esta rama también salieron VERDE (566 s y 614 s). La línea base salió VERDE.
  - 28 pruebas del frontend buscaban el texto en inglés. Se cambiaron sin saltarse ninguna; las que buscan textos de piezas que siguen en inglés (el menú «Delete file» de la pestaña) se dejaron.
  - E2E con la pila local: `connector-approval` dio 6 de 6. Las 4 «Live» fallaron primero porque la tarjeta ya decía «Fecha y hora»; con la spec en español pasaron.
  - Capturas a 1280 y a 390 de ancho de la ventana de acciones rápidas, sin cortes. No evaluado: la captura del editor de una acción, porque sin flujos de trabajo el botón «Agregar» queda desactivado.
- Rinde: producto — las ventanas del asistente se leen en español, y el asistente queda traducido entero salvo las piezas comunes (UI-ES-I).
- Revisión: subagente (opus). Encontró, y se arregló:
  - Seguían en inglés los textos de ayuda de los interruptores de acciones rápidas, el botón «+» del panel («Open Documents») y «Use» del selector de flujos.
  - Dos comprobaciones negativas seguían en inglés («Skip», «Sending inputs…»). Su mutante (el botón Omitir también en las aprobaciones) sobrevivía, y ahora cae.
  - «Open Documents» es una acción («Abrir documentos») y «Dismiss» cierra la tarjeta («Cerrar»).
- Skills: test-driven-development, revision-adversaria, verification-before-completion, levantar-stack.
- PR: #23
- Canario: BCN: ok (10); Ley Chile: ok (3147); Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: UI-ES-B4 (historial, memoria e IDE). Siguen en inglés las piezas comunes que usan estas ventanas (el editor de acceso, «Save» del cambio de nombre, el menú de la pestaña), que son de UI-ES-I.

## Loop 14 · LEYCHILE-VIVO · 2026-12-22 · fusionado (#24)
- Qué: el parser del XML de Ley Chile queda probado contra una respuesta real, no solo contra el fixture escrito a mano:
  - el fixture `leychile-ley-20393.xml` es la Ley 20.393 (`idNorma` 1008668), bajada el 2026-12-22 de `obtxml`, con artículos dentro de párrafos, dentro de títulos, dentro del «Doble Articulado» del Artículo Primero; solo se le quitaron los espacios al final de línea (`git diff --check`), y su lectura da lo mismo que la respuesta cruda;
  - la búsqueda de un artículo pasa sobre él por número, con `bis` y `quáter` (con y sin tilde) y por ordinal (`primero`);
  - la viñeta del parser en «Limits and known gaps» de `docs/chile-legal-research.md` dice qué quedó probado y qué no (un código con libros, una norma con partes derogadas).

  No cambió código del producto: el parser ya leía bien la estructura real.
- Por qué: LEYCHILE-VIVO, que la directiva pide (lo que el asistente cita de una fuente, probado contra datos reales). Ley Chile responde desde la nube si la petición trae User-Agent: `curl -A "Mozilla/5.0"` a `obtxml?opt=7&idNorma=1008668` dio 200, 70999 bytes.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 7b20e7f810) (545 s), conteo backend 7083 → 7088. La puerta anterior de esta rama, sin la prueba de la revisión, también salió VERDE (750 s). La línea base salió VERDE (711 s).
  - `npm test --prefix backend -- src/lib/chileLegal/__tests__/chileLegal.test.ts`: 24 pasan.
  - Las pruebas nuevas cayeron primero por el texto real, que corta líneas dentro de las frases; se comparan con los espacios juntados.
  - Mutación dirigida: no bajar a las partes anidadas hace caer 3 de las pruebas nuevas (y la vieja); guardar un nombre vacío en vez de `null` para un título llamado `&#160;` hace caer solo una nueva.
  - Comparación: la lectura del fixture y la de la respuesta cruda son iguales (`toEqual`).
- Rinde: evidencia — la búsqueda de artículos queda probada contra XML real de Ley Chile, y la revisión dejó una guarda que faltaba.
- Revisión: subagente (opus). Confirmó que el fixture es la respuesta real (bajada de nuevo: igual sin los espacios finales) y la estructura que dicen la prueba y la doc. Encontró, y se arregló: el filtro de artículos de `findArticle` no lo probaba nada; su mutación (toda parte con nombre cuenta como artículo) sobrevivía a las 23 pruebas, y ahora la mata «finds only artículos when a título or libro carries the same name». Quedó anotado, sin arreglar: el respaldo por el encabezado del texto no se alcanza con datos reales, y el arrastre de `derogado` no lo cubre el fixture real (la doc ya lo dice).
- Skills: revision-adversaria (la leyó y siguió el subagente revisor). Las demás de la tabla no se leyeron en esta corrida.
- PR: #24
- Canario: BCN: ok (10); Ley Chile: bloqueada; Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: UI-ES-B4 (historial, memoria e IDE). Ley Chile salió `bloqueada` en esta puerta y `ok (3147)` en la línea base de minutos antes: responde a ratos (dio también 429 a otras normas).

## Loop 15 · META · 2026-12-23 · fusionado (#25)
- Qué: la alarma de `salud` ya no suena por un hueco entre reclamos que el loop ya tuvo y del que volvió: pide además pasar del hueco más largo ya visto, tolerado hasta 48 h (`ALARMA_TOPE_H` en `tools/loop.mjs`). El mensaje dice el hueco tolerado, y la línea de cadencia, el hueco más largo. `docs/loop/RUTINA.md` y «Cambios del protocolo» de `docs/loop/LECCIONES.md` lo explican.
- Por qué: META periódica (10 entradas desde la última). `salud` daba «ALARMA: el loop no corre desde hace 16.9 h (cadencia medida 1.0 h): revisa la tarea programada» con la tarea sana: la rotación de la cuenta le da a mike un turno cada unas 16 h por su prioridad, y la cadencia medida venía de la racha de turnos de una hora del 22.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 676e7880ef) (798 s), conteo backend 7088 → 7088, frontend 5198 → 5198. La línea base salió VERDE (843 s).
  - `node --test tools/loop.test.mjs`: 68 pasan. La prueba nueva falló primero sin el cambio (la alarma a las 17 h daba `true`).
  - Mutación dirigida: quitar el tope (`tolerado = maximo`), usar `>=` en el borde o comparar con la mitad del hueco hacen caer, cada una, 1 prueba.
  - `node tools/loop.mjs salud` en `loop/15`: «cadencia: mediana 1.1 h, hueco más largo 252.9 h», sin ALARMA.
- Rinde: loop — `salud` deja de dar una alarma falsa en cada turno de la rotación, y sigue avisando a las 48 h de silencio.
- Revisión: subagente (opus). Encontró, y se arregló: sin tope, el hueco de 10 días entre las iteraciones 1 y 2 callaba la alarma 10 días; la prueba no fijaba el borde (sus mutaciones `> maximo / 2` y `>= maximo` sobrevivían, y ahora caen); el mensaje se leía como si la cadencia fuera la que pasaba del hueco.
- Skills: revision-adversaria (la siguió el subagente revisor).
- PR: #25
- Canario: BCN: no responde; Ley Chile: ok (3147); Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: UI-ES-B4 (historial, memoria e IDE). BCN no respondió en esta puerta y dio `ok (10)` en la línea base de minutos antes.

## Loop 16 · UI-ES-B4 · 2026-12-23 · fusionado (#27)
- Qué: el historial, la memoria y la página del IDE quedan en español:
  - `(pages)/ide`, `components/history` (lista, filtros, calendario y detalle de cada evento) y `components/memory`; con ellos salen en español «Mi actividad» y los editores de memoria de Ajustes y de Proyectos, que usan esas piezas;
  - lo que el registro guarda en inglés (acciones, tipos, roles, estados) se traduce al mostrarlo: `auditPresentation` conserva la clave en inglés para filtrar y suma `typeLabel` para leer;
  - el calendario usa la localización `es` de react-day-picker, y las columnas Acción y Función se ensancharon para que el español no se corte;
  - `docs/interface-language.md` dice qué hacer cuando una palabra inglesa pide dos españolas. Cambiaron tres textos del inglés para separarlas: «Start date», «End date» y «Any date».
- Por qué: UI-ES-B4, la tarea que seguía del pedido del dueño de tener la interfaz en español.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 1527225196) (656 s), conteo backend 7088 → 7088, frontend 5198 → 5211. La línea base salió VERDE (831 s).
  - Mutación dirigida: quitar la comprobación del actor del sistema en sus dos usos, poner `en-US` en las fechas del rango o cambiar el texto del error de «End access» hace caer 4 pruebas.
  - En vivo: el stack local con datos sembrados y capturas de Mi actividad, el detalle de un evento, el calendario, la memoria y el IDE a 1280 y 390 px; no se corta ningún texto salvo el nombre largo de un documento, que lleva `title`. Ninguna e2e cubre estas pantallas.
- Rinde: producto — quien revisa su actividad o su memoria las lee en español, con las fechas a la chilena.
- Revisión: subagente (opus). Siete hallazgos, todos arreglados: comprobaciones negativas que seguían en inglés y pasaban solas (ahora buscan los dos idiomas), columnas que cortaban el español, participios que concordaban con el sujeto equivocado, «desvinculado» por una cuenta, tres mutantes que sobrevivían (fecha del rango, actor del sistema, error de «End access»), textos del inglés cambiados sin decirlo y un filtro atado al texto visible. El mutante de los textos otra vez en inglés no se volvió a correr tras el arreglo.
- Skills: revision-adversaria (subagente revisor); de turno, cazar-bugs: llevó a probar los bordes de `auditPresentation` (evento sin sujeto, valor desconocido, actor del sistema); no encontró ningún defecto anterior al cambio.
- PR: #27
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-C, que son unas 27.000 líneas y hay que partir. Las cinco fuentes chilenas salen «no responde» porque la red de esta sesión no permite sus hosts (el proxy da 403 a `www.bcn.cl` y `www.leychile.cl`): no dice nada de las fuentes. Los textos `action:` de `notifyError` en los hooks de memoria y del asistente no los nombra UI-ES-I: propongo sumarlos ahí.

## Loop 17 · UI-ES-C1 · 2026-12-23 · fusionado (#28)
- Qué: la lista de proyectos, la ventana que crea uno, sus detalles y su memoria quedan en español:
  - `ProjectsOverview`, `NewProjectModal`, `ProjectDetailsModal`, `ProjectPracticeField` y `ProjectMemoryModal`;
  - las áreas de práctica se guardan en inglés y se muestran con `practiceLabel()`; una que escribió la persona sale tal como la escribió;
  - «Público», «Privado» y «Privado (compartido)» (`AccessScopeLabel`) salen en español en todas las tablas que lo usan;
  - las columnas de área y de revisiones tabulares se ensancharon para que el español quepa.

  UI-ES-C (unas 27.000 líneas) se partió en C1 a C6.
- Por qué: UI-ES-C, la primera tarea abierta: la interfaz en español que pidió el dueño.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 424a88a8e8) (618 s), conteo backend 7088 → 7088, frontend 5211 → 5219. La línea base salió VERDE (764 s).
  - Mutación dirigida: que el filtro mande el área traducida, o la fecha sin idioma, hace caer cada una la prueba nueva de `ProjectsOverview`. Los mutantes 4, 5 y 6 de la revisión no se volvieron a correr; del 4 hay prueba nueva, del 5 y el 6 no.
  - E2E con la pila local: `project-management.spec.ts` (4 de 4) y la de accesibilidad de `/projects` pasan en español.
  - Capturas a 1280 y 390 de la lista, los pasos de crear y las áreas, y a 1280 de los detalles y el filtro: solo se cortan los nombres largos de proyecto.
- Rinde: producto — la entrada al trabajo por proyectos se lee en español.
- Revisión: subagente (opus). Cinco hallazgos: ninguna prueba cubría que el filtro mande el valor guardado (arreglado), «Otro» por «Otra» en las áreas (arreglado), pestañas en singular junto a otras en plural (arreglado), textos sin prueba (arreglado en parte) y que buscar «Tributario» ya no encuentra un proyecto guardado como `Tax`, porque el servidor compara con el inglés: quedó en el criterio de UI-ES-J.
- Skills: revision-adversaria (subagente revisor); de turno, click-path-audit: seguir los botones de la lista encontró un defecto anterior a este cambio, que está en «Siguiente».
- PR: #28
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-C2. Propuesta: si se elige un proyecto y se elimina desde el menú de su fila, la selección queda con un proyecto que ya no existe y el botón «Actions» sigue a la vista (comprobado en el navegador). Un barrido con el árbol de sintaxis encontró textos en inglés en pantallas del asistente ya marcadas: entran como UI-ES-B5. Las fuentes chilenas no responden porque la red de esta sesión no permite sus hosts.

## Loop 18 · UI-ES-C2 · 2026-12-23 · fusionado (#29)
- Qué: el espacio de trabajo de un proyecto queda en español: sus pestañas de documentos, chats y revisiones, el explorador, el panel del chat con su menú y sus consejos, y los avisos y confirmaciones de `(pages)/projects` y `components/projects`.
  - `lib/untitledChat.ts` reúne los títulos provisorios: «Untitled chat», «Untitled Chat» (así lo guardaba la tabla de chats del proyecto) y «New Chat» se muestran en español en todas partes y se siguen guardando en inglés; esa tabla ahora guarda «Untitled chat», como las demás.
  - Buscar un chat del proyecto compara con el título que se ve.
  - A quien no tiene nombre se le saluda «Hola», sin el «there» del inglés.
- Por qué: UI-ES-C2, la primera tarea abierta: la interfaz en español que pidió el dueño.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 9b76d8e09d) (567 s), conteo backend 7088 → 7088, frontend 5219 → 5229. La línea base salió VERDE (767 s).
  - Mutación dirigida: usar el texto plural con una sola carpeta, ofrecer «Eliminar» sin chat o no desactivarlo mientras elimina hacen caer 3 pruebas nuevas. El mutante de las fechas en `en-US` que mostró la revisión no se volvió a correr.
  - E2E con la pila local: `project-management.spec.ts` (4 de 4) en `deb0e322`; el commit siguiente solo cambia el saludo. `critical-path.spec.ts` cambió y no se corrió: necesita un modelo.
  - Capturas a 1280 y 390 de documentos, chats, revisiones, el taller y la confirmación de borrar una carpeta: no se corta nada propio de este paso.
- Rinde: producto — trabajar dentro de un proyecto se lee en español.
- Revisión: subagente (opus). Seis hallazgos, arreglados: la búsqueda comparaba con el título en inglés, «New Chat» seguía en inglés al cambiar el nombre y en el encabezado, «Untitled Chat» no se reconocía, menús y confirmaciones sin prueba, «Hola, there» y un comentario de la e2e mal traducido. Al arreglarlos salió uno más, también arreglado: «New Chat» en la barra lateral, bajo el proyecto.
- Skills: revision-adversaria (subagente revisor); de turno, auth-and-authorization: comparar cada acción oculta del menú con su permiso confirmó que quitar el filtro por texto visible no cambia quién puede qué. Saltada: prompt-caching-strategy (nada de esto llega a un modelo).
- PR: #29
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-C3 (la tabla de documentos). Las fuentes chilenas no responden porque la red de esta sesión no permite sus hosts.

## Loop 19 · UI-ES-C3 · 2026-12-23 · fusionado (#30)
- Qué: la tabla de documentos, que usan los proyectos y la biblioteca, queda en español: columnas, orden y filtros, menús, estados vacíos, confirmaciones y fallas.
  - Las fallas que se armaban por pedazos son frases enteras con su plural, y las confirmaciones citan los nombres entre comillas en vez de ponerlos en negrita.
  - También salen en español la cuenta de archivos al subir una carpeta (`documentDirectoryUpload`) y el aviso de PDF escaneado (`textLayerWarning`), que la tabla muestra desde `lib/`.
  - La prueba del catálogo ahora falla si un texto en español pierde o escribe mal un marcador (`{name}`).
- Por qué: UI-ES-C3, la primera tarea abierta: la interfaz en español que pidió el dueño.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 6317c8d523) (577 s), conteo backend 7088 → 7088, frontend 5229 → 5239. La línea base salió VERDE (640 s).
  - Mutación dirigida: intercambiar los documentos del diálogo «versión nueva», callar los documentos que se borran con una carpeta y vaciar el mensaje de la negativa hacen caer 5 pruebas nuevas.
  - E2E con la pila local: `project-management.spec.ts` (4 de 4), que buscaba «Folder name».
  - Capturas a 1280 y 390 de la tabla en un proyecto y en la biblioteca, y a 1280 del menú de orden, el de una fila y dos confirmaciones: no se corta nada.
- Rinde: producto — ordenar, mover y borrar documentos se lee en español.
- Revisión: subagente (opus). Hallazgos arreglados: la e2e que buscaba un texto en inglés, dos textos en inglés que venían de `lib/`, «Nueva subcarpeta aquí» por «dentro», dos pruebas en el grupo equivocado y las pruebas que faltaban de tres mensajes. De sus 13 mutantes sobrevivientes se cubrieron los de la lista de arriba y los marcadores del catálogo; siguen sin prueba «Contraer»/«Expandir», la rama de la extensión y el conflicto de nombre de carpeta.
- Skills: revision-adversaria (subagente revisor); de turno, performance-and-scaling: pidió un número antes de decidir si la tabla debía guardar los textos traducidos; `t()` tarda 0,4 µs por llamada, así que no hace falta.
- PR: #30
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-C4 (la biblioteca). `RowActions` arma el título de una falla con el texto visible del botón, así que un botón ya traducido daría «Couldn't eliminar carpeta»: se arregla en UI-ES-C5. Las fuentes chilenas no responden porque la red de esta sesión no permite sus hosts.

## Loop 20 · UI-ES-C4 · 2026-12-23 · fusionado (#31)
- Qué: la biblioteca queda en español: documentos, plantillas y el catálogo de plantillas predefinidas. El buscador tiene un texto por colección en vez de una frase armada con el título; los nombres de las plantillas y de sus carpetas quedan como los publicó cada autor.
- Por qué: UI-ES-C4, la primera tarea abierta: la interfaz en español que pidió el dueño.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 007de41970) (624 s), conteo backend 7088 → 7088, frontend 5239 → 5242. La línea base salió VERDE (518 s).
  - Mutación dirigida: cruzar los títulos de Documentos y Plantillas hace caer 2 pruebas.
  - Capturas a 1280 y 390 de las tres pantallas, y a 1280 de los dos menús: no se corta nada. Ninguna e2e cubre la biblioteca.
- Rinde: producto — guardar y reutilizar documentos se lee en español.
- Revisión: subagente (opus). Arreglado: «Importada» para varias plantillas, el botón «Predefinidas» suelto y las pruebas que faltaban del encabezado, el menú y el aviso de error. «Toolbar actions» (`TableToolbar`) sigue en inglés y entra en UI-ES-C5. Sin prueba quedó que «Atrás» pase por el traductor.
- Skills: revision-adversaria (subagente revisor); de turno, react-patterns: confirmó que los textos se derivan al pintar o son constantes, sin estado que quede viejo; nada que cambiar. Saltadas: migration-safety (no hay migración) y validate-data (no hay datos ni citas).
- PR: #31
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-C5, que además suma `TableToolbar`. Las fuentes chilenas no responden porque la red de esta sesión no permite sus hosts.

## Loop 21 · UI-ES-C5 · 2026-12-23 · fusionado (#32)
- Qué: las piezas compartidas de documentos y archivos quedan en español: la ficha del documento con sus versiones, el directorio de archivos, los menús de fila y de selección, la barra de la tabla y el filtro por persona. Las fechas de la ficha siguen el idioma de la instalación. El aviso de una acción fallida de `RowActions` ya no se arma con el texto del botón, que en español daba «Couldn't eliminar…».
- Por qué: UI-ES-C5, la primera tarea abierta: la interfaz en español que pidió el dueño.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 1162d1c81d) (597 s), conteo backend 7088 → 7088, frontend 5242 → 5242. La línea base salió VERDE (685 s).
  - Mutación dirigida: el revisor aplicó 6; cayeron 4 (la acción de `RowActions`, contraer y expandir carpeta, la fecha del título y dos textos de carga cruzados). Las 2 que sobrevivieron (fechas de la ficha en inglés y «Contraer» de un proyecto) ya tienen prueba.
  - E2E con la pila local: `project-management.spec.ts` (4 de 4). `legal-data-hunter.spec.ts` se corrigió a «Abrir enlace» y «Cita 1», pero no se corrió.
  - Capturas a 1280 y 390 del proyecto, el menú de una fila y la ficha, y a 1280 del menú de subir, el directorio y el filtro por creador: no se corta nada.
- Rinde: producto — ver, elegir y versionar documentos se lee en español en todas las pantallas que usan estas piezas.
- Revisión: subagente (opus). Arreglado: pruebas de cinco pantallas que seguían buscando inglés, cuatro comprobaciones negativas que ya no podían fallar, la concordancia de «antes de seleccionar todo», «Date» en los datos de un caso y el aviso de reemplazar versión, que ahora la nombra entre comillas.
- Skills: revision-adversaria (subagente revisor); de turno, accessibility: comparó cada `aria-label` con el texto visible de su control; el selector de versión y las pestañas siguen conteniendo lo que se ve.
- PR: #32
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-C6 (los visores). Los botones de zoom de `PdfView` no tienen nombre accesible en ningún idioma: se propone como arreglo aparte. Las fuentes chilenas no responden porque la red de esta sesión no permite sus hosts.

## Loop 22 · UI-ES-C6 · 2026-12-23 · fusionado (#33)
- Qué: los visores de documentos quedan en español: el PDF, la planilla, el editor de Word con su barra, sus menús y sus comentarios, y los avisos de cuando un archivo no carga o no se guarda. El editor de Word usa el catálogo `es` de su propio paquete (`@docx-editor.dev/i18n`, que pasa a dependencia directa); a la planilla se le repara el español que trae, que dejaba en blanco los menús de enlaces y ponía «Zoom in» como nombre del zoom.
- Por qué: UI-ES-C6, la primera tarea abierta: la interfaz en español que pidió el dueño.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol cab324ba36) (603 s), conteo backend 7088 → 7088, frontend 5242 → 5243. La línea base salió VERDE (681 s). Dos corridas antes salieron rojas: una por dos pruebas que el cambio dejó viejas, otra por la frontera, que pide declarar el toque a `frontend/package.json` (declarado en su commit: una dependencia, sin tocar scripts ni pruebas).
  - Mutación dirigida: el revisor aplicó 6 y sobrevivieron 3 (el aviso de carga que no se quita, «aceptar» en el menú de un comentario y la fecha del comentario en inglés); las tres ya tienen prueba.
  - Capturas a 1280 del PDF, la planilla, el editor con sus menús y el panel de comentarios, y los avisos de error; a 390, el editor: no se corta nada. Ninguna e2e cubre los visores.
- Rinde: producto — leer y corregir un contrato dentro de mike se hace en español.
- Revisión: subagente (opus). Arreglado: los nombres del zoom de la planilla, las secciones de enlaces que faltaban en su catálogo y las pruebas de las 3 mutaciones que sobrevivieron.
- Skills: revision-adversaria (subagente revisor); de turno, error-handling: revisó que cada aviso de carga distinga lo que se puede reintentar; nada que cambiar. Saltada: agent-security-hardening (solo cambia texto en pantalla).
- PR: #33
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-B5. UI-ES-E se partió en E1 (flujos de trabajo) y E2 (manuales): son unas 15.000 líneas. Las fuentes chilenas no responden porque la red de esta sesión no permite sus hosts.

## Loop 23 · UI-ES-B5 · 2026-12-23 · fusionado (#34)
- Qué: lo que el asistente todavía decía en inglés queda en español: los pasos de una respuesta con sus conteos, las preguntas que hace antes de seguir, las tarjetas de cambios propuestos, los avisos de una fuente que no responde, los cambios de formato y el detalle del modelo y los tokens. Un caso sin nombre ya no pasa de «Caso» a «Case» cuando termina de cargar.
- Por qué: UI-ES-B5, la primera tarea abierta: la interfaz en español que pidió el dueño.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 0fd0c5f7d4) (569 s), conteo backend 7088 → 7088, frontend 5243 → 5259. La línea base salió VERDE (823 s).
  - Mutación dirigida: el revisor aplicó 6 y sobrevivieron las 6; hay pruebas nuevas para todas. Con el título provisional, el aviso de guardar y «+ Agregar» invertidos caen 4 pruebas.
  - E2E con la pila local: el proyecto `synthetic`, `legal-data-hunter` (7 de 7), `tabular-chat-lifecycle` (1 de 1) y la primera de `assistant-streaming` (el resto de ese archivo no se corrió).
  - Capturas a 1280 y 390 de una respuesta con pasos y una petición de documentos: no se corta nada. «Completed in 4 steps» y «Working ...» salen de `@mike/ui` y entran con ese paso.
- Rinde: producto — trabajar con el asistente se lee en español de principio a fin, salvo las piezas de `@mike/ui`.
- Revisión: subagente (opus). Arreglado: el título en inglés de un caso sin nombre, los textos de formato y de tokens, «Cluster N», las pruebas de las 6 mutaciones y siete comprobaciones negativas que ya no podían fallar.
- Skills: revision-adversaria (subagente revisor); de turno, react-performance: revisó que ningún texto traducido rompa la memorización de los bloques al transmitir; nada que cambiar. Saltada: cost-aware-llm-pipeline (no toca llamadas a modelos).
- PR: #34
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-D (la revisión tabular). «Case {id}» y «Page N» de `shared/types.ts` entran en UI-ES-I. Las fuentes chilenas no responden porque la red de esta sesión no permite sus hosts.

## Loop 24 · UI-ES-D · 2026-12-23 · fusionado (#35)
- Qué: las revisiones tabulares quedan en español: la lista, la planilla con sus columnas y celdas, la creación de una revisión, el panel de cada celda, su chat, los avisos y el Excel que se exporta. Las columnas predefinidas se ofrecen con nombre en español y se reconocen igual escritas en español o en inglés; la instrucción que recibe el modelo sigue en inglés.
- Por qué: UI-ES-D, la primera tarea abierta: la interfaz en español que pidió el dueño.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 8f15d33158) (631 s), con el conteo contra la línea base en verde. La línea base salió VERDE (671 s; backend 7088, frontend 5259).
  - Mutación dirigida: el revisor aplicó 14 y sobrevivieron 11, casi todas sobre código que ya no tenía prueba antes (las señales, el Excel, la selección de todas las filas, las citas a planillas). Hay pruebas nuevas para ellas; queda sin cubrir la cuenta que muestra la confirmación de eliminar todo.
  - E2E con la pila local: `accessibility` y `tabular-reviews`, 7 de 8. La que falla («adds a document…») necesita almacenamiento de objetos, que esta pila no tiene.
  - Capturas a 1280 y 390 de la lista y de una revisión, y a 1280 de la columna nueva, el panel de una celda y la revisión nueva: no se corta nada.
- Rinde: producto — comparar un lote de contratos en una planilla se hace en español.
- Revisión: subagente (opus). Arreglado: las columnas predefinidas no se reconocían por su nombre en español (se les cambiaba la instrucción y el formato), una prueba en rojo, seis comprobaciones negativas que ya no podían fallar, un aviso a medias en inglés y la pista de ir a las claves de API que se había perdido.
- Skills: revision-adversaria (subagente revisor); de turno, ux-copy: una sola palabra para cada cosa («Cambiar el ancho», «Nueva columna», «Señal»).
- PR: #35
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-E1 (los flujos de trabajo). Los demás textos de `lib/chatTurnFailure.ts` entran en UI-ES-I. Las fuentes chilenas no responden porque la red de esta sesión no permite sus hosts.

## Loop 25 · UI-ES-E1 · 2026-12-24 · fusionado (#36)
- Qué: los flujos de trabajo quedan en español: la lista con sus filtros, crear y editar uno, el selector del chat, los complementos, compartirlo y proponerlo como código abierto. Las áreas de práctica, las jurisdicciones y los idiomas se muestran en español y se guardan como antes, en inglés. El contenido de un flujo del catálogo no se traduce.
- Por qué: UI-ES-E1, la primera tarea abierta: la interfaz en español que pidió el dueño.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 9927c50764) (543 s); el conteo, backend 7088 → 7088 y frontend 5293 → 5307. La línea base salió VERDE (648 s).
  - Mutación dirigida: el revisor aplicó 13 y sobrevivieron 11. Con las pruebas nuevas, quitar la búsqueda por el área en español y el nombre en español del bengalí las pone en rojo; las otras no se repitieron una por una.
  - E2E con la pila local: `workflows-settings`, 5 de 7. Las dos que fallan piden el flujo «Proofread» del catálogo, que esta pila no trae.
  - Capturas a 1280 y 390 de la lista y de los complementos, y a 1280 de crear uno y del selector: no se corta nada.
- Rinde: producto — guardar y reutilizar una instrucción de trabajo se hace en español.
- Revisión: subagente (opus). Arreglado: buscar un complemento por su área en español no lo hallaba, el bengalí salía en inglés, el cargo de quien propone un flujo se leía «Rol», y faltaban pruebas de que lo guardado y lo enviado siguen en inglés.
- Skills: revision-adversaria (subagente revisor); de turno, typescript-patterns: los nombres traducidos reciben listas de solo lectura. Saltadas: eval-harness (no hay evaluaciones de modelos) y postgres-patterns (no toca la base).
- PR: #36
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: lo que diga el turno; en el backlog sigue UI-ES-E2 (los manuales). Para el dueño: un flujo nuevo parte con el idioma «Inglés», y convendría que partiera en español. Las fuentes chilenas no responden porque la red de esta sesión no permite sus hosts.

## Loop 26 · META · 2026-12-24 · fusionado (#37)
- Qué: la puerta tiene un paso nuevo, `negativas`: halla en las pruebas de la web las comprobaciones de «esto no está» que buscan el texto en inglés de una pantalla ya traducida. Ese texto ya no puede aparecer, así que pasaban siempre. Había 22; quedaron corregidas.
- Por qué: META toca cada diez entradas, y en las iteraciones 18 a 25 el revisor halló a mano varias de estas pruebas ciegas en cada tanda traducida (L-3).
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 64441958bf) (531 s); el conteo, backend 7088 → 7088 y frontend 5307 → 5307. La línea base salió VERDE (512 s). Una primera corrida de la puerta la detuve yo: edité un archivo del árbol por error mientras corría.
  - `node tools/loop.mjs negativas`: 22 en la web de `dev`, ninguna en los 453 archivos con el cambio.
  - Mutación dirigida: el revisor aplicó 22 y sobrevivieron 15. Tras corregir repetí 11 y caen todas salvo una, que quita la limpieza de las marcas `g` e `y` de una expresión regular.
- Rinde: loop — una prueba que ya no puede fallar tras traducir sale en la puerta, y no depende de que el revisor la vea.
- Revisión: subagente (opus). Arreglado: el catálogo entero escondía pruebas ciegas de verdad y dejó una ciega; ahora cada comprobación se juzga con los textos de las pantallas que su prueba importa.
- Skills: revision-adversaria (subagente revisor); de turno, cazar-bugs: un apóstrofo dentro de una expresión regular se tragaba la comprobación siguiente.
- PR: #37
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: lo que diga el turno; en el backlog sigue UI-ES-E2 (los manuales). Las fuentes chilenas no responden porque la red de esta sesión no permite sus hosts.

## Loop 27 · UI-ES-E2 · 2026-12-24 · fusionado (#38)
- Qué: los manuales quedan en español: la lista con sus filtros, crear, importar y editar uno, sus reglas, posiciones y escalamientos, las ejecuciones con sus hallazgos y el selector del chat. Las jurisdicciones se muestran en español y se guardan en inglés, como en los flujos; la primera regla que escribe el backend también se lee en español. De paso, el botón de confirmar ya no dice «Eliminaring...» mientras corre.
- Por qué: UI-ES-E2, la primera tarea abierta: la interfaz en español que pidió el dueño.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 675c31f1a2) (561 s); el conteo, backend 7088 → 7088 y frontend 5307 → 5324. La línea base salió VERDE (568 s).
  - Mutación dirigida: el revisor aplicó 9 y sobrevivieron 5. Hay una prueba nueva para cada una (la jurisdicción en la tabla y en el selector, los tres avisos de deshacer, el resultado de una revisión fallida y «Falta»); no repetí las mutaciones.
  - Capturas a 1280 y 390 de la lista, y a 1280 de las reglas y las ejecuciones: el resultado y el alcance caben enteros. Ninguna e2e abre los manuales.
- Rinde: producto — revisar un contrato contra las reglas propias se hace en español.
- Revisión: subagente (opus). Arreglado: elegir un país guardaba su nombre en español, una prueba en rojo por el botón de confirmar, el filtro de creadores ya no ponía primero a quien lee, dos columnas cortaban el texto, la primera regla salía en inglés y una jurisdicción llamada «constructor» botaba la tabla.
- Skills: revision-adversaria (subagente revisor); de turno, make-interfaces-feel-better: en el selector, los tipos de documento largos ya no empujan el nombre del manual fuera de su fila.
- PR: #38
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-F1 (los ajustes generales). Quedan «file/files» en `FileDirectory` para UI-ES-I. Las fuentes chilenas no responden porque la red de esta sesión no permite sus hosts.

## Loop 28 · UI-ES-F1 · 2026-12-24 · fusionado (#39)
- Qué: el marco de los ajustes, su buscador y las páginas General, Cuenta, Apariencia, Funciones y Datos y privacidad quedan en español, con la búsqueda web y los avisos de borrar y exportar. El buscador entiende lo que se escribe en español («borro mi cuenta»).
- Por qué: UI-ES-F1, la primera tarea abierta, tras partir UI-ES-F en tres: la interfaz en español que pidió el dueño.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol db11665bf3) (775 s); el conteo, backend 7088 → 7088 y frontend 5324 → 5335. Antes salió roja dos veces: tres pruebas de otras páginas leían en inglés los textos compartidos de los ajustes, y la cobertura de `lib` bajó del piso por dos ramas de la búsqueda; las dos quedaron corregidas. La línea base salió VERDE (554 s).
  - Mutación dirigida: el revisor aplicó 14 y sobrevivieron 11. Hay pruebas nuevas para lo que avisa borrar proyectos, revisiones y la cuenta, el nombre del plan y las palabras del buscador; no repetí las mutaciones.
  - e2e: `settings-search` 7 de 7 y `settings-search-latency` 1 de 1. Capturas a 1280 de General, Cuenta, Funciones y Privacidad, y a 390 de Privacidad: nada se corta.
- Rinde: producto — la cuenta, sus datos y lo que se pierde al borrarlos se leen en español.
- Revisión: subagente (opus). Arreglado: dos e2e buscaban títulos en inglés, el buscador de organizaciones contaba como letras del nombre palabras que solo conocía en inglés, y seguían en inglés la tarjeta de búsqueda web, el plan «Free» y los errores al subir una foto.
- Skills: revision-adversaria (subagente revisor); de turno, auth-and-authorization: los avisos antes de borrar o exportar nombran la protección igual que la página de Seguridad.
- PR: #39
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-F2 (personalización, contraseña y seguridad). La e2e de la app de escritorio busca textos en inglés: va en UI-ES-K. «Búsqueda web» no sale en el buscador de los ajustes, tampoco antes. Las fuentes chilenas no responden porque la red de esta sesión no permite sus hosts.

## Loop 29 · UI-ES-F2 · 2026-12-24 · fusionado (#40)
- Qué: Personalización y Seguridad quedan en español: el cargo, el ámbito, el país y las áreas de práctica, el estilo de respuesta, las instrucciones, la contraseña y la verificación multifactor. Los países y los idiomas se ordenan por su nombre en español y se guardan igual que antes. El ingreso de una cuenta nueva comparte esas opciones y también las muestra en español.
- Por qué: UI-ES-F2, la primera tarea abierta: la interfaz en español que pidió el dueño.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 7526c64415) (545 s); el conteo, backend 7088 → 7088 y frontend 5335 → 5339. La línea base salió VERDE (593 s).
  - Mutación dirigida: el revisor aplicó 10 y sobrevivieron 4, todas de los países. Con las pruebas nuevas, dejar los países sin ordenar cae. Guardar el país traducido sigue pasando porque el formulario lo vuelve a su nombre en inglés antes de guardarlo, y eso ya lo cubre una prueba.
  - Capturas a 1280 y 390 de las dos páginas: nada se corta. No corrí una e2e: ninguna cambia estas opciones.
- Rinde: producto — la persona arma su perfil y protege su cuenta en español.
- Revisión: subagente (opus). Arreglado: un error sin clasificar en Seguridad salía en inglés, y un área «Other» o un país «Turkey» ya guardados se leían en inglés dentro del menú.
- Skills: revision-adversaria (subagente revisor); de turno, performance-and-scaling: medí lo que agrega nombrar y ordenar 25 idiomas y los países, 0,6 ms, y no hubo nada que cambiar.
- PR: #40
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-F3 (conectores, modelos y uso). Un área escrita a mano como «Tributario» ahora se guarda como `Tax`, la de la lista. Las fuentes chilenas no responden porque la red de esta sesión no permite sus hosts.

## Loop 30 · UI-ES-F3 · 2026-12-24 · fusionado (#41)
- Qué: Conectores, Preferencias de modelos, Claves de API y Uso quedan en español, y con eso los ajustes completos. Los niveles de razonamiento, los grupos de modelos y los del uso que no son una marca se nombran en español al mostrarlos; lo que se guarda no cambia.
- Por qué: UI-ES-F3, la primera tarea abierta: la interfaz en español que pidió el dueño.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 9b22c1b7c1) (622 s); el conteo, backend 7088 → 7088 y frontend 5339 → 5341. La línea base salió VERDE (711 s).
  - Mutación dirigida: el revisor aplicó 10 y sobrevivieron 6. Con las pruebas corregidas caen las dos que importan: tomar como error que la persona cancele la autorización de Google o la reconexión de un conector.
  - e2e: 42 de 42 (conectores de solo lectura, Google, Legal Data Hunter y el buscador de ajustes, en claro y oscuro). Capturas a 1280 y 390 de Conectores y Modelos: nada se corta, salvo una opción larga del menú a 390, que ya se cortaba y se lee entera al abrirlo.
- Rinde: producto — la persona conecta sus servicios, elige modelos y ve lo que gasta en español.
- Revisión: subagente (opus). Arreglado: dos pruebas buscaban un aviso que la pantalla nunca muestra, y seguían en inglés los niveles de razonamiento, «Configured», «Former member» y el nombre del endpoint propio en Uso.
- Skills: revision-adversaria (subagente revisor); de turno, validate-data: revisé las cifras de Uso, su moneda, sus totales y sus porcentajes, y no hubo nada que cambiar.
- PR: #41
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-G (acceso y primeros pasos), que conviene partir en dos. Propuesta al dueño: Uso corta los días en hora UTC, así que lo que se usa en Chile después de las 21:00 cuenta para el día siguiente. El menú de modelos del chat viene de `packages/ui` y sigue mostrando los niveles en inglés: va en UI-ES-K. Las fuentes chilenas no responden porque la red de esta sesión no permite sus hosts.

## Loop 31 · UI-ES-G1 · 2026-12-24 · fusionado (#42)
- Qué: entrar, registrarse, recuperar la contraseña, confirmar el correo, el segundo paso y la puesta en marcha de una instalación quedan en español, con la tabla común de errores de acceso.
- Por qué: UI-ES-G no cabía en una iteración. Se partió en G1 (el acceso) y G2 (los primeros pasos y el soporte), y esta es la primera.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 94e38a71e2) (635 s); el conteo, backend 7088 → 7088 y frontend 5341 → 5343. La línea base salió VERDE (760 s).
  - Mutación dirigida: el revisor aplicó 10 y sobrevivieron 4. Con las pruebas nuevas caen: decir algo distinto cuando la cuenta no existe, aceptar dos contraseñas que no coinciden, y no nombrar el correo en la confirmación.
  - e2e: `auth-flows` 4 de 4 (la de cerrar sesión pidió crear antes su cuenta de prueba). Capturas a 1280 y 320 de siete pantallas sin sesión: nada sobra a lo ancho.
- Rinde: producto — la persona entra, se registra y recupera su contraseña en español.
- Revisión: subagente (opus). Arreglado: «y inténtalo», dos nombres para la misma acción de volver, y cuatro pruebas que no podían fallar.
- Skills: revision-adversaria (subagente revisor); de turno, code-simplification: la página para restablecer escribía cuatro veces la misma frase de enlace vencido y ahora la nombra una vez.
- PR: #42
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-G2 (los primeros pasos y el soporte). El «or» entre el formulario y el botón de Google nace en `packages/ui` y va en UI-ES-K; el título del aviso («Couldn't log in») va en UI-ES-I. Las fuentes chilenas no responden porque la red de esta sesión no permite sus hosts.

## Loop 32 · UI-ES-G2 · 2026-12-24 · fusionado (#43)
- Qué: los primeros pasos de una cuenta nueva (los datos, las invitaciones, el ejercicio profesional y los modelos) y el formulario de soporte quedan en español, con los nombres de los roles que muestra la invitación.
- Por qué: es la segunda mitad de UI-ES-G. Quien crea una cuenta ya no pasa del registro en español a unos pasos en inglés.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol d84007ed43) (775 s); el conteo, backend 7088 → 7088 y frontend 5343 → 5347. La línea base salió VERDE (788 s).
  - Mutación dirigida: sin la guarda de aceptar dos veces una invitación, cae la prueba nueva («answers an invitation once…»); antes de escribirla, nada lo notaba.
  - e2e: `auth-flows` 4 de 4. Capturas a 1280 y 390 de los cuatro pasos y del soporte, sin textos cortados.
  - El formulario de soporte llama a `/api/support` y el backend contesta 404: no existe esa ruta. Ya era así antes de este cambio.
- Rinde: producto — los primeros pasos y el soporte se leen en español.
- Revisión: subagente (opus). Arreglado: las filas de botones que se salían en un teléfono angosto y pruebas que no miraban el rol con que se entra.
- Skills: revision-adversaria (subagente revisor); de turno, idempotency-and-side-effects: preguntar qué pasa si aceptar una invitación corre dos veces mostró que su guarda no tenía prueba. Saltadas: query-discipline (no hay consultas en el cambio) y prompt-caching-strategy (nada llega al modelo).
- PR: #43
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Dueño: UI-ES-G2 — el formulario de soporte nunca se envía: `/api/support` no existe en el backend. Hay que decidir si se crea la ruta (y a qué correo llega) o si la página deja solo el enlace de correo; ese correo hoy es support@mikeoss.com, el del proyecto original.
- Siguiente: UI-ES-H, que se parte en dos: H1 (la salida de miembros, el trabajo archivado y los datos de privacidad) y H2 (el resto).

## Loop 33 · UI-ES-H1 · 2026-12-24 · fusionado (#44)
- Qué: la salida de un miembro, el trabajo que deja archivado, los datos de privacidad de la organización y la recuperación de una organización eliminada quedan en español.
- Por qué: es la primera mitad de UI-ES-H. Son las pantallas donde se borra para siempre o se pierde un acceso, y su texto es lo que avisa qué pasa.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol bc2493b30d) (473 s); el conteo, backend 7088 → 7088 y frontend 5347 → 5347. La línea base salió VERDE (489 s) en su segunda corrida, sola en la máquina; la primera cayó en una prueba del frontend (`TabularReviewView.details`) mientras corrían otras dos cosas pesadas, y esa prueba pasa sola 9 de 9.
  - La primera puerta salió ROJA en `negativas`: una prueba comprobaba que el diálogo de salir ya no estaba buscando su frase en inglés, que ya no existe. Ahora busca la frase en español, y la segunda puerta es la de arriba.
  - Las pruebas nuevas fijan los 30 días, el nombre de la organización y el alcance del borrado: lo que cada diálogo dice que se pierde.
  - Capturas a 1280 y 390 (salidas, salir, privacidad, organizaciones y miembros), sin textos cortados. Lo que rodea a estas pantallas sigue en inglés hasta UI-ES-H2. No hay e2e de organizaciones.
- Rinde: producto — quien saca a un miembro o recupera una organización lee en español qué se borra y hasta cuándo.
- Revisión: subagente (opus). Arreglado: el aviso de borrar memoria no decía que incluye la de cada miembro, y faltaban pruebas del plazo, el título y el alcance.
- Skills: revision-adversaria (subagente revisor); de turno, security-review: se comprobó que cada borrado definitivo detrás de estas pantallas pide en el servidor ser propietario y el segundo factor. No aportó cambios. El mensaje del commit habla de «un hallazgo fuera de ellas»: al revisarlo no lo era, porque `DELETE /orgs/:id/private-content/…` solo cierra un acceso y no borra nada.
- PR: #44
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-H2, el resto de las organizaciones (miembros, invitaciones y ajustes). Propuesta: el plazo para recuperar una organización muestra hasta los segundos; bastarían el día y la hora.

## Loop 34 · UI-ES-H2 · 2026-12-24 · fusionado (#45)
- Qué: los miembros, las invitaciones, los ajustes, las claves de modelos y la actividad de una organización quedan en español, y la búsqueda de sus ajustes encuentra cada página por su nombre en español.
- Por qué: es la segunda mitad de UI-ES-H. Con ella, todo lo de organizaciones se administra en español.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 39743fc777) (494 s); el conteo, backend 7088 → 7088 y frontend 5347 → 5351. La línea base salió VERDE (491 s).
  - Capturas a 1280 y 390 de miembros, invitar, general, claves, actividad y la lista de organizaciones: todo en español y sin textos cortados. Queda en inglés el aviso «Switched to…», que es de UI-ES-I. No hay e2e de organizaciones.
  - Antes hubo dos puertas que no valieron. En la primera, `frontera` contó una prueba menos, porque una tabla `it.each` de varias líneas no le cuenta como definición (ahora son tres pruebas). La segunda se detuvo para quitar espacios al final de línea.
- Rinde: producto — quien administra una organización invita, cambia roles y ajusta sus claves en español.
- Revisión: subagente (opus), antes de abrir la iteración; lo que encontró quedó arreglado en este cambio.
- Skills: revision-adversaria (subagente revisor); de turno, click-path-audit: se siguió cada botón de la página de miembros y de sus ventanas, y ninguno deshace lo que hizo otro. No cambió el código; mostró dos etiquetas que prometen más de lo que hacen (en «Siguiente»).
- PR: #45
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-I, que se parte en seis (I1 a I6). Propuestas: tras crear una organización con invitaciones fallidas, el botón «Abrir la organización» solo cierra la ventana y recarga la lista; «Invitación enviada de nuevo a…» solo extiende el plazo, porque el repo no manda correos y la invitación aparece dentro de la aplicación; en `OrganizationMembers.load`, pedir los miembros a la vez que la organización ahorra una ida y vuelta al servidor; solo las invitaciones necesitan saber antes el rol.

## Loop 35 · UI-ES-I1 · 2026-12-24 · fusionado (#46)
- Qué: la ventana de compartir, las ventanas comunes (elegir proyecto, cambiar el nombre, recortar una imagen) y las confirmaciones quedan en español, con los nombres de los roles y lo que cada uno puede hacer.
- Por qué: UI-ES-I no cabía en una iteración; se partió en seis (I1 a I6) y esta es la primera. Compartir es donde se decide quién ve un documento.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 1194ad8a87) (573 s); el conteo, backend 7088 → 7088 y frontend 5351 → 5357. La línea base salió VERDE (492 s).
  - Capturas a 1280 y 390 de compartir un proyecto y de crear uno: todo en español y sin textos cortados. e2e: `project-management` 4 de 4.
- Rinde: producto — quien comparte un proyecto lee en español qué rol entrega.
- Revisión: subagente (opus), antes de abrir la iteración; lo que encontró quedó arreglado en este cambio.
- Skills: revision-adversaria (subagente revisor); de turno, react-performance: se miró si los textos nuevos cuestan algo en las listas (uno por fila visible, solo una búsqueda en el catálogo) y no hubo nada que cambiar. Saltada: cost-aware-llm-pipeline (nada de esto llega a un modelo).
- PR: #46
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-I2, los avisos de error y de permiso.

## Loop 36 · UI-ES-I2 · 2026-12-24 · fusionado (#47)
- Qué: los avisos de error y la ventana que dice que falta un permiso quedan en español, con la acción que falló, qué pasó y a quién pedirle acceso.
- Por qué: una falla es donde más se necesita entender la pantalla, y los avisos eran lo más visible que seguía en inglés.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol cae8f9f252) (510 s); el conteo, backend 7088 → 7088 y frontend 5357 → 5378. La línea base salió VERDE (545 s).
  - El núcleo que comparte con el complemento de Word (`packages/client`) sigue escribiendo en inglés y la web traduce lo que recibe; una prueba recorre todos los tipos de falla y cae si uno llega sin traducción.
  - Capturas a 1280 y 390 de tres fallas provocadas (error 500, sin red y un 403 al eliminar un proyecto): título, explicación y botones en español, sin cortes. e2e: `project-management` 4 de 4 (la de `chat-management` se salta sin clave de modelo).
- Rinde: producto — quien ve una falla lee en español qué no se pudo hacer y qué hacer ahora.
- Revisión: subagente (opus), antes de abrir la iteración; lo que encontró quedó arreglado en este cambio.
- Skills: revision-adversaria (subagente revisor); de turno, error-handling: se comprobó que ninguna falla pierde su causa (el error original se informa antes de traducir su texto) y que todo tipo de falla tiene su frase. No hubo nada que cambiar.
- PR: #47
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-I3, los controles compartidos y lo que queda en hooks, contextos y lib.

## Loop 37 · META · 2026-12-24 · fusionado (#48)
- Qué: la puerta se corta apenas falla uno de los pasos que tardan segundos, en vez de correr después ocho minutos de suites.
- Por qué: en los loops 33 y 34 dos puertas corrieron enteras con `negativas` y `frontera` ya rojas en el primer medio minuto. Costaron 16 minutos sin decir nada nuevo.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 0df84c3317) (456 s); el conteo, backend 7088 → 7088 y frontend 5378 → 5378. La línea base salió VERDE (509 s).
  - Pruebas nuevas en `tools/loop.test.mjs`: el corte, que los tempranos corran todos, que uno sin evaluar no corte, que la línea base siga y que no quede sello. Sin el cambio caen.
  - Mutación dirigida: mirar solo el último resultado (`hechos.slice(-1)`) dejaba las pruebas en verde; con un paso verde después de los rojos, cae.
- Rinde: loop — una puerta que va a salir roja por algo rápido lo dice en medio minuto.
- Revisión: subagente (opus), 8 mutaciones: sobrevivió una, arreglada. También hizo corregir dos frases que decían que corren todos los pasos y dejar en `puerta.json` dónde se cortó.
- Skills: revision-adversaria (subagente revisor); de turno, tech-debt: puso puntaje a las deudas del propio loop (impacto, riesgo y esfuerzo) y ordenó cuál va primero: esta. La segunda queda en «Siguiente». Saltadas: postgres-patterns (no hay consultas) y eval-harness (no hay respuestas de un modelo que evaluar).
- PR: #48
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-I3. Para la próxima META: una puerta roja no borra el sello de una verde anterior sobre el mismo árbol; `cierre` lo aceptaría. Bastaría borrar `sello.json` al empezar la puerta del cambio.

## Loop 38 · UI-ES-I3 · 2026-12-24 · fusionado (#50)
- Qué: los controles compartidos (el editor de Markdown, el buscador, los menús de ordenar) y lo que dicen los hooks, los contextos y `lib/` se leen en español.
- Por qué: era lo último de la web, fuera de las respuestas del servidor, que salía en inglés: una respuesta detenida, una descarga fallida, una sesión que no se pudo comprobar.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol d00ce81cd5) (855 s); el conteo, backend 7088 → 7088 y frontend 5383 → 5387. La línea base salió VERDE (708 s).
  - e2e project-management 4 de 4 y workflows-settings 5 de 7 en el Chromium local: las 2 que caen buscan el flujo «Proofread», que este entorno no tiene porque aquí no está el catálogo de flujos; capturas del asistente, los flujos y los ajustes a 1280 y 390, sin textos cortados fuera de los nombres largos de proyecto de la barra.
  - La puerta corre sobre `dev` con la 39 traída a la rama (conflicto en el final de `es.ts`, resuelto dejando las dos secciones).
- Rinde: producto — los controles y los avisos que quedaban en inglés se leen en español.
- Revisión: subagente (opus), sobre el conjunto I3 a I6; lo que encontró se arregló antes de publicar.
- Skills: revision-adversaria (subagente revisor); de turno, ux-copy: los textos nuevos se leyeron contra sus patrones de errores, confirmaciones y botones; no hubo nada que cambiar. Saltada: agent-security-hardening (asegura las fronteras de un agente; este cambio solo toca textos).
- PR: #50
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-I4B (la cuenta). La 40 junta la tabla de la 39 con plantillas para las frases que llevan datos.

## Loop 39 · UI-ES-I4A · 2026-12-24 · fusionado (#49)
- Qué: las frases que el servidor escribe sobre el inicio de sesión, la sesión y el origen de la solicitud se leen en español en la web, por una tabla (`frontend/src/app/lib/serverMessages.ts`) que `interfaceMessage` consulta; el servidor sigue respondiendo en inglés.
- Por qué: UI-ES-I4 no cabía en una iteración; se partió en cuatro (I4A a I4D) y esta es la primera. Una sesión vencida o un acceso rechazado era donde la persona todavía leía el inglés crudo del servidor.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 85d0348109) (564 s); el conteo, backend 7088 → 7088 y frontend 5378 → 5383. La línea base salió VERDE (749 s). Hubo una puerta VERDE antes (699 s, árbol 79a1c78a71), rehecha tras la revisión.
  - La prueba nueva lee los seis archivos del backend que cubre y cae con una frase sin entrada o una entrada que ya ninguno escribe. Mutación dirigida: sin la consulta a la tabla en `interfaceMessage`, caen 2 de sus 5 pruebas; cambiar una frase del middleware hace caer otras dos.
  - Sin capturas ni e2e: no cambia ninguna pantalla, solo las palabras dentro de los avisos que ya había (`userFacingError.test.tsx` ahora espera la frase en español).
- Rinde: producto — quien no puede entrar o pierde la sesión lee en español qué pasó y qué hacer.
- Revisión: subagente (opus), con dos mutaciones: una frase guardada en una variable con nombre en minúscula se saltaba sin aviso y la prueba seguía verde. Arreglado: ahora cae. También pidió usar «autenticación multifactor», como el resto del catálogo.
- Skills: revision-adversaria (subagente revisor); de turno, agent-security-hardening: se comprobó que la frase del servidor sigue siendo dato (búsqueda exacta, lo que no está se muestra igual y como texto de React, nunca HTML). No hubo nada que cambiar. Saltada: accessibility (no cambia el marcado).
- PR: #49
- Canario: BCN: ok (10); Ley Chile: ok (3147); Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: UI-ES-I4B, las frases de la cuenta (`modules/user`).

## Loop 40 · ROJO · 2026-12-24 · fusionado (#51)
- Qué: la bitácora vuelve a estar en orden (la 38 antes de la 39) y `cierre` rechaza una entrada fuera de orden, antes y después del merge.
- Por qué: las iteraciones 38 y 39 corrieron a la vez y la 39 cerró primero; la 38 escribió su entrada al final y `dev` quedó roja en `loop-check`. La puerta no podía verlo, porque la entrada se escribe con la puerta ya verde.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 1738c5b41c) (615 s); el conteo, backend 7088 → 7088 y frontend 5383 → 5387. La línea base salió ROJA solo por `loop-check` (749 s): «los números no van en orden creciente: …, 37, 39, 38»; las suites del producto, verdes.
  - La prueba nueva de `cierre` cae sin el cambio y pasa con él (20 de 20 las de `cierre`); las entradas son las mismas antes y después de ordenar.
- Rinde: evidencia — `dev` vuelve a estar verde y dos sesiones a la vez no la dejan roja de nuevo por esto.
- Revisión: subagente (opus), dos mutaciones: una sobrevivía (el orden solo se miraba con `--solo-formato`) y el cierre después del merge no lo miraba. Los dos arreglados.
- Skills: systematic-debugging, revision-adversaria (subagente revisor); de turno, validate-data: se cruzó el registro (las mismas entradas antes y después, y cada una con su PR en la historia de `dev`). Saltada: prompt-caching-strategy (el cambio no llama a ningún modelo).
- PR: #51
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-I4B sigue abierta y está escrita: la toma la 41.

## Loop 41 · UI-ES-I4B · 2026-12-24 · fusionado (#52)
- Qué: lo que responde el servidor sobre la cuenta (perfil, preferencias, exportación, eliminación y conectores) se lee en español. La tabla de la 39 admite frases que el servidor rellena, como el nombre de una organización, y su prueba lee el backend con el parser de TypeScript.
- Por qué: la persona leía en inglés por qué no podía eliminar su cuenta o conectar Google; y 9 de esas frases llevan datos, que la tabla exacta no podía traducir.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 868986358b) (660 s); el conteo, backend 7088 → 7088 y frontend 5387 → 5396. La línea base salió VERDE (596 s).
  - La prueba nueva cae con una frase sin entrada, con una entrada que nadie escribe, con una frase que llega a otra traducción y con un `detail` que no sabe seguir. Halló «Google integration request failed», escrita en una función.
  - Pruebas de los archivos tocados y del catálogo, `tsc` y ESLint limpios; la búsqueda cuesta 0,02 ms por frase con la tabla completa.
  - Sin capturas ni e2e: no cambia ninguna pantalla, solo las palabras de avisos que ya había.
- Rinde: producto — los avisos de la cuenta se leen en español y conservan los nombres que trae el servidor.
- Revisión: subagente (opus), 11 mutaciones y 5 sobrevivían. Halló una frase sin traducir que la prueba no veía, que la prueba saltaba en silencio lo que no sabía leer y una traducción que agregaba un dato falso; los tres arreglados.
- Skills: revision-adversaria (subagente revisor); de turno, performance-and-scaling: se midió la búsqueda; no hubo nada que cambiar. Saltada: migration-safety (no hay migración).
- PR: #52
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-I4C (las organizaciones). La ventana que cierra la autorización de un conector (`user.routes.ts`) es HTML del servidor y sigue en inglés: cabe en UI-ES-J, con lo que el backend escribe para la persona.

## Loop 42 · UI-ES-I4C · 2026-12-24 · fusionado (#53)
- Qué: lo que responde el servidor sobre las organizaciones (miembros, invitaciones, roles, papelera y registro de auditoría) se lee en español.
- Por qué: la persona leía en inglés por qué no podía sacar a un miembro, salir de una organización o recuperar lo archivado.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol e970f1b442) (658 s); el conteo, backend 7088 → 7088 y frontend 5396 → 5396. La línea base salió VERDE (690 s).
  - Se quitó una frase de la tabla y se apuntó otra a una traducción ajena: cada vez cayeron la prueba del catálogo o la que lee el backend, y las de las pantallas que muestran la frase.
  - Pruebas de los archivos tocados y del catálogo, `tsc` y ESLint limpios. El servidor no cambia.
  - Sin capturas ni e2e: no cambia ninguna pantalla, solo las palabras de avisos que ya había.
- Rinde: producto — las negativas de las organizaciones se leen en español.
- Revisión: subagente (opus), 8 mutaciones y 3 sobrevivían: dos cambian el sentido de una traducción, que ninguna prueba compara, y una es una frase de otro paso. Halló que al guardar la clave de API de una organización aún salen frases en inglés, que escribe `lib/providerCredentials`: entran con UI-ES-I4D. Se cambió «expiró» por «venció», como el resto.
- Skills: revision-adversaria (subagente revisor); de turno, testing-with-discernment: se rompió la tabla a propósito para ver qué prueba cae, y apareció una prueba que era del paso de los proyectos, que quedó para él
- PR: #53
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-I4D (modelos, memoria y límites), con las frases de `lib/providerCredentials`.

## Loop 43 · UI-ES-I4D · 2026-12-24 · fusionado (#54)
- Qué: lo que responde el servidor sobre modelos, claves de API, memoria, consumo y límites de solicitudes se lee en español. Las frases con datos se reconocen por partes, sin expresión regular.
- Por qué: la persona leía en inglés por qué no podía usar un modelo o qué clave le faltaba; y un mensaje largo podía dejar pegada la página.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 574906fc87) (610 s); el conteo, backend 7088 → 7088 y frontend 5396 → 5400. La línea base salió VERDE (742 s).
  - Dos puertas rojas antes de la verde: una prueba de los proyectos venía adelantada de UI-ES-I5, y una línea sin cobertura en `serverMessages.ts`.
  - Con la expresión regular, un mensaje de 12 KB tardaba 136 ms y uno de 240 KB pasó de dos minutos; por partes, 0,2 ms. Una prueba lo cuida.
  - La prueba del catálogo rellena ahora cada hueco con un texto con espacios: así cae la lista de variables que perdía nombres.
  - Pruebas de los archivos tocados y del catálogo, `tsc` y ESLint limpios. El servidor no cambia. Sin capturas ni e2e: solo cambian las palabras de avisos que ya había.
- Rinde: producto — los avisos de modelos, claves y límites se leen en español, y ninguno puede trabar la página.
- Revisión: subagente (opus), 9 mutaciones y 4 sobrevivían. Comparó la búsqueda nueva con la expresión regular en 150.000 mensajes al azar, sin diferencias. Halló dos frases mal armadas (una lista de variables que perdía nombres y un proveedor que quedaba en inglés) y una indicación que el servidor no da; arregladas, con sus pruebas. La burbuja de error del chat sigue en inglés: es de UI-ES-I6.
- Skills: revision-adversaria (subagente revisor); de turno, security-review: buscar qué puede poner la persona o un proveedor en un mensaje llevó al tiempo cúbico de la expresión regular
- PR: #54
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-I5 (documentos, proyectos, manuales y flujos de trabajo).

## Loop 44 · UI-ES-I5 · 2026-12-24 · fusionado (#55)
- Qué: lo que responde el servidor sobre proyectos, documentos, cargas, flujos de trabajo y manuales se lee en español, también lo que queda guardado en una revisión o una importación que falló.
- Por qué: la persona leía en inglés por qué no podía compartir un proyecto, subir un archivo o ejecutar un manual.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 64f9d7d698) (873 s); el conteo, backend 7088 → 7088 y frontend 5400 → 5402. La línea base salió VERDE (615 s). Antes hubo una puerta roja a los 38 s por un espacio al final de una línea, ya quitado.
  - La prueba que lee el backend sigue ahora los errores del modelo en los manuales y el motivo por el que uno no se puede ejecutar.
  - Quitar una entrada, una fuente o el paso por la tabla en una pantalla hace caer su prueba.
  - Pruebas de los archivos tocados y del catálogo, `tsc` y ESLint limpios. El servidor no cambia. Sin capturas ni e2e: solo cambian las palabras de avisos que ya había.
- Rinde: producto — las negativas de documentos, proyectos y manuales se leen en español.
- Revisión: subagente (opus), 7 mutaciones y 2 sobrevivían (cambian el sentido de una traducción, que ninguna prueba compara). Halló cinco frases que seguían en inglés (un manual sin clave de API, dos fallas del formato del modelo, la regla sin resultado y la fuente sin conexión) y una traducción que decía algo falso; arregladas, y la prueba ya las ve.
- Skills: revision-adversaria (subagente revisor); de turno, click-path-audit: se siguieron las negativas de compartir y de revisar un documento, del botón al aviso; no halló nada, y la revisión sí encontró una pantalla que se saltaba la tabla
- PR: #55
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-I6 (chat, revisiones tabulares y conectores).

## Loop 45 · UI-ES-I6 · 2026-12-24 · fusionado (#56)
- Qué: lo que responde el servidor en el chat, las revisiones tabulares y los conectores, y las fallas de proveedores y herramientas, se lee en español en la web. La prueba lee ya todo el backend, no una lista de carpetas.
- Por qué: la persona leía en inglés por qué falló una respuesta, una búsqueda o una acción de Google.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol bc803ead4e) (959 s); el conteo, backend 7088 → 7088 y frontend 5402 → 5412. La línea base salió VERDE (761 s). Antes, una puerta se detuvo con la suite web en rojo: una prueba de conectores seguía pidiendo la frase en inglés; corregida.
  - Quitar la traducción de las siete fallas del conector y de jurisprudencia hace caer sus siete pruebas nuevas.
  - Pruebas de los archivos tocados (226) y del catálogo, `tsc` y ESLint sin errores; `serverMessages.ts` con el 100% de cobertura. El servidor no cambia. Sin capturas ni e2e: solo cambian las palabras de avisos que ya había.
- Rinde: producto — las fallas del chat, las revisiones y los conectores se leen en español.
- Revisión: subagente (opus), 8 mutaciones y 3 sobrevivían. Halló siete avisos sin prueba y tres frases imprecisas, arreglados; y que siguen en inglés las herramientas de Google y la ventana de autorización, que pasan a UI-ES-I7. Una de las que viven cambia dos huecos en una traducción: ninguna prueba compara el sentido.
- Skills: revision-adversaria (subagente revisor); de turno, cost-aware-llm-pipeline: se comparó en los dos idiomas el consejo de reintentar de las 522 frases; ninguna lo gana ni lo pierde, así que no cambió nada
- PR: #56
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-I7 (herramientas de Google y ventana de autorización).

## Loop 46 · UI-ES-I7 · 2026-12-24 · fusionado (#57)
- Qué: las 26 herramientas de Google se leen en español en Ajustes → Conectores, en la tarjeta de aprobación y en el chat, y también la ventana que cierra la autorización de un conector (`UI_LANGUAGE`). Lo que lee el modelo y los títulos de los conectores ajenos no cambian.
- Por qué: eran los últimos textos del servidor que la persona leía en inglés.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 8a4933c107) (755 s); el conteo, backend 7088 → 7095 y frontend 5412 → 5421. La línea base salió VERDE (988 s).
  - Una prueba lee las herramientas del servidor y falla si falta una traducción o si sobra; buscar por el nombre corto o dejar la descripción del servidor hace caer las pruebas nuevas.
  - e2e de Gmail, Google Drive, aprobación de acciones y autorización: 12 de 12. Pruebas tocadas (208 de la web, 30 del servidor), `tsc` y ESLint sin errores; `googleTools.ts` con cobertura completa. Sin capturas: solo cambian palabras.
- Rinde: producto — la persona aprueba una acción de Google leyendo en español qué hará.
- Revisión: subagente (opus), 8 mutaciones y 3 sobrevivían. Halló una prueba en rojo, tres e2e que pedían el texto en inglés, tres huecos sin prueba y el identificador que se veía mientras corría una herramienta; todo corregido.
- Skills: revision-adversaria (subagente revisor); de turno, idempotency-and-side-effects: ¿qué pasa si corre dos veces? Recargar la ventana de autorización falla aunque el conector haya quedado conectado; su texto ya no manda a conectar de nuevo sin mirar
- PR: #57
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-J (números, tamaños y fechas; exportaciones; nombres por defecto).

## Loop 47 · UI-ES-J1 · 2026-12-24 · fusionado (#58)
- Qué: los números, los tamaños de archivo y los tiempos cortos de la web siguen el español de Chile («1,5 MB», «12.345», «5 min»); cuatro copias del cálculo del tamaño quedaron en una, y una prueba falla con una fecha o un número que no nombra el idioma.
- Por qué: las fechas ya salían en español, pero una pantalla en español mostraba «1.5 MB» y «12345».
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 6fbdb5fe7a) (702 s); el conteo, backend 7095 → 7095 y frontend 5421 → 5435. La línea base salió VERDE (782 s).
  - La prueba nueva falla con `toLocale*()`, `Intl` o `toFixed` sin idioma; no ve un número escrito tal cual (`{n}`), y los que halló la revisión se corrigieron a mano.
  - Pruebas de los archivos tocados y del catálogo, `tsc` y ESLint sin errores. Sin capturas ni e2e: ninguna e2e pide esos textos.
- Rinde: producto — cantidades, tamaños y límites se leen como se escriben en Chile.
- Revisión: subagente (opus), 8 mutaciones y 5 sobrevivían. Sin hallazgos que bloquearan; se corrigieron el cuerpo de letra con decimales, nueve conteos sin agrupar, los límites que dice el servidor y dos huecos de la prueba. Queda como dato: con menos de mil no se nota diferencia.
- Skills: revision-adversaria (subagente revisor); de turno, code-simplification: confirmó dejar una sola función de tamaño y no esconder en ella el guion de «sin dato», que cada pantalla escribe a su modo
- PR: #58
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-J2 (exportaciones en español).

## Loop 48 · META · 2026-12-24 · fusionado (#59)
- Qué: la puerta tiene un paso nuevo, `e2e-ingles`, que avisa si una prueba de navegador busca en inglés un texto que la web ya muestra en español; se corrige la que estaba así (`chat-management`).
- Por qué: la puerta no corre las e2e, y en tres loops la revisión halló, leyendo, algunas rotas por la traducción.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 6148eb59b9) (594 s); el conteo, backend 7095 → 7095 y frontend 5435 → 5435. La línea base salió VERDE (775 s).
  - Con las e2e de `dev` el paso sale rojo en `chat-management.spec.ts:33`; con las de esta rama, sin avisos. 13 de 13 pruebas del paso y de `negativas`.
  - Se corrieron de verdad `google-layout`, `connector-read-only` y un caso de `assistant-streaming`: mostraron que cinco avisos de la primera versión eran falsos, y esas e2e quedaron como estaban. `chat-management` se salta aquí sin una clave de modelo.
- Rinde: loop — una e2e que la traducción rompe se ve en un segundo, sin levantar el stack.
- Revisión: subagente (opus), 7 mutaciones y 4 sobrevivían. Nada bloqueaba; se corrigió que un identificador o un registro callara el aviso, se probó el cruce con `packages/ui` y se anotó lo que el paso no ve.
- Skills: revision-adversaria (subagente revisor); de turno, eval-harness: medir el paso sobre los commits donde la revisión halló la falla mostró cuánto ve y cuánto no; saltada auth-and-authorization (no toca permisos)
- PR: #59
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-J2 (exportaciones en español). En UI-ES-K1, que traduce `packages/ui`, el paso debe leer también el catálogo compartido.

## Loop 49 · UI-ES-J2 · 2026-12-24 · fusionado (#60)
- Qué: los archivos que el servidor escribe para una persona salen en español: el CSV de actividad (encabezados, estado, función y espacio de trabajo), el ZIP de documentos, el de la memoria (carpetas y archivos) y los nombres de los JSON; un documento sin nombre se baja como «Documento sin título».
- Por qué: la web está en español, pero el archivo de actividad llegaba como `my-activity.csv` con encabezados en inglés.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 310d8e0377) (1717 s); el conteo, backend 7095 → 7109 y frontend 5435 → 5435. La línea base salió VERDE (621 s).
  - 285 pruebas de exportaciones, actividad, memoria y trabajos en segundo plano, más las 100 de la web que tocan esos nombres.
  - Las claves de los JSON y el identificador de la acción del CSV quedan en inglés: los leen programas y los filtros. El CSV parte con la marca UTF-8 para que Excel lea los acentos, también en un despliegue en inglés.
- Rinde: producto — quien exporta su actividad o su memoria abre archivos en español.
- Revisión: subagente (opus), 7 mutaciones y 6 sobrevivían, todas huecos de pruebas; se cubrieron cinco (estados, funciones, carpetas y nombre del ZIP en inglés). Queda sin prueba el nombre de la descarga directa de varios documentos.
- Skills: revision-adversaria (subagente revisor); de turno, postgres-patterns: nada que cambiar, la consulta de la exportación ya desempata por id; saltada prompt-caching-strategy (las exportaciones no mandan nada a un modelo)
- PR: #60
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-J3 (nombres por omisión). Propuesta: el CSV separa con comas y Excel configurado para Chile suele esperar punto y coma; el manifiesto firmado de un proyecto conserva su nombre en inglés y la web no lo usa.

## Loop 50 · UI-ES-J3 · 2026-12-24 · fusionado (#61)
- Qué: los nombres que el servidor pone por omisión («Untitled document», «Untitled playbook», «Unknown folder» y los de los chats) se ven en español en documentos, manuales, proyectos, revisiones, el asistente, la actividad y el Excel. La base, el servidor y el modelo siguen con el nombre guardado, también al renombrar sin cambiar nada.
- Por qué: un documento sin nombre se veía como «Untitled document» en una web en español.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol a673689a37) (689 s); el conteo, backend 7109 → 7109 y frontend 5435 → 5461. La línea base salió VERDE (711 s).
  - 2.140 pruebas de las carpetas tocadas (1.286 y 854), con 11 nuevas.
  - Mutación propia: 4 (mandar el título traducido, mostrar la fila cruda y guardar la traducción al renombrar, dos veces) y las 4 caen.
- Rinde: producto — nadie ve ya un nombre en inglés que no escribió.
- Revisión: subagente (opus), 8 mutaciones y 4 sobrevivían; encontró 12 pantallas que aún mostraban el nombre crudo. Se corrigieron todas y las cuatro mutaciones tienen prueba. Quedan dos menores: la búsqueda que hace el servidor en la biblioteca compara el nombre guardado, y una copia («Untitled document (copy)») sigue en inglés.
- Skills: revision-adversaria (subagente revisor); de turno, typescript-patterns: mirar en el borde los valores que llegan guardados mostró uno que faltaba, «Unknown folder»
- PR: #61
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-J4 (buscar por área). Propuesta: que la búsqueda de la biblioteca en el servidor reconozca también el nombre traducido.

## Loop 51 · UI-ES-J4 · 2026-12-24 · fusionado (#62)
- Qué: buscar un proyecto por el nombre en español de su área lo encuentra («litigios» encuentra los guardados como «Litigation»), con o sin acentos, en la lista, al cargar más y al seleccionar todo. La web manda las áreas guardadas que calzan y la base las acepta junto al texto (migración `20261224_01`).
- Por qué: la base guarda el área en inglés y la lista la muestra en español, así que buscar lo que se ve no encontraba nada.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 9cc7ea754c) (1721 s); el conteo, backend 7109 → 7115 y frontend 5461 → 5465. La línea base salió VERDE (747 s).
  - 562 pruebas (176 del servidor y 386 de la web) y las 13 de paginación contra un Supabase local con la migración puesta.
  - La migración corre dos veces seguidas y desde las funciones anteriores, y deja las mismas definiciones y permisos que `schema.sql`.
- Rinde: producto — se encuentra un proyecto por el área que se ve en pantalla.
- Revisión: subagente (opus), 7 mutaciones: mueren 5, una es equivalente y la de la condición SQL solo cae en la suite contra la base, que se corrió a mano. Sin hallazgos importantes.
- Skills: revision-adversaria (subagente revisor); de turno, react-performance: nada que cambiar, no agrega peticiones ni cálculos que pesen
- PR: #62
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-L1 (la prueba que impide el inglés). La migración va antes que el servidor nuevo al desplegar. Propuesta: que la puerta corra las suites `*.supabase.test.ts` cuando haya una base local.

## Loop 52 · UI-ES-L1 · 2026-12-24 · fusionado (#63)
- Qué: una prueba (`untranslated.test.ts`) lee el código de la web y falla, con el archivo y el texto, si algo visible queda en inglés fuera de `t()`. Encontró ocho textos que faltaban y ya están en español.
- Por qué: sin ella, un texto nuevo en inglés solo se nota cuando alguien lo ve en pantalla.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 4365e4e3a0) (790 s); el conteo, backend 7115 → 7115 y frontend 5465 → 5501. La línea base salió VERDE (612 s).
  - 36 pruebas del detector y 88 con las del catálogo y la ventana de flujo nuevo. Con «Jurisdiction» sin envolver en dos pantallas, falla y las nombra.
  - El criterio pasó una parte a la tarea siguiente: `packages/ui/src` entra con UI-ES-K1, que es la que lo traduce; antes la prueba fallaría por textos que esta tarea no toca.
- Rinde: producto — ocho textos más en español y un aviso cuando entre otro en inglés.
- Revisión: subagente (opus), 9 inyecciones: 6 pasaban sin verse. Tres huecos se cerraron (pantallas enteras exentas, filtros de CSS y MIME sobre texto visible, un falso positivo de Tailwind). No ve el mensaje de un `new Error` y una palabra suelta en minúscula fuera de un lugar visible.
- Skills: revision-adversaria (subagente revisor); de turno, error-handling: nada que cambiar, los dos mensajes de falla encontrados son el texto que lee la persona
- PR: #63
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-K1 (el traductor y los controles compartidos).

## Loop 54 · UI-ES-K7 · 2026-12-24 · fusionado (#65)
- Qué: la app de escritorio habla en español: los menús, sus tres páginas (conexión, archivos y arranque), los avisos y los diálogos. Sigue `UI_LANGUAGE`, que también pasa al servidor local.
- Por qué: era la parte de mike que quedaba entera en inglés. Se tomó antes que UI-ES-K1 a K6 porque no depende de su traductor: `loop/53` tiene reclamada K1.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol d8a8e327a0) (773 s); el conteo, backend 7115 → 7115 y frontend 5501 → 5501. La línea base salió VERDE (720 s).
  - `node --test` en `desktop`: 48 pasan, 3 omitidas (piden una app empaquetada). La puerta no corre esta parte.
  - La suite de navegador del escritorio (`shell.e2e.mjs`) pasa en Linux con Xvfb. Las de la app empaquetada de Mac no se pueden correr aquí.
- Rinde: producto — la app de escritorio se lee en español.
- Revisión: subagente (opus), 9 mutaciones: 5 pasaban sin verse y ahora caen. Encontró «Ready» sin traducir y que el menú Edición perdía opciones de Electron (sustituciones y voz en Mac, un separador fuera de Mac): quedó como el de Electron, comparado con su fuente 45.6.2.
- Skills: revision-adversaria (subagente revisor); de turno, performance-and-scaling: nada que cambiar, el catálogo es una tabla chica que se lee al partir
- PR: #65
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-K1 (el traductor compartido). Las imágenes Docker sí construyen en la nube: la receta está en las notas del dueño. Propuesta: el diálogo de un error inesperado del escritorio muestra el mensaje técnico tal cual, desde antes de este cambio.

## Loop 55 · R53 · 2026-12-24 · fusionado (#66)
- Qué: rescata loop/53 y termina su tarea, UI-ES-K1: los controles que comparten la web y el complemento de Word están en español en los dos, con el traductor y un catálogo común en `@mike/client`. Las imágenes toman el idioma como argumento de construcción.
- Por qué: loop/53 reclamó la tarea y la frenó, con K2 a K6, porque su sesión no podía construir las imágenes Docker.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol c79d9a0f7a) (882 s); el conteo, backend 7115 → 7115 y frontend 5501 → 5510. La línea base salió VERDE (624 s).
  - Las imágenes `frontend` (335 s) y `word-addin` (61 s) construyen en la nube con una base que confía en el proxy de la sesión; el paso `imagenes` de la puerta construye las tres.
  - La primera puerta salió ROJA (`frontend-tests`, 13 de 5510): pruebas que todavía buscaban el otro idioma; corregidas (109 pasan en esos archivos).
  - `tsc` limpio en la web y en Word.
- Rinde: producto — los botones, avisos y menús comunes se leen en español en la web y en Word.
- Revisión: subagente (opus): encontró que las imágenes no recibían el idioma, que el nivel «XHigh» y la fuente de un modelo seguían en inglés y varias comprobaciones «no está» que ya no podían fallar; corregidos antes de la puerta.
- Skills: revision-adversaria (subagente revisor); de turno, idempotency-and-side-effects: `scripts/dev.sh` reescribía `.env` en cada corrida y borraba un idioma elegido; ahora lo conserva (corrido dos veces, el archivo no cambia)
- PR: #66
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-K2 (las frases de `@mike/client`).

## Loop 56 · UI-ES-K2 · 2026-12-24 · fusionado (#67)
- Qué: las frases que escribe `@mike/client` (errores, avisos de carga, motivos por los que un modelo no está disponible, espacios de trabajo) están en español en la web y en Word; la web deja de tener su propia tabla de esas frases.
- Por qué: las dos aplicaciones las muestran y seguían en inglés en Word.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 963b495ef0) (889 s); el conteo, backend 7115 → 7115 y frontend 5510 → 5510. La línea base salió VERDE (703 s).
  - La suite de navegador del complemento pasa entera sobre este paso (222).
  - 134 pruebas de la web que un paso posterior toca pasan también aquí.
- Rinde: producto — un error, una carga o un modelo sin clave se explican en español en Word.
- Revisión: subagente (opus), 8 mutaciones: una pasaba sin verse (una comprobación «no está» en `userError.test.ts`) y ahora cae. Encontró cinco pruebas de Word que buscaban el inglés; corregidas.
- Skills: revision-adversaria (subagente revisor); de turno, auth-and-authorization: nada que cambiar, 401 y 403 se distinguen por estado y código, no por la frase, y la frase no revela si existe algo oculto
- PR: #67
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-K3 (el marco del complemento). Propuesta: el `detail` de la pasarela de la web sale en español también para quien no usa la interfaz.

## Loop 57 · UI-ES-K3 · 2026-12-24 · fusionado (#68)
- Qué: el inicio de sesión, la cabecera, los ajustes, el historial y los avisos generales del complemento de Word están en español.
- Por qué: el marco del panel seguía en inglés alrededor de controles ya traducidos.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 516c83efca) (798 s); el conteo, backend 7115 → 7115 y frontend 5510 → 5510. La línea base salió VERDE (672 s).
  - La suite de navegador del complemento pasa entera sobre este paso (222), con una comprobación nueva de que el botón «Volver» no choca a 320 px.
  - 100 pruebas de la web que un paso posterior toca pasan también aquí.
- Rinde: producto — entrar, configurar y buscar un chat en Word se hace en español.
- Revisión: subagente (opus), 6 mutaciones: 4 solo caían por el catálogo. Encontró tres textos en inglés, el aviso de complemento desactualizado sin traducir y el botón de volver que se montaba a 320 px; corregidos.
- Skills: revision-adversaria (subagente revisor); de turno, react-patterns: nada que cambiar, el idioma se fija al construir y `t` puede ser una constante sin contexto; saltadas cost-aware-llm-pipeline (no hay llamada a un modelo) y query-discipline (no hay consultas)
- PR: #68
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-K4 (el asistente en Word). Propuesta: `word-addin/manifest.xml` sigue en inglés; Word muestra su descripción y la ayuda del botón fuera del panel.

## Loop 58 · UI-ES-K4 · 2026-12-24 · fusionado (#69)
- Qué: el asistente de Word está en español: el chat, sus mensajes, las tarjetas de cambios y los avisos sobre el documento abierto.
- Por qué: es la pantalla que más se usa en Word y seguía en inglés.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol ef3815936b) (748 s); el conteo, backend 7115 → 7115 y frontend 5510 → 5515. La línea base salió VERDE (561 s).
  - La suite de navegador del complemento pasa sobre este paso: 218 de 222 a la primera; las 4 restantes buscaban un texto de otro paso, se corrigieron y pasan.
  - 72 pruebas de la web que un paso posterior toca pasan también aquí.
- Rinde: producto — conversar, revisar y aceptar cambios en Word se hace en español.
- Revisión: subagente (opus), 7 mutaciones: 4 pasaban sin verse. Una prueba nueva (`editMessages.test.ts`) impide que lo que lee el modelo sobre un cambio salga en español.
- Skills: revision-adversaria (subagente revisor); de turno, accessibility: nada que cambiar, los nueve nombres que lee un lector de pantalla se traducen y la página declara su idioma; saltada eval-harness (lo que lee el modelo no cambia)
- PR: #69
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-K5 (documentos, flujos y acciones rápidas en Word).

## Loop 59 · UI-ES-K5 · 2026-12-24 · fusionado (#70)
- Qué: documentos, flujos de trabajo, manuales y acciones rápidas de Word están en español. Los buscadores encuentran por el nombre mostrado y por el guardado, con o sin tildes.
- Por qué: eran las últimas pantallas del complemento en inglés.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 6c9f9ae8ee) (886 s); el conteo, backend 7115 → 7115 y frontend 5515 → 5523. La línea base salió VERDE (584 s).
  - La suite de navegador del complemento pasa entera sobre este paso (222).
  - 63 pruebas de la web que un paso posterior toca pasan también aquí.
- Rinde: producto — crear y usar un flujo o una acción rápida en Word se hace en español.
- Revisión: subagente (opus), 6 mutaciones que pasaban sin verse: ahora caen con `workflowChoices.test.tsx`. Encontró que el título de un manual sin nombre se habría guardado en español; se guarda en inglés y se muestra traducido.
- Skills: revision-adversaria (subagente revisor); de turno, react-performance: nada que cambiar, las opciones traducidas se ordenan una vez al cargar y las tildes se quitan solo al buscar; saltada prompt-caching-strategy (lo que se manda al modelo no cambia)
- PR: #70
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-K6 (lo que responde el servidor, en Word). Propuesta: la lista de jurisdicciones de un flujo no trae Chile en Word.

## Loop 60 · META · 2026-12-24 · fusionado (#71)
- Qué: la corrida inicial de Stryker tiene 15 minutos en vez de los 5 de fábrica, y `check` sale rojo si el límite baja de 10.
- Por qué: la primera puerta del loop 51 salió roja en `mutacion` sin falla del código: esa corrida toma 4 min 46 s con la máquina libre.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol a9f48124f0) (1572 s); el conteo, backend 7115 → 7115 y frontend 5523 → 5523. La línea base salió VERDE (742 s).
  - `node --test tools/loop.test.mjs`: 85 pasan; sin la clave en la configuración, `check` dice «dryRunTimeoutMinutes es el de fábrica (5)» y sale ROJO.
  - Esta puerta corrió el paso `mutacion` con la configuración nueva: 972 s, «Final mutation score of 75.89», sobre el piso de 75.
- Rinde: loop — una puerta menos que se cae por la carga de la máquina.
- Revisión: subagente (opus), 5 mutaciones: pasaba sin verse bajar el mínimo de 10 (ahora cae) y sigue viva quitar la llamada desde `check`, porque ninguna prueba corre `check` contra una copia con esa falla. Corrigió además dos comentarios inexactos.
- Skills: revision-adversaria (subagente revisor); de turno, error-handling: el `catch` que no devuelve nada ante un JSON roto ahora dice quién lo informa
- PR: #71
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-K6 (lo que responde el servidor, en Word). Pendiente visto: una puerta ROJA no borra el sello VERDE anterior.

## Loop 61 · UI-ES-K6 · 2026-12-24 · fusionado (#72)
- Qué: lo que responde el servidor se lee en español también en Word: la tabla de esas frases pasó de la web a `@mike/client`. Cubre además un chat guardado que se abre de nuevo, la ventana de Google y un cambio rechazado.
- Por qué: la tabla vivía en la web y el complemento mostraba esas frases en inglés.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 78db1de93b) (838 s); el conteo, backend 7115 → 7115 y frontend 5523 → 5527. La línea base salió VERDE (584 s).
  - Sobre el paso siguiente, que solo suma pruebas y documentación, pasó la suite de navegador del complemento (222) y 5526 de las 5527 pruebas de la web; la que cayó se corrigió en el loop 55.
  - Mutación: sin la traducción en `AssistantMessage`, las dos pruebas de `storedAnswer.test.tsx` caen.
- Rinde: producto — un error del servidor se entiende en Word.
- Revisión: subagente (opus): encontró cuatro respuestas que seguían en inglés (un cambio que falla, la ventana de Google, un chat guardado con error y uno detenido) y una mutación viva; corregidas, con pruebas nuevas.
- Skills: revision-adversaria (subagente revisor); de turno, agent-security-hardening: nada más que cambiar, un cambio que falla le da al modelo una frase fija y nunca el texto del error
- PR: #72
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-L2 (la prueba contra el inglés, también en Word).

## Loop 62 · ROJO · 2026-12-24 · fusionado (#73)
- Qué: las pruebas de la web ya no necesitan que el complemento de Word esté instalado. Si una vuelve a depender de eso, falla en cualquier equipo y dice qué hacer.
- Por qué: la línea base salió roja: `storedAnswer.test.tsx`, del loop 61, tomaba `react-markdown` y `remark-gfm` de `word-addin/node_modules`. La puerta del 61 no lo vio porque ese checkout tiene el complemento instalado.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 6376abc117) (643 s); el conteo, backend 7115 → 7115 y frontend 5523 → 5527. La línea base salió ROJA (frontend-tests) (720 s), por la falla que esta iteración arregla.
  - Las pruebas de `src/wordAddin` pasan con el complemento instalado y sin él: 232 en los dos casos.
  - Mutación: sin `remark-gfm` en `dedupe`, `storedAnswer.test.tsx` cae con el mensaje nuevo, también sin el complemento.
  - `Frontera:` declarada, porque cambia `frontend/vitest.config.mts`; solo suma una comprobación.
- Rinde: producto — `dev` vuelve a pasar en un checkout limpio.
- Revisión: subagente (opus): sin el complemento instalado, el aviso no decía qué hacer; corregido.
- Skills: revision-adversaria (subagente revisor); de turno, tech-debt: buscó por qué la puerta dejó pasar la falla (dependía del equipo) y de ahí salió la comprobación; saltada postgres-patterns (sin base de datos)
- PR: #73
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: UI-ES-L2, que quedó abierta y ya está escrita.

## Loop 63 · UI-ES-L2 · 2026-12-25 · fusionado (#74)
- Qué: la prueba que cae con un texto en inglés fuera del traductor ahora lee también el complemento de Word y los paquetes compartidos, y al caer dice cómo arreglarlo.
- Por qué: Word y los paquetes ya están en español, y nada impedía que entrara un texto nuevo en inglés.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 20b229464e) (654 s); el conteo, backend 7115 → 7115 y frontend 5527 → 5527. La línea base salió VERDE (683 s).
  - Un texto en inglés puesto en un archivo nuevo del complemento la hace caer con su ruta y su línea. Cambiar una frase de `editApplyOutcome.ts` hace caer `editMessages.test.ts`.
  - La suite de navegador del complemento (222) pasó sobre este código antes del ajuste final de las pruebas; en esta iteración no se repitió.
  - Sin cubrir: `manifest.xml`, y lo que se arma fuera de la sintaxis que lee la prueba. Los archivos que solo escriben para el modelo, valores guardados o diagnóstico siguen exceptuados enteros, con su motivo.
- Rinde: evidencia — el inglés que entre a Word cae en la puerta.
- Revisión: subagente (opus): tres excepciones de archivo entero dejaban pasar un texto nuevo (la ventana de flujo nuevo, el chat y el catálogo de modelos); ahora nombran cada texto. Los ajustes de después los revisó la sesión.
- Skills: revision-adversaria (subagente revisor); de turno, ux-copy: la prueba solo listaba el texto que hallaba; ahora dice qué hacer con él; saltadas cost-aware-llm-pipeline (nada de lo que se manda al modelo cambia) y validate-data (no hay cifras)
- PR: #74
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: lo que diga el turno. Propuesta: actualizar Next.js y las otras dependencias con avisos de seguridad, que la directiva no cubre.

## Loop 64 · SONDEO · 2026-12-25 · fusionado (#75)
- Qué: segundo sondeo. Entran tres tareas sobre las fuentes chilenas: CL-ARTICULO, CL-NUMERO-LEY y CL-ROL.
- Por qué: no quedaba tarea abierta. No hay nada frenado que probar otra vez, y las cinco fuentes no responden desde esta red, lo que solo se anota (§4).
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 17d383feab) (36 s); el conteo, no corrió ninguna suite (backend, frontend: no-aplica). La línea base salió VERDE (586 s).
  - La pasada de `cazar-bugs` llamó por separado a las funciones de `backend/src/lib/chileLegal/` con entradas de borde: 12 pruebas nuevas, todas rojas en `dev`. Usan XML y respuestas escritas a mano, no una fuente en vivo.
  - La más grave: el artículo «183-A» del Código del Trabajo está en el texto y la herramienta responde que la norma no lo tiene. La forma «14.404-23 INA» del rol es la de los fallos publicados, y el DFL 1 de 2000 fija el Código Civil en su artículo 2, según su texto.
  - El diff solo toca `docs/loop/`.
- Rinde: evidencia — tres tareas nuevas, que la directiva cubre: lo que el asistente cita de una fuente chilena.
- Revisión: no aplica — el diff solo agrega tareas; las sostienen las pruebas de arriba.
- Skills: de turno, cazar-bugs: de ahí salieron las doce fallas
- PR: #75
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-ARTICULO. Propuesta: actualizar Next.js y las otras dependencias con avisos de seguridad, que la directiva no cubre.

## Loop 65 · CL-ARTICULO · 2026-12-25 · fusionado (#76)
- Qué: el asistente lee el artículo chileno que se le pide. El 183-A del Código del Trabajo ya no aparece como inexistente, y si una norma trae varias leyes con el mismo número de artículo, cada uno dice dónde está.
- Por qué: la herramienta hallaba el 183-A y respondía que la norma no lo tenía, porque su id no admitía el guion. El DFL 1 de 2000 trae el Código Civil y otras leyes, y sus artículos 1 salían unidos como uno solo.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol a84fe588ca) (623 s); el conteo, backend 7115 → 7131 y frontend 5527 → 5527. La línea base salió VERDE (607 s).
  - Cada caso tiene una prueba que cae sin el arreglo; las de las fuentes chilenas y sus herramientas, con el fixture real de la ley 20.393, pasan.
  - Mutación de la revisión: guardar el artículo de más afuera en vez del más cercano pasaba sin que nada cayera; ahora cae una prueba.
  - No probado contra Ley Chile en vivo: esta red no llega a la fuente.
- Rinde: producto — una cita legal deja de fallar en silencio.
- Revisión: subagente (opus): seis entradas que aún daban otro artículo o ninguno («Artículo 1° bis», «5 undecies», «183 A», un artículo citado de otra ley) y el aviso que faltaba cuando el artículo es solo de una ley incluida; corregidas, con prueba.
- Skills: revision-adversaria (subagente revisor); de turno, performance-and-scaling: nada que cambiar, en una norma de 3.200 partes hallar un artículo toma 3 ms por nombre y 17 ms por encabezado
- PR: #76
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-NUMERO-LEY.

## Loop 66 · CL-NUMERO-LEY · 2026-12-25 · fusionado (#77)
- Qué: la búsqueda de leyes chilenas entiende el número que viene en la frase: «Ley 19.496» busca la ley 19496. Además, el año no se suma al número, «constitución de sociedades» no trae la Constitución y una segunda consulta que falla no borra los resultados.
- Por qué: «Ley 19.496» se partía en palabras y se buscaba «496» en los títulos: volvían otras normas, sin aviso.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 264bbc7982) (619 s); el conteo, backend 7131 → 7136 y frontend 5527 → 5527. La línea base salió VERDE (611 s).
  - Veintiséis búsquedas típicas con la consulta que deben armar: antes acertaba 12, ahora las 26. Es la consulta armada, no la respuesta de BCN, que esta red no alcanza.
  - Cada caso tiene una prueba que cae sin el arreglo.
  - Mutación de la revisión: quitar la condición que deja pasar el error cuando no hay resultados hace caer una prueba.
- Rinde: producto — buscar una ley por su número deja de traer otra.
- Revisión: subagente (opus): la primera versión dejaba de hallar el Código del Trabajo en «código del trabajo despido» y leía «Ley 19 496» como la 19; corregido, con prueba.
- Skills: revision-adversaria (subagente revisor); de turno, eval-harness: de ahí salió la medida de las 26 búsquedas
- PR: #77
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-ROL.

## Loop 67 · CL-ROL · 2026-12-25 · fusionado (#78)
- Qué: el asistente abre un fallo del Tribunal Constitucional con el rol como se cita, «Rol N° 14.217-23 INA». Un texto que no es un rol completo se rechaza en vez de recortarse.
- Por qué: esa forma, la de los fallos publicados, se rechazaba. En cambio «1234567» se leía como 234567 y «14217 de 2023» como 2023, y podían abrir otro fallo sin aviso.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol fd5acce814) (672 s); el conteo, backend 7136 → 7138 y frontend 5527 → 5527. La línea base salió VERDE (647 s).
  - Cada caso tiene una prueba que cae sin el arreglo.
  - Mutación de la revisión: sin el ancla del comienzo cae una prueba; aceptar un año de tres cifras pasaba y ahora también cae.
  - No probado contra el buscador del Tribunal en vivo: esta red no llega a él.
- Rinde: producto — un fallo citado como corresponde se puede leer.
- Revisión: subagente (opus): no halló un rol equivocado; de sus casos rechazados se sumó «14.217-23, INA».
- Skills: revision-adversaria (subagente revisor); de turno, security-review: nada que cambiar, el rol llega a la dirección como número y 32.000 caracteres hostiles se rechazan en menos de 1 ms; saltada query-discipline (sin base de datos)
- PR: #78
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: lo que diga el turno. Propuesta: actualizar Next.js y las otras dependencias con avisos de seguridad, que la directiva no cubre.

## Loop 68 · SONDEO · 2026-12-25 · fusionado (#79)
- Qué: tercer sondeo. Entran seis tareas sobre las fuentes chilenas: CL-CITA, CL-RESERVADA, CL-404, CL-TTA-DOC, CL-PAGINA y CL-DEROGADO.
- Por qué: no quedaba tarea abierta. No hay nada frenado que probar otra vez, y las cinco fuentes no responden desde esta red, lo que solo se anota (§4).
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 1d365a8003) (43 s); el conteo, no corrió ninguna suite (backend, frontend: no-aplica). La línea base salió VERDE (734 s).
  - La pasada de `cazar-bugs` miró lo que el sondeo anterior dejó sin tocar: tribunales tributarios y ambientales, PDF de fallos, lo que recibe el asistente y la comprobación de las citas. Cada falla se vio en `dev` con una prueba desechable, sobre los fixtures o respuestas escritas a mano, no con una fuente en vivo.
  - La más extendida: de 72 pasajes de quince palabras del fallo real de `tc-decision.json`, escritos en una línea, solo 2 pasan la comprobación exacta de `quoteOccursVerbatim`; las otras citas se descartan.
  - El diff solo toca `docs/loop/`.
- Rinde: evidencia — seis tareas nuevas, que la directiva cubre: lo que el asistente lee y cita de una fuente chilena.
- Revisión: no aplica — el diff solo agrega tareas; las sostienen las pruebas de arriba.
- Skills: de turno, cazar-bugs: de ahí salieron las seis fallas
- PR: #79
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-CITA. Propuesta: actualizar Next.js y las otras dependencias con avisos de seguridad, que la directiva no cubre.

## Loop 69 · CL-CITA · 2026-12-25 · fusionado (#80)
- Qué: la cita de un fallo o de una ley chilena se conserva aunque el pasaje pase de una línea a otra, y lleva el fragmento tal como está en la fuente.
- Por qué: los textos vienen con las líneas cortadas y la comprobación era letra por letra: de 72 pasajes del fallo real de `tc-decision.json`, escritos en una línea, se conservaban 2.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol a5da75607e) (1759 s); el conteo, backend 7138 → 7148 y frontend 5527 → 5528. La línea base salió VERDE (750 s).
  - Pruebas nuevas en `chileLegalDispatch.test.ts`, rojas sin el arreglo: todos los pasajes de quince palabras del fallo se citan con el texto de la fuente; una palabra, un número, una tilde, una mayúscula o un signo cambiado sigue descartando la cita.
  - `CaseView.test.tsx`: el panel resalta un fragmento con salto de línea. La prueba que niega esa tolerancia a la otra fuente exacta (`mcpLegalSources.test.ts`) sigue verde.
  - Mutación del revisor: dar la tolerancia a toda fuente exacta; la cazaron 2 pruebas.
- Rinde: producto — el asistente ya no pierde la cita de un fallo que leyó bien.
- Revisión: subagente (opus): sin defecto; probó espacios duros, CRLF y líneas en blanco, y midió la búsqueda en 3 MB (3 a 7 ms).
- Skills: revision-adversaria (subagente revisor); de turno, agent-security-hardening: por ella se acotó el espacio que una cita puede cruzar y el largo de la cita que se busca así
- PR: #80
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-RESERVADA.

## Loop 70 · CL-RESERVADA · 2026-12-25 · fusionado (#81)
- Qué: un fallo que el Tribunal Constitucional marca como reservado ya no se lee por su rol, tal como ya no salía en la búsqueda.
- Por qué: la ficha trae `es_reservada: "1"` y el texto se entregaba igual, listo para citarlo.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 4d31b5f94c) (686 s); el conteo, backend 7148 → 7153 y frontend 5528 → 5528. La línea base salió VERDE (740 s).
  - Pruebas nuevas en `chileLegal.test.ts` y `chileLegalTools.test.ts`, rojas sin el arreglo: la marca como `"1"`, `1` y `true`, en la ficha y en el fallo; una ficha que no responde o que no trae el dato deja leer el fallo y el resultado lo dice.
  - Mutación: no mirar la marca de la ficha; la cazaron 4 pruebas.
- Rinde: producto — un fallo reservado no llega al asistente ni a una cita.
- Revisión: subagente (opus): sin defecto que bloquee; pidió decir cuándo la reserva no se pudo comprobar, y se hizo.
- Skills: revision-adversaria (subagente revisor); de turno, typescript-patterns: un solo dato (sí, no, no lo dice) en vez de dos marcas que podían contradecirse
- PR: #81
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-404. Entran seis tareas halladas al leer las mismas fuentes: CL-PANEL-ES, CL-DECRETO, CL-ROL-TITULO, CL-LARGO, CL-NUMERAL y CL-FOLIO.

## Loop 71 · META · 2026-12-25 · fusionado (#82)
- Qué: `cierre` pide que la entrada diga su mutación dirigida y qué prueba la cazó, o por qué no la hubo.
- Por qué: §5 del protocolo la exige, pero de las 69 entradas anteriores, seis que cambiaron el producto se cerraron sin contar una (33 a 36, 38 y 55) y nada lo notó.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 5d7eb40254) (664 s); el conteo, backend 7153 → 7153 y frontend 5528 → 5528. La línea base salió VERDE (733 s).
  - `node --test tools/loop.test.mjs` → 86 de 86; la prueba nueva cae sin el cambio.
  - Mutación del revisor: quitar «mutante» de lo que acepta pasaba sin que nada cayera; ahora cae la prueba nueva.
- Rinde: loop — una iteración ya no se cierra sin decir cómo se comprobó que su prueba sirve.
- Revisión: subagente (opus): encontró que la guarda aceptaba «Mutación: pendiente» y «no se corrió», rechazaba «Sin mutación (motivo)», no miraba «Revisión» y que la cuenta de entradas estaba mal; corregidos. Al probarla sobre toda la bitácora, la sesión vio que rechazaba la 70, que sí la cuenta; corregido.
- Skills: revision-adversaria (subagente revisor); de turno, validate-data: se contaron las entradas una por una y se dejaron fuera la 52 y la 63, que cuentan las suyas sin usar la palabra. Saltada: postgres-patterns (el diff no tiene SQL)
- PR: #82
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-404. Para el dueño decidir, sin hacerlo: que las revisiones tabulares reciban el contexto jurídico chileno, como ya lo reciben el chat y los manuales.

## Loop 72 · CL-404 · 2026-12-25 · fusionado (#83)
- Qué: un 404 de una fuente chilena se informa como que la fuente no pudo responder, y no como que la ley o el fallo no existe.
- Por qué: el 2026-12-22 `datos.bcn.cl` respondió 404 en todas sus rutas: el asistente habría dicho que la ley no existe.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 8bc56cdf19) (1545 s); el conteo, backend 7153 → 7161 y frontend 5528 → 5528. La línea base salió VERDE (725 s).
  - Mutación: leer todo 404 como registro que falta; cayeron 9 pruebas.
  - En vivo no se pudo: las fuentes no responden desde esta red.
- Rinde: producto — cuando la fuente se cae, la persona lo sabe y no recibe un «no existe» falso.
- Revisión: subagente (opus): sin defectos pendientes en este paso; queda dicho que, si el servidor ambiental se cae con 404, la lectura por id aún se toma por un id desconocido.
- Skills: revision-adversaria (subagente revisor); de turno, cost-aware-llm-pipeline: su regla de reintentar solo lo pasajero; el mensaje ahora pide no repetir la llamada
- PR: #83
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-TTA-DOC.

## Loop 73 · CL-TTA-DOC · 2026-12-25 · fusionado (#84)
- Qué: de un expediente tributario se lee la sentencia, y no su notificación, su certificado ni la apelación en su contra; si ninguna pieza es la sentencia, se dice.
- Por qué: la herramienta tomaba el primer documento que nombrara la «sentencia definitiva» y lo presentaba como el fallo del tribunal.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol b89b476cb5) (587 s); el conteo, backend 7161 → 7209 y frontend 5528 → 5528. La línea base salió VERDE (617 s).
  - Mutación: no descartar los documentos que solo nombran la sentencia; cayeron 3 pruebas.
  - El fixture de un expediente real sigue pasando.
- Rinde: producto — la persona no recibe como fallo un escrito que sostiene lo contrario.
- Revisión: subagente (opus): en dos vueltas halló descripciones reales que se colaban (la sentencia de la Corte, «se dicta sentencia») y otras que se perdían; corregidas con su prueba. El aviso propio del expediente sin sentencia, sumado después, lo revisó la sesión.
- Skills: revision-adversaria (subagente revisor); de turno, error-handling: el expediente publicado sin su sentencia ya no se confunde con uno que no existe: los dos daban la misma respuesta; saltada react-performance (no se dibuja nada)
- PR: #84
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-PAGINA.

## Loop 74 · CL-PAGINA · 2026-12-25 · fusionado (#85)
- Qué: una página de resultados vacía dice cuántos hay y qué página pedir, y la última página informada del Tribunal Constitucional se puede pedir.
- Por qué: pedir una página de más respondía que ningún fallo calzaba, aunque la búsqueda tenía 12 o 40.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 598bc16820) (602 s); el conteo, backend 7209 → 7213 y frontend 5528 → 5528. La línea base salió VERDE (576 s).
  - Mutación: no distinguir la página que pasa de la última; cayeron 2 pruebas.
- Rinde: producto — el asistente no dice que no hay jurisprudencia cuando la hay.
- Revisión: subagente (opus): sin defectos pendientes.
- Skills: revision-adversaria (subagente revisor); de turno, agent-security-hardening: nada que cambiar: el aviso que va fuera de la cerca solo repite totales y números de página, nunca palabras de la fuente; saltada react-patterns (no se dibuja nada); saltada auth-and-authorization (los registros son públicos)
- PR: #85
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-DEROGADO.

## Loop 75 · CL-DEROGADO · 2026-12-25 · fusionado (#86)
- Qué: al leer un artículo derogado, el asistente recibe el aviso; si varios llevan ese número dice cuál, y al leer la norma entera los nombra.
- Por qué: Ley Chile lo marca y solo lo decía el panel: el asistente podía citarlo como vigente.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 9b847c972e) (594 s); el conteo, backend 7213 → 7219 y frontend 5528 → 5528. La línea base salió VERDE (598 s).
  - Mutación: dar todo artículo por vigente al leer la norma entera; cayeron 4 pruebas.
  - Sobre las respuestas reales grabadas de Ley Chile: un artículo marcado como derogado y uno nombrado; en la Ley 20.393, ninguno y ninguno.
- Rinde: producto — un artículo derogado ya no se presenta como ley vigente sin aviso.
- Revisión: subagente (opus): en dos vueltas halló que se confundía el artículo propio con el de una ley contenida en la norma, y el permanente con el transitorio; corregido con su prueba.
- Skills: revision-adversaria (subagente revisor); de turno, eval-harness: sus dos clases de comprobación, corridas sobre las respuestas grabadas: nombra el único artículo marcado como derogado, y ninguno en una ley que no tiene
- PR: #86
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-PANEL-ES.

## Loop 76 · CL-PANEL-ES · 2026-12-25 · fusionado (#87)
- Qué: los nombres de las herramientas chilenas y los datos de sus fuentes se leen en español en el chat y en el panel, también mientras corren.
- Por qué: venían del servidor en inglés y se mostraban así en cada pregunta de derecho chileno.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 1359ad497b) (657 s); el conteo, backend 7219 → 7219 y frontend 5528 → 5535. La línea base salió VERDE (581 s).
  - Mutación: quitar un dato del catálogo; la cazó la prueba que lee el servidor.
  - La primera puerta salió ROJA (`frontend-tests`, 1 de 5535): una prueba buscaba «Date:» en el panel; ahora busca «Fecha:».
- Rinde: producto — era lo último en inglés que se veía al usar el conector.
- Revisión: subagente (opus): halló que la llamada en curso decía solo que se usaba el conector; corregido con su prueba.
- Skills: revision-adversaria (subagente revisor); de turno, click-path-audit: nada que cambiar: se siguió una llamada mientras corre, al terminar y al fallar, y lleva el mismo nombre en las tres; saltada query-discipline (no hay consultas)
- PR: #87
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-DECRETO.

## Loop 77 · CL-DECRETO · 2026-12-25 · fusionado (#88)
- Qué: «DFL N° 1 de 2005», «Decreto Supremo N° 430 de 1991» y «Resolución Exenta N° 74 de 2017» se buscan por clase, número y año, y sin año si con él no hay nada.
- Por qué: así pide citarlos el contexto chileno del asistente, y se buscaban como palabras del título.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 5410a93b5a) (621 s); el conteo, backend 7219 → 7242 y frontend 5535 → 5535. La línea base salió VERDE (714 s).
  - Mutación: no repetir la búsqueda sin el año; cayó 1 prueba.
  - En vivo no se pudo: la BCN no responde desde esta red.
- Rinde: producto — las normas reglamentarias se encuentran por la forma en que se citan.
- Revisión: subagente (opus): en dos vueltas halló que el año pedido quedaba detrás del siguiente y que se tomaba por año el de otra norma; corregido con su prueba.
- Skills: revision-adversaria (subagente revisor); de turno, cazar-bugs: se probaron 25 formas de escribir un decreto en el lector: ninguna lo rompe y no cambió nada por ella; saltada prompt-caching-strategy (este cambio no manda nada a un modelo)
- PR: #88
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-ROL-TITULO.

## Loop 78 · CL-ROL-TITULO · 2026-12-25 · fusionado (#89)
- Qué: un fallo del Tribunal Constitucional se titula «Rol N° 14.217-2023», con el año que trae su propio encabezado, y sin año si no lo trae; una ley o un decreto ley se nombra «Ley N° 19.496».
- Por qué: el título decía «Rol N° 14217», y la única fecha a la vista era la de la sentencia, de otro año: así se citaba un rol que no existe.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 807b1be2ab) (617 s), tras integrar `dev` con la 77 y la 79; el conteo, backend 7219 → 7264 y frontend 5535 → 5535. La línea base salió VERDE (706 s).
  - Mutación: tomar el año de cualquier rol del encabezado, sin mirar su número; cayeron 3 pruebas. Nombrar la ley como la trae BCN; cayó 1 prueba.
  - En vivo, contra el Tribunal Constitucional: el rol 14217 sale «Rol N° 14.217-2023» (sentencia de 2024), el 13500 «Rol N° 13.500-2022» y el 5000, cuyo texto empieza sin encabezado, «Rol N° 5.000»; contra BCN, la norma 61438 sale «Ley N° 19.496».
- Rinde: producto — el asistente y el panel citan el fallo y la ley como se citan en Chile, sin un año inventado.
- Revisión: subagente (opus): halló que una fecha o un número de página tras una raya se leía como el año («Rol 14.217 - 31 de julio» daba 1931) y que el mismo número con dos años tomaba el primero; corregido con su prueba. Sus dos mutaciones (sin el corte en VISTOS, sin la regla del siglo) sobrevivían: las cazan ahora las pruebas nuevas.
- Skills: revision-adversaria (subagente revisor); de turno, tech-debt: el separador de miles quedó en un solo lugar para la ley y el rol; saltada performance-and-scaling (se arma un título: nada carga ni escala)
- PR: #89
- Canario: BCN: ok (10); Ley Chile: bloqueada; Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: CL-NUMERAL. Propuestas del revisor, para que el dueño decida: la búsqueda del Tribunal Constitucional entrega el rol pelado («14217»), y los roles de los Tribunales Ambientales no llevan separador de miles.

## Loop 79 · CL-LARGO · 2026-12-25 · fusionado (#90)
- Qué: un texto legal de más de 400.000 caracteres ya no se ofrece ni se entrega entero: el resultado dice cuánto mide y manda a buscar el pasaje o a leer el artículo.
- Por qué: leer un código entregaba más de un millón de caracteres y agotaba el modelo.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 948bb516e7) (1509 s); el conteo, backend 7242 → 7245 y frontend 5535 → 5535. La línea base salió VERDE (601 s).
  - Mutación: entregar entero el texto que no cabe; cayó 1 prueba.
- Rinde: producto — preguntar por un código ya no corta la respuesta.
- Revisión: subagente (opus): en dos vueltas halló que `fetch_documents` y una búsqueda con mucho contexto seguían entregando todo; corregido con su prueba.
- Skills: revision-adversaria (subagente revisor); de turno, security-review: se repasó el diff con sus controles de entrada: los topes los pone el servidor, pida lo que pida la llamada, y el mensaje solo lleva el tamaño; no cambió nada por ella
- PR: #90
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-NUMERAL.

## Loop 80 · CL-NUMERAL · 2026-12-25 · fusionado (#91)
- Qué: «19 N° 3», «1545, inciso segundo» o «160 letra a)» leen el artículo entero y piden buscar ahí lo pedido.
- Por qué: así se cita la Constitución, y la herramienta respondía que la norma no tiene ese artículo.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol ebf995243e) (648 s); el conteo, backend 7245 → 7287 y frontend 5535 → 5535. La línea base salió VERDE (570 s).
  - Mutación: no sacar el artículo de la cita; cayeron 22 pruebas.
- Rinde: producto — una cita con numeral llega a su artículo.
- Revisión: subagente (opus): halló que se tomaba un artículo transitorio o un «bis» por el permanente; corregido con su prueba.
- Skills: revision-adversaria (subagente revisor); de turno, validate-data: se comprobaron una por una 31 formas de citar parte de un artículo: cada una da su artículo o ninguno, y no cambió nada por ella; saltada cost-aware-llm-pipeline (el cambio es una consulta a Ley Chile y ninguna a un modelo)
- PR: #91
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-FOLIO.

## Loop 81 · CL-FOLIO · 2026-12-25 · fusionado (#92)
- Qué: el texto de un fallo del Tribunal Constitucional ya no trae el número de página ni el folio en medio de la frase que pasa de una página a otra.
- Por qué: la cita copiada de esa frase no calzaba con el texto y se descartaba.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol fc21463e7e) (582 s); el conteo, backend 7287 → 7297 y frontend 5535 → 5535. La línea base salió VERDE (594 s).
  - Mutación: aceptar folios de seis cifras o sin el cero inicial; cayeron 3 pruebas.
- Rinde: producto — una cita verdadera que cruza de página queda verificada.
- Revisión: subagente (opus): halló que se borraban cifras del fallo parecidas a un folio; corregido con su prueba.
- Skills: revision-adversaria (subagente revisor); de turno, idempotency-and-side-effects: limpiar dos veces el texto del fallo real da lo mismo, así que un id leído otra vez da el mismo texto; no cambió nada por ella; saltada postgres-patterns (el cambio no toca tablas ni consultas)
- PR: #92
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: lo que diga el turno.

## Loop 82 · META · 2026-12-25 · fusionado (#93)
- Qué: `cierre` pide, desde la entrada 82, que una revisión que hizo corregir algo diga quién miró lo corregido («Lo corregido: …»).
- Por qué: una corrección salida de la revisión se publicaba sin que la entrada dijera si alguien la miró otra vez.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol feb6749ad2) (613 s); el conteo, backend 7297 → 7297 y frontend 5535 → 5535. La línea base salió VERDE (594 s).
  - Mutación: no pedir quién miró lo corregido; cayó 1 prueba.
  - Mutación del revisor, en la expresión que reconoce la frase: no la cazaba ninguna prueba, y ahora cae una.
- Rinde: loop — lo que se corrige al final queda mirado, o se dice que no.
- Revisión: subagente (opus): halló que se aceptaba «pendiente» o «nadie» y se rechazaba «nada que corregir»; corregido con su prueba. Lo corregido: lo miró la sesión, con las pruebas del loop.
- Skills: revision-adversaria (subagente revisor); de turno, testing-with-discernment: su pregunta, si la prueba cae cuando se rompe lo que cuida, se le hizo a la nueva: cubre lo que la regla debe rechazar y lo que debe aceptar, y no cambió nada por ella
- PR: #93
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-TABLA-ES.

## Loop 83 · CL-TABLA-ES · 2026-12-25 · fusionado (#94)
- Qué: en la planilla, el panel de la celda y el Excel, las respuestas fijas de una revisión tabular se leen en español: «Sí», «No se encontró», «1 de marzo de 2024».
- Por qué: las instrucciones de la revisión las piden en inglés y se mostraban así.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 8f6ce66703) (584 s); el conteo, backend 7297 → 7297 y frontend 5535 → 5560. La línea base salió VERDE (611 s).
  - Mutación: traducir también en una instalación en inglés; no la cazaba ninguna prueba, y ahora cae una.
  - La primera puerta salió ROJA (`negativas`): una prueba buscaba «Yes», que la celda ya no puede mostrar; ahora busca los dos idiomas.
  - La segunda salió ROJA (`frontend-tests`, 1 de 5560): el formateador guardado no nombraba `t.locale`; ahora lo nombra.
- Rinde: producto — la planilla se lee entera en español, y lo guardado no cambia.
- Revisión: subagente (opus): en dos vueltas halló formas que seguían en inglés (en negrita, en una lista, en un período); corregidas con su prueba. Lo corregido: la segunda vuelta; el guion de una lista, que es de ella, lo miró la sesión.
- Skills: revision-adversaria (subagente revisor); de turno, react-performance: diez mil celdas de fecha tardaban 724 ms porque cada una creaba su formateador; ahora se guarda uno por idioma
- PR: #94
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-MONTO.

## Loop 84 · CL-MONTO · 2026-12-25 · fusionado (#95)
- Qué: las columnas de número, porcentaje y monto piden la cifra como la escribe el documento, y la de moneda conserva la unidad de cuenta.
- Por qué: el único ejemplo era «$1,234.56», y un contrato chileno escribe «$1.500.000» o «UF 2.500,50».
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 17da0e5c70) (622 s); el conteo, backend 7297 → 7301 y frontend 5560 → 5560. La línea base salió VERDE (716 s).
  - Mutación: quitar los ejemplos chilenos; cayó 1 prueba.
  - Es una instrucción al modelo: no se llamó a ninguno para medir su efecto.
- Rinde: producto — el monto de la planilla calza con el del contrato.
- Revisión: subagente (opus): sin defectos en el texto de la instrucción.
- Skills: revision-adversaria (subagente revisor); de turno, agent-security-hardening: se revisó con ella qué llega al modelo: el texto nuevo es fijo, sin nada de la persona ni de un documento; no cambió nada por ella
- PR: #95
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-CIFRA.

## Loop 85 · CL-CIFRA · 2026-12-25 · fusionado (#96)
- Qué: al numerar un contrato en Word ya no se borra la cifra o la abreviatura con que empieza una cláusula («30 días corridos», «2.5 UF», «Sr. Pedro Soto»).
- Por qué: la numeración escrita a mano se quitaba con un patrón que también tomaba el texto del contrato.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 60740f59a6) (1798 s); el conteo, backend 7301 → 7346 y frontend 5560 → 5560. La línea base salió VERDE (670 s).
  - Mutación del revisor: no comprobar que el número siga al de su misma cláusula; no la cazaba ninguna prueba, y ahora cae una.
  - Mutación: no mirar si lo que sigue es una unidad; cayeron 3 pruebas.
- Rinde: producto — un contrato no pierde un plazo ni un precio en silencio.
- Revisión: subagente (opus): en tres vueltas halló más texto que se perdía («2.5 Unidades de Fomento», «I. Municipalidad»), numeraciones corrientes que el primer arreglo dejaba de reemplazar y montos en palabras que perdía el segundo; corregido con sus pruebas. Lo corregido: cada vuelta miró lo anterior; lo de la tercera, dos condiciones más estrictas, lo miró la sesión.
- Skills: revision-adversaria (subagente revisor); de turno, eval-harness: se probaron 20 cláusulas que las pruebas no habían visto, como pide hacer con un grupo aparte: las 18 que abren con una cifra o una abreviatura quedan enteras y las 2 numeradas pierden solo el número; no cambió nada por ella; saltada accessibility (el cambio no tiene pantalla)
- PR: #96
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: CL-DOCX-ES.

## Loop 86 · CL-DOCX-ES · 2026-12-25 · fusionado (#97)
- Qué: un Word o una presentación escritos en español quedan marcados como español de Chile; «Firmas» no se numera ni se repite el título del contrato.
- Por qué: la presentación decía siempre inglés y el Word nada, y el corrector subrayaba todo.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 852c544cca) (1796 s); el conteo, backend 7346 → 7358 y frontend 5560 → 5560. La línea base salió VERDE (752 s).
  - Mutación del revisor: no reconocer el inglés de un texto con un nombre en español; no la cazaba ninguna prueba, y ahora cae una.
  - Mutación: llamar «Slide» a la lámina sin título; cayó 1 prueba.
- Rinde: producto — el documento se abre sin subrayados rojos.
- Revisión: subagente (opus): en dos vueltas halló que se borraba la primera cláusula si su nombre estaba en el título, y textos cortos en inglés marcados como español; corregido con sus pruebas. Lo corregido: la segunda vuelta.
- Skills: revision-adversaria (subagente revisor); de turno, code-simplification: las láminas se leen para saber su idioma en un paso y no en dos, con el mismo resultado
- PR: #97
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: lo que diga el turno.

## Loop 87 · CL-ORDINAL · 2026-12-25 · fusionado (#98)
- Qué: un contrato que nombra sus cláusulas «PRIMERO: Objeto», «CLÁUSULA SEGUNDA.- Precio» ya no lleva dos números en Word.
- Por qué: salía «1. PRIMERO: OBJETO», y así se redactan los contratos en Chile.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol d24625840d) (1576 s); el conteo, backend 7358 → 7363 y frontend 5560 → 5560. La línea base salió VERDE (676 s).
  - Mutación: quitar el ordinal aunque no siga el orden; cayó 1 prueba.
  - Mutación del revisor: contar mal desde la vigésima; no la cazaba ninguna prueba, y ahora cae una.
- Rinde: producto — el contrato se abre con una sola numeración.
- Revisión: subagente (opus): halló que se perdía una cantidad («PRIMERO: 2 Bodegas»), que el preámbulo corría la cuenta y que se borraba el ordinal de un encabezado sin número; corregido con su prueba. Lo corregido: otra vuelta, que halló que una lista «1.», «2.» dentro de una cláusula corría el número de la siguiente; ese último arreglo lo miró la sesión, con su prueba.
- Skills: revision-adversaria (subagente revisor); de turno, error-handling: se probaron secciones sin título, con uno vacío o con el ordinal solo: el documento sale entero y la cuenta sigue; no cambió nada por ella; saltada migration-safety (el cambio no trae migración)
- PR: #98
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: lo que diga el turno.

## Loop 88 · CL-DECRETO-FECHA · 2026-12-25 · fusionado (#99)
- Qué: «Decreto N° 40 del 30.10.2012», «Decreto Supremo N° 40, 2012» y «DFL N° 1 (D.O. 24.04.2006)» se buscan con su año; el de una modificación, el de otra norma o un monto no se toma por él.
- Por qué: sin el año, la búsqueda traía los decretos 40 de cualquier año.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 586a89c75b) (615 s); el conteo, backend 7363 → 7384 y frontend 5560 → 5560. La línea base salió VERDE (628 s).
  - Mutación: aceptar que el número ceda cifras al año; cayó 1 prueba.
  - Mutación del revisor: quitar un verbo de modificación; no la cazaba ninguna prueba, y ahora cae una.
- Rinde: producto — la norma se encuentra aunque se cite con la fecha completa.
- Revisión: subagente (opus): en dos vueltas halló que se tomaba el año de otra norma y cifras de un artículo o de un monto; corregido con su prueba. Lo corregido: la segunda vuelta; lo de ella, tres condiciones más estrictas, lo miró la sesión con cinco mutaciones, todas cazadas.
- Skills: revision-adversaria (subagente revisor); de turno, validate-data: se comprobaron 25.500 citas inventadas (cinco clases, cinco números, diez formas de escribir la fecha y cada año de 1925 a 2026) contra el año que llevan: ninguna se lee mal, y no cambió nada por ella
- PR: #99
- Canario: BCN: no responde; Ley Chile: no responde; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: no responde; Tribunales Ambientales: no responde
- Siguiente: lo que diga el turno.

## Loop 89 · CL-ROL-FECHA · 2026-12-26 · fusionado (#100)
- Qué: «Rol N° 14.217 - 31 de julio de 2024», «Rol 14.217-20.720», «23/07/2024» y «20:30» tras el guion ya no dan año al fallo del Tribunal Constitucional, y «Rol N° 14.217-2023.», «2023, sentencia» y «2023/INA» vuelven a dar 2023.
- Por qué: la tarea CL-ROL-FECHA; su regla ya había llegado con la 78 (2a3e39bf) sin probar sus dos encabezados, y la revisión halló que esa regla perdía el año cuando un punto o una coma lo cierran.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 4ed20b7142) (699 s); el conteo, backend 7384 → 7402 y frontend 5560 → 5560. La línea base salió VERDE (753 s).
  - Mutación: volver a `tcRolYear` de antes de 2a3e39bf; cayeron 8 pruebas, entre ellas los dos encabezados de la tarea. Dejar que una cifra siga al punto o a la coma tras un espacio; cayeron 2. Quitar el procedimiento tras guion o barra; cayeron 2.
  - Mutación del revisor: aceptar solo un espacio o el final tras el año; no la cazaba ninguna prueba, y ahora caen las de «-INA» y «/INA». En la tercera vuelta, dejar pasar una cifra tras la puntuación; cayeron 2.
  - Sin la prueba viva: el Tribunal Constitucional no respondió al canario.
- Rinde: producto — el fallo se cita sin un año inventado y conserva el suyo cuando el encabezado lo cierra con un punto.
- Revisión: subagente (opus): la primera vuelta halló que «Rol N° 14.217-2023.» y «2023, sentencia» perdían el año y que «-INA» no estaba probado; la segunda, que el primer arreglo leía «23/07/2024», «20:30» y «20. 720» como año; corregido con sus pruebas. Lo corregido: la tercera vuelta, que no halló años nuevos mal leídos; los que vienen de antes van a CL-ROL-CIFRA.
- Skills: revision-adversaria (subagente revisor, tres vueltas); de turno, saltadas make-interfaces-feel-better (el cambio no tiene pantalla), prompt-caching-strategy (no llama a un modelo) y performance-and-scaling (una expresión regular sobre 1.500 caracteres)
- PR: #100
- Canario: BCN: ok (10); Ley Chile: bloqueada; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: CL-ROL-CIFRA. Propuesta: leer el año de «Rol N.° 14.217-2023», «Rol N° 14.217-2023.-» y ««Rol N° 14.217-2023»», que hoy salen sin año.

## Loop 90 · CL-ROL-CIFRA · 2026-12-26 · fusionado (#101)
- Qué: «Rol 14.217-20 720», «-20\n720», «-24 de julio de 2024», «-20 horas», «-24-jul-2024» y un año cortado por el fin del encabezado («-20|23») ya no dan año al fallo del Tribunal Constitucional; «-23 INA», «-2023-INA», «-2023, sentencia» y «-23» con la fecha o un número de página en la línea siguiente siguen dando 2023.
- Por qué: la tarea CL-ROL-CIFRA, que halló la revisión de la 89: con dos cifras tras el guion, un día, una hora o el resto de otro rol se leían como año.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol ab0d036c82) (810 s); el conteo, backend 7402 → 7426 y frontend 5560 → 5560. La línea base salió VERDE (844 s).
  - Mutación: no mirar lo que sigue a dos cifras; cayeron 6 pruebas. Leer a través del corte del encabezado; cayó 1. Aceptar un mes como procedimiento; cayeron 2. Aplicar la regla a cuatro cifras; cayó 1. Quitar el corte en la línea siguiente; cayó 1.
  - Mutación del revisor: quitar la «h» sola; no la cazaba ninguna prueba, y ahora cae una. En la segunda vuelta, aceptar más de tres cifras en la línea siguiente; no la cazaba, y ahora cae una. En la tercera, hacer opcional el «de» del mes tras el salto; cayó 1.
  - Sin la prueba viva sobre un fallo: el canario sí vio responder al Tribunal Constitucional (ok, 5).
- Rinde: producto — el fallo se cita sin un año inventado, y conserva el suyo cuando la fecha va en la línea siguiente.
- Revisión: subagente (opus): la primera vuelta halló que el arreglo perdía el año de «-23\n24 de julio de 2024», «-23\nMayo de 2024» y un número de página debajo, y que no ataba «sept», «hs» ni «h»; corregido con sus pruebas. Lo corregido: la segunda vuelta halló que «-24\nde julio de 2024» y «-20\nhoras» volvían a dar año; corregido con sus pruebas, y la tercera vuelta no halló años legítimos perdidos.
- Skills: revision-adversaria (subagente revisor, tres vueltas); de turno, typescript-patterns: se miró el diff (tipos de `match.index`, sin `any`), nada que cambiar; saltada security-review (el cambio no toca auth, permisos ni secretos)
- PR: #101
- Canario: BCN: ok (10); Ley Chile: bloqueada; Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: lo que diga el turno. Propuesta: «-24\njulio de 2024» (el mes sin «de» tras el salto, que choca con «-23\nMayo de 2024»), «-24, julio 2024», «-24 del mes de julio», «-24 - 2024» y «-20 y 720» todavía dan año; y «-2023, 24 de julio de 2024» pierde el suyo (viene de antes).

## Loop 91 · SONDEO · 2026-12-27 · fusionado (#102)
- Qué: cuarto sondeo. Entra una tarea, CL-ROL-MES: seis encabezados de rol a los que `tcRolYear` todavía les inventa o les pierde el año.
- Por qué: no quedaba tarea abierta. No hay nada frenado que probar otra vez; las cinco fuentes responden, Ley Chile también, que en la 90 venía bloqueada.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol a78ee65f53) (11 s); el conteo, no corrió ninguna suite (backend, frontend: no-aplica). La línea base salió VERDE (793 s).
  - Los casos que dejó propuestos la 90, en una prueba desechable sobre `tcRolYear` en `dev`: `npm test --prefix backend -- src/lib/chileLegal/zz-sondeo.test.ts` → Tests 6 failed | 1 passed (7); «-24\njulio de 2024», «-24, julio 2024», «-24 del mes de julio», «-24 - 2024» y «-20 y 720» dan año, y «-2023, 24 de julio de 2024» sale sin el suyo; «-23\nMayo de 2024» sigue dando 2023. La prueba se borró antes del commit.
  - El diff solo toca `docs/loop/`.
- Rinde: evidencia — una tarea nueva que la directiva cubre (lo que el asistente cita de una fuente chilena), y Ley Chile volvió a responder.
- Revisión: no aplica — el diff solo agrega una tarea; la sostiene la prueba de arriba.
- Skills: de turno, eval-harness: los seis casos se escribieron como evaluación de capacidad antes de sembrar la tarea, y su criterio es su «Terminada cuando»
- PR: #102
- Canario: BCN: ok (10); Ley Chile: ok (3147); Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: CL-ROL-MES.

## Loop 92 · CL-ROL-MES · 2026-12-28 · fusionado (#103)
- Qué: «-24\njulio de 2024», «-24, julio 2024», «-24 del mes de julio», «-24 - 2024» y «-20 y 720» ya no dan año al fallo del Tribunal Constitucional, y «Rol N° 14.217-2023, 24 de julio de 2024» (también con «;» o «1° de julio») vuelve a dar 2023; «-23\nMayo de 2024» y «-23 y 14.218-23» siguen dando 2023.
- Por qué: la tarea CL-ROL-MES, que sembró el sondeo 91 con seis encabezados que `tcRolYear` leía mal.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 5e44827468) (722 s); el conteo, backend 7426 → 7455 y frontend 5560 → 5560. La línea base salió VERDE (802 s).
  - Las pruebas nuevas, vistas caer sin el arreglo: 10 en el primer commit, 7 en el segundo, 3 en el tercero y 2 en el cuarto (`npx vitest run src/lib/chileLegal/__tests__/documents.test.ts`).
  - Mutación: quitar el mes en minúscula de la línea siguiente; cayó 1 prueba. Quitar la coma antes de la fecha tras cuatro cifras; cayeron 2. Quitar el guion espaciado; cayeron 2. Quitar «y/a» y cifra; cayeron 2. Quitar la puntuación y el mes; cayeron 2. Quitar «mes de»; cayó 1. Quitar la puntuación antes del salto con «de mes»; cayeron 2.
  - Mutación del revisor: quitar «al» de la lista; no la cazaba ninguna prueba, y ahora cae una. En la segunda vuelta, «°?» en vez de «[°º]?» y solo «-» en el otro rol completo; no las cazaba ninguna, y ahora caen. En la tercera, quitar la puntuación de CUT_MONTH; cayó 1.
  - Sin la prueba viva sobre un fallo: el cambio es una regla sobre el texto ya bajado.
- Rinde: producto — el fallo se cita sin un año inventado en seis formas más de lo que sigue al guion, y conserva el suyo cuando la fecha del fallo va tras una coma.
- Revisión: subagente (opus): la primera vuelta halló que «-23 y 14.218-23» perdía el año, que un salto o un espacio de más dejaban pasar la fecha y que «al» y «e» no tenían prueba; la segunda, que «-23.\nJulio de 2024» perdía el año; corregido con sus pruebas. Lo corregido: la tercera vuelta halló que «-24,\nde julio de 2024» volvía a dar año; ese último arreglo lo miró la sesión, con su prueba y su mutación.
- Skills: revision-adversaria (subagente revisor, tres vueltas); de turno, idempotency-and-side-effects: `tcRolYear` es pura (dos veces da lo mismo, salvo el año en curso que ya leía del reloj), nada que cambiar; saltadas cost-aware-llm-pipeline (no llama a un modelo) y query-discipline (no toca tablas)
- PR: #103
- Canario: BCN: no responde; Ley Chile: bloqueada; Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: lo que diga el turno. Propuesta: siguen dando año «-24 - julio 2024», «-24 /julio/2024», «-24 (julio de 2024)», «-24\nJulio de 2024» (mes con mayúscula, que el diseño deja pasar para salvar «Mayo») y «-24 y 25-jul-2024»; y se pierde el de «-2023,\n1° de julio», «-2023. 24 de julio» y «-2023, 24.07.2024». Un mes en minúscula bajo dos cifras («-23\nmayo de 2024») ahora no da año.

## Loop 93 · META · 2026-12-29 · fusionado (#105)
- Qué: una fuente chilena que el canario vio rota sigue pidiendo `CANARIO` hasta que una corrida vuelva a ver su forma; un `no responde`, `bloqueada` o `error del servidor` posterior ya no la borra del turno (`fuentesRotas`), y `sondeoSinNovedad` compara con la misma regla.
- Por qué: META periódica (10 entradas desde la 82). En los loops 83 a 88 las cinco fuentes salieron «no responde» seis entradas seguidas, y el turno solo leía la última entrada con canario: una fuente rota se habría olvidado sin reparar.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 6aef045dae) (547 s); el conteo, backend 7455 → 7455 y frontend 5560 → 5560. La línea base salió VERDE (691 s). `node --test tools/loop.test.mjs` → pass 87, fail 0; sin el cambio de `tools/loop.mjs`, fail 2 (las pruebas 16 y 19).
  - Mutación: contar `no responde`, `bloqueada` y `error del servidor` como resultados que dicen la forma; cayeron 2 pruebas. Volver a comparar solo la entrada del sondeo en `sondeoSinNovedad`; cayó 1.
  - Mutación del revisor: mirar solo tres corridas hacia atrás; no la cazaba ninguna prueba, y ahora cae una (seis corridas ciegas seguidas).
- Rinde: loop — la directiva pide que cada fuente avise cuando cambie de forma, y una corrida sin red ya no tapa ese aviso.
- Revisión: subagente (opus): halló que ninguna prueba cubría más de una corrida ciega; corregido con su prueba. Lo corregido: lo miró la sesión, con la mutación del revisor, que ahora cae. Lo demás que halló viene de antes o es improbable: va al «Siguiente».
- Skills: revision-adversaria (subagente revisor); de turno, saltadas auth-and-authorization (el cambio es la regla del turno, sin permisos), click-path-audit (no tiene pantalla) y react-performance (no toca React)
- PR: #105
- Canario: BCN: no responde; Ley Chile: bloqueada; Tribunal Constitucional: no responde; Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: lo que diga el turno. Propuesta: una fuente que falta en la última línea del canario (un canario que pasó su tope y solo alcanzó a decir unas) se sigue borrando sin reparar, como antes de este cambio; y con la misma fuente dos veces en una línea gana la primera.

## Loop 94 · SONDEO · 2026-12-30 · fusionado (#106)
- Qué: quinto sondeo. Entra una tarea, CL-ROL-SIGUE: ocho encabezados de rol a los que `tcRolYear` todavía les inventa o les pierde el año.
- Por qué: no quedaba tarea abierta. No hay nada frenado que probar otra vez. El canario vio responder a BCN y al Tribunal Constitucional, que en la 93 no respondían; Ley Chile sigue bloqueada.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 7d665b13a4) (8 s); el conteo, no corrió ninguna suite (backend, frontend: no-aplica). La línea base salió VERDE (577 s).
  - Los casos que dejó propuestos la 92, en una prueba desechable sobre `chileTcSource` en `dev`, con el marco de `documents.test.ts`: `npx vitest run src/lib/chileLegal/__tests__/zz-sondeo.test.ts` → Tests 9 failed | 1 passed (10); «-24 - julio 2024», «-24 /julio/2024», «-24 (julio de 2024)», «-24\nJulio de 2024» y «-24 y 25-jul-2024» dan año, y «-2023,\n1° de julio de 2024», «-2023. 24 de julio de 2024», «-2023, 24.07.2024» y «-23\nmayo de 2024» salen sin el suyo; «-23\nMayo de 2024» sigue dando 2023. La prueba se borró antes del commit.
  - «-24\nJulio de 2024» no entra en la tarea: la 92 lo deja pasar a propósito para salvar «Mayo».
  - El diff solo toca `docs/loop/`.
- Rinde: evidencia — una tarea nueva que la directiva cubre (lo que el asistente cita de una fuente chilena).
- Revisión: no aplica — el diff solo agrega una tarea; la sostiene la prueba de arriba.
- Skills: de turno, validate-data: el primer arnés armaba el encabezado distinto que la suite; se repitió con `chileTcSource`, el marco de `documents.test.ts` y un caso control que pasa; saltadas prompt-caching-strategy (no llama a un modelo) y tech-debt (el diff solo toca `docs/loop/`)
- PR: #106
- Canario: BCN: ok (10); Ley Chile: bloqueada; Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: CL-ROL-SIGUE. Propuesta (de la 93, maquinaria): una fuente que falta en la última línea del canario se sigue borrando sin reparar; y con la misma fuente dos veces en una línea gana la primera.

## Loop 95 · CL-ROL-SIGUE · 2027-01-01 · fusionado (#107)
- Qué: «-24 - julio 2024», «-24 /julio/2024», «-24 (julio de 2024)» y «-24 y 25-jul-2024» ya no dan año al fallo del Tribunal Constitucional; «-2023,\n1° de julio de 2024», «-2023. 24 de julio de 2024», «-2023, 24.07.2024» y «-23\nmayo de 2024» vuelven a dar 2023. Un mes en minúscula bajo dos cifras deja el año solo si la fecha es del año siguiente.
- Por qué: la tarea CL-ROL-SIGUE, que sembró el sondeo 94 con ocho encabezados que `tcRolYear` leía mal.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol fa938ea475) (557 s); el conteo, backend 7455 → 7472 y frontend 5560 → 5560. La línea base salió VERDE (602 s).
  - Las ocho pruebas de la tarea, vistas caer sin el arreglo: `npx vitest run src/lib/chileLegal/__tests__/documents.test.ts` → Tests 8 failed | 103 passed (111).
  - Mutación: quitar el mes tras el guion o la barra espaciados; cayeron 2 pruebas. Quitar el paréntesis con mes; cayó 1. Volver a `[-–—]` sin cifra tras «y»; cayó 1. Volver a la coma sin salto ni punto antes de la fecha; cayeron 2. Quitar la fecha en cifras; cayó 1. Quitar la cifra tras coma y salto en las dos cifras; cayó 1. Aceptar un hueco de dos años en el mes cortado; cayó 1. Aceptar cualquier cifra entre paréntesis; cayeron 2.
  - Mutación del revisor: subir el hueco del mes cortado a 10 años; no la cazaba ninguna prueba, y ahora cae una. En la segunda vuelta, quitar «de/del» del paréntesis con mes; no la cazaba ninguna, y ahora cae una, como quitar el corchete.
  - Sin la prueba viva sobre un fallo: el cambio es una regla sobre el texto ya bajado.
- Rinde: producto — el fallo se cita sin un año inventado en cuatro formas más de la fecha que sigue al rol, y conserva el suyo en cuatro más.
- Revisión: subagente (opus): la primera vuelta halló que el hueco de dos años del mes cortado inventaba años («-22\njulio de 2024» daba 2022) y que cualquier cifra entre paréntesis perdía el año de «-23 (1)» y «-23 (14.218-23 acumulado)»; corregido con sus pruebas. Lo corregido: la segunda vuelta lo confirmó y halló que «-24 (de julio de 2024)» y el corchete no tenían prueba; agregadas, y sus mutaciones caen.
- Skills: revision-adversaria (subagente revisor, dos vueltas), test-driven-development; de turno, agent-security-hardening: nada que cambiar (regla pura sobre el texto ya bajado, sin documentos de clientes, permisos ni instrucciones al modelo)
- PR: #107
- Canario: BCN: ok (10); Ley Chile: bloqueada; Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: lo que diga el turno. Propuesta: una fecha entre paréntesis que abre con el día o en cifras todavía da año («-24 (24 de julio de 2024)», «-24 (1° de julio de 2024)», «-24 (24.07.2024)», «-24 (2024)»; viene de antes). Y de la 93: una fuente que falta en la última línea del canario se sigue borrando sin reparar.

## Loop 96 · SONDEO · 2027-01-02 · fusionado (#108)
- Qué: sexto sondeo. Entra una tarea, CL-ROL-PAREN: tres encabezados de rol con una fecha con día entre paréntesis a los que `tcRolYear` todavía les inventa el año.
- Por qué: no quedaba tarea abierta. No hay nada frenado que probar otra vez. El canario ve lo mismo que en la 95: Ley Chile sigue bloqueada y las otras cuatro responden.
- Verificación: `node tools/loop.mjs puerta` → puerta: VERDE (sellado el árbol 7a9f8bc61a) (12 s); el conteo, no corrió ninguna suite (backend, frontend: no-aplica). La línea base salió VERDE (695 s).
  - Los casos que dejó propuestos la 95, en una prueba desechable sobre `chileTcSource` en `dev`, con el marco de `documents.test.ts`: `npx vitest run src/lib/chileLegal/__tests__/zz-sondeo.test.ts` → Tests 4 failed | 2 passed (6); «-24 (24 de julio de 2024)», «-24 (1° de julio de 2024)», «-24 (24.07.2024)» y «-24 (2024)» dan 2024; los controles «-24 (de julio de 2024)» (sin año) y «(Rol N° 14.217-2023)» (2023) pasan. La prueba se borró antes del commit.
  - «-24 (2024)» no entra en la tarea: el año que da es el mismo del paréntesis, y no está claro que sea inventado.
  - El diff solo toca `docs/loop/`.
- Rinde: evidencia — una tarea nueva que la directiva cubre (lo que el asistente cita de una fuente chilena).
- Revisión: no aplica — el diff solo agrega una tarea; la sostiene la prueba de arriba.
- Skills: de turno, cazar-bugs: su batería de bordes sobre `tcRolYear` confirmó tres casos con dos controles y apartó «-24 (2024)»; saltadas ux-copy (no toca un texto de pantalla) y migration-safety (no toca tablas)
- PR: #108
- Canario: BCN: ok (10); Ley Chile: bloqueada; Tribunal Constitucional: ok (5); Tribunales Tributarios y Aduaneros: ok (10); Tribunales Ambientales: ok (10)
- Siguiente: CL-ROL-PAREN. Propuesta: que el dueño diga si «-24 (2024)» debe dar año. Y de la 93 (maquinaria): una fuente que falta en la última línea del canario se sigue borrando sin reparar.
