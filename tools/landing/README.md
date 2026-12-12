# Armado de la página de presentación (tools/landing)

`build.py` arma la página de [`apps/landing/`](../../apps/landing/README.md) en `apps/landing/dist/`:

1. Copia los archivos de `apps/landing/src/`.
2. Copia las ilustraciones que usa desde `packages/ui/illustrations/`.
3. Escribe `tokens.css` con los colores, espacios y letras de `packages/ui/tokens.json`.

```
python tools/landing/build.py
python -m pytest tools/landing/tests
```

Las pruebas revisan que la página no use palabras prohibidas para los usuarios (cripto, blockchain, etc.), que cada texto tenga su versión en inglés y que los estilos no escriban colores a mano.
