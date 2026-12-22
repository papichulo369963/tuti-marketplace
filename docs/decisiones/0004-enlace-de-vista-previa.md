# 0004 · Enlace de vista previa en Render

**Fecha:** 2026-12-12 · **Estado:** aprobada (Julio Cesar eligió Render el 2026-12-12)

> **Actualización 2026-12-21:** el paquete ya no lleva las pantallas web anteriores, los datos se guardan en una base de datos gratuita y el sitio se actualiza solo sin secretos en GitHub. Lo vigente está en [`deploy/`](../../deploy/).

## Decisión
Publicar las pantallas web y el servidor juntos, en un solo paquete (`Dockerfile`), en el plan gratuito de Render. Un enlace para todo el equipo, que se actualiza solo después de cada cambio aprobado en `main`.

## Por qué
- Las pantallas necesitan al servidor para mostrar productos y pedidos; Render puede correr los dos en un solo servicio gratuito, con un solo enlace.
- Costo cero: según la página de Render, el plan gratuito da 750 horas al mes (suficiente para un servicio todo el mes) y no pide tarjeta.
- No hace falta tocar la configuración del dueño del repo: basta un secreto del repo, que un colaborador puede crear según la documentación de GitHub.

## Lo que cuesta
- Si nadie lo usa por 15 minutos se apaga; la siguiente visita tarda cerca de un minuto.
- Los datos vuelven a los de prueba en cada reinicio.
- Render pide no usar el plan gratuito para la versión final. Esta es solo la vista previa del equipo.

## Descartado
- **Vercel (plan Hobby):** sirve para las pantallas pero no para nuestro servidor en Python con estado; habría que tener dos servicios y dos cuentas.
- **GitHub Pages:** solo sirve páginas fijas; no corre el servidor.

## Fuentes (consultadas el 2026-12-12)
- https://render.com/docs/free
- https://render.com/docs/faq
- https://render.com/docs/deploys
- https://render.com/hosting/docker
- https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets
