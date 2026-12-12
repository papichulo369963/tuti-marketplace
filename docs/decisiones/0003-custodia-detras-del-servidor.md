# 0003 · La custodia en Solana queda detrás del servidor

**Fecha:** 2026-12-12 · **Estado:** aprobada

## Decisión
Un programa de Solana retiene, libera, reembolsa y divide los pagos. Solo el servidor habla con él y firma por los usuarios con billeteras que ellos nunca ven. La app nunca muestra una billetera, un token ni una transacción.

## Por qué
Los usuarios no deben saber que Tuti usa cripto: pagan con QR en bolivianos y reciben el producto. `services/api/app/domain/settlement.py` ya es el único lugar donde esto se conecta.

## Descartado
Que los usuarios tengan sus propias billeteras cripto: expone la cripto.

## Pendiente
Cómo los bolivianos se convierten en valor en Solana y de vuelta (socio, moneda, legalidad) aún no está decidido. Mientras tanto, el servidor mantiene la custodia simulada y el programa de Solana corre solo en la red de prueba (devnet).
