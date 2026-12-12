# Datos de prueba (data/seed)

`tuti_seed.json` tiene datos ficticios para correr y probar la app: 6 usuarios, 18 productos, 7 pedidos, chats, reclamos y notificaciones, ubicados en Santa Cruz.

El servidor los carga al iniciar. Mientras corre, guarda sus cambios en `data/runtime/tuti_state.json`, que Git ignora. Borra ese archivo (o llama a `POST /api/dev/reset`) para volver a empezar desde los datos de prueba.

Nunca pongas datos reales de usuarios aquí: este repo es público.
