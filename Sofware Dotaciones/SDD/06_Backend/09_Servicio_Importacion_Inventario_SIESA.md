# Servicio Backend: Importación de Inventario SIESA

## 🎯 Propósito

Especificar la estructura, responsabilidades y métodos del servicio `InventorySiesaImportService` que orquesta sincronización de existencias.

---

## 📋 Arquitectura del Servicio

### Ubicación en Proyecto
```
backend/
├── src/
│   ├── services/
│   │   └── InventorySiesaImportService.js  ← Servicio Principal
│   ├── controllers/
│   │   └── siesaInventoryImportController.js
│   ├── middlewares/
│   │   └── validateInventoryFile.js
│   ├── repositories/
│   │   ├── inventorySiesaRepository.js
│   │   ├── siesaInventoryImportationRepository.js
│   │   ├── siesaInventoryStagingRepository.js
│   │   ├── siesaInventoryErrorRepository.js
│   │   └── dimensionRepository.js
│   ├── dto/
│   │   └── InventorySyncDTO.js
│   └── constants/
│       └── inventoryConstants.js
```

---

## 🎛️ Clase: InventorySiesaImportService

### Responsabilidades Principales

```
InventorySiesaImportService
├── Validación de Estructura
│   └── validateFileStructure()
├── Normalización
│   ├── normalizeColumnNames()
│   └── normalizeMonetaryValues()
├── Carga a Staging
│   └── loadToStaging()
├── Validación de Registros
│   └── validateRows()
├── Inactivación de Referencias
│   └── inactivateRemovedReferences()
├── Sincronización
│   └── upsertInventory()
├── Auditoría
│   ├── registerImportLog()
│   └── registerRowErrors()
├── Detección de Cambios
│   └── detectSignificantChanges()
├── Resumen
│   └── generateSyncSummary()
└── Eventos
    └── emitInventoryEvents()
```

---

## � Métodos del Servicio - Documentación Completa

### Entrada Principales del Servicio

```javascript
class InventorySiesaImportService {
  
  /**
   * executeSynchronization()
   * 
   * Método orquestador principal que ejecuta todo el flujo de sincronización.
   * 
   * @param {Object} params
   * @param {Buffer} params.fileBuffer - Buffer del archivo Excel
   * @param {string} params.centroOperacion - "BOG", "MED", "CAL", etc.
   * @param {string} params.bodega - "Bodega Principal", "Bodega Auxiliar", etc.
   * @param {string} params.tipoInventario - "INVDOPROTE" (EPP/SST) o "INVDOTYPP" (Dotación)
   * @param {string} params.observaciones - Observaciones de importación
   * @param {number} params.usuarioId - ID usuario realizando sincronización
   * 
   * @returns {Object} InventorySyncResult con resumen completo
   */
  async executeSynchronization(params) {
    const importacionId = uuidv4();
    
    try {
      // Fase 1: Validar estructura
      const { headerMapping, errors } = await this.validateFileStructure(params.fileBuffer);
      if (errors.length > 0) throw new FileStructureError(errors);
      
      // Fase 2: Normalizar nombres
      const normalizedHeaders = await this.normalizeColumnNames(headerMapping);
      
      // Fase 3: Cargar a staging
      const stagedCount = await this.loadToStaging({
        fileBuffer: params.fileBuffer,
        importacionId,
        ...params
      });
      
      // Fase 4: Validar registros
      const validationResult = await this.validateRows(importacionId);
      
      // Fase 5: Inactivar referencias
      const inactivatedCount = await this.inactivateRemovedReferences(
        params.centroOperacion,
        params.bodega,
        params.tipoInventario,
        importacionId
      );
      
      // Fase 6: Upsert a BD
      const upsertResult = await this.upsertInventory(
        importacionId,
        params.tipoInventario
      );
      
      // Fase 7: Registrar errores
      await this.registerRowErrors(importacionId);
      
      // Fase 8: Generar resumen
      const summary = await this.generateSyncSummary(importacionId);
      
      // Fase 9: Emitir eventos
      await this.emitInventoryEvents(summary, params.tipoInventario);
      
      return summary;
    } catch (error) {
      // Rollback en caso de error
      await this.handleImportError(importacionId, error);
      throw error;
    }
  }
  
  // ─────────────────────────────────────────────────────────────
  
  /**
   * validateFileStructure(fileBuffer)
   * 
   * Valida que archivo Excel tiene exactamente 12 columnas esperadas.
   */
  async validateFileStructure(fileBuffer) {
    // Código aquí valida:
    // ✅ 12 columnas
    // ✅ Nombres exactos (case-insensitive)
    // ✅ Retorna mapping para lectura
    
    return {
      isValid: true,
      headerMapping: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
      errors: []
    };
  }
  
  /**
   * normalizeColumnNames(headers)
   * 
   * Convierte nombres SIESA a snake_case para uso interno.
   */
  async normalizeColumnNames(headers) {
    return [
      "referencia",
      "descripcion_item",
      "bodega",
      "ubicacion",
      "lote",
      "unidad_medida",
      "existencia",
      "cantidad_disponible",
      "costo_promedio_unitario",
      "costo_promedio_total",
      "ultimo_costo_unitario",
      "existencia_actual"
    ];
  }
  
  /**
   * normalizeMonetaryValues(rawValue)
   * 
   * Convierte valores monetarios desde formato SIESA a DECIMAL.
   * Soporta: "$ 5.250,00" (colombiano), "$5,250.00" (US), "5250.00"
   */
  async normalizeMonetaryValues(rawValue) {
    if (!rawValue) return null;
    
    let cleaned = rawValue.replace(/\$/g, '').trim();
    
    // Detectar y convertir formato
    if (cleaned.includes(',') && cleaned.includes('.')) {
      if (cleaned.lastIndexOf('.') > cleaned.lastIndexOf(',')) {
        // US format
        cleaned = cleaned.replace(/,/g, '');
      } else {
        // Colombiano format
        cleaned = cleaned.replace(/\./g, '').replace(',', '.');
      }
    }
    
    const numeric = parseFloat(cleaned);
    if (isNaN(numeric) || numeric < 0) {
      return null;  // Error
    }
    
    return numeric;  // DECIMAL(14,4)
  }
  
  /**
   * loadToStaging(params)
   * 
   * Inserta datos crudos del Excel en tabla temporal staging.
   * Batch: 100 filas por INSERT
   * Performance: ~5000 filas en 5 segundos
   */
  async loadToStaging({ fileBuffer, importacionId, bodega, ...params }) {
    // Lee Excel fila por fila
    // Inserta en siesa_inventario_staging SIN CONVERTIR TIPOS
    // Preserva exactitud: "00234" como "00234" (TEXT)
    
    return {
      stagedRowCount: 1250,
      insertedAt: new Date(),
      firstErrorRow: null
    };
  }
  
  /**
   * validateRows(importacionId)
   * 
   * Valida cada registro en staging.
   * Realiza 7 validaciones diferentes.
   */
  async validateRows(importacionId) {
    // Validación A: Referencia requerida
    // Validación B: Descripción requerida
    // Validación C: Cantidades numéricas ≥ 0
    // Validación D: cantidad_disponible ≤ existencia (CRÍTICO)
    // Validación E: Costos numéricos válidos
    // Validación F: Unidad medida requerida
    // Validación G: Bodega match (warning)
    
    return {
      registrosValidadosOk: 1245,
      registrosError: 5,
      registrosConAdvertencia: 2
    };
  }
  
  /**
   * inactivateRemovedReferences()
   * 
   * Marca como inactivas referencias que estaban activas pero
   * NO aparecen en nuevo export de SIESA.
   * 
   * Esto es importante para:
   * - INVDOPROTE: EPP descontinuado, no comprar más
   * - INVDOTYPP: Modelo de uniforme ya no disponible
   */
  async inactivateRemovedReferences(
    centroOperacion,
    bodega,
    tipoInventario,
    importacionId
  ) {
    // Query: SELECT referencias ACTIVAS en BD para este C.O./Bodega/Tipo
    // Loop: ¿Cada una aparece en staging actual?
    // Si NO: UPDATE activo = FALSE
    // Emitir: ReferenciasInactivadasEvent
    
    return {
      inactivatedCount: 10,
      referencesRemoved: ["REF-001", "REF-002", ...]
    };
  }
  
  /**
   * upsertInventory(importacionId, tipoInventario)
   * 
   * INSERT o UPDATE registros validados en inventario_siesa_snapshot.
   * Transaccional ACID: todo o nada.
   */
  async upsertInventory(importacionId, tipoInventario) {
    // BEGIN TRANSACTION
    
    // Para cada registro validado:
    // - Si existe (by referencia+bodega+tipo): UPDATE
    // - Si NO existe: INSERT
    
    // Comportamiento específico por tipo:
    if (tipoInventario === 'INVDOPROTE') {
      // EPP/SST: Registra cambios para auditoría de seguridad
      // Alert si cantidad_disponible < 10
    } else if (tipoInventario === 'INVDOTYPP') {
      // Dotación: Registra para rotación anual
      // Alert si nuevas tallas/géneros
    }
    
    // Si alguno falla: ROLLBACK
    // Si todos OK: COMMIT
    
    return {
      inserted: 50,
      updated: 1195,
      totalAffected: 1245
    };
  }
  
  /**
   * registerRowErrors(importacionId)
   * 
   * Almacena filas con error en siesa_inventario_errores.
   * Preserva datos completos para investigación.
   */
  async registerRowErrors(importacionId) {
    // Para cada fila en staging que falló validación:
    // INSERT en siesa_inventario_errores
    // Incluir: fila_numero, codigo_error, descripcion, datos_json
    
    return {
      errorRowsRegistered: 5
    };
  }
  
  /**
   * generateSyncSummary(importacionId)
   * 
   * Genera objeto InventorySyncResult con resumen completo.
   */
  async generateSyncSummary(importacionId) {
    return {
      sync_id: importacionId,
      centro_operacion: "BOG",
      bodega: "Bodega Principal",
      tipo_inventario: "INVDOPROTE",
      total_referencias: 1250,
      referencias_nuevas: 50,
      referencias_actualizadas: 1195,
      referencias_inactivadas: 10,
      referencias_error: 5,
      tasa_error: "0.4%",
      duracion_segundos: 12,
      estado: "COMPLETADA_CON_ADVERTENCIAS",
      fecha_inicio: new Date(),
      fecha_termino: new Date()
    };
  }
  
  /**
   * emitInventoryEvents(summary, tipoInventario)
   * 
   * Emite eventos de dominio para notificar cambios.
   * Eventos específicos por tipo de inventario.
   */
  async emitInventoryEvents(summary, tipoInventario) {
    // Evento Base: InventarioSincronizadoEvent
    this.eventBus.emit('InventarioSincronizadoEvent', {
      sync_id: summary.sync_id,
      referencias_nuevas: summary.referencias_nuevas,
      referencias_actualizadas: summary.referencias_actualizadas,
      estado: summary.estado
    });
    
    // Evento Específico por Tipo
    if (tipoInventario === 'INVDOPROTE') {
      this.eventBus.emit('InventarioEPPSincronizadoEvent', {
        sync_id: summary.sync_id,
        alertar_seguridad: summary.referencias_error > 0,
        stock_bajo_items: 5  // Items < 10 unidades
      });
    } else if (tipoInventario === 'INVDOTYPP') {
      this.eventBus.emit('InventarioDotacionSincronizadoEvent', {
        sync_id: summary.sync_id,
        nuevas_tallas: 3,
        nuevos_colores: 2,
        impacto_rotacion: "Actualizado"
      });
    }
    
    // Eventos Condicionales
    if (summary.referencias_inactivadas > 0) {
      this.eventBus.emit('ReferenciasInactivadasEvent', {
        references_removed: summary.referencias_inactivadas,
        razon: "No disponibles en SIESA"
      });
    }
    
    if (summary.referencias_error > 0) {
      this.eventBus.emit('SincronizacionConErroresEvent', {
        error_count: summary.referencias_error,
        tasa_error: summary.tasa_error
      });
    }
  }
}
```

---

## 📋 Errores Esperados y Códigos

**Por Validación:**
- `VALIDATION_REFERENCIA_MISSING`: Referencia vacía
- `VALIDATION_DESC_EMPTY`: Descripción vacía
- `VALIDATION_UM_MISSING`: Unidad medida faltante
- `VALIDATION_EXISTENCIA_FORMAT`: Existencia no numérica
- `VALIDATION_CANTIDAD_FORMAT`: Cant. disponible no numérica
- `VALIDATION_CANTIDAD_MAYOR_EXISTENCIA`: Cant. > Existencia (⚠️ CRÍTICO)
- `VALIDATION_COSTO_FORMAT`: Costo no numérico
- `WARNING_MISMATCH_BODEGA`: Bodega Excel ≠ bodega parámetro

**Por Procesamiento:**
- `INVALID_FILE_STRUCTURE`: Excel sin 12 columnas
- `FILE_READ_ERROR`: Error leyendo Excel
- `DATABASE_ERROR`: Error en operación BD
- `TRANSACTION_ROLLBACK`: Falló transacción, rollback total

---

## 🔌 Integración con Otros Contextos

| Contexto Destino | Evento Emitido | Acción Resultante |
|---|---|---|
| **Gestión de Entregas** | InventarioSincronizadoEvent | Recarga validación stock disponible |
| **Gestión de Reportes** | InventarioEPPSincronizadoEvent | Actualiza dashboard EPP/SST |
| **Gestión de Reportes** | InventarioDotacionSincronizadoEvent | Actualiza dashboard dotación anual |
| **Gestión de Auditoría** | InventarioCambiadoEvent | Registra cambios para cumplimiento |
| **Alertas de Seguridad** | StockBajoAlertaEvent | Notifica si EPP < 10 unidades |

---

### 5. `validateRows(importationId)`

**Responsabilidad:**
Validar cada registro en staging según reglas de negocio.

**Salida:**
```javascript
{
  validRowCount: number,
  invalidRowCount: number,
  errors: Array<{
    filaNumero: number,
    codigoError: string,
    descripcion: string,
    datosCompletos: object
  }>
}
```

**Validaciones:**

| Validación | Regla | Código Error |
|---|---|---|
| **Referencia Requerida** | referencia NOT NULL y NOT EMPTY | `VALIDATION_REFERENCIA_MISSING` |
| **Descripción Requerida** | descripcion_item NOT NULL y NOT EMPTY | `VALIDATION_DESC_EMPTY` |
| **Unidad Medida Requerida** | unidad_medida NOT NULL y NOT EMPTY | `VALIDATION_UM_MISSING` |
| **Existencia Válida** | Número ≥ 0, convertible a DECIMAL | `VALIDATION_EXISTENCIA_FORMAT` |
| **Cantidad Disponible Válida** | Número ≥ 0, convertible a DECIMAL | `VALIDATION_CANTIDAD_FORMAT` |
| **Cantidad ≤ Existencia** | cantidad_disponible ≤ existencia | `VALIDATION_CANTIDAD_MAYOR_EXISTENCIA` |
| **Costos Válidos** | Números ≥ 0 si presentes | `VALIDATION_COSTO_FORMAT` |

**Comportamiento:**
- Ejecuta validaciones en orden
- Si FALLA → registra en array errors (no detiene)
- Continúa hasta validar todas
- Retorna conteos y lista de errores

---

### 6. `inactivateRemovedReferences(importationId, centroOp, bodega, tipoInv, stagedReferences)`

**Responsabilidad:**
Marcar como inactivas referencias que estaban en BD pero ya no están en nuevo export.

**Entrada:**
```javascript
{
  importationId: UUID,
  centroOperacion: string,
  bodega: string,
  tipoInventario: string,
  stagedReferences: Array<string> // [ref1, ref2, ref3, ...]
}
```

**Salida:**
```javascript
{
  inactivatedCount: number,
  inactivatedReferences: Array<{
    referencia: string,
    descripcion: string
  }>
}
```

**Comportamiento:**
1. Query referencias activas en BD para este C.O./bodega/tipo
2. Para cada resultado BD: ¿Está en stagedReferences?
3. Si NO → UPDATE `activo = FALSE`
4. Contador: referencias_inactivadas ++
5. Emitir evento: `ReferenciasInactivadasEvent`

---

### 7. `upsertInventory(importationId, validRecords)`

**Responsabilidad:**
Sincronizar inventario validado a tabla principal (INSERT o UPDATE).

**Entrada:**
```javascript
{
  importationId: UUID,
  validRecords: Array<validatedRecord>
}
```

**Salida:**
```javascript
{
  insertedCount: number,
  updatedCount: number,
  errors: Array<{ fila: number, error: string }>
}
```

**Lógica:**

1. **Para CADA registro validado:**

2. **Buscar en `inventario_siesa_snapshot`:**
   ```sql
   SELECT id FROM inventario_siesa_snapshot
   WHERE referencia_siesa = [record.referencia]
   AND codigo_bodega = [parámetro.bodega]
   AND tipo_inventario_siesa = [parámetro.tipo]
   ```

3. **Si EXISTE:**
   - **Acción:** UPDATE
   - **Campos:** descripcion_item, ubicacion, lote, unidad_medida,
     existencia, cantidad_disponible, costo_promedio_unitario,
     costo_promedio_total, ultimo_costo_unitario, existencia_actual,
     fecha_sincronizacion = NOW(), importacion_id, actualizado_en = NOW()
   - **Contador:** updatedCount ++
   - **Auditoría:** Si cantidad_disponible cambió significativamente, registrar

4. **Si NO EXISTE:**
   - **Acción:** INSERT
   - **Campos:** referencia_siesa, codigo_bodega, codigo_centro_operacion,
     tipo_inventario_siesa, descripcion_item, ubicacion, lote, unidad_medida,
     existencia, cantidad_disponible, existencia_actual, costos, activo = TRUE,
     fecha_sincronizacion = NOW(), importacion_id = UUID, creado_en = NOW()
   - **Contador:** insertedCount ++
   - **Auditoría:** Registrar referencia nueva

5. **Transacción ÚNICA para todos los upserts:**
   ```
   BEGIN TRANSACTION
     for (cada registro válido):
       if (existe):
         UPDATE ...
       else:
         INSERT ...
   COMMIT (si OK) o ROLLBACK (si error)
   ```

**Performance:**
- Batch de 50 registros por transacción
- Expected: 5000 registros en ~12 segundos

---

### 8. `detectSignificantChanges(importationId, updateDetails)`

**Responsabilidad:**
Identificar cambios significativos en existencias para auditoría/alertas.

**Entrada:**
```javascript
{
  importationId: UUID,
  updateDetails: Array<{
    referencia: string,
    cantidad_disponible_anterior: number,
    cantidad_disponible_nueva: number,
    existencia_anterior: number,
    existencia_nueva: number
  }>
}
```

**Salida:**
```javascript
{
  cambiosSignificativos: Array<{
    referencia: string,
    tipo: "AUMENTO" | "DISMINUCION" | "CRITICO",
    cantidad_anterior: number,
    cantidad_nueva: number,
    variacion_porcentaje: number
  }>
}
```

**Criterios Significativos:**
- CRITICO: cantidad_disponible < 10 (stock bajo)
- DISMINUCION: cantidad_nueva < cantidad_anterior × 0.8 (caída >20%)
- AUMENTO: cantidad_nueva > cantidad_anterior × 1.2 (aumento >20%)

**Uso:** Para auditoría y alertas a usuarios

---

### 9. `registerImportLog(importationId, summary)`

**Responsabilidad:**
Actualizar registro en `siesa_importaciones_inventario` con resultados finales.

**Entrada:**
```javascript
{
  importationId: UUID,
  summary: {
    totalReferences: number,
    referencesNewas: number,
    referencesActualizadas: number,
    referencesInactivadas: number,
    referencesError: number,
    estado: "COMPLETADA" | "COMPLETADA_CON_ADVERTENCIAS" | "FALLIDA",
    duracion: number // segundos
  }
}
```

**Comportamiento:**
```sql
UPDATE siesa_importaciones_inventario SET
  referencias_nuevas = ?,
  referencias_actualizadas = ?,
  referencias_inactivadas = ?,
  referencias_error = ?,
  estado_importacion = ?,
  observaciones = ?,
  fecha_completacion = NOW()
WHERE id = ?
```

**Estados Finales:**
- `COMPLETADA`: 0 errores
- `COMPLETADA_CON_ADVERTENCIAS`: < 1% error rate
- `FALLIDA`: > 1% error rate O transacción upsert falló

---

### 10. `registerRowErrors(importationId, errorList)`

**Responsabilidad:**
Insertar registros con errores en tabla `siesa_inventario_errores`.

**Entrada:**
```javascript
{
  importationId: UUID,
  errorList: Array<{
    filaNumero: number,
    codigoError: string,
    descripcion: string,
    datosCompletos: object
  }>
}
```

**Comportamiento:**
- Batch inserts de 100 registros
- No detiene si error al registrar error
- Completa el mayor número posible

---

### 11. `generateSyncSummary(importationId)`

**Responsabilidad:**
Crear objeto de resumen para retornar al usuario.

**Salida:**
```javascript
InventorySyncSummary {
  syncId: UUID,
  timestamp: DateTime,
  centroOperacion: string,
  bodega: string,
  tipoInventario: string,
  totalReferences: number,
  referencesNewas: number,
  referencesActualizadas: number,
  referencesInactivadas: number,
  referencesError: number,
  estado: "COMPLETADA" | "COMPLETADA_CON_ADVERTENCIAS" | "FALLIDA",
  duracion_segundos: number,
  cambiosSignificativos: Array<{ referencia, tipo, variacion }>,
  erroresDetalle: Array<{ fila, codigo, descripcion }>
}
```

---

### 12. `emitInventoryEvents(summary, cambios)`

**Responsabilidad:**
Publicar eventos de dominio.

**Eventos:**
1. `InventarioSincronizadoEvent` → EntregaService, ReportesService
2. `ReferenciasInactivadasEvent` (si hay inactivadas)
3. `StockBajoAlertaEvent` (si hay referencias con stock < 10)
4. `ReferenciasNuevasEvent` (si hay nuevas referencias)

---

## 🔄 Orquestación: Método Principal

### `executeSynchronization(fileBuffer, centroOp, bodega, tipoInv, usuarioId, observaciones)`

**Flujo:**

```javascript
async executeSynchronization(...) {
  
  Step 1: Crear registro de importación
  ├─ importationId = generateUUID()
  ├─ INSERT siesa_importaciones_inventario (estado='PENDIENTE')
  └─ Estado: PENDIENTE
  
  Step 2: Validar estructura
  ├─ validateFileStructure(fileBuffer)
  ├─ Si FALLA → UPDATE estado='FALLIDA', throw error, retorna 400
  └─ Estado: EN_PROCESO
  
  Step 3: Normalizar columnas
  ├─ headers = normalizeColumnNames(fileBuffer)
  
  Step 4: Cargar a staging
  ├─ loadToStaging(importationId, fileBuffer, headers, centroOp, bodega, tipoInv)
  ├─ Si FALLA → UPDATE estado='FALLIDA', throw error, retorna 500
  └─ Estado: ETAPA_STAGING
  
  Step 5: Validar filas
  ├─ validationResult = validateRows(importationId)
  ├─ Si hay errores → registerRowErrors(importationId, validationResult.errors)
  └─ Estado: VALIDANDO
  
  Step 6: Inactivar referencias removidas
  ├─ inactiveResult = inactivateRemovedReferences(...)
  └─ Emitir eventos si hay inactivadas
  
  Step 7: Upsert inventario
  ├─ upsertResult = upsertInventory(importationId, validRecords)
  ├─ Si FALLA → UPDATE estado='FALLIDA', ROLLBACK, throw error, retorna 500
  
  Step 8: Detectar cambios significativos
  ├─ cambios = detectSignificantChanges(importationId, updateDetails)
  
  Step 9: Registrar log de importación
  ├─ registerImportLog(importationId, summary)
  └─ Estado: COMPLETADA (o CON_ADVERTENCIAS)
  
  Step 10: Generar resumen
  ├─ summary = generateSyncSummary(importationId)
  
  Step 11: Emitir eventos
  ├─ emitInventoryEvents(summary, cambios)
  
  Step 12: Retornar resultado
  └─ return { success: true, summary }
}
```

---

## 🛡️ Seguridad

- ✅ Validación de `usuarioId`: debe tener rol ADMIN
- ✅ Archivo temporal eliminado tras procesamiento
- ✅ Tabla snapshot no es editable manualmente
- ✅ Toda operación registrada en auditoría
- ✅ Upsert transaccional: no quedan registros inconsistentes

---

## 📊 Métricas

| Métrica | Umbral | Alerta |
|---|---|---|
| Tiempo total sincronización | < 30s | > 60s |
| % registros error | < 1% | > 2% |
| Registros/segundo | > 150 | < 100 |
| Inconsistencias cantidad | 0 | > 0 |

---

**Documento:** Servicio Backend Importación Inventario SIESA  
**Versión:** 1.0  
**Última actualización:** 2026-04-27  
**Estado:** 🟢 Completo
