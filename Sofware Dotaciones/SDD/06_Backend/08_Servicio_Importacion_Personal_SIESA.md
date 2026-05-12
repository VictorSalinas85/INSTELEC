# Servicio Backend: Importación de Personal SIESA

## 🎯 Propósito

Especificar la estructura, responsabilidades y métodos del servicio `PersonalSiesaImportService` que orquesta el ciclo completo de importación.

---

## 📋 Arquitectura del Servicio

### Ubicación en Proyecto
```
backend/
├── src/
│   ├── services/
│   │   └── PersonalSiesaImportService.js  ← Servicio Principal
│   ├── controllers/
│   │   └── siesaImportController.js
│   ├── middlewares/
│   │   └── validateSiesaFile.js
│   ├── repositories/
│   │   ├── collaboratorRepository.js
│   │   ├── siesaImportationRepository.js
│   │   ├── siesaStagingRepository.js
│   │   ├── siesaErrorRepository.js
│   │   └── dimensionRepository.js
│   ├── dto/
│   │   └── SiesaImportationDTO.js
│   └── constants/
│       └── siesaConstants.js
```

---

## 🎛️ Clase: PersonalSiesaImportService

### Responsabilidades Principales

```
PersonalSiesaImportService
├── Validación de Estructura
│   └── validateFileStructure()
├── Normalización
│   └── normalizeColumnNames()
├── Carga a Staging
│   └── loadToStaging()
├── Filtrado
│   └── filterActiveEmployees()
├── Validación de Registros
│   └── validateRows()
├── Sincronización
│   └── upsertEmployees()
├── Auditoría
│   ├── registerImportLog()
│   └── registerRowErrors()
├── Resumen
│   └── generateImportSummary()
└── Eventos
    └── emitImportationEvent()
```

---

## 📖 Métodos del Servicio

### 1. `validateFileStructure(fileBuffer)`

**Responsabilidad:**
Validar que el archivo Excel tiene exactamente 22 columnas con nombres esperados.

**Entrada:**
```javascript
{
  fileBuffer: Buffer,           // Contenido del archivo
  expectedColumns: Array<string> // Columnas esperadas (22)
}
```

**Salida:**
```javascript
{
  isValid: boolean,
  errors: Array<string>,        // Listado de errores si inválido
  headerMapping: Map<string, number> // Mapeo columna → índice
}
```

**Comportamiento:**
1. Lee primera fila del Excel (encabezados)
2. Compara contra lista de 22 columnas esperadas
3. Normaliza nombres (trim, minúsculas, espacios → underscores)
4. Si faltan columnas o hay columnas inesperadas → Error
5. Si OK → Retorna mapping para lectura de datos

**Errores Posibles:**
- "MISSING_COLUMNS: Se esperaban 22 columnas, encontradas X"
- "INVALID_HEADER: Columna requerida 'Nombre del empleado' no encontrada"
- "COLUMN_NAME_MISMATCH: Encabezado 'Empleado SIESA' inválido"

---

### 2. `normalizeColumnNames(headers)`

**Responsabilidad:**
Convertir nombres de columnas SIESA a formato DB (snake_case).

**Entrada:**
```javascript
headers: Array<string> = [
  "Código interno",
  "Empleado",
  "Nombre del empleado",
  ...
]
```

**Salida:**
```javascript
normalizedHeaders: Array<string> = [
  "codigo_interno",
  "empleado",
  "nombre_del_empleado",
  ...
]
```

**Reglas de Normalización:**
1. Convertir a minúsculas
2. Remover acentos (ñ → n, á → a, etc.)
3. Espacios → underscores
4. Caracteres especiales (., /) → underscores
5. Trim inicial y final

**Ejemplo:**
- "Descripción del C.O." → "descripcion_del_c_o"
- "Fecha Ingreso" → "fecha_ingreso"

---

### 3. `loadToStaging(importationId, fileBuffer, headers)`

**Responsabilidad:**
Insertar todas las filas del Excel en tabla `siesa_personal_staging` sin validar (carga temporal).

**Entrada:**
```javascript
{
  importationId: UUID,
  fileBuffer: Buffer,
  headers: Array<string> (ya normalizadas)
}
```

**Salida:**
```javascript
{
  stagedRowCount: number,
  insertedAt: DateTime,
  firstErrorRow: number | null
}
```

**Comportamiento:**
1. Itera filas 2 a N del Excel (fila 1 = encabezados, saltada)
2. Para cada fila: extrae 22 valores en orden de headers
3. Crea objeto Row con campos normalizados
4. INSERT INTO siesa_personal_staging (importation_id, fila_numero, [22 campos])
5. Batch inserts para performance (ej. cada 100 filas)
6. Si error en fila → registrar fila_numero, continuar
7. Retorna cantidad de filas staged exitosamente

**Errores Esperados:**
- "STAGING_INSERT_ERROR: Error al insertar fila 45"
- "DB_CONNECTION_ERROR: Base de datos no disponible"

**Performance:**
- Batch size: 100 filas por INSERT
- Expected: 500 filas en ~3 segundos

---

### 4. `filterActiveEmployees(importationId)`

**Responsabilidad:**
Identificar y contar registros donde `estado` = "Activo" (case-insensitive).

**Entrada:**
```javascript
{
  importationId: UUID
}
```

**Salida:**
```javascript
{
  activeCount: number,
  inactiveCount: number,
  activeRowIds: Array<number> // IDs de siesa_personal_staging para activos
}
```

**Query:**
```sql
SELECT id, fila_numero, estado 
FROM siesa_personal_staging
WHERE importation_id = ?
```

**Lógica:**
1. Carga todos los registros staging para esta importación
2. Filtra donde `LOWER(estado)` = "activo"
3. Contabiliza omitidos (inactivos, suspendidos, etc.)
4. Actualiza `siesa_importaciones.registros_activos` y `registros_omitidos`

**Notas:**
- Case-insensitive: "ACTIVO", "Activo", "activo" todos válidos
- Los omitidos NO son errores, son ignorados silenciosamente
- Se registran en auditoría como "REGISTROS_OMITIDOS"

---

### 5. `validateRows(importationId)`

**Responsabilidad:**
Validar cada registro activo según reglas de negocio.

**Entrada:**
```javascript
{
  importationId: UUID
}
```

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

**Validaciones Ejecutadas:**

| Validación | Regla | Código Error |
|---|---|---|
| **ID Requerido** | (empleado_siesa OR codigo_interno) NOT NULL | `VALIDATION_PERSONAL_ID_MISSING` |
| **Nombre Requerido** | nombre_del_empleado NOT NULL y NOT EMPTY | `VALIDATION_NOMBRE_EMPTY` |
| **Fecha Ingreso Válida** | Formato YYYY-MM-DD válido | `VALIDATION_FECHA_FORMATO` |
| **Único en Lote** | codigo_interno no duplicado en mismo importation_id | `DUPLICATE_IN_FILE` |
| **NDC Formato** | Si presente, debe ser numérico (opcional) | `VALIDATION_NDC_FORMATO` |
| **Centro Costo Válido** | Si presente, id_ccosto debe existir en dimensión | `VALIDATION_CCOSTO_NOTFOUND` |

**Comportamiento:**
1. Por cada registro activo:
   - Ejecuta validaciones en orden
   - Si FALLA → registra en array `errors`
   - Si PASA → marca como validado
2. Valores pueden ser NULL (excepto nombre y al menos un ID)
3. No detiene ejecución si una validación falla
4. Continúa hasta validar todos

**Duplicados en Archivo:**
- Si hay múltiples filas con mismo `codigo_interno`:
  - Procesar última ocurrencia
  - Registrar "DUPLICATE_IN_FILE" como advertencia
  - No incluir en `invalidRowCount` (es advertencia, no error)

---

### 6. `upsertEmployees(importationId)`

**Responsabilidad:**
Sincronizar colaboradores validados a tabla `colaboradores` (INSERT o UPDATE).

**Entrada:**
```javascript
{
  importationId: UUID
}
```

**Salida:**
```javascript
{
  insertedCount: number,
  updatedCount: number,
  errors: Array<{ 
    filaNumero: number, 
    error: string 
  }>
}
```

**Lógica:**

1. **Para CADA registro activo y validado en staging:**

2. **Buscar en colaboradores:**
   ```sql
   SELECT id FROM colaboradores 
   WHERE codigo_interno_siesa = ?
   ```

3. **Si EXISTE:**
   - **Acción:** UPDATE
   - **Campos:** nombre_completo, ndc, estado, estado_siesa, descripcion_estado_siesa, 
     id_cargo_siesa, cargo, id_centro_operacion_siesa, centro_operacion,
     id_centro_costo_siesa, centro_costo, id_proyecto_siesa, proyecto,
     id_unidad_negocio_siesa, unidad_negocio, id_grupo_empleados_siesa, grupo_empleados,
     fecha_ingreso, fecha_sustitucion, descripcion_genera_etiqueta, notas,
     fecha_ultima_sincronizacion = NOW()
   - **Contador:** updatedCount ++

4. **Si NO EXISTE:**
   - **Acción:** INSERT
   - **Campos:** codigo_interno_siesa, empleado_siesa, nombre_completo, ndc, estado, 
     estado_siesa, descripcion_estado_siesa, [22 campos SIESA], 
     activo = TRUE, fecha_ultima_sincronizacion = NOW(), creado_en = NOW()
   - **Contador:** insertedCount ++

5. **Upsert dentro de Transacción ÚNICA:**
   ```javascript
   BEGIN TRANSACTION
   for (cada registro válido):
     if (existe):
       UPDATE ...
     else:
       INSERT ...
   COMMIT (si todo OK) o ROLLBACK (si error)
   ```

6. **Si error en cualquier UPDATE/INSERT:**
   - ROLLBACK completo (transacción atómica)
   - Registrar error con fila_numero
   - Retornar al orquestador para manejo

**Campos Sincronizados:**
- Todos los 22 campos SIESA mapeados a colaboradores
- `estado` siempre = 'ACTIVO' (local)
- `estado_siesa` = valor exacto de SIESA (puede variar)

**Performance:**
- Batch de 50 registros por transacción (evitar timeouts)
- Expected: 500 registros en ~8 segundos

---

### 7. `registerImportLog(importationId, summary)`

**Responsabilidad:**
Actualizar registro en `siesa_importaciones` con resultados finales.

**Entrada:**
```javascript
{
  importationId: UUID,
  summary: {
    totalRegistros: number,
    registrosActivos: number,
    registrosInsertados: number,
    registrosActualizados: number,
    registrosOmitidos: number,
    registrosError: number,
    estado: "COMPLETADA" | "COMPLETADA_CON_ADVERTENCIAS" | "FALLIDA"
  }
}
```

**Salida:**
```javascript
{
  success: boolean,
  recordsUpdated: number
}
```

**Comportamiento:**
```sql
UPDATE siesa_importaciones SET
  registros_insertados = ?,
  registros_actualizados = ?,
  registros_omitidos = ?,
  registros_error = ?,
  estado_importacion = ?,
  observaciones = ?,
  fecha_completacion = NOW()
WHERE id = ?
```

**Estados Finales:**
- `COMPLETADA`: 0 errores
- `COMPLETADA_CON_ADVERTENCIAS`: < 5% registros con error
- `FALLIDA`: > 5% registros con error O transacción upsert falló

**Observaciones Dinámicas:**
```
"Importación finalizada: 470 registros procesados.
 Nuevos: 250, Actualizados: 220, Omitidos: 20, Errores: 5.
 Revisar detalles en tabla siesa_personal_errores."
```

---

### 8. `registerRowErrors(importationId, errorList)`

**Responsabilidad:**
Insertar registros con errores en tabla `siesa_personal_errores` para auditoría.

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

**Salida:**
```javascript
{
  registeredCount: number,
  registerErrors: Array<string> // Si hay errores al registrar errores
}
```

**Comportamiento:**
```sql
INSERT INTO siesa_personal_errores 
  (importation_id, fila_numero, codigo_error, descripcion_error, datos_fila_json)
VALUES (?, ?, ?, ?, ?)
```

**Batch Insert:**
- Agrupa inserts en lotes de 100 registros
- Si error → registra en array y continúa
- No detiene procesamiento

**Datos JSON:**
- Almacena objeto completo de la fila
- Cuidado con datos sensibles: no exponer NDC/nombres en logs públicos
- Usar para debugging posterior

---

### 9. `generateImportSummary(importationId)`

**Responsabilidad:**
Crear objeto de resumen para retornar al usuario.

**Entrada:**
```javascript
{
  importationId: UUID
}
```

**Salida:**
```javascript
ImportationSummary {
  importationId: UUID,
  timestamp: DateTime,
  totalRegistros: number,
  registrosActivos: number,
  registrosInsertados: number,
  registrosActualizados: number,
  registrosOmitidos: number,
  registrosError: number,
  estado: "COMPLETADA" | "COMPLETADA_CON_ADVERTENCIAS" | "FALLIDA",
  duracion_segundos: number,
  erroresDetalle: Array<{
    filaNumero: number,
    codigo: string,
    descripcion: string
  }>
}
```

**Cálculos:**
- `duracion_segundos` = fecha_completacion - fecha_importacion
- `erroresDetalle` = SELECT fila_numero, codigo_error, descripcion_error FROM siesa_personal_errores

**Formato para UI:**
```json
{
  "status": "⚠ COMPLETADA CON ADVERTENCIAS",
  "mensaje": "Importación finalizada con 5 errores",
  "totales": {
    "procesados": 470,
    "nuevos": 250,
    "actualizados": 220
  },
  "problemas": {
    "omitidos": 20,
    "errores": 5
  },
  "duracion": "12 segundos",
  "proximosPasos": [
    "Revisar 5 registros con error en detalles",
    "Corregir en SIESA y reintentear si es necesario"
  ]
}
```

---

### 10. `emitImportationEvent(summary)`

**Responsabilidad:**
Publicar evento de dominio para que otros contextos reaccionen.

**Entrada:**
```javascript
{
  summary: ImportationSummary (ver método anterior)
}
```

**Evento Emitido:**
```javascript
PersonalImportedEvent {
  type: "personal.imported",
  aggregateId: importationId,
  occurredAt: DateTime,
  payload: {
    registrosInsertados: number,
    registrosActualizados: number,
    nuevosCodigos: Array<string> // códigos_internos_siesa de nuevos
  }
}
```

**Consumidores:**
- **Gestión de Colaboradores Context:** Actualiza listado de colaboradores disponibles
- **Gestión de Entregas Context:** Valida que colaborador existe en BD local
- **Auditoría Context:** Registra evento en tabla auditoria_eventos

**Propagación:**
- Event Bus (Message Queue, Pub/Sub o simple emit local)
- Asincrónico: No bloquea retorno a usuario

---

## 🔄 Orquestación: Método Principal

### `executeImportation(fileBuffer, usuarioId, observaciones)`

**Responsabilidad:**
Coordinar todo el flujo de importación de principio a fin.

**Entrada:**
```javascript
{
  fileBuffer: Buffer,        // Contenido del archivo Excel
  usuarioId: UUID,           // Administrador que importa
  observaciones: string      // Notas (ej. "Importación semanal")
}
```

**Salida:**
```javascript
{
  success: boolean,
  summary: ImportationSummary,
  httpStatus: number
}
```

**Flujo Orquestado:**

```javascript
async executeImportation(fileBuffer, usuarioId, observaciones) {
  
  Step 1: Crear registro de importación
  ├─ importationId = generateUUID()
  ├─ INSERT siesa_importaciones (importationId, usuario_id, estado='PENDIENTE')
  └─ Estado: PENDIENTE
  
  Step 2: Validar estructura
  ├─ validateFileStructure(fileBuffer)
  ├─ Si FALLA → UPDATE estado='FALLIDA', throw error, retorna 400
  └─ Estado: EN_PROCESO
  
  Step 3: Normalizar columnas
  ├─ headers = normalizeColumnNames(fileBuffer)
  
  Step 4: Cargar a staging
  ├─ loadToStaging(importationId, fileBuffer, headers)
  ├─ Si FALLA → UPDATE estado='FALLIDA', throw error, retorna 500
  └─ Estado: ETAPA_STAGING
  
  Step 5: Filtrar activos
  ├─ filterActiveEmployees(importationId)
  └─ Estado: VALIDANDO
  
  Step 6: Validar filas
  ├─ validationResult = validateRows(importationId)
  ├─ Si hay errores → registerRowErrors(importationId, validationResult.errors)
  
  Step 7: Upsert colaboradores
  ├─ upsertResult = upsertEmployees(importationId)
  ├─ Si FALLA → UPDATE estado='FALLIDA', ROLLBACK, throw error, retorna 500
  
  Step 8: Registrar log de importación
  ├─ registerImportLog(importationId, summary)
  └─ Estado: COMPLETADA (o CON_ADVERTENCIAS)
  
  Step 9: Generar resumen
  ├─ summary = generateImportSummary(importationId)
  
  Step 10: Emitir evento
  ├─ emitImportationEvent(summary)
  
  Step 11: Retornar resultado
  └─ return { success: true, summary }
}
```

**Transaccionalidad:**
- Cada step es atómico
- Step 7 (upsert) es ACID con ROLLBACK si falla
- Si falla cualquier step anterior → estado = FALLIDA
- No se propaga importación parcial

**Error Handling:**
```javascript
try {
  await this.validateFileStructure()
  await this.loadToStaging()
  await this.filterActiveEmployees()
  await this.validateRows()
  await this.upsertEmployees()  // TRANSACCIÓN
} catch (error) {
  await updateImportationStatus('FALLIDA', error.message)
  throw new ImportationException(error)
}
```

---

## 🛡️ Seguridad en Servicio

**Restricciones Implementadas:**

1. ✅ Validación de `usuarioId`: debe tener rol ADMIN
2. ✅ Archivo temporal eliminado tras procesamiento (30 minutos)
3. ✅ NDC/nombres NO aparecen en logs públicos (mascara en debug)
4. ✅ Datos personales en JSON de errores SOLO accesible por admin
5. ✅ Toda operación registrada en auditoria_eventos con usuario_id
6. ✅ Upsert transaccional: no quedan registros inconsistentes

**No Implementado (Futuro):**
- ❌ Automatización RPA de login SIESA
- ❌ Almacenamiento de credenciales SIESA
- ❌ Descarga automática del Excel

---

## 📊 Métricas & Monitoring

**Métricas Capturadas:**

| Métrica | Umbral | Alerta |
|---|---|---|
| Tiempo total importación | < 60s | > 120s |
| % registros error | < 2% | > 5% |
| Registros/segundo | > 8 | < 5 |
| Duplicados detectados | 0 | > 0 (advertencia) |

**Logs Generados:**
- INFO: Importación iniciada (timestmap, usuario, archivo)
- INFO: Registros en staging (cantidad)
- INFO: Registros validados (cantidad, errores)
- WARNING: Registros con error (código, fila)
- INFO: Importación completada (resumen)
- ERROR: Cualquier excepción

---

**Documento:** Servicio Backend Importación SIESA  
**Versión:** 1.0  
**Última actualización:** 2026-04-27  
**Estado:** 🟢 Completo
