# Proceso: Cierre de Salida de Inventario (SDI) en SIESA

## 🎯 Propósito

Documentar el proceso completo de cierre de salida de inventario en SIESA Enterprise, desde el diligenciamiento del encabezado SDI hasta la presión del botón "Adicionar" en la ventana Movimiento.

---

# 📍 PARTE I: CONDICIONES DE CIERRE DEL PROCESO (21 PASOS)

## Checklist Funcional Completo para Cerrar Salida SIESA

El proceso de salida de inventario (SDI) en SIESA se considera **CERRADO Y COMPLETADO** cuando se cumplen las siguientes 21 condiciones en orden secuencial:

### Fase I: Encabezado de la Salida (Pasos 1-9)

**Paso 1: ✅ El encabezado de la salida está completamente diligenciado**
- Todos los campos requeridos del encabezado poseen valores
- No hay campos en blanco o con valores por defecto inválidos
- La pantalla de encabezado muestra estado "Completo" o similar

**Paso 2: ✅ El Centro de Operación (C.O.) está seleccionado**
- Campo C.O. contiene valor válido (ej: "BOG", "MED", "CAL")
- C.O. existe en tabla `centros_operacion` de SIESA
- C.O. seleccionado corresponde al C.O. de la entrega
- **Validación:** C.O. debe coincidir con el que tiene stock de items

**Paso 3: ✅ El Tipo de documento es SDI**
- Campo "Tipo docto." = "SDI" (Salida De Inventario)
- No es SDD (Salida De Devolución) ni otro tipo
- Tipo SDI es específico para salidas de consumo interno/entregas
- **Nota:** SDI vs SDD: SDI = consumo/entrega; SDD = devolución de compras

**Paso 4: ✅ El Número de documento fue generado automáticamente por SIESA**
- Campo "Número" contiene número consecutivo generado por SIESA
- Número NO es manual (SIESA lo asignó automáticamente)
- Formato típico: "0000001", "0000002", etc.
- **Importancia:** Número SDI es identificador único para trazabilidad

**Paso 5: ✅ La Fecha corresponde a la fecha de entrega de la aplicación**
- Campo "Fecha" = fecha del día de entrega según INSTELEC app
- Formato: YYYY-MM-DD (ej: 2026-04-28)
- Fecha NO es anterior a hoy (no retroactiva)
- **Sincronización:** La app envía `fecha_entrega` → SIESA recibe en campo Fecha

**Paso 6: ✅ El Tercero corresponde a la cédula o NIT del colaborador**
- Campo "Tercero" contiene cédula o NIT del colaborador
- Tercero debe existir en maestro de terceros SIESA
- Tercero es ÚNICO por colaborador (no duplicados)
- **Formato:** Cédula (8-10 dígitos) o NIT (10-12 dígitos según registro)

**Paso 7: ✅ El Docto. alterno contiene el mismo número consecutivo de SIESA**
- Campo "Docto. alterno" = número de SDI (mismo que Paso 4)
- Es referencia cruzada dentro de SIESA
- Permite búsqueda alternativa por número consecutivo
- **Propósito:** Trazabilidad en SIESA (aparece en reportes de salidas)

**Paso 8: ✅ La Nota del encabezado es "ENTREGA DE DOTACION"**
- Campo "Nota" (encabezado) = "ENTREGA DE DOTACION"
- Nota describe el propósito de la salida
- Texto es EXACTO (mayúsculas, sin caracteres especiales)
- **Auditoría:** Esta nota identifica entregas desde app

**Paso 9: ✅ Se abrió exitosamente la ventana Movimiento**
- Usuario hace clic en botón o enlace para "Agregar Movimiento" o similar
- Ventana modal/popup de Movimiento se abre sin errores
- Ventana contiene campos para detalles del movimiento
- **Estado:** Sistema listo para ingreso de detalles de items

### Fase II: Detalle del Movimiento (Pasos 10-20)

**Paso 10: ✅ Se seleccionó el Item (referencia de inventario)**
- Campo "Item" contiene código de referencia del inventario SIESA
- Item debe tener cantidad disponible en bodega seleccionada
- Item es tipo INVDOTYPP (Dotación) o INVDOPROTE (EPP/SST)
- **Validación:** Stock debe ser >= cantidad a entregar

**Paso 11: ✅ Se seleccionó el Color del item**
- Campo "Color" tiene valor seleccionado
- Color debe ser válido para el item (definido en SIESA)
- Color NO es blanco/nulo (es requerido)
- **Ejemplo:** Rojo, Azul, Negro, Verde, etc.

**Paso 12: ✅ Se seleccionó la Talla del item**
- Campo "Talla" tiene valor seleccionado
- Talla debe ser válida para el item (S, M, L, XL, etc.)
- Talla NO es blanco/nulo (es requerido)
- **Validación:** Combinación Item+Color+Talla debe existir en SIESA

**Paso 13: ✅ Se seleccionó la Bodega de salida**
- Campo "Bodega" contiene código de bodega (ej: "Bodega Principal")
- Bodega debe ser del mismo C.O. seleccionado
- Stock del item en esta bodega debe ser >= cantidad a despachar
- **Importancia:** Define de dónde sale el inventario

**Paso 14: ✅ Se seleccionó el Motivo "05 - SALIDA DIRECTA POR CONSUMO INTERNO"**
- Campo "Motivo" = código 05
- Descripción exacta: "SALIDA DIRECTA POR CONSUMO INTERNO"
- Este motivo es específico para entregas de dotación/EPP
- **Nota:** Otros motivos (01, 02, 03) son para devoluciones o ajustes

**Paso 15: ✅ Se seleccionó la Ubicación del item en bodega**
- Campo "Ubicación" contiene posición específica en bodega
- Ubicación es válida dentro de la bodega
- Ubicación debe tener cantidad disponible del item
- **Formato:** Ej: "Pasillo A-3", "Estante 5", "Rack 2", etc.

**Paso 16: ✅ Se diligenció la Cantidad a despachar**
- Campo "Cantidad a despachar" tiene valor numérico > 0
- Cantidad ≤ cantidad disponible en ubicación/bodega
- Cantidad es número entero (Pzas, no decimales)
- **Validación:** SIESA rechaza si cantidad > disponible

**Paso 17: ✅ Se seleccionó la U.N. (Unidad de Negocio)**
- Campo "U.N." contiene unidad de negocio
- U.N. debe estar activa en SIESA
- U.N. corresponde a la unidad donde trabaja el colaborador
- **Ejemplo:** "Operaciones", "Administrativa", "Comercial"

**Paso 18: ✅ Se seleccionó el Centro de Costo "400101 - VARIOS OBRA - 4001"**
- Campo "C.Costo" = "400101"
- Descripción exacta: "VARIOS OBRA - 4001"
- Centro de costo es contable (afecta contabilidad general)
- **Propósito:** Registrar gasto de dotación en contabilidad

**Paso 19: ✅ Se seleccionó el Proyecto**
- Campo "Proyecto" contiene código de proyecto
- Proyecto debe existir y estar activo en SIESA
- Proyecto corresponde a donde se entrega la dotación
- **Validación:** Centro costo + Proyecto deben ser compatibles

**Paso 20: ✅ La Nota del movimiento es "DESPACHO DE DOTACION"**
- Campo "Nota" (movimiento) = "DESPACHO DE DOTACION"
- Nota describe detalle de esta línea de movimiento
- Texto es EXACTO (mayúsculas, sin caracteres especiales)
- **Diferencia:** Nota encabezado = "ENTREGA DE DOTACION"; Nota movimiento = "DESPACHO DE DOTACION"

### Fase III: Cierre Funcional (Paso 21)

**Paso 21: ✅ Se presionó el botón "Adicionar" en la ventana Movimiento**
- Usuario hace clic en botón **[Adicionar]** o **[Aceptar]**
- Botón ejecuta acción de guardar movimiento en SIESA
- SIESA valida todos los datos del movimiento
- **Resultado exitoso:** Movimiento se agrega a la salida SDI
- **Resultado fallido:** SIESA retorna error con mensaje específico

**Continuidad después de Paso 21:**
```
Si Paso 21 es EXITOSO:
├─ Movimiento se guarda en SIESA
├─ Línea se agrega al detalle de la salida SDI
├─ Cantidad disponible del item se decrementa
├─ Ventana puede cerrarse o permitir más movimientos
└─ Entrega puede marcarse como "Registrada en SIESA"

Si Paso 21 FALLA:
├─ Movimiento NO se guarda
├─ Cantidad disponible NO se decrementa
├─ SIESA muestra error específico
├─ Entrega se marca como "Error de Integración"
└─ Usuario debe revisar y reintentar
```

---

# 📋 REGLAS DE NEGOCIO CRÍTICAS

## Regla 1: Punto de Cierre del Proceso

**Enunciado:** El proceso de salida SIESA **finaliza y se considera CERRADO** cuando se presiona el botón "Adicionar" en la ventana Movimiento y SIESA confirma el guardado exitoso del movimiento.

**Implicaciones:**
- Antes del Paso 21 (Adicionar): Proceso está ABIERTO y pendiente
- Desde el Paso 21 en adelante: Proceso está CERRADO (completo o fallido)
- No hay pasos adicionales después de Adicionar (cierre inmediato)
- Cada presión de Adicionar = UN movimiento/línea guardada

**Validación:**
```
Proceso ABIERTO (antes de Adicionar):
├─ Datos pueden modificarse
├─ Movimiento NO está en SIESA aún
└─ Entrega en app = "Pendiente registrar en SIESA"

Proceso CERRADO (después de Adicionar exitoso):
├─ Movimiento está en SIESA (irreversible)
├─ Datos NO deben modificarse
└─ Entrega en app = "Registrada en SIESA"
```

---

## Regla 2: Trazabilidad Bidireccional

**Enunciado:** Cada ítem entregado en la aplicación INSTELEC Dotación & EPP debe quedar relacionado con UN movimiento adicionado en SIESA. La relación debe ser 1:1 y bidireccional.

**Estructura de Trazabilidad:**
```
Entrega en App (1)
  ├─ ID: entrega_id (PK)
  ├─ Colaborador: 123456789 (cédula)
  ├─ Item: CAMISETA-001
  ├─ Cantidad: 2
  ├─ Color: Azul
  ├─ Talla: M
  └─ Fecha: 2026-04-28

↔️ VINCULACIÓN (trazabilidad)

Movimiento en SIESA (1)
  ├─ SDI: 0000001 (número generado)
  ├─ Número Movimiento: 1 (línea dentro de SDI)
  ├─ Item: CAMISETA-001
  ├─ Tercero: 123456789 (colaborador)
  ├─ Cantidad: 2
  ├─ Color: Azul
  ├─ Talla: M
  └─ Fecha: 2026-04-28
```

**Almacenamiento de Relación:**
- Tabla `entregas_siesa_vinculadas` (o similar)
- Campos: entrega_id, numero_sdi, numero_movimiento, timestamp
- Permite auditoría: ¿Qué entrega generó qué movimiento en SIESA?

**Validación de 1:1:**
```
SELECT COUNT(*) FROM entregas_siesa_vinculadas
WHERE entrega_id = 123
-- Resultado debe ser exactamente 1 (no 0, no múltiples)
```

---

## Regla 3: Auditoría y Trazabilidad de Entregas

**Enunciado:** La aplicación INSTELEC debe conservar trazabilidad completa entre: entrega interna (evento en app), colaborador (destinatario), ítem (qué se entregó), cantidad (cuánto), documento SDI (número en SIESA) y movimiento (línea en SIESA).

**Campos de Auditoría Requeridos:**
```
tabla_entregas_detalle
├─ id
├─ entrega_interna_id (FK: qué entrega en app)
├─ colaborador_id (FK: a quién)
├─ item_referencia (qué item/ítem de inventario)
├─ cantidad (cuánto)
├─ color (variante de item)
├─ talla (variante de item)
├─ sdi_numero (referencia a SDI en SIESA)
├─ sdi_numero_movimiento (línea dentro de SDI)
├─ estado_integracion (REGISTRADA_SIESA / PENDIENTE / ERROR)
├─ timestamp_creacion (cuándo se entregó en app)
├─ timestamp_registrado_siesa (cuándo se guardó en SIESA)
└─ usuario_que_entrego (quién entregó)
```

**Consultas de Auditoría Típicas:**
```sql
-- ¿Qué movimientos en SIESA se generaron para esta entrega?
SELECT sdi_numero, numero_movimiento 
FROM entregas_detalle 
WHERE entrega_interna_id = 123

-- ¿Qué entregas se vinculan con este SDI?
SELECT entrega_id, item, cantidad 
FROM entregas_detalle 
WHERE sdi_numero = '0000001'

-- ¿Qué entregas están pendientes de registrar en SIESA?
SELECT COUNT(*) 
FROM entregas_detalle 
WHERE estado_integracion = 'PENDIENTE'
```

---

## Regla 4: Gestión de Estados - Antes vs Después de Adicionar

**Enunciado:** Si el proceso de salida SIESA falla **antes** del botón "Adicionar", la entrega queda en estado "Pendiente" o "Error de Integración". Si el proceso **llega hasta Adicionar**, la entrega puede marcarse como "Registrada en SIESA" o "Pendiente de Conciliación".

**Matriz de Estados por Punto de Fallo:**

| Fase | Paso | Si Falla | Estado Entrega | Acción |
|---|---|---|---|---|
| Encabezado | 1-3 | Encabezado incompleto | ❌ **ERROR_ENCABEZADO** | Reintentar, revisar datos |
| Encabezado | 4-9 | Falta campo (SDI, Fecha, Tercero, Nota) | ❌ **ERROR_ENCABEZADO_INCOMPLETO** | Completar y reintentar |
| Movimiento | 10-15 | Item/Color/Talla/Bodega inválidos | ⏳ **PENDIENTE_VALIDACION** | Revisar disponibilidad |
| Movimiento | 16-20 | Cantidad/Centro costo inválidos | ⏳ **PENDIENTE_COMPLETAR** | Verificar datos |
| **Cierre** | **21** | **Adicionar FALLA en SIESA** | ⚠️ **ERROR_SIESA** | Reintentar, contactar soporte |
| **Cierre** | **21** | **Adicionar EXITOSO** | ✅ **REGISTRADA_SIESA** | Entrega completada |

**Transiciones de Estado:**
```
┌─ ERROR_ENCABEZADO ──→ (Fix + Reintentar) ──→ PENDIENTE_MOVIMIENTO
├─ ERROR_ENCABEZADO_INCOMPLETO ──→ (Fix + Reintentar) ──→ PENDIENTE_MOVIMIENTO
├─ PENDIENTE_VALIDACION ──→ (Fix + Reintentar) ──→ PENDIENTE_MOVIMIENTO
├─ PENDIENTE_COMPLETAR ──→ (Fix + Reintentar) ──→ PENDIENTE_MOVIMIENTO
├─ PENDIENTE_MOVIMIENTO ──→ (Click Adicionar) ──→ REGISTRADA_SIESA ✅
└─ ERROR_SIESA ──→ (Reintentar Adicionar) ──→ REGISTRADA_SIESA ✅
```

---

## Regla 5: Reconciliación Post-Registración

**Enunciado:** Si el proceso llega hasta "Adicionar" y SIESA confirma guardado, la entrega puede marcarse como "Registrada en SIESA" inmediatamente. Alternativamente, puede quedar en "Pendiente de Conciliación" hasta que se valide en SIESA que el movimiento existe.

**Opciones de Implementación:**

**Opción A: Confianza Inmediata (Asíncrona)**
```
App: Usuario hace Click Adicionar
  ├─ SIESA responde: "OK, movimiento guardado"
  └─ App: Marca entrega = "REGISTRADA_SIESA" INMEDIATAMENTE
  
Luego (asincrónico, background):
  ├─ App consulta SIESA para validar que movimiento existe
  ├─ Si existe: Confirma "REGISTRADA_SIESA"
  └─ Si no existe: Marca como "INCONSISTENCIA_SIESA" (alerta)
```

**Opción B: Validación Diferida (Reconciliación Diaria)**
```
App: Usuario hace Click Adicionar
  ├─ SIESA responde: "OK, movimiento guardado"
  └─ App: Marca entrega = "PENDIENTE_CONCILIACION"
  
Reconciliación Diaria (job programado):
  ├─ App consulta SIESA por todos los SDI del día
  ├─ Valida movimientos registrados vs entregas en app
  ├─ Si coincide: Cambia "PENDIENTE_CONCILIACION" → "REGISTRADA_SIESA"
  └─ Si falta: Marca como "NO_ENCONTRADA_SIESA" (error)
```

**Recomendación:** Opción A es más rápida; Opción B es más segura.

---

# 🔄 FLUJO DE CIERRE COMPLETO (Diagrama Conceptual)

```
INICIO
  ↓
[Diligenciar Encabezado SDI]
  • C.O. ✓
  • Tipo docto = SDI ✓
  • Número (auto) ✓
  • Fecha ✓
  • Tercero (cédula/NIT) ✓
  • Docto. alterno ✓
  • Nota = "ENTREGA DE DOTACION" ✓
  ↓
[Abrir Ventana Movimiento] ✓
  ↓
[Diligenciar Línea de Movimiento]
  • Item ✓
  • Color ✓
  • Talla ✓
  • Bodega ✓
  • Motivo = 05 (SALIDA DIRECTA) ✓
  • Ubicación ✓
  • Cantidad ✓
  • U.N. ✓
  • C.Costo = 400101 ✓
  • Proyecto ✓
  • Nota = "DESPACHO DE DOTACION" ✓
  ↓
[BOTÓN: ADICIONAR] ✓
  ↓
├─ SIESA: ¿Validación exitosa?
│  ├─ SÍ → Movimiento guardado
│  │  ├─ App: Marca = "REGISTRADA_SIESA"
│  │  ├─ Cantidad disponible ↓
│  │  └─ Trazabilidad guardada ✓
│  │
│  └─ NO → Error en SIESA
│     ├─ App: Marca = "ERROR_SIESA"
│     ├─ Muestra mensaje error
│     └─ Usuario puede reintentar
  ↓
CIERRE DEL PROCESO ✓
```

---

# 📊 Métricas de Éxito del Cierre

- ✅ Encabezado SDI completo con 8 campos
- ✅ Movimiento contiene 11 campos válidos
- ✅ Botón Adicionar presionado
- ✅ SIESA confirma movimiento guardado
- ✅ Cantidad disponible disminuyó en SIESA
- ✅ Trazabilidad guardada en app
- ✅ Entrega marcada como "REGISTRADA_SIESA"
- ✅ 0 inconsistencias entre app y SIESA

---

**Documento:** Flujo Cierre Salida Inventario SIESA (SDI)
**Versión:** 1.0
**Última actualización:** 2026-04-28
**Estado:** 🟢 Completo
