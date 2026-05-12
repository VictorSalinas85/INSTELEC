# Servicio Backend: Registro de Salida de Inventario en SIESA

## 🎯 Propósito

Definir la arquitectura del servicio backend que registra salidas de inventario (SDI) en SIESA Enterprise, manejando todo el ciclo desde la creación del encabezado hasta la presión del botón "Adicionar" y la confirmación de movimientos.

---

# 🏗️ RESPONSABILIDADES DEL SERVICIO

## Nivel Macroscópico

```
UserController (HTTP endpoint)
        ↓
SalidaInventarioSIESAService
        ├─ validateSalidaEncabezado()
        ├─ createEncabezadoSDI()
        ├─ addMovimiento()
        ├─ validateMovimiento()
        ├─ registrarMovimientoAdicionar()
        ├─ linkEntregaToMovimiento()
        ├─ emitIntegrationEvents()
        ├─ handleErrores()
        └─ generateSalidaSyncResult()
        ↓
Database (salida_inventario_encabezado, salida_inventario_movimiento, entregas_siesa_vinculadas)
        ↓
Event Bus (DDD Events: SalidaSIESAEvent, MovimientoAdicioandoEvent, etc.)
```

---

# 🔧 MÉTODOS DEL SERVICIO

## Método 1: `validateSalidaEncabezado()`

**Firma:**
```typescript
async validateSalidaEncabezado(
  centroOperacion: string,
  tercero: string,
  fecha: Date,
  colaborador: { cedula: string; nombre: string }
): Promise<ValidationResult>
```

**Validaciones Requeridas:**
```
1. Centro Operación (C.O.)
   ✓ Existe en tabla centros_operacion
   ✓ C.O. está activo
   ✓ C.O. corresponde a la ubicación de la entrega

2. Tercero (Colaborador)
   ✓ Cédula o NIT tiene formato válido
   ✓ Tercero existe en SIESA (debe consultarse contra SIESA Master)
   ✓ Tercero está activo
   ✓ Cédula coincide con registro en app

3. Fecha
   ✓ Fecha ≤ HOY (no retroactiva más de 7 días)
   ✓ Fecha ≥ fecha de entrega en app
   ✓ Fecha es válida (no futura)

4. Nota Encabezado
   ✓ Nota = exactamente "ENTREGA DE DOTACION"
   ✓ Sin espacios extra
   ✓ Mayúsculas exactas
```

**Retorno:**
```typescript
{
  esValido: boolean,
  errores: ValidationError[],
  advertencias: string[],
  codigoError?: string // ej: "VALIDATION_TERCERO_NO_EXISTE"
}
```

**Errores Típicos:**
```
VALIDATION_CO_NO_EXISTE
VALIDATION_CO_INACTIVO
VALIDATION_TERCERO_NO_EXISTE
VALIDATION_TERCERO_INACTIVO
VALIDATION_FECHA_FUTURA
VALIDATION_NOTA_INCORRECTA
VALIDATION_CEDULA_FORMATO_INVALIDO
```

---

## Método 2: `createEncabezadoSDI()`

**Firma:**
```typescript
async createEncabezadoSDI(
  encabezadoData: {
    centroOperacion: string;
    tercero: string;
    fecha: Date;
    notaEncabezado: string;
    cantidadLineasSolicitadas: number; // Cuántos items se van a entregar
    usuarios_registro: { id: number; nombre: string };
  }
): Promise<SalidaEncabezadoDTO>
```

**Proceso Interno:**

```
1. Validar datos (llamar validateSalidaEncabezado)
   └─ Si falla: Lanzar SalidaValidationException

2. Generar UUID para id
   └─ id = uuid()

3. SIESA NO genera el número (STEP FUTURO EN SIESA)
   ✓ Por ahora: Guardar con número_sdi = NULL o pendiente
   ✓ TODO: Cuando SIESA API esté disponible, obtener número_sdi

4. INSERT INTO salida_inventario_encabezado
   ├─ id (UUID)
   ├─ numero_sdi = NULL (pendiente de SIESA) / o "TMP-" + fecha + secuencial
   ├─ tipo_documento = 'SDI'
   ├─ fecha_documento = fecha
   ├─ centro_operacion_id = ID del C.O.
   ├─ tercero_documento = tercero
   ├─ numero_alterno = NULL (se completa cuando SIESA confirma)
   ├─ nota_encabezado = 'ENTREGA DE DOTACION'
   ├─ estado_integracion = 'PENDIENTE'
   ├─ cantidad_lineas_solicitadas = cantidadLineasSolicitadas
   ├─ cantidad_lineas_registradas = 0
   ├─ creado_por_usuario_id = usuarios_registro.id
   └─ timestamp_creacion = NOW()

5. Retornar DTO con id y estado

6. Emitir evento
   └─ SalidaEncabezadoCreada(encabezadoId, centroOperacion, tercero, fecha)
```

**Retorno:**
```typescript
{
  id: string (UUID),
  numero_sdi: string | null,
  tipo_documento: 'SDI',
  fecha_documento: Date,
  estado_integracion: 'PENDIENTE',
  mensaje: 'Encabezado creado exitosamente'
}
```

---

## Método 3: `addMovimiento()`

**Firma:**
```typescript
async addMovimiento(
  encabezadoId: string,
  movimientoData: {
    referencia_siesa: string;
    descripcion_item: string;
    color: string;
    talla: string;
    bodega_codigo: string;
    ubicacion_bodega: string;
    motivo_salida: string; // "05"
    cantidad_despachada: number;
    unidad_medida: string;
    centro_costo: string; // "400101"
    proyecto_codigo: string;
    nota_movimiento: string; // "DESPACHO DE DOTACION"
  }
): Promise<MovimientoDTO>
```

**Proceso Interno:**

```
1. Validar movimiento
   └─ Llamar validateMovimiento()
   └─ Si falla: Lanzar MovimientoValidationException

2. Obtener encabezado
   └─ SELECT FROM salida_inventario_encabezado WHERE id = encabezadoId
   └─ Si no existe: Lanzar EncabezadoNotFoundException

3. Verificar estado
   ├─ Si estado != 'PENDIENTE': Lanzar error "No se pueden agregar movimientos"
   ├─ Si cantidad_lineas_registradas >= cantidad_lineas_solicitadas: Error "Limite de líneas alcanzado"

4. Calcular número_linea_sdi
   └─ numero_linea = cantidad_lineas_registradas + 1

5. INSERT INTO salida_inventario_movimiento
   ├─ id = uuid()
   ├─ salida_encabezado_id = encabezadoId
   ├─ numero_linea_sdi = numero_linea
   ├─ referencia_siesa = movimientoData.referencia_siesa
   ├─ ... (todos los campos del movimiento)
   ├─ estado_movimiento = 'PENDIENTE' (NO registrado aún)
   ├─ timestamp_creacion = NOW()
   └─ activo = TRUE

6. Retornar DTO con id del movimiento

7. NO emitir evento aún (evento es cuando Adicionar)
```

**Validaciones:**
```
✓ Referencia existe en SIESA
✓ Color es válido para ese item
✓ Talla es válida para ese item
✓ Bodega existe y está en el C.O. correcto
✓ Ubicación existe en bodega
✓ Cantidad > 0
✓ Stock disponible >= cantidad
✓ Motivo = "05"
✓ Centro costo = "400101"
✓ Proyecto existe y es activo
✓ Nota = exactamente "DESPACHO DE DOTACION"
```

**Retorno:**
```typescript
{
  id: string,
  numero_linea_sdi: number,
  referencia_siesa: string,
  cantidad_despachada: number,
  estado_movimiento: 'PENDIENTE',
  mensaje: 'Movimiento añadido (pendiente de Adicionar en SIESA)'
}
```

---

## Método 4: `validateMovimiento()`

**Firma:**
```typescript
async validateMovimiento(
  movimientoData: any,
  encabezadoId: string
): Promise<ValidationResult>
```

**Validaciones Detalladas:**

```
Nivel 1: Estructura
├─ Todos los campos están presentes (NOT NULL)
└─ Tipos de datos son correctos

Nivel 2: Referencias a SIESA
├─ referencia_siesa:
│  └─ SELECT FROM inventario_siesa_snapshot WHERE referencia = X
│  └─ Debe devolver al menos 1 fila activa
│
├─ bodega_codigo:
│  └─ SELECT FROM bodegas WHERE codigo = X AND centro_operacion_id = ID
│  └─ Bodega debe pertenecer al C.O. del encabezado
│
├─ color + talla:
│  └─ Combinación must exist para ese item en SIESA
│  └─ Consultar maestro de variantes
│
└─ ubicacion_bodega:
   └─ SELECT FROM ubicaciones_bodega WHERE ubicacion = X AND bodega = Y
   └─ Ubicación debe estar en la bodega seleccionada

Nivel 3: Cantidad y Stock
├─ cantidad_despachada > 0 (requerido)
├─ cantidad_despachada ≤ cantidad_disponible en SIESA
│  └─ SELECT cantidad_disponible FROM inventario_siesa_snapshot
│     WHERE referencia = X AND bodega = Y
│
└─ cantidad_despachada es entero (Pzas, no decimales)

Nivel 4: Catálogos
├─ motivo_salida:
│  └─ MUST BE "05" (SALIDA DIRECTA POR CONSUMO INTERNO)
│  └─ Otros valores (01, 02, etc.) rechazan
│
├─ unidad_medida:
│  └─ SELECT FROM unidades_medida WHERE codigo = X
│  └─ U.M. del item MUST coincidir con U.M. del movimiento
│
├─ centro_costo:
│  └─ MUST BE "400101" o "4001"
│  └─ Centro costo exacto para entregas
│
├─ proyecto_codigo:
│  └─ SELECT FROM proyectos WHERE codigo = X AND activo = TRUE
│  └─ Proyecto debe existir y estar activo
│
└─ nota_movimiento:
   └─ MUST BE exactamente "DESPACHO DE DOTACION"

Nivel 5: Coherencia Encabezado-Movimiento
├─ Centro Operación:
│  └─ C.O. del encabezado MUST coincidir con C.O. de bodega
│
└─ Fecha:
   └─ Fecha del encabezado ≤ HOY (no retroactiva)
```

**Error Codes:**
```
VALIDATION_REFERENCIA_NO_EXISTE
VALIDATION_BODEGA_NO_EXISTE
VALIDATION_BODEGA_DIFERENTE_CO
VALIDATION_COLOR_NO_VALIDO
VALIDATION_TALLA_NO_VALIDA
VALIDATION_UBICACION_NO_EXISTE
VALIDATION_CANTIDAD_NEGATIVA
VALIDATION_CANTIDAD_MAYOR_STOCK
VALIDATION_MOTIVO_INCORRECTO
VALIDATION_CENTRO_COSTO_INCORRECTO
VALIDATION_PROYECTO_NO_EXISTE
VALIDATION_NOTA_INCORRECTA
VALIDATION_UNIDAD_MEDIDA_INVALIDA
```

---

## Método 5: `registrarMovimientoAdicionar()`

**Firma - PUNTO CRÍTICO:**
```typescript
async registrarMovimientoAdicionar(
  encabezadoId: string,
  movimientoId: string,
  userAction: {
    usuarioId: number;
    ipAddress: string;
    timestamp: Date;
    botonPresionado: true; // Usuario presionó botón Adicionar
  }
): Promise<MovimientoRegistroDTO>
```

**Proceso Transaccional (CRÍTICO - ACID):**

```
BEGIN TRANSACTION

  1. VERIFICACIONES PREVIAS
     ├─ Obtener encabezado (lock para actualización)
     ├─ Obtener movimiento (lock para actualización)
     ├─ Si estado movimiento != 'PENDIENTE': ROLLBACK + Error
     ├─ Si encabezado.estado != 'PENDIENTE': ROLLBACK + Error
     └─ Re-validar datos del movimiento (validaciones finales)

  2. SIMULAR PRESIÓN DEL BOTÓN EN SIESA
     ├─ Llamar API SIESA (endpoint: POST /sdi/movimiento/adicionar)
     │  └─ Parámetros: número_sdi, número_linea, item, cantidad, etc.
     │
     ├─ RESPUESTAS POSIBLES:
     │  ├─ 200 OK: {"success": true, "movimiento_id": "X"}
     │  │  └─ Movimiento se guardó en SIESA ✓
     │  │
     │  ├─ 400 Bad Request: {"error": "Cantidad excede stock"}
     │  │  └─ Validación fallida en SIESA ✗
     │  │
     │  ├─ 401 Unauthorized: {"error": "Sin permisos"}
     │  │  └─ Problema de autenticación ✗
     │  │
     │  └─ 500 Internal Server Error: {"error": "..."}
     │     └─ Error servidor SIESA ✗
     │
     └─ Timeout: Si SIESA tarda > 30s, falla con status TIMEOUT

  3. SI RESPUESTA OK (Movimiento guardó en SIESA):
     ├─ UPDATE salida_inventario_movimiento
     │  ├─ estado_movimiento = 'REGISTRADA_SIESA'
     │  ├─ timestamp_registrado_siesa = NOW()
     │  └─ error_mensaje = NULL
     │
     ├─ UPDATE salida_inventario_encabezado
     │  ├─ cantidad_lineas_registradas += 1
     │  ├─ CASE WHEN cantidad_lineas_registradas == cantidad_lineas_solicitadas
     │     THEN estado_integracion = 'CONCILIADA' ELSE 'REGISTRADA_SIESA'
     │  └─ timestamp_actualizacion = NOW()
     │
     ├─ UPDATE inventario_siesa_snapshot (descontar stock)
     │  └─ cantidad_disponible -= cantidad_despachada
     │
     └─ COMMIT (éxito)

  4. SI RESPUESTA ERROR (Movimiento falló en SIESA):
     ├─ UPDATE salida_inventario_movimiento
     │  ├─ estado_movimiento = 'ERROR'
     │  ├─ error_mensaje = "Error SIESA: {detalle}"
     │  └─ timestamp_actualizacion = NOW()
     │
     ├─ UPDATE salida_inventario_encabezado
     │  ├─ estado_integracion = 'ERROR'
     │  └─ timestamp_actualizacion = NOW()
     │
     ├─ NO actualizar stock (reversión implícita)
     │
     └─ COMMIT + Lanzar excepción para retry
```

**Retorno (Éxito):**
```typescript
{
  movimientoId: string,
  estado: 'REGISTRADA_SIESA',
  numero_linea: number,
  timestamp_registrado: Date,
  mensaje: 'Movimiento registrado exitosamente en SIESA',
  stock_actualizado: true
}
```

**Retorno (Error):**
```typescript
{
  movimientoId: string,
  estado: 'ERROR',
  error_codigo: 'SIESA_VALIDATION_FAILED',
  error_mensaje: 'Stock insuficiente en SIESA',
  timestamp_intento: Date,
  es_reintentable: true
}
```

---

## Método 6: `linkEntregaToMovimiento()`

**Firma:**
```typescript
async linkEntregaToMovimiento(
  entregaId: number,
  movimientoId: string,
  validarConsistencia: boolean = true
): Promise<TrazabilidadDTO>
```

**Proceso:**

```
1. Obtener Entrega (entregas_detalle)
   └─ SELECT * FROM entregas_detalle WHERE id = entregaId

2. Obtener Movimiento (salida_inventario_movimiento)
   └─ SELECT * FROM salida_inventario_movimiento WHERE id = movimientoId

3. Obtener Encabezado
   └─ SELECT * FROM salida_inventario_encabezado
      WHERE id = movimiento.salida_encabezado_id

4. VALIDAR CONSISTENCIA (si validarConsistencia = true)
   ├─ Item de entrega == Item de movimiento ✓
   ├─ Cantidad entrega == Cantidad movimiento ✓
   ├─ Colaborador cédula == Tercero documento ✓
   ├─ Color entrega == Color movimiento ✓
   ├─ Talla entrega == Talla movimiento ✓
   └─ Si alguno falla: Generar INCONSISTENCIA

5. INSERT INTO entregas_siesa_vinculadas
   ├─ id = uuid()
   ├─ entrega_interna_id = entregaId
   ├─ colaborador_id = entrega.colaborador_id
   ├─ salida_movimiento_id = movimientoId
   ├─ numero_sdi = encabezado.numero_sdi
   ├─ numero_linea_sdi = movimiento.numero_linea_sdi
   ├─ ... (copiar datos de item)
   ├─ estado_trazabilidad = 'VALIDADA' (si consistencia OK)
   │                      = 'INCONSISTENCIA' (si algún campo no coincide)
   └─ timestamp_vinculacion = NOW()

6. UPDATE entregas_detalle
   ├─ sdi_numero = encabezado.numero_sdi
   ├─ sdi_numero_movimiento = movimiento.numero_linea_sdi
   ├─ estado_integracion_siesa = 'REGISTRADA_SIESA'
   ├─ timestamp_registrado_siesa = NOW()
   └─ error_integracion = NULL

7. Emitir evento
   └─ EntregaVinculadaConSDI(entregaId, numeroSDI, movimientoId)
```

**Retorno:**
```typescript
{
  trazabilidadId: string,
  entregaId: number,
  numeroSDI: string,
  numeroLinea: number,
  estado: 'VALIDADA' | 'INCONSISTENCIA',
  inconsistencias: string[], // Si las hay
  mensaje: 'Trazabilidad establecida exitosamente'
}
```

---

## Método 7: `emitIntegrationEvents()`

**Firma:**
```typescript
async emitIntegrationEvents(
  movimientoId: string,
  result: MovimientoRegistroDTO
): Promise<void>
```

**Eventos a Emitir (DDD):**

```
1. Si Registración fue EXITOSA:

   Event: MovimientoAdicioandoExitoso
   ├─ movimientoId: string
   ├─ numeroSDI: string
   ├─ numeroLinea: number
   ├─ referencia: string
   ├─ cantidad: number
   ├─ timestamp: Date
   └─ source: 'SIESA'
   
   Subscribers (otros bounded contexts):
   ├─ InventarioContext: Decrementar stock local
   ├─ EntregaContext: Marcar entrega = REGISTRADA
   └─ ReportingContext: Log para auditoría

2. Si Registración fue EXITOSA y SDI COMPLETO:

   Event: SalidaInventarioConcluidaEnSIESA
   ├─ numeroSDI: string
   ├─ cantidadMovimientos: number
   ├─ fecha: Date
   └─ colaborador: string
   
   Subscribers:
   ├─ ConciliacionContext: Preparar reconciliación
   └─ NotificacionContext: Notificar usuario

3. Si Registración FALLÓ:

   Event: ErrorRegistracionMovimientoSIESA
   ├─ movimientoId: string
   ├─ numeroSDI: string
   ├─ errorCodigo: string
   ├─ errorMensaje: string
   ├─ timestamp: Date
   └─ reintentable: boolean
   
   Subscribers:
   ├─ AlertaContext: Enviar alerta a admin
   └─ NotificacionContext: Notificar usuario del error
```

**Patrón de Publicación:**
```typescript
async emitIntegrationEvents(movimientoId: string, result: MovimientoRegistroDTO) {
  if (result.estado === 'REGISTRADA_SIESA') {
    await this.eventBus.publish(
      new MovimientoAdicioandoExitoso(result.movimientoId, ...)
    );
    
    // Obtener encabezado para ver si completo
    const encabezado = await this.encabezadoRepo.getById(result.encabezadoId);
    if (encabezado.estado === 'CONCILIADA') {
      await this.eventBus.publish(
        new SalidaInventarioConcluidaEnSIESA(encabezado.numeroSDI, ...)
      );
    }
  } else if (result.estado === 'ERROR') {
    await this.eventBus.publish(
      new ErrorRegistracionMovimientoSIESA(result.movimientoId, ...)
    );
  }
}
```

---

## Método 8: `handleErrores()`

**Firma:**
```typescript
async handleErrores(
  error: any,
  contexto: {
    movimientoId?: string;
    encabezadoId?: string;
    estadoAnterior?: string;
  }
): Promise<ErrorManagementResult>
```

**Matriz de Manejo de Errores:**

| Error | Causa | Acción |
|---|---|---|
| ValidationError | Datos inválidos | Rechazar, retornar detalles |
| EncabezadoNotFoundException | No existe encabezado | Crear si es llamada nueva, sino error 404 |
| SIESATimeoutError | SIESA tarda > 30s | Marcar TIMEOUT, reintentable automático |
| SIESAValidationError | SIESA rechaza datos | Marcar ERROR, reintentable manual |
| SIESAAuthError | Credentials inválidos | No reintentable, escalar |
| DatabaseConstraintError | Violación PK/FK | Transacción ROLLBACK completo |
| StockInsuficienteError | Cantidad > disponible | Reintentable, usuario debe revisar |

**Estrategia de Reintento:**

```
Reintentable automático:
├─ SIESATimeoutError (retry x3 con backoff exponencial)
├─ TransientDatabaseError (retry x2)
└─ Esperar: 1s, 4s, 16s

Reintentable manual (usuario):
├─ SIESAValidationError (usuario fix + reintentar)
├─ StockInsuficienteError (verificar, reintentar)
└─ MovimientoValidationError (revisar datos)

NO reintentable:
├─ SIESAAuthError (contactar admin)
├─ PermissionError (actualizar permisos)
└─ DataIntegrityError (auditoria requerida)
```

---

## Método 9: `generateSalidaSyncResult()`

**Firma:**
```typescript
async generateSalidaSyncResult(
  encabezadoId: string
): Promise<SalidaSyncResultDTO>
```

**Contenido del Resultado:**

```typescript
{
  // Identidad
  numeroSDI: string,
  
  // Estadísticas
  totalMovimientosCreados: number,
  totalMovimientosRegistrados: number,
  totalMovimientosError: number,
  
  // Estado General
  estadoEncabezado: 'PENDIENTE' | 'REGISTRADA_SIESA' | 'CONCILIADA' | 'ERROR',
  tazabilidadTotal: number,
  inconsistencias: number,
  
  // Errores por Tipo
  errores: {
    VALIDATION_ERRORS: ValidationError[],
    SIESA_ERRORS: SIESAError[],
    DATABASE_ERRORS: DatabaseError[]
  },
  
  // Timeline
  tiempoCreacion: Date,
  tiempoUltimaActualizacion: Date,
  duracionTotal: number, // ms
  
  // Recomendaciones
  acciones_requeridas: string[],
  es_reintentable: boolean,
  
  // Auditoria
  usuario_registro: string,
  usuario_ultima_actualizacion: string,
  ip_address: string
}
```

---

# 🔄 TRANSACCIONALIDAD Y CONSISTENCIA

## Garantías ACID

**Atomicidad:**
```
BEGIN TRANSACTION
  ├─ Validar movimiento (fallar antes de update)
  ├─ UPDATE salida_inventario_movimiento
  ├─ UPDATE salida_inventario_encabezado
  └─ UPDATE inventario_siesa_snapshot
COMMIT (todo o nada)
```

**Consistencia:**
```
✓ Restricciones CHECK garantizadas
✓ Foreign keys validadas
✓ Estado encabezado = 'CONCILIADA' 
  IFF cantidad_lineas_registradas == cantidad_lineas_solicitadas
```

**Aislamiento:**
```
Nivel: REPEATABLE READ (MySQL default)
├─ Evita dirty reads
├─ Evita phantom reads
└─ Bloqueo de filas para movimientos en progreso
```

**Durabilidad:**
```
✓ Datos persistidos en MySQL (tablespace)
✓ Log de transacciones (binlog) para recovery
✓ Auditoría completa guardada
```

---

# 📊 Arquitectura de Llamadas

```
HTTP Request (POST /api/salidas/registrar-movimiento)
       ↓
SalidaInventarioController
       ↓
SalidaInventarioService.registrarMovimientoAdicionar()
       ├─ validateMovimiento() ────→ SalidaValidator
       ├─ BEGIN TRANSACTION
       ├─ SIESA API Call ────→ SIESAClientService
       │  ├─ REST: POST /adicionar
       │  ├─ Timeout: 30s
       │  └─ Retry: 3x exponential backoff
       │
       ├─ UPDATE Database ────→ Repository (IsolatedTransaction)
       │  ├─ salida_inventario_movimiento
       │  ├─ salida_inventario_encabezado
       │  └─ inventario_siesa_snapshot
       │
       ├─ INSERT Trazabilidad ────→ linkEntregaToMovimiento()
       │  └─ entregas_siesa_vinculadas
       │
       ├─ Emit Events ────→ EventBus (async)
       │  ├─ MovimientoAdicioandoExitoso
       │  └─ SalidaInventarioConcluidaEnSIESA (si completo)
       │
       └─ COMMIT
              ↓
         HTTP Response
         {
           "success": true,
           "movimientoId": "...",
           "numeroSDI": "...",
           "estado": "REGISTRADA_SIESA",
           "timestamp": "..."
         }
```

---

# 📈 Performance y Optimizaciones

```
Operación               | Tiempo Esperado | Límite
────────────────────────────────────────────────────
validateMovimiento()    | 100ms          | 500ms
createEncabezadoSDI()   | 50ms           | 200ms
addMovimiento()         | 75ms           | 300ms
SIESA API Call          | 2-5s           | 30s timeout
UPDATE Database         | 150ms          | 1s
linkEntregaToMovimiento | 100ms          | 500ms
emitEvents()            | 50ms (async)   | N/A
TOTAL (exitoso)         | 3-7s           | ✓
```

**Índices Recomendados:**
```sql
-- Para búsquedas rápidas durante validación
CREATE INDEX idx_encabezado_estado_co ON salida_inventario_encabezado(estado_integracion, centro_operacion_id);
CREATE INDEX idx_movimiento_estado_encabezado ON salida_inventario_movimiento(estado_movimiento, salida_encabezado_id);
CREATE INDEX idx_entrega_vinculada_entrega ON entregas_siesa_vinculadas(entrega_interna_id);
```

---

**Documento:** Servicio Backend Registro Salida SIESA
**Versión:** 1.0
**Última actualización:** 2026-04-28
**Estado:** 🟢 Completo
