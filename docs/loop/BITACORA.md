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
