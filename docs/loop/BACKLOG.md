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

- [x] **CL-CITA** Conservar la cita de un fallo o de una ley aunque pase de una línea a otra — #80
  - Terminada cuando: una cita copiada de una fuente chilena que solo difiere del texto en los espacios y saltos de línea queda verificada y lleva el fragmento tal como está en la fuente (hoy se descarta entera: en el fallo real de `tc-decision.json`, solo 2 de 72 pasajes de quince palabras escritos en una línea se conservan, porque el PDF corta las líneas); una palabra, un número, una tilde o un signo cambiado sigue descartándola; el panel resalta ese fragmento; y las otras fuentes con cita exacta no cambian. Cada caso, con una prueba que falla sin el arreglo.
- [ ] **CL-RESERVADA** No leer por su rol un fallo reservado del Tribunal Constitucional
  - Terminada cuando: `fetchTcDecision` no entrega un fallo que la fuente marca como reservado, sea en la ficha o en el fallo mismo, como ya hace la búsqueda (hoy la ficha trae `es_reservada: "1"` y el texto se entrega y se cita); si la ficha no responde, se dice o se resuelve qué pasa, y está en una prueba; y `shape.ts` cuenta el campo entre lo que el cliente lee.
- [ ] **CL-404** No decir «no existe» cuando la que no está es la fuente
  - Terminada cuando: un 404 en una búsqueda (BCN, Tribunal Constitucional, tributarios, ambientales) o en una llamada que nunca responde 404 por un registro que falta se informa como que la fuente no pudo responder (hoy dice «has no such record», y el 2026-12-22 `datos.bcn.cl` respondió 404 en todas sus rutas: el asistente habría dicho que la ley no existe); y el 404 de un id ambiental desconocido, que sí es de un registro, sigue siendo «no existe». Cada caso, con una prueba que falla sin el arreglo.
- [ ] **CL-TTA-DOC** Leer la sentencia del expediente tributario y no su notificación
  - Terminada cuando: `pickTtaDecisionDocument` elige la sentencia cuando antes viene un documento que la nombra («Notificación sentencia definitiva», «Certificado de ejecutoria de sentencia definitiva», «Apelación contra sentencia definitiva»; hoy toma ese y la herramienta dice que es la sentencia del tribunal), y si ningún documento es la sentencia no presenta un aviso o una apelación como si lo fuera. Cada caso, con una prueba que falla sin el arreglo, y el fixture actual sigue pasando.
- [ ] **CL-PAGINA** Decir la verdad cuando una página de resultados viene vacía
  - Terminada cuando: pedir una página más allá de la última, o una página cuyos resultados se descartan todos porque no son fallos de esos tribunales, dice cuántos hay y qué página pedir, y no «No decision matched» (hoy lo dice con un total de 12 y de 40); y la última página que se informa del Tribunal Constitucional es una que se puede pedir (hoy dice 922 y la herramienta no pasa de la 50). Cada caso, con una prueba que falla sin el arreglo.
- [ ] **CL-DEROGADO** Avisar al asistente que el artículo que lee está derogado
  - Terminada cuando: al leer un artículo que Ley Chile marca como derogado, el resultado lo dice (hoy solo lo dice el panel, en «Status»; el encabezado que recibe el asistente avisa solo si está derogada la norma entera); si hay varios artículos con ese número y solo uno está derogado, dice cuál; y al leer la norma completa se nombran los artículos derogados. Cada caso, con una prueba que falla sin el arreglo.
- [x] **CL-ARTICULO** Leer el artículo que se pidió, ni uno menos ni uno de otra ley — #76
  - Terminada cuando: `chileNormSource` devuelve el artículo de una norma cuyo nombre lleva guion («183-A» del Código del Trabajo; hoy `findArticle` lo halla y la herramienta responde que no existe) y su id se vuelve a leer desde el panel; cuando varios artículos de la norma tienen el mismo número porque trae varias leyes adentro (el DFL 1 de 2000 trae el Código Civil en su artículo 2 y otras leyes después), el texto dice a qué parte pertenece cada uno, en vez de unirlos como si fueran uno; y la búsqueda por el encabezado no toma el «1 bis» por el 1 ni pierde «Artículo Único» por la tilde. Cada caso, con una prueba que falla sin el arreglo, y el fixture real de la ley 20.393 sigue pasando.
- [x] **CL-NUMERO-LEY** Encontrar una ley por su número aunque venga dentro de la frase — #77
  - Terminada cuando: `searchChileanNorms` con «Ley 19.496» busca el número 19496 (hoy busca «496» en los títulos) y con «ley 19496» halla la ley y no solo las que la nombran; un número con su año («430 de 1991») no se lee como un solo número; «constitución de sociedades» no pone primero la Constitución; y si falla la segunda consulta, la que trae el código nombrado, se entregan los resultados que ya había. Cada caso, con una prueba que falla sin el arreglo.
- [x] **CL-ROL** Reconocer el rol del Tribunal Constitucional como se cita — #78
  - Terminada cuando: `tcRolNumber` lee «Rol N° 14.217-23 INA» y «14.217-23-INA» como 14217 (hoy los rechaza, y es la forma en que el tribunal los cita), y un número de más de seis cifras no se recorta a sus últimas seis (hoy «1234567» se lee como 234567 y se abriría otro fallo). Cada caso, con una prueba que falla sin el arreglo.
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
- [x] **LEYCHILE-VIVO** El parser del XML de Ley Chile, probado contra XML real — #24
  - Terminada cuando: un fixture tomado de una respuesta real de `www.leychile.cl/Consulta/obtxml` para una norma con títulos, párrafos y artículos anidados está en `backend/src/lib/chileLegal/__tests__/fixtures/`, la búsqueda de un artículo pasa sobre él, y la viñeta del parser en «Limits and known gaps» de `docs/chile-legal-research.md` se actualiza.
- [x] **UI-ES** Interfaz en español — #19
  - Terminada cuando: la tarea se partió en pasos con su propio criterio, que juntos cubren toda la interfaz (alcance que eligió el dueño el 2026-12-22: toda, no solo las pantallas principales); y una nota en `docs/` dice con qué librería o mecanismo se traduce, cómo convive con el upstream sin que cada actualización pise los textos, y qué queda en inglés. Hoy toda la interfaz está en inglés (`docs/chile-legal-research.md`).
- [x] **UI-ES-A** El mecanismo de traducción y el marco de la app — #20
  - Terminada cuando: `createTranslator()` está en `frontend/src/app/lib/i18n/` con el catálogo `es.ts`, sin leer `process.env` (pasa a `@mike/client` en UI-ES-K), y la web arma su `t` ahí con `NEXT_PUBLIC_UI_LANGUAGE` (`es` por omisión), `<html lang>` lo sigue y la prueba del catálogo falla con un texto sin entrada o una entrada sin uso, todo con pruebas que caen sin el cambio; y el marco que se ve en todas las pantallas está en español con la regla común de `docs/interface-language.md` («The rule every step meets»): la barra lateral y su encabezado (`AppSidebar`, `Sidebar*`, `DesktopTitlebar`, `HeaderActionsMenu`, `PageHeader`), los títulos y la metadata de `layout.tsx` y `(pages)/layout.tsx`, `not-found.tsx`, `error.tsx`, `global-error.tsx`, `components/providers.tsx`, `components/site-logo.tsx`, `CrashScreen` y `FullScreenLoader`.
- [x] **UI-ES-B1** El chat del asistente: su marco y la entrada — #21
  - Terminada cuando: `(pages)/assistant` y, en `components/assistant`, `ChatView`, `ChatInput`, `InitialView`, `ModelToggle`, `AddDocButton`, `UploadOverlay`, `UserMessage`, `AssistantChatHistoryMenu` y `AssistantChatDivider`, más `ChatPanelHeader` y `HighlightBubble` de `components/shared`, están en español con la regla común de `docs/interface-language.md` («The rule every step meets»). Sale de partir UI-ES-B (loop 11).
- [x] **UI-ES-B2** Las respuestas del asistente — #22
  - Terminada cuando: `AssistantMessage` y `components/assistant/message` (pasos, búsquedas, citas, subagentes, ediciones) están en español con la regla común de `docs/interface-language.md` («The rule every step meets»).
- [x] **UI-ES-B3** Las ventanas y paneles del asistente — #23
  - Terminada cuando: lo que queda de `components/assistant` (`AskInputPopup`, `QuickActionsModal`, `AssistantDocumentPanelHost`, `LeaveChatPopup`, `ChatAccessModal`, `AssistantWorkflowModal`, `CaseView`, `AssistantSidePanel`, `WorkflowSlashMenu`, `AssistantChatPane`, `ChatInputPrompt`, `EditCard`, `PreResponseWrapper`) y `ConnectorActionCard` de `components/shared` están en español con la regla común de `docs/interface-language.md` («The rule every step meets»).
- [x] **UI-ES-B4** Historial, memoria e IDE — #27
  - Terminada cuando: `(pages)/history`, `(pages)/ide`, `components/history` y `components/memory` están en español con la regla común de `docs/interface-language.md` («The rule every step meets»).
- [x] **UI-ES-C1** Proyectos: la lista, crear, detalles y memoria — #28
  - Terminada cuando: `ProjectsOverview`, `NewProjectModal`, `ProjectDetailsModal`, `ProjectPracticeField` y `ProjectMemoryModal` de `components/projects`, los nombres de las áreas de práctica que se muestran ahí y `AccessScopeLabel` de `components/shared` están en español con la regla común de `docs/interface-language.md` («The rule every step meets»). Sale de partir UI-ES-C (loop 17).
- [x] **UI-ES-C2** El espacio de trabajo de un proyecto — #29
  - Terminada cuando: `(pages)/projects` y lo que queda de `components/projects` están en español con la regla común de `docs/interface-language.md` («The rule every step meets»).
- [x] **UI-ES-C3** La tabla de documentos — #30
  - Terminada cuando: `components/documents` está en español con la regla común de `docs/interface-language.md` («The rule every step meets»).
- [x] **UI-ES-C4** La biblioteca — #31
  - Terminada cuando: `(pages)/library` y `components/library` están en español con la regla común de `docs/interface-language.md` («The rule every step meets»); el contenido de una plantilla del catálogo no se traduce, su marco sí.
- [x] **UI-ES-C5** Las piezas de documentos y archivos — #32
  - Terminada cuando: `Document*`, `FileDirectory`, `TableLoadMoreRow`, `RowActions`, `TableToolbar`, `SelectionActionsMenu`, `PersonFilter`, `CreatorLabel` y `AddUserInput` de `components/shared` están en español con la regla común de `docs/interface-language.md` («The rule every step meets»).
- [x] **UI-ES-C6** Los visores de documentos — #33
  - Terminada cuando: los visores de `components/shared/views` (Docx, PDF, planillas) están en español con la regla común de `docs/interface-language.md` («The rule every step meets»).
- [x] **UI-ES-B5** Los restos en inglés del asistente — #34
  - Terminada cuando: están en español los textos que B1 a B3 dejaron sin envolver: «Download {archivo}», «n files added» y «+ Add» de `AskInputPopup`, los resúmenes de `EditCardsSection` («n tracked changes across…»), los de citas de `EventBlocks` («Recorded», «Removed», «quotes not found in the source», «refused», «from»), `editResolution` («Couldn't save accept — reverted.»), `useResolvedPanelDocument` («Could not load this document.») y «Case n» de `CitationSources`; lo que lee el modelo (las respuestas que arma `AskInputPopup`) sigue en inglés. Lo encontró el barrido del loop 17.
- [x] **UI-ES-D** Revisión tabular — #35
  - Terminada cuando: `(pages)/tabular-reviews` y `components/tabular` están en español con la regla común de `docs/interface-language.md` («The rule every step meets»); los nombres de columnas que el usuario creó no se traducen, los preajustes que trae mike sí.
- [x] **UI-ES-E1** Workflows — #36
  - Terminada cuando: `(pages)/workflows` y `components/workflows` están en español con la regla común de `docs/interface-language.md` («The rule every step meets»); el contenido de un workflow del catálogo no se traduce, su marco sí.
- [x] **UI-ES-E2** Playbooks — #38
  - Terminada cuando: `(pages)/playbooks` y `components/playbooks` están en español con la regla común de `docs/interface-language.md` («The rule every step meets»); el contenido de un playbook del catálogo no se traduce, su marco sí.
- [x] **UI-ES-F1** Ajustes: el marco, la cuenta y los datos — #39
  - Terminada cuando: el marco de `(pages)/settings` (`layout`, `SettingsShell`), su búsqueda (`lib/settingsSearch.ts`, `SettingsSearch`, `e2e/settings-search.spec.ts`) y las páginas de cuenta, apariencia, funciones (con la búsqueda web, `WebSearchSection`) y privacidad están en español con la regla común de `docs/interface-language.md` («The rule every step meets»). Sale de partir UI-ES-F (loop 28).
- [x] **UI-ES-F2** Ajustes: la personalización y la seguridad — #40
  - Terminada cuando: `(pages)/settings/personalisation` y `(pages)/settings/security` y las secciones que muestran (estilo de respuesta, instrucciones, contraseña, verificación en dos pasos) están en español con la regla común de `docs/interface-language.md` («The rule every step meets»), y lo que se guarda sigue igual.
- [x] **UI-ES-F3** Ajustes: los conectores, los modelos y el uso — #41
  - Terminada cuando: `(pages)/settings/connectors`, `models` y `byok`, lo que queda de `components/settings` y `components/usage` están en español con la regla común de `docs/interface-language.md` («The rule every step meets»), con las e2e que buscan sus textos (`google-*`, `legal-data-hunter`, `connector-read-only`, `workflows-settings`).
- [x] **UI-ES-G1** Acceso: entrar, registrarse y recuperar la contraseña — #42
  - Terminada cuando: `login`, `signup`, `forgot-password`, `reset-password`, `verify-mfa`, `auth`, `setup`, `components/auth` (menos `OnboardingInvitations`), `MfaVerificationPopup`, `MfaLoginGate` y la tabla de `lib/authMessages.ts` están en español con la regla común de `docs/interface-language.md` («The rule every step meets»). Sale de partir UI-ES-G (loop 31).
- [x] **UI-ES-G2** Primeros pasos y soporte — #43
  - Terminada cuando: `onboarding`, `support` y `components/auth/OnboardingInvitations` están en español con la regla común de `docs/interface-language.md` («The rule every step meets»), con las e2e que buscan sus textos (`e2e/onboarding.ts`).
- [x] **UI-ES-H1** Organizaciones: salidas, trabajo archivado y organizaciones eliminadas — #44
  - Terminada cuando: `MemberDepartureDialog`, `OrganizationDepartedMembers`, `OrganizationPrivacyData` y `DeletedOrganizations` están en español con la regla común de `docs/interface-language.md` («The rule every step meets»), y sus pruebas comprueban lo que se borra, a quién pasa y el plazo para recuperarlo. Sale de partir UI-ES-H (loop 33).
- [x] **UI-ES-H2** Organizaciones: miembros, invitaciones, ajustes y uso — #45
  - Terminada cuando: el resto de `(pages)/organizations` y de `components/organizations`, con `organizationSettingsSearch`, está en español con la regla común de `docs/interface-language.md` («The rule every step meets»). Sale de partir UI-ES-H (loop 33).
- [x] **UI-ES-I1** Lo común: compartir, ventanas y confirmaciones — #46
  - Terminada cuando: `components/modals`, `components/popups` y las ventanas de compartir y de permisos de `components/shared` están en español con la regla común de `docs/interface-language.md` («The rule every step meets»). Sale de partir UI-ES-I (loop 35).
- [x] **UI-ES-I2** Lo común: los avisos de error y de permiso — #47
  - Terminada cuando: las frases de `lib/userFacingError.ts` y de `packages/client/src/userError.ts` (las que lee la persona, no los códigos), los avisos (`toastStore`, `errorNotifier`) y lo que dice la interfaz cuando falta un permiso están en español con la regla común de `docs/interface-language.md` («The rule every step meets»); `packages/` no se toca: la web traduce lo que recibe. Sale de partir UI-ES-I (loop 35).
- [x] **UI-ES-I3** Lo común: controles compartidos y lo que queda en hooks, contextos y lib — #50
  - Terminada cuando: `components/ui`, lo que quede de `components/shared` y los textos visibles que queden en `hooks/`, `contexts/` y `lib/` están en español con la regla común de `docs/interface-language.md` («The rule every step meets»). Lo que nace en `packages/ui/src` va con UI-ES-K. Sale de partir UI-ES-I (loop 35).
- [x] **UI-ES-I4A** Las frases del servidor: el acceso, la sesión y el origen de la solicitud — #49
  - Terminada cuando: las frases que escriben para la persona `modules/auth` (`auth.messages.ts`, `auth.routes.ts`, `auth.service.ts`) y `middleware` (`auth.ts`, `trustedOrigin.ts`, `internalErrorResponse.ts`) se leen en español en la web con la regla común de `docs/interface-language.md` («The rule every step meets»), por una tabla de la web (`frontend/src/app/lib/serverMessages.ts`) que `interfaceMessage` consulta; el servidor sigue respondiendo lo mismo; y una prueba lee esos archivos y cae con una frase sin entrada o una entrada que ya ninguno escribe. Sale de partir UI-ES-I4 (loop 39).
- [x] **UI-ES-I4B** Las frases del servidor: la cuenta — #52
  - Terminada cuando: las frases de `modules/user` se leen en español en la web por la tabla de UI-ES-I4A, con sus archivos sumados a `SERVER_MESSAGE_SOURCES`; el servidor sigue respondiendo lo mismo. Sale de partir UI-ES-I4 (loop 39).
- [x] **UI-ES-I4C** Las frases del servidor: las organizaciones — #53
  - Terminada cuando: las frases de `modules/orgs` se leen en español en la web por la tabla de UI-ES-I4A, con sus archivos sumados a `SERVER_MESSAGE_SOURCES`; el servidor sigue respondiendo lo mismo. Sale de partir UI-ES-I4 (loop 39).
- [x] **UI-ES-I4D** Las frases del servidor: modelos, memoria y límites — #54
  - Terminada cuando: las frases de `modules/models`, `modules/memory`, `modules/usage` y los límites de `lib` que responden a la persona se leen en español en la web por la tabla de UI-ES-I4A, con sus archivos sumados a `SERVER_MESSAGE_SOURCES`; el servidor sigue respondiendo lo mismo. Sale de partir UI-ES-I4 (loop 39).
- [x] **UI-ES-I5** Las frases del servidor: proyectos, documentos, flujos de trabajo y manuales — #55
  - Terminada cuando: las frases que el servidor responde sobre proyectos, documentos, cargas, flujos de trabajo y manuales se leen en español en la web con la regla común de `docs/interface-language.md` («The rule every step meets»); el servidor sigue respondiendo lo mismo. Sale de partir UI-ES-I (loop 35).
- [x] **UI-ES-I6** Las frases del servidor: chat, revisiones tabulares y conectores — #56
  - Terminada cuando: las frases que el servidor responde en el chat, las revisiones tabulares, los conectores y las fallas de proveedores y herramientas se leen en español en la web con la regla común de `docs/interface-language.md` («The rule every step meets»); lo que lee el modelo no cambia. Sale de partir UI-ES-I (loop 35).
- [x] **UI-ES-I7** Las herramientas de Google y la ventana de autorización, en español — #57
  - Terminada cuando: los títulos y las descripciones de las herramientas de Google (Drive, Gmail, Calendar) que se ven en Ajustes → Conectores, en la tarjeta que pide aprobar una acción y en la línea de tiempo del chat se leen en español, traducidos solo al mostrarlos (el modelo sigue leyendo los de siempre), con una prueba que falla si el servidor suma una herramienta sin traducción; y la página que cierra la autorización de un conector (`modules/user/user.routes.ts`) está en español. Sale de la revisión de UI-ES-I6 (loop 45).
- [x] **UI-ES-J1** Números, tamaños y fechas de la web — #58
  - Terminada cuando: toda fecha, hora, número, tamaño de archivo y tiempo relativo que ve la persona en la web pasa por el helper de `Intl` con `es-CL`, y una prueba falla con un `toLocale*()` sin idioma en el código de producción.
- [x] **UI-ES-J2** Las exportaciones, en español — #60
  - Terminada cuando: los encabezados, textos y nombres de los archivos que el servidor escribe para una persona (`application/exports`, `lib/auditExport.ts`, `lib/memory/archive.ts`) salen en el idioma del despliegue (`UI_LANGUAGE`), y nada de lo que lee el modelo cambia. Los correos de invitación que pedía UI-ES-J no existen: el servidor no manda correos de `modules/orgs`.
- [x] **UI-ES-J3** Los nombres por omisión, en español — #61
  - Terminada cuando: los nombres que el servidor guarda por omisión («Untitled document» y los demás) se ven en español en la web, sin cambiarlos en la base.
- [x] **UI-ES-J4** Buscar un proyecto por su área en español — #62
  - Terminada cuando: buscar un proyecto por el nombre en español de su área de práctica lo encuentra (la base guarda el área en inglés; loop 17), con su migración y la prueba de la ruta.
- [x] **UI-ES-L1** Una prueba que impide el inglés en la web — #63
  - Terminada cuando: una prueba recorre `frontend/src` (`packages/ui/src` entra con UI-ES-K1, que lo traduce) y falla con un texto visible fuera de `t()`, salvo una lista corta y comentada de lo que queda en inglés; se le inyecta un texto sin envolver y falla; corre en la puerta.
- [x] **UI-ES-K1** El traductor y los controles compartidos — #66
  - Terminada cuando: el traductor pasa a `@mike/client` con un catálogo compartido, el complemento arma su `t` con `REACT_APP_UI_LANGUAGE`, los textos de `packages/ui` están en español con la regla común de `docs/interface-language.md` («The rule every step meets») y las tres imágenes Docker construyen. La prueba de UI-ES-L1 pasa a recorrer también `packages/ui/src`.
- [x] **UI-ES-K2** Las frases de `@mike/client` — #67
  - Terminada cuando: los avisos, errores y nombres que escribe `packages/client/src` se leen en español con la regla común de `docs/interface-language.md` («The rule every step meets»).
- [x] **UI-ES-K3** El marco del complemento de Word — #68
  - Terminada cuando: el inicio de sesión, la cabecera, los ajustes y el historial del complemento están en español, con sus e2e.
- [x] **UI-ES-K4** El asistente en Word — #69
  - Terminada cuando: el chat, las tarjetas de cambios y los avisos sobre el documento están en español en el complemento, con sus e2e; lo que recibe el modelo no cambia.
- [x] **UI-ES-K5** Flujos, documentos y acciones rápidas en Word — #70
  - Terminada cuando: los flujos de trabajo, los documentos, las pautas y las acciones rápidas del complemento están en español, con sus e2e; los valores guardados no cambian.
- [x] **UI-ES-K6** Lo que responde el servidor, en Word — #72
  - Terminada cuando: las respuestas del servidor que ya se leen en español en la web se leen igual en el complemento, desde una sola tabla.
- [x] **UI-ES-K7** La app de escritorio — #65
  - Terminada cuando: los menús, las páginas propias y los avisos de arranque de `desktop/src` están en español (`UI_LANGUAGE`), con una prueba que falla si un texto no tiene traducción.
- [x] **UI-ES-L2** La prueba contra el inglés, también en Word — #74
  - Terminada cuando: la prueba de UI-ES-L1 recorre además `packages/client/src` y `word-addin/src`, y `docs/interface-language.md` deja de decir que es un plan.
