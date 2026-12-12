# Logo de Tuti (packages/ui/logo)

El logo de Julio, tal como aparece en todas sus pantallas de Stitch. Fue decidido el 12-12-2026 y queda provisional hasta que Julio lo revise (ver `docs/producto/revision-pendiente.md`).

- `mark.svg`: cuadro rojo (`primary` #B10806, esquinas de 8 px) con el escudo blanco con visto. El escudo es el ícono `verified_user` de Google Material Symbols, de uso libre (licencia Apache-2.0).
- `mark-mono.svg`: solo el escudo, en un color. Sirve para espacios pequeños y para el ícono monocromo de Android.
- `flag.svg`: la banderita boliviana que va junto al lema, con los colores exactos de Stitch.

El logo completo es el cuadro, luego **TUTI** en Space Grotesk, el lema "Tu tiendita de confianza" y la bandera. Las letras del logo dicen "TUTI" porque así está en Stitch. En cualquier otro texto se escribe "Tuti".

Dónde se usa:
- App: `apps/mobile/src/components/Logo.tsx` (`Logo` y `LogoMark`), y los íconos de `apps/mobile/assets/` (ícono, ícono adaptable de Android, pantalla de carga, favicon).
- Web: `frontend/src/components/TutiLogo.tsx`.
- Página de presentación: la cambia su propio trabajo.
