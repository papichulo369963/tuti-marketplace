# 0001 · Un solo repo, carpetas separadas por función

**Fecha:** 2026-12-12 · **Estado:** aprobada

## Decisión
Todo en un solo repo, con una carpeta por función: `apps/mobile` (app), `services/api` (servidor), `chain/escrow` (programa de Solana), `packages/ui` (elementos visuales compartidos), `data/seed` (datos de prueba), `docs` (páginas para personas).

## Por qué
Alguien nuevo encuentra cualquier pieza por el nombre de su carpeta, y tres personas pueden trabajar en carpetas distintas sin conflictos.

## Descartado
Varios repos: más difícil mantenerlos sincronizados para un equipo de tres.
