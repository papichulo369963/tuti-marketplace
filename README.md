<div align="center">

<img src="packages/ui/illustrations/logo/llama.svg" alt="Tuti" width="120">

# Tuti

**Tu tiendita de confianza.** Compra y venta entre personas en Bolivia, con el dinero protegido hasta que el producto llega.

**[Abrir Tuti](https://tuti-marketplace.onrender.com/app/)** · [Conoce Tuti](https://tuti-marketplace.onrender.com/conoce/) · [Descargar para Android](https://github.com/papichulo369963/tuti-marketplace/releases)

[Tablero de tareas](docs/tablero.md) · [Bitácora](docs/BITACORA.md) · [Diseño](docs/diseno/) · [Decisiones](docs/decisiones/) · [Cómo trabajamos](docs/como-trabajamos.md)

</div>

## Por qué Tuti

Comprar a un desconocido en Bolivia hoy es un acto de fe: o pagas antes y esperas que el vendedor cumpla, o el vendedor entrega y espera que le pagues. Tuti se pone en medio. El comprador paga con QR, Tuti guarda el dinero, y el vendedor cobra cuando el comprador confirma que recibió lo que compró. Si algo sale mal, cualquiera de los dos presenta un reclamo y el equipo de Tuti decide.

Para el usuario es así de simple: paga en bolivianos, recibe el producto, el vendedor cobra en bolivianos.

## Cómo funciona el Pago protegido

<table>
<tr>
<td align="center" width="33%"><img src="packages/ui/illustrations/pago-con-qr.svg" width="140" alt=""><br><b>1. Pagas con QR</b><br>Escaneas el QR desde la app de tu banco.</td>
<td align="center" width="33%"><img src="packages/ui/illustrations/pago-protegido.svg" width="140" alt=""><br><b>2. Tuti guarda el dinero</b><br>El dinero queda retenido; el vendedor todavía no cobra.</td>
<td align="center" width="33%"><b>3. Confirmas y el vendedor cobra</b><br>Cuando tienes el producto y es como se describió, liberas el pago. Si no, abres un reclamo.</td>
</tr>
</table>

## Funciones

**Para comprar**
- **Descubrir**: desliza hacia arriba para ver el siguiente producto, uno por pantalla.
- **Catálogo**: busca y filtra por categoría, precio y zona.
- **Guardados** y alertas de precio.
- **Chat con el vendedor**, con ofertas y contraofertas. Antes de pagar, el chat bloquea teléfonos, enlaces y correos para que la compra quede protegida.
- **Pedidos**: el estado de cada compra, paso a paso.
- **Reclamos**: si el producto no llega o no es como se describió.

**Para vender**
- **Publicar** un producto con fotos y precio.
- **Billetera**: lo retenido, lo que está en reclamo y lo transferido a tu banco, en bolivianos.
- **Perfil de confianza**: verificación de identidad y reputación.

**Para el equipo**
- **Panel de reclamos**: el equipo revisa cada caso y decide liberar el pago, devolverlo o hacer un reembolso parcial.

Idiomas: español (por defecto) e inglés. Plataformas: Android y navegador.

## Estado actual

Tuti se construye por etapas: **primero funciona con datos de prueba, después con datos reales.**

| Pieza | Hoy | Después |
| --- | --- | --- |
| App ([`apps/mobile/`](apps/mobile/)) | Descubrir, producto, comprar, pagar con QR, pedido, confirmar recepción, pedidos y ajustes de idioma. Funciona en Android y en el navegador | El resto de las pantallas: vender, chat, reclamos, perfil |
| Pantallas web ([`frontend/`](frontend/)) | Las 23 pantallas de la primera versión, como referencia | Se quitan cuando la app tenga todas |
| Datos | Usuarios y productos ficticios ([`data/seed/`](data/seed/)); las compras de prueba se borran al reiniciar | Base de datos real |
| Ingreso | Simulado | Código por SMS al teléfono |
| Pago protegido | Simulado: un botón de prueba hace de banco | Pago real con QR bancario y retención real del dinero |
| Publicación | Enlace de vista previa y `tuti.apk` para instalar directo en Android | Google Play y dominio propio |

El avance de cada etapa está en el [tablero de tareas](docs/tablero.md).

## Pruébalo

**Sin instalar nada:** abre [tuti-marketplace.onrender.com/app](https://tuti-marketplace.onrender.com/app/) en el celular o la computadora. Si nadie lo abrió en los últimos 15 minutos, tarda cerca de un minuto en encender. Más detalles en [`deploy/`](deploy/).

**En Android:** descarga `tuti.apk` desde [Releases](https://github.com/papichulo369963/tuti-marketplace/releases), ábrelo y acepta instalar apps de esta fuente.

### En tu computadora


Necesitas [Python 3.12](https://www.python.org/downloads/) y [Node.js LTS](https://nodejs.org/). Guarda el código fuera de Google Drive, por ejemplo en `C:\dev\tuti`.

```powershell
git clone https://github.com/papichulo369963/tuti-marketplace C:\dev\tuti
cd C:\dev\tuti
```

**1. El servidor** (en una ventana de PowerShell):

```powershell
cd services\api
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

**2. Las pantallas** (en otra ventana):

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Abre <http://localhost:3000>. El panel del equipo está en <http://localhost:3000/admin>.

<details>
<summary><b>Correr las pruebas automáticas</b></summary>

```powershell
cd services\api
.\.venv\Scripts\python.exe -m pytest -v
```

Las mismas pruebas, más el armado de las pantallas y un escaneo de secretos, corren solas en cada pull request.

</details>

## Cómo está organizado

```mermaid
flowchart LR
    U[Usuario] --> A[App<br/>Android y navegador]
    A --> S[Servidor<br/>pedidos, pagos, reclamos]
    S --> D[(Datos)]
    S --> C[Pago protegido<br/>retención del dinero]
    E[Equipo de Tuti] --> S
```

La app solo muestra; el servidor decide todo lo que tiene que ver con dinero.

| Carpeta | Qué es |
| --- | --- |
| [`apps/mobile/`](apps/mobile/) | La app (Android y navegador) |
| [`apps/landing/`](apps/landing/) | La página de presentación |
| [`apps/landing/`](apps/landing/) | La página de presentación de Tuti |
| [`frontend/`](frontend/) | Primera versión web de las pantallas, como referencia |
| [`services/api/`](services/api/) | El servidor: comisiones, pedidos, reclamos, billetera, chat |
| [`chain/escrow/`](chain/escrow/) | La retención del dinero del Pago protegido |
| [`packages/ui/`](packages/ui/) | Colores, botones e ilustraciones compartidas |
| [`tools/`](tools/) | Herramientas del equipo, como el generador de ilustraciones |
| [`data/seed/`](data/seed/) | Datos ficticios para probar |
| [`deploy/`](deploy/) | El enlace de vista previa en internet |
| [`deploy/`](deploy/) | Publica el enlace de vista previa en internet |
| [`docs/`](docs/) | Producto, diseño, decisiones y bitácora |

Cada carpeta tiene un README que explica qué hace.

## Colaborar

1. Elige o crea una tarea en el [tablero](docs/tablero.md).
2. Trabaja en una rama propia y abre un pull request con la plantilla.
3. Cuando las revisiones automáticas pasan, se fusiona y se anota en la [bitácora](docs/BITACORA.md).

Detalles en [cómo trabajamos](docs/como-trabajamos.md).

## Seguridad

Este repositorio es público. No subas contraseñas, llaves, archivos `.env` ni datos reales de personas. La configuración local va en `.env` (copia `.env.example`), que Git ignora.
