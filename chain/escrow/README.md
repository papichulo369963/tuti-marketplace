# Programa de custodia (chain/escrow)

El programa de Solana que retiene el pago del comprador y luego lo libera al vendedor, lo reembolsa al comprador o lo divide después de un reclamo.

**Estado:** sin empezar. Hoy el servidor lo simula en `services/api/app/domain/settlement.py`. Correrá en la red de prueba de Solana (devnet) hasta que se resuelvan las preguntas de pago. Ver la decisión [0003](../../docs/decisiones/0003-custodia-detras-del-servidor.md).

Solo el servidor habla con este programa. Nada de aquí se muestra nunca a los usuarios.
