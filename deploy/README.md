# Enlace de vista previa (deploy)

Esta carpeta, junto con el `Dockerfile` de la raíz, pone Tuti en internet con un enlace que cualquiera del equipo puede abrir en el navegador para ver las pantallas y dar comentarios.

## Qué hay en el enlace

| Dirección | Qué muestra |
| --- | --- |
| `/` | La app (`apps/mobile/`) en su versión de navegador, con sus datos de prueba |
| `/conoce/` | La página de presentación (`apps/landing/`) |
| `/web/` | Las pantallas web anteriores (`frontend/`), con el servidor, para lo que la app aún no tiene |
| `/app/` | Dirección antigua: lleva a `/` |

## Qué hace

- Arma **un solo paquete** con las pantallas web (`frontend/`), el servidor (`services/api/`), la app del celular para navegador y la página de presentación. El servidor queda escondido dentro del paquete; las pantallas le hablan por la misma dirección (`/api/...`).
- `start.sh` enciende el servidor, las pantallas anteriores y `server.mjs`, la puerta de entrada que manda cada dirección a la parte correcta.
- Se publica en **Render**, plan gratuito.
- Cada vez que se fusiona un cambio en `main` y las revisiones automáticas pasan, `.github/workflows/deploy-preview.yml` le pide a Render que actualice el enlace. Si el secreto `RENDER_DEPLOY_HOOK_URL` aún no existe, ese paso se salta sin fallar, y el enlace se actualiza a mano en Render: **Manual Deploy → Deploy latest commit**.

## Lo que hay que saber

- **Primera visita lenta:** en el plan gratuito, si nadie abre el enlace por 15 minutos, Render lo apaga. La siguiente visita tarda cerca de un minuto en encender.
- **Los datos se reinician:** cada vez que el servicio se apaga o se actualiza, vuelve a los datos de prueba de `data/seed/`. Las compras que hagas en la vista previa no se guardan.
- **Solo datos de prueba:** nunca poner datos reales ni secretos aquí. La dirección secreta que usa GitHub para avisar a Render vive como secreto del repo (`RENDER_DEPLOY_HOOK_URL`), nunca en un archivo.
- Render dice que su plan gratuito no es para la versión final con usuarios reales. Antes de lanzar, el equipo decide dónde vivirá Tuti.

## Configuración inicial (una sola vez)

1. Crear una cuenta gratis en [render.com](https://render.com) (se puede entrar con GitHub).
2. **New → Web Service → Public Git Repository**, pegar `https://github.com/papichulo369963/tuti-marketplace`, rama `main`, plan **Free**. Render encuentra el `Dockerfile` solo. Crear el servicio.
3. En el servicio: **Settings → Deploy Hook**, copiar esa dirección.
4. En GitHub: **Settings → Secrets and variables → Actions → New repository secret**, nombre `RENDER_DEPLOY_HOOK_URL`, pegar la dirección.

El enlace queda en la parte de arriba del servicio en Render (termina en `.onrender.com`).

## Probarlo en tu computadora (opcional)

Con Docker instalado, desde la raíz del repo:

```
docker build -t tuti-preview .
docker run -p 10000:10000 tuti-preview
```

Abre http://localhost:10000.
