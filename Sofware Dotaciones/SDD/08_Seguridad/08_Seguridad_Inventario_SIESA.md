# Seguridad & Auditoría: Inventario SIESA

## 🎯 Propósito

Documentar controles de seguridad, auditoría y cumplimiento normativo para sincronización de existencias desde SIESA Enterprise.

---

## 🔐 Principios Fundamentales de Integridad

### 1. SIESA es Fuente Oficial ÚNICA

**Regla Core:**
- SIESA Módulo Comercial es autoridad exclusiva en inventario
- BD local MySQL es copia operativa sincronizada, NO editable manualmente
- Tabla `inventario_siesa_snapshot` es snapshot de SIESA (inmutable post-importación)
- Única forma de cambiar: nueva importación desde SIESA

**Implementación:**
```
Tabla inventario_siesa_snapshot
├─ Permisos: READ para todos servicios, no UPDATE directo
├─ INSERT/UPDATE: Solo vía InventorySiesaImportService
├─ API: No expone endpoints PUT/POST para edición manual
├─ Intento edición manual:
│  ├─ Registrado en auditoría como "INTENTO_EDICION_SNAPSHOT"
│  ├─ Rechazado por aplicación
│  └─ Alerta a administrador
└─ Reconciliación: Posible reexportar desde SIESA si inconsistencias
```

### 2. Integridad Crítica de `cantidad_disponible`

**Regla Core:**
- `cantidad_disponible` es **DATO CRÍTICO** para validación de entregas
- Debe ser exacto: NUNCA cantidad_disponible > existencia
- CHECK constraint en BD + validación aplicación (doble capa)
- Errores aquí afectan seguridad laboral (no hay EPP cuando se necesita)

**Implementación:**
```
Validación Estructura:
├─ Validación Stage 1: Archivo Excel debe tener 12 columnas exactas
├─ Validación Stage 2: cantidad_disponible debe ser numérica
├─ Validación Stage 3: cantidad_disponible ≤ existencia (rechazar si no)
├─ Validación Stage 4: DB constraint CHECK (cantidad_disponible <= existencia)
└─ Validación Stage 5: Transacción ACID (todo o nada)

Si falla cantidad_disponible > existencia:
  ├─ Registrar fila en siesa_inventario_errores
  ├─ Código: "VALIDATION_CANTIDAD_MAYOR_EXISTENCIA"
  ├─ Auditoría: Registrar inconsistencia SIESA
  ├─ PERMITIR continuar (no abortar importación)
  └─ Notificar: "Posible error en SIESA, revisar fila [N]"
```

### 3. Diferenciación de Tipos de Inventario

**INVDOPROTE - EPP/SST (Protección Personal)**

Reglas específicas:
- ✅ Reemplazables por desgaste/caducidad
- ✅ No pertenecen a persona (inventario comunitario)
- ✅ Cantidad_disponible **CRÍTICA** para seguridad laboral
- ✅ Entregas sin talla/géneros específicos (solo cantidad)
- ✅ Devoluciones aceptan items dañados (descarte)

Auditoría especializada:
- Cambios en INVDOPROTE se priorizan (seguridad laboral)
- Stock bajo (<10) en EPP = alerta inmediata a Gerente SST
- Importación INVDOPROTE genera evento: `InventarioEPPSincronizadoEvent`

**INVDOTYPP - Dotación Personal**

Reglas específicas:
- ✅ Asignados por colaborador (personalizados)
- ✅ Duración típica: 1 año completo
- ✅ No son reemplazables por desgaste (dotación anual)
- ✅ Entregas SÍ consideran talla/género/preferencia
- ✅ Devoluciones REQUIEREN item íntegro (no se aceptan dañados)

Auditoría especializada:
- Cambios en INVDOTYPP se registran para rotación anual
- Stock bajo en Dotación = alerta para planificación RH
- Importación INVDOTYPP genera evento: `InventarioDotacionSincronizadoEvent`

---

## 🔑 Control de Acceso (RBAC)

### Matriz de Permisos por Rol

| Rol | Sincronizar | Ver Errores | Descargar Log | Validar Stock | Ver Histórico |
|---|---|---|---|---|---|
| **ADMIN** | ✅ INVDOPROTE + INVDOTYPP | ✅ Todos | ✅ Todos | ✅ | ✅ Completo |
| **GESTOR_INVENTARIO** | ✅ INVDOPROTE + INVDOTYPP | ✅ Solo errores propios | ❌ | ✅ | ✅ Sus sincronizaciones |
| **GESTOR_DOTACION** | ✅ Solo INVDOTYPP | ✅ INVDOTYPP solo | ❌ | ✅ | ✅ INVDOTYPP |
| **GESTOR_SST** | ✅ Solo INVDOPROTE | ✅ INVDOPROTE solo | ❌ | ✅ | ✅ INVDOPROTE |
| **BODEGUERO** | ❌ No | ❌ No | ❌ No | ✅ | ❌ No |
| **SUPERVISOR** | ❌ No | ❌ No | ❌ No | ✅ | ❌ No |
| **VIEWER** | ❌ No | ❌ No | ❌ No | ✅ Lectura | ❌ No |

**Implementación Código:**

```javascript
// Middleware de Autorización
@Middleware requireRole('ADMIN', 'GESTOR_INVENTARIO')
async syncInventory(req, res) {
  // Solo ADMIN y GESTOR_INVENTARIO pueden sincronizar
  const { tipo_inventario } = req.body;
  
  if (tipo_inventario === 'INVDOPROTE' && !userHasRole(['ADMIN', 'GESTOR_SST'])) {
    throw new ForbiddenError('No autorizado para sincronizar EPP');
  }
  
  if (tipo_inventario === 'INVDOTYPP' && !userHasRole(['ADMIN', 'GESTOR_DOTACION'])) {
    throw new ForbiddenError('No autorizado para sincronizar Dotación');
  }
}

@Middleware requireAuth
async queryInventory(req, res) {
  // Todos los roles autenticados PUEDEN consultar stock disponible
  // Pero respuesta se filtra por contexto de la persona
}
```

---

## 📋 Auditoría Completa por Tipo de Inventario

### Cada Sincronización INVDOPROTE Registra

```sql
-- Tabla siesa_importaciones_inventario
INSERT INTO siesa_importaciones_inventario (
  id, tipo_importacion, centro_operacion, bodega, tipo_inventario,
  usuario_importador, fecha_importacion, total_referencias,
  referencias_nuevas, referencias_actualizadas, referencias_inactivadas,
  referencias_error, estado_importacion, observaciones
) VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  'ACTUALIZACION_INVENTARIO',
  'BOG',                    -- Centro Operación
  'Bodega Principal',       -- Bodega
  'INVDOPROTE',             -- ← Tipo inventario
  123,                      -- Usuario admin
  NOW(),
  1250,                     -- Total refs
  50, 1195, 10, 5,          -- Conteos
  'COMPLETADA',
  'Sincronización INVDOPROTE: EPP/SST'
)

-- Tabla auditoria_eventos
INSERT INTO auditoria_eventos (
  evento_tipo, entidad, usuario_id, cambios_json, resultado
) VALUES (
  'SINCRONIZACION_INVDOPROTE_COMPLETADA',  -- ← Evento específico
  'inventario_siesa_snapshot',
  123,
  '{
    "tipo_inventario": "INVDOPROTE",
    "referencias_nuevas": 50,
    "referencias_actualizadas": 1195,
    "referencias_inactivadas": 10,
    "referencias_error": 5,
    "items_con_stock_bajo": 12,
    "criticidad": "ALTA"
  }',
  'EXITOSA'
)
```

### Cada Sincronización INVDOTYPP Registra

```sql
-- Similar a INVDOPROTE pero con cambios específicos
INSERT INTO auditoria_eventos (
  evento_tipo, entidad, usuario_id, cambios_json, resultado
) VALUES (
  'SINCRONIZACION_INVDOTYPP_COMPLETADA',  -- ← Evento específico Dotación
  'inventario_siesa_snapshot',
  123,
  '{
    "tipo_inventario": "INVDOTYPP",
    "referencias_nuevas": 30,
    "referencias_actualizadas": 450,
    "referencias_inactivadas": 5,
    "referencias_error": 2,
    "impacto_rotacion_anual": "Actualizado",
    "tallas_criticas": ["S", "M", "XL"]
  }',
  'EXITOSA'
)
```

---

## 🔒 Protección de Integridad (Multi-Capa)

### Validaciones por Capas

**Capa 1: Validación de Estructura (Aplicación)**
- 12 columnas exactas en Excel
- Encabezados validados (case-insensitive)
- Tipo MIME correcto (.xlsx)
- Tamaño archivo < 50 MB

**Capa 2: Validación de Datos (Aplicación)**
- Referencia no nula, conserva ceros
- Cantidades numéricas ≥ 0
- **cantidad_disponible ≤ existencia** (CRÍTICO)
- Costos numéricos válidos
- Centro operación existe en BD
- Bodega coincide con parámetro (warning)

**Capa 3: Validación de BD**
- CHECK constraints: cantidad ≥ 0
- CHECK constraints: cantidad_disponible ≤ existencia
- UNIQUE constraint previene duplicados
- FK constraints: Centro, Bodega, Tipo
- Índices para validación rápida

**Capa 4: Transaccionalidad ACID**
- BEGIN TRANSACTION antes de upserts
- Si falla CUALQUIER INSERT/UPDATE → ROLLBACK todo
- No quedan estados intermedios inconsistentes

---

## 📊 Normalización de Valores Monetarios

### Formatos Aceptados para Costos

```
Entrada Excel          Detección          Conversión        Almacenamiento
"$ 5.250,00"         Colombiano         5250.00            5250.0000 (DECIMAL)
"$5,250.00"          US                 5250.00            5250.0000 (DECIMAL)
"5250.00"            Ya normalizado     5250.00            5250.0000 (DECIMAL)
"5.250,00"           Ambiguo            [Registrar]        5250.0000 + Warning
```

**Reglas de Conversión:**

```javascript
function normalizeMonetary(rawValue) {
  if (!rawValue) return null;
  
  // Remover símbolo $ si existe
  let cleaned = rawValue.replace(/\$/g, '').trim();
  
  // Detectar formato
  if (cleaned.includes(',') && cleaned.includes('.')) {
    // Tiene ambos: determinar por posición de puntuación
    if (cleaned.lastIndexOf('.') > cleaned.lastIndexOf(',')) {
      // Formato US: "5,250.00"
      cleaned = cleaned.replace(/,/g, '');  // Remover miles
    } else {
      // Formato Colombiano: "5.250,00"
      cleaned = cleaned.replace(/\./g, '').replace(',', '.');  // Convertir
    }
  }
  
  const numeric = parseFloat(cleaned);
  
  if (isNaN(numeric) || numeric < 0) {
    return null;  // Error: registrar
  }
  
  return numeric;  // DECIMAL(14,4)
}
```

**Protección Contable:**
- ✅ DECIMAL nunca FLOAT (precisión exacta)
- ✅ 4 decimales = precisión centésima de peso (COP $0.01)
- ✅ Auditoría: Log si formato no estándar
- ✅ Errores de rounding imposibles

---

## 🛡️ Controles Implementados

### 1. Autenticación

Toda sincronización requiere usuario autenticado
```javascript
POST /api/v1/siesa/import-inventario
Authorization: Bearer [JWT_TOKEN]
```

- Token JWT expira 15 minutos
- Refresh token válido 7 días

### 2. Autorización (RBAC)

Solo ADMIN o GESTOR_INVENTARIO pueden sincronizar
```javascript
@Middleware requireRole('ADMIN', 'GESTOR_INVENTARIO')
```

### 3. Validación de Entrada

**Archivo Excel:**
```javascript
if (file.mimetype !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
  return 400 Bad Request
}
if (file.size > 50 * 1024 * 1024) { // 50 MB max
  return 413 Payload Too Large
}
```

**Parámetros:**
```javascript
if (!['BOG', 'MED', 'CAL'].includes(centroOperacion)) {
  throw ValidationError('INVALID_CENTRO_OP')
}
if (bodega.length > 100) {
  throw ValidationError('BODEGA_TOO_LONG')
}
```

### 4. Rate Limiting

**Sincronizaciones por usuario:**
```javascript
rateLimiter('siesa:inventory', {
  points: 5,         // 5 sincronizaciones
  duration: 86400,   // por 24 horas
  blockDuration: 3600 // bloqueo 1 hora si excede
})
```

**Justificación:** Inventario no cambia tan frecuentemente; máximo 5 por día

### 5. Limpieza de Datos Temporales

**Tabla staging:**
- Retención: 14 días máximo
- Eliminación automática cada 7 días (staging > 14 días)

**Archivos Excel:**
- Temporal en memoria durante procesamiento
- Eliminado tras 30 minutos si descargado a servidor
- NO almacenar en repositorio (.gitignore)

### 6. Consulta de Stock

**Restricción:** Solo usuarios autenticados
```javascript
GET /api/v1/siesa-inventario/validar-stock?ref=00234&bodega=BodegaPpal
Authorization: Bearer [JWT_TOKEN]
```

- Retorna `cantidad_disponible` sincronizada
- Usada por `EntregaService` para validar entregas
- Auditoría registra consultas sensibles (si >100 fallidas)

---

## 📈 Monitoreo y Alertas

### Métricas Críticas

| Métrica | Umbral | Acción |
|---|---|---|
| **Sincronización falló** | - | Alert inmediata a admin |
| **Error rate > 1%** | - | Alert a admin + manual review |
| **Stock crítico** | cantidad < 10 | Alert a bodeguero + admin |
| **Cambio significativo** | variación > 50% | Alert + auditoría |
| **Inconsistencia detectada** | cantidad > existencia | Alert crítica + rollback |

### Logs Generados

- **INFO:** Sincronización iniciada (usuario, archivo, parámetros)
- **INFO:** Registros en staging (cantidad)
- **INFO:** Registros validados (cantidad, errores)
- **WARNING:** Registros con error (código, fila)
- **WARNING:** Cambios significativos (referencia, variación)
- **INFO:** Sincronización completada (resumen)
- **ERROR:** Cualquier excepción (rollback, error crítico)

---

## 🔐 Configuración Producción (Checklist)

- [ ] HTTPS TLS 1.2+ habilitado
- [ ] Certificado SSL válido
- [ ] RBAC implementado en middleware
- [ ] Auditoría registrando accesos
- [ ] CHECK constraints en BD (cantidad_disponible ≤ existencia)
- [ ] UNIQUE constraint previene duplicados
- [ ] Rate limiting activo (5 sync/día/usuario)
- [ ] Limpieza automática staging cada 7 días
- [ ] Firewallrestringiendo origen conexiones
- [ ] Monitoreo de errores activo
- [ ] Alertas críticas configuradas

---

## 📝 Política de Retención

| Dato | Retención | Acción Post-Retención |
|---|---|---|
| **Inventory snapshot** | Indefinido | Sincronización reemplaza |
| **Import logs** | 2 años | Archivar |
| **Errors** | 1 año | Eliminar |
| **Staging temporal** | 14 días | Eliminar automático |
| **Auditoría cambios** | 7 años | Archivar |
| **Logs aplicación** | 90 días | Archivar en S3 |

---

## 🚨 Incident Response

### Escenarios

| Incidente | Respuesta | Timeline |
|---|---|---|
| **Sincronización falla** | Reintentar, investigar error | <30 min |
| **Error rate alto (>5%)** | Revisar archivo SIESA, validar datos | <1 hora |
| **Stock inconsistente** | Rollback importación, sincronizar nuevamente | <2 horas |
| **Acceso no autorizado** | Revocar JWT, auditar logs | <30 min |

---

**Documento:** Seguridad & Auditoría Inventario SIESA  
**Versión:** 1.0  
**Última actualización:** 2026-04-27  
**Estado:** 🟢 Completo
