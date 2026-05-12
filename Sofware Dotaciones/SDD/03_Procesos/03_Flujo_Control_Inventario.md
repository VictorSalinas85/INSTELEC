# Flujo: Control de Inventario: INSTELEC Dotación & EPP

## 🎯 Propósito

Proceso de gestión y control del inventario central.

---

## 📊 Actividades Principales

### 1. INGRESO DE STOCK (Compra/Compra)

```
Recibir orden de compra
  ├─ Crear recepto
  ├─ Validar cantidades
  ├─ Crear elemento (si nuevo)
  ├─ Incrementar stock
  ├─ Registrar movimiento
  └─ Actualizar alertas
```

### 2. CONSULTA DE STOCK EN TIEMPO REAL

```
Usuario → API: /inventario/bodega/{bodegaId}/elemento/{elementoId}
  ├─ Query BD
  ├─ Retornar: disponible, en-tránsito, retirado
  ├─ Calcular stock mínimo
  ├─ Validar alertas
  └─ Respuesta en <200ms
```

### 3. VALIDACIÓN ANTES DE ENTREGA

```
Bodeguero agrega elemento a entrega
  ├─ Cantidad requerida: 5
  ├─ Query: SELECT stock FROM inventario WHERE...
  ├─ IF stock >= 5:
  │  └─ PERMITIR
  ├─ ELSE:
  │  └─ RECHAZAR con "Stock insuficiente: {stock}"
  └─ AUDIT: validación registrada
```

### 4. DECREMENTO DE STOCK EN ENTREGA

```
Entrega completada
  ├─ LOCK: inventario elementos
  ├─ Re-validar stock
  ├─ UPDATE inventario SET stock -= cantidad
  ├─ INSERT movimientos_inventario (tipo SALIDA_ENTREGA)
  ├─ UNLOCK: inventario
  ├─ EMIT evento: StockActualizado
  └─ AUDIT: decremento registrado
```

### 5. INCREMENTO DE STOCK EN DEVOLUCIÓN

```
Devolución reconciliada (condición ÍNTEGRO)
  ├─ LOCK: inventario
  ├─ UPDATE inventario SET stock += cantidad
  ├─ INSERT movimientos_inventario (tipo ENTRADA_DEVOLUCIÓN)
  ├─ UNLOCK: inventario
  ├─ EMIT evento: StockActualizado
  └─ AUDIT: incremento registrado
```

### 6. ALERTAS DE STOCK MÍNIMO

```
Después cada movimiento:
  ├─ IF stock <= stock_mínimo:
  │  ├─ CREAR alerta
  │  ├─ NOTIFICAR por email
  │  ├─ MOSTRAR en dashboard
  │  └─ AUDIT: alerta generada
  ├─ ELSE IF stock > stock_mínimo:
  │  ├─ LIMPIAR alerta previa
  │  └─ AUDIT: alerta resuelta
  └─ Actualizar gráficos de dashboard
```

### 7. TRANSFERENCIA ENTRE BODEGAS

```
Transferir 10 unidades Bodega A → Bodega B
  ├─ LOCK: ambas bodegas
  ├─ Validar stock en Bodega A
  ├─ Decrementar Bodega A: stock -= 10
  ├─ Incrementar Bodega B: stock += 10 (en estado TRÁNSITO)
  ├─ INSERT movimientos: tipo TRANSFERENCIA
  ├─ EMIT evento: TransferenciaIniciada
  ├─ UNLOCK: ambas bodegas
  │
  ├─ Bodega B valida recepción
  │  ├─ Marca TRÁNSITO → DISPONIBLE
  │  ├─ AUDIT: transferencia completada
  │  └─ EMIT evento: TransferenciaRecibida
  │
  └─ AUDIT: movimiento completo
```

### 8. AUDITORÍA DE INVENTARIO

```
Cada movimiento:
  ├─ Registrar:
  │  ├─ Tipo (SALIDA_ENTREGA, ENTRADA_DEVOLUCIÓN, etc.)
  │  ├─ Elemento ID
  │  ├─ Cantidad
  │  ├─ Bodega origen/destino
  │  ├─ Usuario responsable
  │  ├─ Timestamp
  │  └─ Referencia (EntregaID, DevolID)
  │
  ├─ Almacenar en tabla (append-only)
  │
  └─ NUNCA permite modificación/eliminación
```

---

## 📊 Estados del Inventario

```
Colaborador SIN dotación
  │
  ├─ Entregar → Stock SALE (SALIDA_ENTREGA)
  │  • Stock_Disponible: 50 → 49
  │  • Stock_Retirado: 0 → 1
  │
  └─ Devolución → Stock RETORNA (ENTRADA_DEVOLUCIÓN)
     • Stock_Disponible: 49 → 50
     • Stock_Retirado: 1 → 0
```

---

## 🎯 Métricas de Control

| Métrica | Target | Frecuencia |
|---|---|---|
| Precisión inventario | 100% | Auditoría mensual |
| Tiempo consulta stock | <200ms | Cada entrega |
| Alertas stock mínimo | <1min | Automático |
| Movimientos auditados | 100% | Cada transacción |

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
