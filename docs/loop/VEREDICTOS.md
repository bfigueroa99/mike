# Veredictos

Una rama `loop/N` vencida con commits, sin entrada en la bitácora, es una varada: antes de cualquier tarea nueva
recibe un veredicto aquí (`docs/loop/LOOP.md` §3). Lo juzgado no se reevalúa, salvo que su punta se mueva. Formato (lo
comprueba `node tools/loop.mjs check`):

```
- loop/N · RECUPERADO|MUERTO · <sha de la punta> · AAAA-MM-DD · motivo
```

## Veredictos
- loop/53 · RECUPERADO · 516f078 · 2026-12-24 · frenó UI-ES-K1 a K6 porque las imágenes Docker no construían en la nube; sí construyen, y el loop 55 termina la K1
