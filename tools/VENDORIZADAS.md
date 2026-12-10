# Copias vendorizadas

Estas herramientas son comunes a los loops del dueño y viven en GraphBranch: aquí van copiadas tal cual, sin
editar. Un arreglo se hace en su origen y vuelve copiado entero, con su sha256 nuevo en esta tabla
(`docs/loop/LOOP.md` §9). Lo propio de mike va en sus archivos de configuración, que no son copias.

- **Origen**: `bfigueroa99/GraphBranch`, rama `dev`, commit `35a648db6c617d02c60fc2da789a74adaa07005e`
  (2026-12-09).
- **Licencia**: MIT, © Benjamin Figueroa Guzman (la misma cuenta que mike).

| Archivo | Origen en GraphBranch | sha256 | Para qué |
|---|---|---|---|
| `.claude/hooks/guardia.py` | `.claude/hooks/guardia.py` | `73092e7f2f3b05652506876220593d33834e70bf39ad7421bc551578800a8acf` | hook PreToolUse: frena el push forzado, el push a `main` y a las ramas de `.claude/hooks/guardia.json`, y saltarse los hooks de git (`--probar` corre sus casos) |
| `tools/frontera.py` | `tools/frontera.py` | `aca32c440667d366498c28923043344dcc4e6d70479cdd00c43c1378de0bc690` | juzga el diff contra `origin/dev`: pruebas borradas o saltadas, supresiones, archivos protegidos y trinquetes, con `tools/frontera.json` |
| `tools/esperar.mjs` | `tools/esperar.mjs` | `d5e42ab1e6abbff80af3026bc3214b14d3f8c9a4d52c357f733de779e7e2a950` | corre un comando largo desprendido y lo espera en primer plano, de a tramos de una llamada de shell |
| `tools/esperar.test.mjs` | `tools/esperar.test.mjs` | `fac49f585e04984b758c6fde2cea885d6ea865c0a9313751c8d15a079f1ff893` | sus pruebas; corren en el paso `loop-pruebas` de la puerta |

Los textos de esas copias nombran GraphBranch (sus pendientes, `npm run check`, el directorio de estado
`graphbranch-esperar`): es su historia, y no cambia lo que hacen aquí.

Comprobar que siguen intactas:

```sh
sha256sum .claude/hooks/guardia.py tools/frontera.py tools/esperar.mjs tools/esperar.test.mjs
```
