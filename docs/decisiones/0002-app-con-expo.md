# 0002 · App instalable hecha con Expo

**Fecha:** 2026-12-12 · **Estado:** aprobada

## Decisión
Construir la app con Expo (React Native, TypeScript). Un solo código da la app de Android y la versión de navegador para el dominio. Android y navegador son las únicas plataformas por ahora; iPhone llega después desde el mismo código.

## Por qué
En Bolivia la gente instala apps en el celular en vez de navegar sitios web. El feed de productos que se desliza hacia arriba se siente más fluido como app nativa. El equipo ya escribe TypeScript y React en `frontend/`, así que las pantallas se pueden trasladar.

## Descartado
Envolver el sitio Next.js actual como app: se sentiría como una página web. Una app web aparte: el doble de trabajo.
