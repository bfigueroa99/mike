# Bitácora de avances

Qué ha avanzado en este fork de mike, para leer de corrido. El detalle de cada iteración del loop está en `docs/loop/BITACORA.md`. La entrada nueva va arriba.

## 2026-12-28 · Revisión general

**En qué va:** mike es una plataforma de trabajo jurídico con asistente, creada por otro equipo. Este fork, abierto el 5 de diciembre, la adapta a Chile: responde según el derecho chileno, consulta fuentes oficiales y se lee en español. Ese trabajo está fusionado en `dev`, la lista de tareas quedó vacía y casi todo falta pasarlo a `main`.

Todo lo que sigue se hizo en este fork, salvo donde dice «proyecto original».

### Avances desde el 14 de diciembre

- 2026-12-21: cada iteración consulta las fuentes legales chilenas reales y avisa si alguna cambió de forma o no responde (#8).
- 2026-12-22: volvieron las pruebas que miden si los controles de seguridad están bien cubiertos (#11), y corren solas cuando se toca ese código (#16).
- 2026-12-22: quedó el plan para llevar la interfaz completa al español (#19).
- 2026-12-22 y 23: el asistente (#20 a #23), los proyectos, la biblioteca, los visores de documentos y las revisiones tabulares se leen en español (#27 a #35).
- 2026-12-24: también los flujos de trabajo, los manuales, los ajustes, el ingreso y las organizaciones (#36 y #38 a #45).
- 2026-12-24: los errores y lo que responde el servidor se muestran en español (#47 a #57). Los números y tamaños siguen el uso de Chile (#58), y los archivos exportados salen en español (#60).
- 2026-12-24: buscar un proyecto por el nombre en español de su área lo encuentra (#62).
- 2026-12-24: la app de escritorio (#65) y el complemento de Word (#66 a #72) también están en español. Una prueba falla si queda un texto sin traducir (#63 y #74).
- 2026-12-25: el asistente lee el artículo exacto que se le pide (#76), encuentra una ley por su número (#77) y abre un fallo del Tribunal Constitucional con el rol tal como se cita (#78).
- 2026-12-25: si una fuente falla, lo dice, en vez de afirmar que la ley no existe (#83). De un caso tributario lee la sentencia y no su notificación (#84).
- 2026-12-25: avisa cuando un artículo está derogado (#86) y busca decretos por número y año (#88 y #99).
- 2026-12-25: las revisiones tabulares copian los montos como los escribe el contrato (#95), y Word no numera dos veces las cláusulas (#98).
- 2026-12-28: un fallo del Tribunal Constitucional ya no se cita con un año que su encabezado no da (#100, #101 y #103).

### En `dev`, todavía sin pasar a `main`

`dev` lleva 488 commits que no están en `main`. La última vez que se pasó fue el 10 de diciembre (#4). Falta pasar toda la interfaz en español, las mejoras a las fuentes chilenas y las pruebas nuevas.

### Trabado o a la espera de una decisión

- Pasar `dev` a `main` es decisión del dueño.
- El formulario de soporte no envía nada, porque el servidor no tiene la ruta `/api/support`. Hay que decidir si se crea o si queda solo el enlace de correo.
- El 28 de diciembre no respondió la Biblioteca del Congreso y Ley Chile quedó bloqueada desde donde corre el loop. El 27 respondían las dos. Las otras tres fuentes respondieron bien.

### Lo que sigue

- No queda ninguna tarea abierta en `docs/loop/BACKLOG.md`. El loop revisa el estado de todo y propone las siguientes.
- La propuesta más reciente es cubrir otras formas de escribir la fecha junto al rol de un fallo, como «-24 - julio 2024».

No se pudo comprobar cuánto ha cambiado el proyecto original desde la última puesta al día, del 10 de diciembre.

## Hitos anteriores

- 2026-12-11: comprobación automática de las fuentes legales chilenas (#5).
- 2026-12-10: primer paso a `main` de este fork (#4), después de armar el loop (#2).
- 2026-12-10: puesta al día con 25 commits del proyecto original (#3).
- 2026-12-06: soporte para Chile (#1). Incluye contexto legal, respuestas en español, modelos de contrato y consulta de leyes, del Tribunal Constitucional y de los tribunales tributarios y ambientales.
- 2026-12-05: se crea el fork. La historia anterior, desde el 29 de abril, es del proyecto original.
