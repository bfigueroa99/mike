# Lecciones del loop

Una lección es una regla que salió de una falla vista. Formato (lo comprueba `node tools/loop.mjs check`):

```
- L-n · visto k · disparador → regla · evidencia
```

Vista por segunda vez, sube su contador y se promueve a una prueba o a una guarda de `tools/loop.mjs`: un aviso en
prosa no cambia la conducta de la sesión siguiente (`docs/loop/LOOP.md` §7).

## Lecciones

(todavía ninguna)

## Cambios del protocolo

Cada cambio de `docs/loop/LOOP.md`, de la skill o de `tools/loop.mjs` que hace META, con la falla que corrige.

- 2026-12-10 · El loop nace: protocolo, skill, `tools/loop.mjs` con sus pruebas, la puerta que replica
  `.github/workflows/ci.yml` (Actions no corre en el fork) y las copias de la guardia, la frontera y `esperar.mjs`
  de GraphBranch (`tools/VENDORIZADAS.md`). Armado con la guía `skills/crear-loop` de skillsf99.
