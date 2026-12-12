# Revisión de animaciones

Ninguna animación se muestra ni se fusiona sin pasar esta lista. Primero se revisa con las pruebas automáticas, después se miran los cuadros uno por uno.

## Cómo revisar

```
python tools/illustrations/generate.py
python -m pytest tools/illustrations/tests          # reglas automáticas (abajo, marcadas con *)
node tools/illustrations/review/frames.js           # una tira de cuadros cada 60 ms por dibujo
```

Las tiras quedan en `tools/illustrations/review/out/`. Se adjuntan al pull request.

## La sensación: rápida y con golpe

Tuti es rápida: te protege del fraude y resuelve por ti. Las animaciones también: entran con golpe, rebotan apenas y se quedan quietas. Nada lento, nada que se repita sin fin.

## Lista

**Tiempo**

1. \* Cada paso dura 480 ms o menos (la mayoría entre 180 y 280 ms).
2. \* La secuencia completa termina en 700 ms o menos.
3. \* Se reproduce **una vez** al aparecer y se queda en el último cuadro. Sin bucles.
4. \* Curva rápida al inicio (`motion.snap` de `tokens.json`). Nunca `ease-in`.

**Piezas conectadas**

5. Todo lo que está unido se mueve junto: la manga con el brazo, la tapa con la caja, la sombra con el objeto. Revisar cada cuadro de la tira: no puede haber huecos ni piezas flotando.
6. Los giros nacen en una articulación real (hombro, codo, bisagra), dentro de la pieza que cubre esa unión.
7. La ropa y el cuerpo no se separan en ningún cuadro, ni en el giro más grande.

**Forma**

8. \* Solo se mueve posición, escala, giro y transparencia. Nunca colores, anchos ni el acomodo de la pantalla.
9. \* Nada nace de tamaño cero: empieza entre 40% y 97% de su tamaño.
10. El último cuadro es idéntico al dibujo quieto.

**Accesibilidad**

11. \* Con "reducir movimiento" no se mueve nada: el dibujo solo aparece con un desvanecido de 150 ms.
12. \* Cada archivo tiene título y descripción en español.

**Tamaño real**

13. Mirarla en el tamaño del celular (unos 160 px de ancho). Si un detalle no se entiende a ese tamaño, se quita.

## Por qué así (TOOLSET y Stitch)

La guía `animate` del TOOLSET pide animaciones cortas (menos de 300 ms en pantallas), curvas que arrancan rápido, nada desde cero y respetar "reducir movimiento". Julio pidió además que se sientan rápidas y agresivas, no tranquilas. Las dos cosas encajan: pasos cortos con un pequeño rebote, una sola vez. El rebote, que la guía reserva para momentos especiales, se usa solo en ilustraciones (bienvenida, pago recibido, éxito), nunca en botones ni menús.
