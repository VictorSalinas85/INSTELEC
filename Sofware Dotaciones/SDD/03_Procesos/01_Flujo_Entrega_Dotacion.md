# Flujo: Entrega de Dotación: INSTELEC Dotación & EPP

## 🎯 Propósito

Documento detallado del proceso de entrega de dotación, paso a paso.

---

## 📊 Diagrama de Flujo

```
INICIO
  │
  ├─ Bodeguero accede a "Nueva Entrega"
  │
  ├─ PASO 1: SELECCIONAR COLABORADOR
  │  │
  │  ├─ Buscar por cédula/nombre
  │  │
  │  └─ Validar:
  │     • Existe ✓
  │     • Está ACTIVO ✓
  │     • No está RETIRADO ✓
  │
  ├─ PASO 2: AGREGAR ELEMENTOS
  │  │
  │  ├─ Para cada elemento:
  │  │  │
  │  │  ├─ Buscar elemento
  │  │  │
  │  │  ├─ Validar DISPONIBILIDAD
  │  │  │  • Consulta BD: stock actual
  │  │  │  • SI insuficiente → ERROR "Stock bajo"
  │  │  │  • SI suficiente → Continúa
  │  │  │
  │  │  ├─ Especificar cantidad
  │  │  │
  │  │  ├─ Especificar talla (si aplica)
  │  │  │  • Validar talla coincide con colaborador
  │  │  │
  │  │  └─ Agregar a lista de entrega
  │  │
  │  └─ Repetir hasta completar elementos
  │
  ├─ PASO 3: CAPTURAR FIRMA DIGITAL
  │  │
  │  ├─ Mostrar canvas
  │  │
  │  ├─ Usuario dibuja firma
  │  │
  │  ├─ Validar: NO está vacía
  │  │
  │  ├─ Opción: Limpiar y reintentar
  │  │
  │  └─ Confirmar firma
  │
  ├─ PASO 4: REVISAR Y CONFIRMAR
  │  │
  │  ├─ Mostrar resumen:
  │  │  • Colaborador
  │  │  • Elementos (código, descripción, cantidad, talla)
  │  │  • Valor total
  │  │
  │  └─ Bodeguero confirma
  │
  ├─ TRANSACCIÓN ATÓMICA: COMPLETAR ENTREGA
  │  │
  │  ├─ 1. LOCK inventario de elementos
  │  │
  │  ├─ 2. VALIDAR stock (segunda validación)
  │  │  │  SI cambió desde agregar → ROLLBACK
  │  │
  │  ├─ 3. DECREMENTAR stock en bodega
  │  │  │  Para cada elemento:
  │  │  │  BD: stock -= cantidad
  │  │
  │  ├─ 4. CREAR registro "entrega"
  │  │  │  INSERT entregas
  │  │  │  INSERT entrega_detalle (elementos)
  │  │  │  Número acta: ACT-AAAA-NNNNN (secuencial)
  │  │
  │  ├─ 5. REGISTRAR MOVIMIENTO inventario
  │  │  │  INSERT movimientos_inventario
  │  │  │  Tipo: SALIDA_ENTREGA
  │  │
  │  ├─ 6. GENERAR ACTA PDF
  │  │  │  • Logo empresa
  │  │  │  • Número acta
  │  │  │  • Datos colaborador
  │  │  │  • Tabla elementos
  │  │  │  • Firma digital
  │  │  │  • QR código
  │  │  │
  │  │  └─ Guardar PDF en servidor
  │  │
  │  ├─ 7. ALMACENAR FIRMA DIGITAL
  │  │  │  INSERT entrega_firmas (imagen PNG)
  │  │
  │  ├─ 8. MARCAR ENTREGA COMPLETADA
  │  │  │  UPDATE entregas SET estado = 'COMPLETADA'
  │  │
  │  ├─ 9. GENERAR EVENTO
  │  │  │  Emitir: "EntregaCompletada"
  │  │  │  Suscriptores escuchan:
  │  │  │  • Inventario (stock actualizado)
  │  │  │  • Auditoría (registra evento)
  │  │  │  • Reportes (actualiza dashboard)
  │  │
  │  ├─ 10. UNLOCK inventario
  │  │
  │  └─ COMMIT transacción
  │      SI ERROR EN CUALQUIER PASO → ROLLBACK completo
  │
  ├─ RESULTADO: ENTREGA EXITOSA
  │  │
  │  ├─ Mostrar confirmación:
  │  │  • Número acta: ACT-2026-00001
  │  │  • Stock actualizado
  │  │  • Acta generada
  │  │
  │  ├─ Opciones:
  │  │  • Descargar acta PDF
  │  │  • Imprimir acta
  │  │  • Nueva entrega
  │  │  • Ir a dashboard
  │  │
  │  └─ AUDITORÍA registra:
  │     • Usuario: bodeguero@instelec.com
  │     • Acción: ENTREGA_COMPLETADA
  │     • Timestamp: 2026-04-27 14:35:42
  │     • Detalles: JSON con cambios
  │
  └─ FIN
```

---

## 📋 Validaciones en Cada Paso

| Paso | Validación | Validar Qué | Error Si Falla |
|---|---|---|---|
| 1 | Colaborador Existe | ID existe en BD | "Colaborador no existe" |
| 1 | Colaborador Activo | estado = 'ACTIVO' | "Colaborador inactivo/retirado" |
| 2 | Elemento Existe | SKU existe en BD | "Elemento no existe" |
| 2 | Elemento Activo | estado != 'DESCONTINUADO' | "Elemento descontinuado" |
| 2 | Stock Disponible | cantidad solicitada <= stock | "Stock insuficiente" |
| 2 | Talla Válida | talla en lista permitida | "Talla inválida" |
| 3 | Firma No Vacía | tamaño imagen > 0 | Botón deshabilitado |
| 4 | Stock Aún Disponible | Re-validar antes de lock | "Stock cambió, reintentar" |

---

## 🔄 Manejo de Excepciones

### Excepción 1: Stock Insuficiente

**Cuándo:** Usuario intenta agregar elemento con cantidad > disponible

**Acción:**
1. Mostrar error claro: "Stock insuficiente"
2. Mostrar disponible: 5 unidades
3. Mostrar solicitado: 10 unidades
4. Opción: Reducir cantidad
5. NO permitir completar entrega

---

### Excepción 2: Colaborador Inactivo

**Cuándo:** Selecciona colaborador con estado INACTIVO o RETIRADO

**Acción:**
1. Error: "Colaborador no puede recibir entregas"
2. Sugerir: Activar colaborador primero
3. Botón: "Volver a seleccionar"

---

### Excepción 3: Stock Cambió Entre Agregar y Completar

**Cuándo:** Otro usuario compró/entregó ese elemento entre pasos

**Acción:**
1. LOCK inventario al iniciar transacción
2. Re-validar stock
3. SI cambió: ROLLBACK automático
4. Mostrar error: "Stock cambió, reintentar"
5. Ofrecer: Nueva entrega o cambiar cantidad

---

### Excepción 4: Firma Vacía

**Cuándo:** Usuario intenta completar sin firmar

**Acción:**
1. Botón "Siguiente" deshabilitado
2. Mostrar error: "Firma es obligatoria"
3. Canvas obligatorio
4. NO permite saltar

---

## 📊 Tiempos Esperados

| Actividad | Duración |
|---|---|
| Buscar y seleccionar colaborador | 10 segundos |
| Buscar y agregar 1 elemento | 15 segundos |
| Agregar 3-5 elementos | 45-75 segundos |
| Capturar firma | 20 segundos |
| Generar acta PDF | 3-5 segundos |
| **Total Entrega Completa** | **3-5 minutos** |

---

## 🎯 KPIs del Proceso

- Entregas/hora: Target 50+
- Errores en entrega: <1%
- Tiempo acta PDF: <5 segundos
- Disponibilidad: 99.5%

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
