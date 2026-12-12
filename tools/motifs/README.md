# Generador de motivos bolivianos (tools/motifs)

Crea los motivos que acompañan a los dibujos de Julio: franjas, separadores y pequeñas figuras tejidas. Cada motivo sale de un tejido boliviano real, y su fuente está anotada en `motifs.py`.

**Cómo funciona:** cada motivo es una cuadrícula de letras, y cada letra es un color de `packages/ui/tokens.json`. Por ejemplo, `R` es rojo, `Y` amarillo y `G` verde. Así se tejen los aguayos: cuadrito por cuadrito, con bordes en escalón. El script convierte cada cuadrícula en un SVG liviano.

```bash
python tools/motifs/build_motifs.py          # escribe packages/ui/motifs/*.svg
python -m pytest tools/motifs/tests   # revisa colores, simetría y que los SVG estén al día
```

Para agregar un motivo, dibuja su cuadrícula en `motifs.py`, anota de dónde viene y súmalo a `ALL`.

| Archivo | Qué hace |
| --- | --- |
| `colors.py` | Traduce cada letra a un color de los tokens. |
| `weave.py` | Convierte una cuadrícula en SVG. |
| `motifs.py` | Las cuadrículas, con sus referencias. |
| `build_motifs.py` | Escribe los SVG. |
