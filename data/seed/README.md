# Datos de prueba (data/seed)

`tuti_seed.json` tiene datos ficticios para correr y probar la app: personas y productos de ejemplo, ubicados en Santa Cruz. `products/` tiene sus dibujos. No hay pedidos de ejemplo: cada pedido lo crea alguien al comprar.

El servidor los carga al iniciar. Mientras corre, guarda sus cambios en `data/runtime/tuti_state.json`, que Git ignora. Borra ese archivo para volver a empezar desde los datos de prueba.

Nunca pongas datos reales de usuarios aquí: este repo es público.
