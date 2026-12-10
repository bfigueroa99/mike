# Veredictos

Una rama `loop/N` vencida con commits, sin entrada en la bitácora, es una varada: antes de cualquier tarea nueva
recibe un veredicto aquí (`docs/loop/LOOP.md` §3). Lo juzgado no se reevalúa, salvo que su punta se mueva. Formato (lo
comprueba `node tools/loop.mjs check`):

```
- loop/N · RECUPERADO|MUERTO · <sha de la punta> · AAAA-MM-DD · motivo
```

## Veredictos
