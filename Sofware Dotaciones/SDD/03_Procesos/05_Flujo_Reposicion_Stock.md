# Flujo: Reposición de Stock: INSTELEC Dotación & EPP

## 🎯 Propósito

Gestión de alertas de stock bajo y proceso de reordenamiento.

---

## 📊 Diagrama de Flujo

```
CADA MOVIMIENTO DE INVENTARIO
  │
  ├─ Sistema ejecuta:
  │  stock_actual = stock_anterior + movimiento (±)
  │
  ├─ VALIDAR ALERTA:
  │  │
  │  ├─ IF stock_actual <= stock_minimo:
  │  │  │
  │  │  ├─ CREAR alerta en BD
  │  │  │  INSERT alertas_stock:
  │  │  │  • elemento_id
  │  │  │  • bodega_id
  │  │  │  • stock_actual
  │  │  │  • stock_minimo
  │  │  │  • estado: ACTIVA
  │  │  │  • fecha_creacion: NOW()
  │  │  │
  │  │  ├─ NOTIFICACIÓN EMAIL
  │  │  │  Para: bodeguero, supervisor, compras
  │  │  │  Asunto: "Stock bajo: Camiseta Azul (5 unidades)"
  │  │  │  Cuerpo: Elemento, Stock Actual, Stock Mínimo, Sugerir Compra
  │  │  │
  │  │  ├─ MOSTRAR en Dashboard
  │  │  │  • Elemento resaltado en rojo
  │  │  │  • Indicador visual
  │  │  │  • Botón "Comprar Ahora"
  │  │  │
  │  │  └─ AUDIT: alerta generada
  │  │
  │  ├─ ELSE IF stock_actual > stock_minimo Y había alerta:
  │  │  │
  │  │  ├─ LIMPIAR alerta (estado = RESUELTA)
  │  │  │
  │  │  ├─ NOTIFICACIÓN:
  │  │  │  Para: bodeguero
  │  │  │  Asunto: "Stock normalizado: Camiseta Azul"
  │  │  │
  │  │  └─ AUDIT: alerta resuelta
  │  │
  │  └─ ELSE: NO hace nada
  │
  └─ FIN VALIDACIÓN


BODEGUERO/COMPRAS INICIA COMPRA
  │
  ├─ Opción 1: Desde alerta en dashboard
  │  └─ Click en "Comprar Ahora"
  │
  ├─ Opción 2: Acceso directo a módulo "Compras"
  │  │
  │  ├─ Crear nueva orden de compra
  │  │
  │  └─ Seleccionar elementos y cantidades
  │
  ├─ PASO 1: CREAR ORDEN DE COMPRA
  │  │
  │  ├─ Especificar:
  │  │  • Elemento a comprar
  │  │  • Cantidad
  │  │  • Proveedor
  │  │  • Precio unitario
  │  │  • Fecha esperada entrega
  │  │
  │  ├─ Sistema calcula:
  │  │  • Subtotal = cantidad × precio
  │  │  • Impuestos (19% IVA)
  │  │  • Total
  │  │
  │  ├─ INSERT orden_compra (estado: GENERADA)
  │  │
  │  └─ AUDIT: orden generada
  │
  ├─ PASO 2: ENVIAR A PROVEEDOR
  │  │
  │  ├─ Admin revisa orden
  │  │
  │  ├─ Admin aprueba (si total < límite) o escala
  │  │
  │  ├─ Enviar por email/sistema al proveedor
  │  │
  │  └─ UPDATE orden: estado = ENVIADA
  │
  ├─ PASO 3: RECIBIR ORDEN (Proveedor envía)
  │  │
  │  ├─ Bodeguero recibe mercancía
  │  │
  │  ├─ Validar:
  │  │  • Cantidad recibida = solicitada
  │  │  • Calidad elementos
  │  │  • Empaque íntegro
  │  │
  │  ├─ IF validación OK:
  │  │  │
  │  │  ├─ Registrar recepción
  │  │  │
  │  │  ├─ TRANSACCIÓN:
  │  │  │  │
  │  │  │  ├─ INSERT entradas_bodega
  │  │  │  │
  │  │  │  ├─ UPDATE inventario SET stock += cantidad_recibida
  │  │  │  │
  │  │  │  ├─ INSERT movimientos_inventario (tipo: ENTRADA_COMPRA)
  │  │  │  │
  │  │  │  ├─ UPDATE orden: estado = RECIBIDA
  │  │  │  │
  │  │  │  └─ EMIT evento: CompraRecibida
  │  │  │
  │  │  └─ Automáticamente:
  │  │     • Stock se incrementa
  │  │     • Si stock > mínimo → alerta resuelta
  │  │     • Dashboard se actualiza
  │  │
  │  ├─ ELSE (recepción parcial/dañada):
  │  │  │
  │  │  ├─ Reportar incidencia
  │  │  │
  │  │  ├─ Contactar proveedor
  │  │  │
  │  │  ├─ Registrar solo cantidad buena
  │  │  │
  │  │  └─ UPDATE orden: estado = PARCIAL o RECHAZADA
  │  │
  │  └─ AUDIT: recepción registrada
  │
  └─ FIN


DASHBOARD MUESTRA ALERTAS
  │
  ├─ Widget "Stock Bajo"
  │  ├─ Listado elementos con stock < mínimo
  │  ├─ Colores: Rojo (<50% mínimo), Amarillo (50-100%)
  │  └─ Botón "Comprar" para c/elemento
  │
  ├─ Widget "Órdenes Pendientes"
  │  ├─ Órdenes en GENERADA o ENVIADA
  │  └─ Botón "Ver Detalle"
  │
  └─ Widget "Órdenes Recibidas"
     ├─ Últimas 5 órdenes RECIBIDAS
     └─ Confirmación visual
```

---

## 📊 Umbrales de Stock

| Elemento | Stock Actual | Stock Mínimo | Stock Crítico | Acción |
|---|---|---|---|---|
| Camiseta Azul | 49 | 50 | 25 | ⚠️ Alerta |
| Chaleco | 20 | 10 | 5 | 🟢 OK |
| Guantes | 3 | 20 | 10 | 🔴 Crítico - COMPRAR |

---

## 📋 Validaciones

| Punto | Validación | Si Falla |
|---|---|---|
| Alerta generada | stock <= minimo | No genera (OK) |
| Cantidad compra | > 0 y número | Error validación |
| Proveedor | Existe en BD | Error |
| Recepción | Cantidad > 0 | Error |

---

## 🎯 Métricas

- Alertas generadas/mes: 30-50
- Tiempo respuesta compra: 1-3 días
- Tasa stock crítico evitado: >90%

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
