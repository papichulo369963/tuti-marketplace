# Página de presentación (apps/landing)

La página que presenta Tuti a quien todavía no la conoce: qué es, cómo funciona el Pago protegido, y dónde probarla. Español por defecto, con un botón para cambiar a inglés.

Está hecha a propósito sin herramientas extra: HTML, CSS, un poco de JavaScript y las ilustraciones SVG del equipo. Así es liviana, carga rápido en celulares económicos y cualquiera del equipo puede leerla.

## Secciones

1. **Inicio**: la promesa de Tuti y la guía saludando.
2. **Cómo funciona**: los 4 pasos del Pago protegido, cada uno con su ilustración.
3. **Qué hay en Tuti**: Descubrir, Catálogo, Pago protegido, Reclamos, bolivianos, idioma.
4. **Pruébalo aquí**: la app con datos de ejemplo dentro de un celular dibujado. Si la app todavía no está en línea, dice "La vista en vivo llega pronto".
5. **Descargar**: navegador, Android (pronto), iPhone (más adelante).
6. **Pie de página**: el lema y el enlace al código.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `src/index.html` | La página, con todos los textos en español. |
| `src/i18n.js` | Los mismos textos en inglés. |
| `src/styles.css` | El diseño. Solo usa colores y tamaños de `tokens.css`. |
| `src/main.js` | Cambiar idioma, el celular de "Pruébalo aquí" y las entradas animadas. |
| `src/config.js` | Dónde está la app en línea y qué pantallas mostrar. |

`tokens.css` y la carpeta `assets/` no se escriben a mano: los arma [`tools/landing/build.py`](../../tools/landing/README.md) desde `packages/ui/`.

## Verla en tu computadora

```
python tools/landing/build.py
python -m http.server 8000 -d apps/landing/dist
```

Luego abre http://localhost:8000.

## Reglas

- Nada de promesas que no existen todavía: sin insignias de tiendas, sin cifras, opiniones ni socios inventados.
- Ninguna palabra de cripto (lo revisa `tools/landing/tests`).
- Animaciones: entran rápido y una sola vez, según la [revisión de animaciones](../../docs/diseno/revision-animaciones.md).

## Decisiones provisionales (a confirmar por Julio Cesar)

- La página habla a compradores y vendedores de Bolivia.
- El botón principal es "Pruébalo en el navegador".
- No muestra la comisión (el modelo de negocio se define después).
- No muestra contacto todavía.
