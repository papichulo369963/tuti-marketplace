# Cómo trabajamos

Tres personas (Julio Cesar, Pedro, Aaron) y Claude trabajan en este mismo repo. Cuatro reglas evitan que nos pisemos.

## 1. Cada tarea es un Issue de GitHub
- Ábrelo en **Issues → New issue → Tarea**. Llena qué, por qué y "terminado cuando".
- Cada issue tiene un solo responsable.
- Las columnas **Por hacer, En progreso, En revisión, Hecho** se leen con etiquetas e hitos. Cómo leer el tablero: [`tablero.md`](tablero.md).

## 2. Nadie edita `main` directamente
1. Crea una rama para la tarea (por ejemplo `feat/feed-scroll` o `fix/checkout-total`).
2. Trabaja ahí.
3. Abre un pull request (una solicitud para fusionar). La plantilla pregunta qué cambió, por qué y cómo revisarlo.
4. Las revisiones automáticas deben pasar (pruebas del servidor, build web, escaneo de secretos).
5. Otra persona lo revisa y aprueba. Luego se fusiona.

El trabajo de Claude llega de la misma forma, así que lo revisas como el de cualquiera.

## 3. La bitácora
Cuando se fusiona un pull request, agrega una línea arriba en [`BITACORA.md`](BITACORA.md): fecha, quién, qué cambió, enlace.

## 4. Revisión diaria
Cada día Claude publica una lista corta: qué se terminó, qué necesita revisión, qué está bloqueado y las siguientes tareas que propone. Julio Cesar aprueba, rechaza o reordena.

## Repo público
Cualquiera puede leer este repo. Nunca subas contraseñas, llaves, archivos `.env` ni datos reales de usuarios.
