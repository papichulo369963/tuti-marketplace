# Página de presentación (apps/landing)

La página que presenta Tuti a quien todavía no la conoce: qué es, cómo funciona el Pago protegido, y dónde probarla. Español por defecto, con un botón para cambiar a inglés.

Está hecha a propósito sin herramientas extra: HTML, CSS, un poco de JavaScript y las ilustraciones SVG del equipo. Así es liviana, carga rápido en celulares económicos y cualquiera del equipo puede leerla.

## Secciones

Sigue el orden de la página de openGym: primero la promesa con una pantalla real de la app, después lo que gana cada persona, y al final cómo conseguirla.

1. **Inicio**: la promesa de Tuti, el botón "Abrir Tuti" y la pantalla Descubrir.
2. **Para ti**: qué gana quien compra y qué gana quien vende.
3. **Cómo funciona**: los 4 pasos del Pago protegido, con los estados que se ven en la app.
4. **Pantallas**: capturas reales de la app (Descubrir, Producto, Resumen, Pedidos).
5. **Preguntas**: las dudas más comunes.
6. **Descargar**: en el navegador (ya) y la app para Android (pronto).
7. **Pie de página**: el lema y el enlace al código.

"Abrir Tuti" lleva a la app en el navegador (`/app/` en el mismo enlace; se cambia en `src/config.js`).

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `src/index.html` | La página, con todos los textos en español. |
| `src/i18n.js` | Los mismos textos en inglés. |
| `src/styles.css` | El diseño. Solo usa colores y tamaños de `tokens.css`. |
| `src/main.js` | Cambiar idioma, los botones "Abrir Tuti" y la entrada de las secciones. |
| `src/assets/screens/` | Capturas reales de la app en WebP. Se rehacen con `tools/landing/screenshots.js`. |
| `src/config.js` | A dónde lleva el botón "Abrir Tuti". |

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
- El botón principal es "Abrir Tuti" y abre la app en el navegador.
- No muestra la comisión (el modelo de negocio se define después).
- No muestra contacto todavía.
