# Lecciones del loop

Una lección es una regla que salió de una falla vista. Formato (lo comprueba `node tools/loop.mjs check`):

```
- L-n · visto k · disparador → regla · evidencia
```

Vista por segunda vez, sube su contador y se promueve a una prueba o a una guarda de `tools/loop.mjs`: un aviso en
prosa no cambia la conducta de la sesión siguiente (`docs/loop/LOOP.md` §7).

## Lecciones

- L-1 · visto 1 · un paso con Docker sale rojo porque Docker Hub responde 429 o porque dentro del contenedor npm no confía en el certificado del proxy (SELF_SIGNED_CERT_IN_CHAIN) → es del entorno, no del código: bajar la imagen oficial de mirror.gcr.io y etiquetarla con su nombre de Docker Hub, y construir con una copia del Dockerfile fuera del repo que solo agrega el certificado; la entrada dice qué corrió así · 2026-12-10, sincronización con upstream
- L-2 · visto 1 · se detiene una puerta a medio correr (para corregir algo que encontró la revisión) → la corrida siguiente sale roja en backend-tests porque un vitest con cobertura de la anterior todavía tiene tomado `backend/coverage`; antes de relanzar, esperar a que no quede ningún `vitest` vivo (`pgrep -af vitest`), o no detener la puerta y dejarla terminar · 2026-12-11, loop 1
- L-3 · visto 2 · se traduce una pantalla y una prueba que comprueba que algo «no está» sigue con el texto en inglés → pasa siempre y no protege nada: el paso `negativas` de la puerta la muestra, y se escribe el texto del catálogo o una expresión que calce con los dos idiomas · loops 23 y 24, siete y seis que halló la revisión

## Cambios del protocolo

Cada cambio de `docs/loop/LOOP.md`, de la skill o de `tools/loop.mjs` que hace META, con la falla que corrige.

- 2026-12-10 · El loop nace: protocolo, skill, `tools/loop.mjs` con sus pruebas, la puerta que replica
  `.github/workflows/ci.yml` (Actions no corre en el fork) y las copias de la guardia, la frontera y `esperar.mjs`
  de GraphBranch (`tools/VENDORIZADAS.md`). Armado con la guía `skills/crear-loop` de skillsf99.
- 2026-12-10 · El paso `imagenes` pasa los `build_args` de `.github/workflows/docker-images.yml` (`ARGS_IMAGENES`), y
  `check` falla si el workflow pide uno que la puerta no pasa. Sin ellos el build del word-addin fallaba siempre: el
  error salió al verificar la sincronización con upstream.
- 2026-12-21 · CANARIO-PERIODICO: la puerta corre el canario de las fuentes chilenas (paso `canario`, tras
  `backend-build`, sin frenarla), la entrada lleva `- Canario:` (lo exige `cierre` desde la 2) y una fuente que
  `cambió de forma` o vino `sin resultados` hace que `turno` tome `CANARIO` antes que el backlog. Antes, el canario
  solo corría si alguien se acordaba: Actions no corre en el fork (pedido del dueño, a partir del loop 1).
- 2026-12-21 · Sesión fuera del loop (pedido del dueño: mejorar los loops con la guía de skillsf99). Tres cambios
  con sus pruebas en `tools/loop.test.mjs`:
  - **SONDEO** (`decidirTurno`, `sondeo`): con el backlog sin tarea abierta, el turno sondea la puerta de `dev`, las
    fuentes y lo frenado antes de reposar, con espera de `SONDEO_DIAS` que se dobla por cada sondeo seco. Falla que
    corrige: ocho reposos seguidos en la rotación (14 al 18 de diciembre) sin que nada mirara si una fuente o una
    frenada había cambiado; `@stryker-mutator/vitest-runner` publicó la 10.2.0 el 2026-12-18 y nadie lo vio.
  - **«Dueño:» y el reposo** (`frenadasSinAviso`, `cierre`): lo frenado se avisa una vez en una entrada y el reposo no
    lo repite. Falla: los ocho reposos repetían «3 frenadas esperan al dueño».
  - **El turno primero**: la skill pide `turno` antes que `entorno --instalar` y `check` lo exige (`primeraOrden`),
    para que un reposo no pague `npm ci`; e `issues` lee `has_issues`: en el fork respondía «ninguno abierto» porque
    GitHub da la lista con solo los PR, no el 410 que suponía la prueba.
  - Al fusionar con CANARIO-PERIODICO: `reclamar` acepta `CANARIO` (el turno lo daba y `reclamar` lo rechazaba), y
    el paso 2 del sondeo es el `canario` de la línea base: una fuente rota la repara `CANARIO`, no se siembra.
- 2026-12-22 · Sesión fuera del loop (pedido del dueño: resolver los PR abiertos). Al juntar #6 y #9:
  - **`vecinas` sale 2 si no pudo actualizar las ramas** (#6). Falla: el fetch fallaba en silencio y respondía
    «ninguna rama reciente» con lo que tenía de antes.
  - **`cierre` rechaza un sondeo que dice que rindió sin novedad** (`sondeoSinNovedad`). Falla, vista al simular 30
    turnos con una fuente que nadie puede reparar: el sondeo que la volvía a ver rota contaba como `evidencia`, borraba
    las dos sin valor y el turno repetía CANARIO, CANARIO, META y SONDEO los 30; con la guarda gasta 6 y descansa.
- 2026-12-23 · META (iteración 15): **la alarma de `salud` pide pasar del hueco más largo ya visto** (`cadencia`).
  Falla: a las 16.9 h sin reclamo, tras una racha de turnos de una hora, `salud` daba «ALARMA: … revisa la tarea
  programada», aunque la rotación de la cuenta le da a mike un turno cada unas 16 h por su prioridad y el loop ya
  había vuelto de huecos de 15 h y de 10 días. Una alarma que suena con la tarea sana enseña a no leerla. El hueco
  tolerado tiene tope de 48 h (`ALARMA_TOPE_H`): sin él, el parón de 10 días del arranque la callaba 10 días (lo vio
  la revisión).
- 2026-12-24 · META (iteración 26): **el paso `negativas`** (`negativasCiegas`, `node tools/loop.mjs negativas`).
  Falla: traducir la interfaz deja pruebas del tipo «no está "Delete project"» que ya no pueden fallar, porque ese
  texto solo existe en español. La revisión halló siete en el loop 23 y seis en el 24, leyendo, y en `dev` quedaban 22
  más en `frontend/src` (se corrigen aquí). El paso cruza cada comprobación con el catálogo y con lo que la prueba
  importa. La primera versión miraba toda la web a la vez y hallaba cinco: la revisión mostró las que callaba.
- 2026-12-24 · META (iteración 37): **la puerta se corta si un paso de segundos sale rojo** (`temprano` y
  `cortaTemprano`). Falla: en los loops 33 y 34 dos puertas corrieron sus ocho minutos de suites después de que
  `negativas` y `frontera` ya habían salido rojas en el primer medio minuto, y cada una obligó a otra corrida entera.
  Los tempranos corren todos, para arreglarlos de una vez; la línea base no se corta. La puerta cortada es ROJA y no
  sella; `puerta.json` guarda en `cortadaEn` el paso en que paró.
- 2026-12-24 · ROJO (iteración 40): **`cierre` rechaza una entrada fuera de orden** (`fueraDeOrden`). Falla: las
  iteraciones 38 y 39 corrieron a la vez y la 39 cerró primero; la 38 escribió su entrada al final, después de la 39,
  y `dev` quedó roja (`loop-check`). La puerta no podía verlo, porque la entrada se escribe con la puerta ya verde.
- 2026-12-24 · META (iteración 48): **el paso `e2e-ingles`** (`e2eEnIngles`, `node tools/loop.mjs e2e-ingles`). Falla:
  la puerta no corre las e2e, y en los loops 19, 28 y 46 la revisión halló, leyendo, algunas que buscaban un texto en el
  idioma que la pantalla ya no mostraba. En `dev` quedaba una, `chat-management`,
  que se salta sin una clave de modelo (se corrige aquí). Probado sobre los commits de esos loops: ve dos textos del 19;
  no ve los del 46 (armados en una variable, simulados por la misma prueba o fuera del catálogo), ni, al revés, los del 28, que pedían el español de una pantalla todavía en
  inglés. La primera versión daba cinco avisos falsos: al correr las e2e se vio que «Close» y «Completed in…» siguen en
  inglés en `packages/ui`, y de ahí salió también un error de `textosSueltos`, que se comía las cadenas de un
  `export function` (afectaba a `negativas`).
- 2026-12-24 · META (iteración 60): **la corrida inicial de Stryker tiene 15 minutos y `check` cuida el margen**
  (`limiteStryker`). Falla: la primera puerta del loop 51 salió roja en `mutacion` porque esa corrida toma 4 min 46 s
  con la máquina libre y su límite de fábrica son 5; con cualquier otra cosa corriendo se pasa, y obliga a otra puerta
  entera. No relaja nada: el límite solo corta una corrida colgada, y el piso del puntaje y el tope del paso son los de
  antes.
- 2026-12-25 · META (iteración 71): **`cierre` pide la mutación dirigida** (`faltaMutacion`), en «Verificación» o en
  «Revisión». Falla: §5 del protocolo la exige, pero de las 69 entradas anteriores, seis que cambiaron el producto se
  cerraron sin contar una (33 a 36, 38 y 55), y nada lo notó. No es un trámite: varias revisiones hallaron mutaciones que
  ninguna prueba cazaba. Vale «Sin mutación: motivo»; un sondeo no la lleva. Rige desde la 71.
- 2026-12-25 · META (iteración 82): **`cierre` pide quién miró lo corregido** (`faltaLoCorregido`), en «Revisión». Falla:
  la revisión mira la primera versión, y su arreglo se fusionaba sin que la entrada dijera si alguien lo miró: más de
  cincuenta entradas corrigieron algo y casi ninguna lo dice. En la numeración de los contratos (CL-CIFRA), la segunda vuelta halló
  numeraciones que el arreglo de la primera rompía, y la tercera, texto que perdía el arreglo de la segunda. Vale que lo
  mire la sesión, si lo dice. Rige desde la 82.
- 2026-12-29 · META (iteración 93): **una fuente rota no se borra porque la última corrida no la alcanzó**
  (`fuentesRotas`). Falla: el turno leía solo la última entrada con canario, y una fuente que venía `cambió de forma`
  dejaba de pedir `CANARIO` si en la siguiente salía `no responde`, `bloqueada` o `error del servidor`, que no dicen
  nada de su forma. En los loops 83 a 88 las cinco fuentes salieron `no responde` seis entradas seguidas (la red de la
  sesión): una rota se habría borrado sin reparar. Ahora cada fuente que nombra el último canario se juzga por su último
  `ok`, `cambió de forma` o `sin resultados`; `sondeoSinNovedad` compara con esa misma regla.
