# Transacciones & Concurrencia: INSTELEC Dotación & EPP

## 🎯 Propósito

Manejo de transacciones, locks, race conditions.

---

## 🔒 Transacción Entrega

```javascript
await prisma.$transaction(async (tx) => {
  // 1. Lock: SELECT ... FOR UPDATE
  const inventario = await tx.inventario.findUnique({
    where: { bodega_id_elemento_id: {...} }
  }, { lock: true });
  
  // 2. Validar stock
  if (inventario.stock_disponible < cantidad) {
    throw new Error('Stock insuficiente');
  }
  
  // 3. Decrementar
  await tx.inventario.update({
    where: {...},
    data: { stock_disponible: { decrement: cantidad } }
  });
  
  // 4. Registrar
  await tx.entrega.create({...});
  
  // 5. Movimiento
  await tx.movimientos_inventario.create({...});
}, {
  timeout: 5000,
  isolationLevel: 'READ_COMMITTED'
});
```

**Aislamiento:** READ_COMMITTED (previene dirty reads)

---

## 🚫 Race Conditions Evitadas

✅ Stock vuelve a decrementarse entre validar y actualizar
✅ Dos entregas usan mismo elemento

**Solución:** LOCK + Transacción atómica

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
