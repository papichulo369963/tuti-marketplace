# Tablero de tareas

Todas las tareas de Tuti están en **[Issues de GitHub](https://github.com/papichulo369963/tuti-marketplace/issues)**. Esta página explica cómo leerlas.

## Ver el tablero
- **Todo lo pendiente:** [Issues abiertos](https://github.com/papichulo369963/tuti-marketplace/issues)
- **Por etapa:** [Hitos](https://github.com/papichulo369963/tuti-marketplace/milestones)
- **Lo que espera a Julio Cesar:** [necesita a Julio](https://github.com/papichulo369963/tuti-marketplace/issues?q=is%3Aopen+label%3A%22necesita+a+Julio%22)
- **Bloqueado:** [bloqueado](https://github.com/papichulo369963/tuti-marketplace/issues?q=is%3Aopen+label%3Abloqueado)
- **En revisión:** [en revisión](https://github.com/papichulo369963/tuti-marketplace/issues?q=is%3Aopen+label%3A%22en+revisi%C3%B3n%22)

## Columnas
Las columnas se leen con etiquetas:

| Columna | Cómo se ve |
| --- | --- |
| Por hacer | Issue abierto, sin `en progreso` ni `en revisión` |
| En progreso | Etiqueta `en progreso` |
| En revisión | Etiqueta `en revisión` (tiene un pull request abierto) |
| Hecho | Issue cerrado |

Además: `bloqueado` (no puede avanzar) y `necesita a Julio` (espera una respuesta o revisión de Julio Cesar).

## Hitos (las etapas, en orden)
Cada hito es un tramo del recorrido del usuario ([pizarra del recorrido](https://claude.ai/artifact/DYpf2MQcbvg9dAzNAwTTU4)).

| Hito | Qué cubre |
| --- | --- |
| 0. Base del equipo | Repo, tablero, revisión diaria, sistema visual |
| 1. Tuti estático: app y web con datos de prueba | **Va primero.** La app con datos de prueba incluidos, sin servidor ni servicios pagados; instalar en Android sin Play Store; un link para verla en el navegador |
| 2. Explorar | Abrir Tuti, entrar con el teléfono, mirar productos |
| 3. Comprar y pagar con QR | Entrega, total en Bs, pago con QR (simulado en la versión estática) |
| 4. Pago protegido y entrega | Dinero retenido, producto en mano, dinero liberado; reclamos |
| 5. Vender | Verificar identidad, publicar, vender, cobrar |
| 6. Datos reales y publicación | Después de la versión estática: base de datos, SMS reales, fotos en la nube, cobro QR real, Pago protegido real, consulta legal, Google Play y dominio |
| Más adelante | No entra en el lanzamiento: envíos con Yango u otros, puntos de entrega, link para TikTok Live, anuncios destacados, iPhone |

Orden decidido por Julio Cesar (12 dic): primero Tuti estático, para verlo y revisarlo; después la versión con datos reales.

## Áreas
`área: app`, `área: servidor`, `área: custodia`, `área: visual`, `área: producto`, `área: equipo`. Una tarea puede tener más de una.

## Cómo mover una tarea
1. Al empezar: asígnate el issue y ponle `en progreso`.
2. Al abrir el pull request: escribe `Cierra #número` en la descripción, cambia a `en revisión`.
3. Al fusionar: el issue se cierra solo (Hecho) y se agrega una línea en [`BITACORA.md`](BITACORA.md).

## Revisión diaria
Claude arma la lista diaria con este tablero: lo cerrado ese día, lo que está `en revisión`, lo `bloqueado` y lo que `necesita a Julio`, más las siguientes tareas propuestas.

## ¿Y un tablero con columnas (GitHub Project)?
Claude no puede crear un GitHub Project desde su acceso (GitHub no permite esa operación desde aquí). Cualquier persona del equipo puede crear uno en el navegador y agregar estos issues; las etiquetas y los hitos siguen sirviendo igual.
