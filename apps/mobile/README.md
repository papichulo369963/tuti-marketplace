# App (apps/mobile)

La app instalable de Tuti, hecha con Expo (React Native, TypeScript). Un solo código para Android y navegador. iPhone más adelante. Ver la decisión [0002](../../docs/decisiones/0002-app-con-expo.md).

## Qué hace hoy
- **Cuenta**: crear cuenta y entrar con número de celular y PIN de 6 dígitos. Se puede mirar sin cuenta.
- **Descubrir y Buscar**: productos uno por uno a pantalla completa, o en lista con categorías, palabras y orden por precio.
- **Producto**: fotos, precio, cuánto pagas con Pago protegido, vendedor, guardar, reportar, chat y ofertas.
- **Comprar**: resumen, QR con el monto y 15 minutos para pagar. Mientras no haya banco conectado, el botón "Pagar con dinero de prueba" hace de banco, y la pantalla lo dice.
- **Pedido**: dónde está el dinero, chat con la otra persona, cancelar si el vendedor no entrega a tiempo, y el código de entrega después de revisar el producto.
- **Vender**: publicar con fotos, cambiar, pausar o eliminar, y escribir el código del comprador para cobrar.
- **Reclamos**: el comprador reclama con fotos, el vendedor responde, el equipo decide y se puede apelar una vez.
- **Tú**: mensajes, avisos, guardados, datos, calificaciones, ayuda e idioma (español o inglés).
- **Panel del equipo** en `/equipo`, solo en el navegador: reclamos, apelaciones, pedidos, anuncios, personas y registro de acciones.

## De dónde saca los datos
Siempre del servidor (`services/api`): en el sitio web, de la misma dirección; en Android, de `https://tuti-marketplace.onrender.com`. La variable `EXPO_PUBLIC_API_URL` permite usar otro servidor.

## Instalarla en Android (sin Play Store)
Cada cambio que llega a `main` arma el archivo `tuti.apk` y lo publica en [Releases](https://github.com/papichulo369963/tuti-marketplace/releases/latest). Se descarga en el celular, se abre y se acepta instalar apps de esta fuente. El archivo lo arma `.github/workflows/android-apk.yml`; la carpeta `android/` se genera en ese momento y nunca se guarda en el repo.

El nombre interno de la app para Android es `bo.tuti.app`. Se puede cambiar hasta que se suba a Google Play; después queda fijo.

## Cómo verla
Necesitas Node.js instalado. Desde esta carpeta:

```bash
npm install
npm run web        # se abre en el navegador
npm run android    # muestra un QR: escanéalo con la app Expo Go (Play Store)
```

Con el servidor: en otra ventana corre el servidor (ver `services/api/README.md`) y antes de `npm run web` pon `EXPO_PUBLIC_API_URL=http://127.0.0.1:8000`.

## Revisiones
```bash
npm run typecheck   # revisa los tipos
npm test            # montos en Bs, textos en los dos idiomas, palabras prohibidas
```

## Cómo está organizada
- `src/app/`: cada archivo es una pantalla (Expo Router). `(tabs)/` son las pestañas de abajo (en computadora se esconden y se usa la barra superior).
- `src/components/`: el kit visual de Tuti (botón, tarjeta, íconos Material Symbols, logo, dibujos con `<Art />`). Ver `docs/diseno/README.md`. La prueba `src/theme/kit.test.ts` impide colores y letras escritos a mano.
- `src/theme/`: colores, letras, espacios y movimiento, leídos de `packages/ui/tokens.json`. Nunca escribir un color dentro de una pantalla.
- `src/i18n/`: todos los textos de la app, en `es.ts` y `en.ts`.
- `src/data/`: todo lo que se le pide al servidor (`api.ts`) y cómo se muestra mientras carga o falla.
- `src/money/`: formato de bolivianos, igual que el servidor.
- `src/config/rules.ts`: las reglas del producto en un solo lugar (código de entrega de 4 dígitos, 3 intentos, 15 min de QR, 5 días para entregar, 72 h para reclamos y apelaciones, envío del vendedor apagado). El servidor tiene las mismas en `services/api/app/domain/rules.py`.
- `src/sell/`: revisión de un anuncio nuevo antes de publicarlo (mismas reglas que el servidor).
- `src/session/`: tu cuenta en este teléfono (bienvenida vista, sesión y avisos sin leer).
- `src/team/`: el panel del equipo. Es el único lugar que puede nombrar a Solana.
- `src/layout/`: cuándo la pantalla es ancha (computadora, desde 900 px). Ahí la barra superior (`components/TopBar.tsx`) reemplaza las pestañas. Ver `docs/diseno/pantalla-ancha.md`.

## Reglas
- La app nunca menciona cripto ni nada técnico del pago: solo "Pago protegido" y bolivianos. Una prueba lo revisa.
- El nombre se escribe **Tuti**.
