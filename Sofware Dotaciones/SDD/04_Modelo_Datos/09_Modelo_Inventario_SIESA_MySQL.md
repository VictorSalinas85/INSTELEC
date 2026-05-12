# Modelo de Datos: Inventario SIESA en MySQL

## 🎯 Propósito

Definir tablas, columnas, relaciones, constraints e índices para sincronizar y gestionar inventario desde SIESA Enterprise.

---

## 📋 Tablas Principales del Contexto Inventario SIESA

### 1. Tabla: `inventario_siesa_snapshot` (Principal - FUENTE DE VERDAD LOCAL)

**Descripción:** Snapshot sincronizado de existencias desde SIESA Módulo Comercial. Fuente de verdad local para validación de entregas. Es copia operativa de SIESA; solo se modifica via importación Excel.

**Campos Exactos (20 campos conceptuales):**

| # | Campo | Tipo Datos | NULL | Default | Descripción |
|---|---|---|---|---|---|
| 1 | `id` | INT | NO | AUTO_INCREMENT | Identificador único local |
| 2 | `referencia_siesa` | VARCHAR(50) | NO | - | Código única del item en SIESA, conserva ceros iniciales (ej. "00234") |
| 3 | `descripcion_item` | VARCHAR(500) | NO | - | Descripción comercial/técnica del item (ej. "Casco de seguridad amarillo ABS") |
| 4 | `codigo_bodega` | VARCHAR(100) | NO | - | Código/nombre bodega desde SIESA (ej. "Bodega Principal") |
| 5 | `ubicacion` | VARCHAR(200) | SÍ | NULL | Ubicación física en bodega (ej. "Pasillo A-3"), puede ser nulo si no registrado en SIESA |
| 6 | `lote` | VARCHAR(100) | SÍ | NULL | Número lote del proveedor, puede ser nulo |
| 7 | `unidad_medida` | VARCHAR(20) | NO | - | Unidad de medida (ej. "Pzas", "Dz", "Mt", "Kg") |
| 8 | `existencia` | DECIMAL(12,2) | NO | 0 | Cantidad total física registrada en SIESA (no convertible a entregas) |
| 9 | `cantidad_disponible` | DECIMAL(12,2) | NO | 0 | **CRÍTICO:** Cantidad que puede entregarse (cantidad_disponible ≤ existencia SIEMPRE) |
| 10 | `costo_promedio_unitario` | DECIMAL(14,4) | SÍ | NULL | Costo unitario promedio ponderado SIESA |
| 11 | `costo_promedio_total` | DECIMAL(16,4) | SÍ | NULL | Costo total = costo_promedio_unitario × existencia |
| 12 | `ultimo_costo_unitario` | DECIMAL(14,4) | SÍ | NULL | Costo de compra más reciente |
| 13 | `existencia_actual` | DECIMAL(12,2) | SÍ | NULL | Existencia actual/sincronizada (puede diferir de existencia inicial) |
| 14 | `codigo_centro_operacion` | VARCHAR(20) | NO | - | Centro de Operación (ej. "BOG", "MED", "CAL") - FK a centros_operacion |
| 15 | `tipo_inventario_siesa` | VARCHAR(100) | NO | - | Tipo inventario (ej. "INVDOPROTE", "INVDOTYPP") - FK a tipos_inventario_siesa |
| 16 | `fecha_sincronizacion` | DATETIME | NO | NOW() | Timestamp de la última sincronización exitosa |
| 17 | `importacion_id` | CHAR(36) | SÍ | NULL | UUID de la importación que sincronizó este registro - FK a siesa_importaciones_inventario |
| 18 | `activo` | BOOLEAN | NO | TRUE | Soft-delete: FALSE si referencia ya no existe en SIESA, TRUE si activa |
| 19 | `creado_en` | DATETIME | NO | CURRENT_TIMESTAMP | Timestamp de creación en BD local |
| 20 | `actualizado_en` | DATETIME | NO | CURRENT_TIMESTAMP ON UPDATE | Timestamp de última actualización |

**Constraints Críticos:**

```
-- Validación de Integridad Datos
CHECK (cantidad_disponible >= 0)                    -- Nunca cantidad negativa
CHECK (existencia >= 0)                              -- Nunca existencia negativa
CHECK (cantidad_disponible <= existencia)           -- INVARIANTE CRÍTICA
CHECK (costo_promedio_unitario >= 0)                -- Costos no negativos

-- UNIQUE para Prevenir Duplicados
UNIQUE KEY uidx_referencia_bodega_tipo (
  referencia_siesa, 
  codigo_bodega, 
  tipo_inventario_siesa,
  codigo_centro_operacion
)
-- Garantiza: Solo UNA fila por (referencia + bodega + tipo + C.O.)

-- Relaciones Foráneas
FOREIGN KEY fk_importacion REFERENCES siesa_importaciones_inventario(id) ON DELETE SET NULL
FOREIGN KEY fk_centro_operacion REFERENCES centros_operacion(id) ON DELETE RESTRICT
```

**Índices Críticos para Performance:**

```
INDEX idx_referencia (referencia_siesa)                    -- Búsqueda rápida por referencia
INDEX idx_bodega (codigo_bodega)                           -- Filtro por bodega
INDEX idx_centro_operacion (codigo_centro_operacion)       -- Filtro por C.O.
INDEX idx_cantidad_disponible (cantidad_disponible)        -- Detección stock bajo
INDEX idx_estado (activo)                                  -- Filtro referencia activas/inactivas
INDEX idx_sincronizacion (fecha_sincronizacion)            -- Auditoría de sincronizaciones
INDEX idx_tipo_inventario (tipo_inventario_siesa)          -- Filtro por tipo (EPP vs Dotación)
```

**Reglas Técnicas Implementadas:**

- ✅ **Referencia_siesa es VARCHAR (no INT):** Preserva ceros iniciales "00234" vs "234"
- ✅ **Cantidad_disponible es DECIMAL(12,2):** Precisión exacta para validación entregas
- ✅ **Costos son DECIMAL(14,4):** 4 decimales para precisión contable (normalización de "$ 5.250,00" → 5250.0000)
- ✅ **Cantidad_disponible ≤ Existencia:** Constraint BD + validación aplicación (doble capa)
- ✅ **Activo es soft-delete:** Referencias nunca se eliminan, se marcan inactivas (auditoría requerida)
- ✅ **Fecha_sincronizacion:** Trazabilidad de cuándo se importó cada registro
- ✅ **UNIQUE (referencia, bodega, tipo, C.O.):** Imposible duplicados por sincronización

---

### 2. Tabla: `siesa_inventario_staging` (Temporal)

```sql
CREATE TABLE siesa_inventario_staging (
  id INT AUTO_INCREMENT PRIMARY KEY,
  
  -- FK a importación
  importacion_id CHAR(36) NOT NULL,
  
  -- Fila del Excel
  fila_numero INT NOT NULL,
  
  -- Datos crudos del Excel (12 campos)
  referencia VARCHAR(50),
  descripcion_item VARCHAR(500),
  bodega VARCHAR(100),
  ubicacion VARCHAR(200),
  lote VARCHAR(100),
  unidad_medida VARCHAR(20),
  existencia VARCHAR(50),           -- Temporal (convertir a DECIMAL)
  cantidad_disponible VARCHAR(50),
  costo_promedio_unitario VARCHAR(50),
  costo_promedio_total VARCHAR(50),
  ultimo_costo_unitario VARCHAR(50),
  existencia_actual VARCHAR(50),
  
  -- Control
  timestamp_carga DATETIME DEFAULT CURRENT_TIMESTAMP,
  procesado BOOLEAN DEFAULT FALSE,
  
  -- FK & Índices
  FOREIGN KEY fk_importacion FOREIGN KEY (importacion_id)
    REFERENCES siesa_importaciones_inventario(id) ON DELETE CASCADE,
  
  INDEX idx_importacion_id (importacion_id),
  INDEX idx_fila_numero (fila_numero),
  INDEX idx_referencia (referencia),
  INDEX idx_procesado (procesado)
);
```

**Notas:**
- Almacena DATOS CRUDOS tal como vienen del Excel
- Cantidades/costos como VARCHAR temporalmente (convertir post-validación)
- Retención: 14 días para auditoría (limpieza automática)

---

### 3. Tabla: `siesa_importaciones_inventario` (Auditoría de Importaciones)

```sql
CREATE TABLE siesa_importaciones_inventario (
  id CHAR(36) PRIMARY KEY, -- UUID
  
  -- Identificación
  tipo_importacion VARCHAR(50) NOT NULL DEFAULT 'ACTUALIZACION_INVENTARIO',
  nombre_archivo VARCHAR(255) NOT NULL,
  usuario_importador INT NOT NULL,
  
  -- Parámetros
  centro_operacion VARCHAR(20) NOT NULL,
  bodega VARCHAR(100) NOT NULL,
  tipo_inventario VARCHAR(100) NOT NULL,
  
  -- Timestamps
  fecha_importacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_completacion DATETIME,
  
  -- Conteos
  total_referencias INT NOT NULL,
  referencias_nuevas INT DEFAULT 0,
  referencias_actualizadas INT DEFAULT 0,
  referencias_inactivadas INT DEFAULT 0,
  referencias_error INT DEFAULT 0,
  
  -- Estados
  estado_importacion ENUM('PENDIENTE', 'EN_PROCESO', 'ETAPA_STAGING',
                          'VALIDANDO', 'COMPLETADA', 'COMPLETADA_CON_ADVERTENCIAS',
                          'FALLIDA') DEFAULT 'PENDIENTE',
  
  -- Observaciones
  observaciones TEXT,
  
  -- FK
  FOREIGN KEY fk_usuario FOREIGN KEY (usuario_importador)
    REFERENCES usuarios(id) ON DELETE SET NULL,
  
  -- Índices
  INDEX idx_fecha_importacion (fecha_importacion),
  INDEX idx_estado (estado_importacion),
  INDEX idx_centro_operacion (centro_operacion),
  INDEX idx_bodega (bodega)
);
```

---

### 4. Tabla: `siesa_inventario_errores` (Registros Rechazados)

```sql
CREATE TABLE siesa_inventario_errores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  
  -- Referencia a importación
  importacion_id CHAR(36) NOT NULL,
  fila_numero INT NOT NULL,
  
  -- Códigos y descripción de error
  codigo_error VARCHAR(100) NOT NULL,
  descripcion_error VARCHAR(500),
  
  -- Datos de la fila (JSON completa para auditoría)
  datos_fila_json JSON,
  
  -- Timestamp
  timestamp_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  -- FK & Índices
  FOREIGN KEY fk_importacion FOREIGN KEY (importacion_id)
    REFERENCES siesa_importaciones_inventario(id) ON DELETE CASCADE,
  
  INDEX idx_importacion_id (importacion_id),
  INDEX idx_codigo_error (codigo_error),
  INDEX idx_fila_numero (fila_numero)
);
```

**Códigos de Error Esperados:**
- `VALIDATION_REFERENCIA_MISSING`: Referencia nula o vacía
- `VALIDATION_DESC_EMPTY`: Descripción vacía
- `VALIDATION_EXISTENCIA_FORMAT`: Existencia no es número válido
- `VALIDATION_CANTIDAD_FORMAT`: Cant. disponible no es número válido
- `VALIDATION_CANTIDAD_MAYOR_EXISTENCIA`: Cant. disponible > Existencia
- `VALIDATION_COSTO_FORMAT`: Costo no es número válido
- `VALIDATION_UM_MISSING`: Unidad de medida faltante
- `MISMATCH_BODEGA`: Bodega en Excel ≠ bodega parámetro

---

## 📊 Tablas Dimensionales

### 5. Tabla: `centros_operacion`

```sql
CREATE TABLE centros_operacion (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(20) UNIQUE NOT NULL,
  descripcion VARCHAR(100) NOT NULL,
  ciudad VARCHAR(100),
  activo BOOLEAN DEFAULT TRUE,
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_codigo (codigo)
);

-- Datos de ejemplo:
-- (1, "BOG", "Bogotá", "Bogotá", 1)
-- (2, "MED", "Medellín", "Medellín", 1)
-- (3, "CAL", "Cali", "Cali", 1)
```

---

### 6. Tabla: `bodegas`

```sql
CREATE TABLE bodegas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(100) UNIQUE NOT NULL,
  descripcion VARCHAR(150) NOT NULL,
  id_centro_operacion INT,
  activo BOOLEAN DEFAULT TRUE,
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (id_centro_operacion) REFERENCES centros_operacion(id) ON DELETE SET NULL,
  INDEX idx_codigo (codigo),
  INDEX idx_centro_operacion (id_centro_operacion)
);

-- Datos de ejemplo:
-- (1, "Bodega Principal", "Bodega Principal Bogotá", 1, 1)
-- (2, "Bodega Auxiliar", "Bodega Auxiliar Bogotá", 1, 1)
-- (3, "Bodega Principal", "Bodega Principal Medellín", 2, 1)
```

---

### 7. Tabla: `tipos_inventario_siesa`

```sql
CREATE TABLE tipos_inventario_siesa (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(100) UNIQUE NOT NULL,
  descripcion VARCHAR(150) NOT NULL,
  activo BOOLEAN DEFAULT TRUE,
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_codigo (codigo)
);

-- Datos de ejemplo:
-- (1, "Equipos", "Equipos de dotación", 1)
-- (2, "Herramientas", "Herramientas de trabajo", 1)
-- (3, "Dotación", "Elementos de dotación y EPP", 1)
-- (4, "Materiales Consumo", "Materiales de consumo", 1)
```

---

## 🔗 Relaciones Finales

```
siesa_importaciones_inventario (1) ──→ (N) siesa_inventario_staging
  └─ registra cada importación
  └─ vincula a todos los staging records

siesa_importaciones_inventario (1) ──→ (N) siesa_inventario_errores
  └─ registra errores de esa importación

siesa_inventario_staging (M) → (1) inventario_siesa_snapshot (via upsert)
  └─ staging sin FK de snapshot (match por (referencia, bodega, tipo))

inventario_siesa_snapshot (N) ←── (1) centros_operacion
  └─ snapshot identifica C.O.

inventario_siesa_snapshot (N) ←── (1) bodegas
  └─ snapshot identifica bodega

inventario_siesa_snapshot (N) ←── (1) tipos_inventario_siesa
  └─ snapshot identifica tipo inventario
```

---

## 📊 Diccionario de Datos: Tabla `inventario_siesa_snapshot`

| Campo | Tipo | Nulidad | Descripción |
|---|---|---|---|
| `id` | INT | NOT NULL | PK, autoincrement |
| `referencia_siesa` | VARCHAR(50) | NOT NULL | ID item SIESA (conserva ceros iniciales) |
| `codigo_bodega` | VARCHAR(100) | NOT NULL | Código bodega (texto) |
| `codigo_centro_operacion` | VARCHAR(20) | NOT NULL | Código C.O. (ej. "BOG") |
| `tipo_inventario_siesa` | VARCHAR(100) | NOT NULL | Tipo inventario (ej. "Equipos") |
| `descripcion_item` | VARCHAR(500) | NOT NULL | Nombre/descripción del producto |
| `ubicacion` | VARCHAR(200) | NULL | Pasillo/estante/posición bodega |
| `lote` | VARCHAR(100) | NULL | Número lote proveedor |
| `unidad_medida` | VARCHAR(20) | NOT NULL | U.M. (ej. "Pzas", "Mt") |
| `existencia` | DECIMAL(12,2) | NOT NULL | Cantidad total física |
| `cantidad_disponible` | DECIMAL(12,2) | NOT NULL | Cantidad para entregar (usado validación) |
| `existencia_actual` | DECIMAL(12,2) | NULL | Existencia actualizada |
| `costo_promedio_unitario` | DECIMAL(14,4) | NULL | Costo unitario promedio ponderado |
| `costo_promedio_total` | DECIMAL(16,4) | NULL | Costo total (unitario × cantidad) |
| `ultimo_costo_unitario` | DECIMAL(14,4) | NULL | Último costo de compra |
| `fecha_sincronizacion` | DATETIME | NULL | Última sincronización |
| `importacion_id` | CHAR(36) | NULL | FK importación |
| `activo` | BOOLEAN | NOT NULL | Soft-delete: FALSE si ya no en SIESA |
| `creado_en` | DATETIME | NOT NULL | Auditoría: cuándo creado |
| `actualizado_en` | DATETIME | NOT NULL | Auditoría: última actualización |

---

## ✅ Constraints e Índices Resumen

| Constraint | Aplicación |
|---|---|
| **PK** | `inventario_siesa_snapshot(id)` |
| **UNIQUE** | `(referencia_siesa, codigo_bodega, tipo_inventario_siesa)` - previene duplicados |
| **NOT NULL** | referencia_siesa, codigo_bodega, descripcion_item, unidad_medida, existencia, cantidad_disponible |
| **CHECK** | `cantidad_disponible <= existencia`, `cantidad_disponible >= 0`, `existencia >= 0` |
| **FK** | siesa_importaciones_inventario → usuarios |

| Índice | Uso |
|---|---|
| `uidx_referencia_bodega_tipo` | UNIQUE, previene duplicados |
| `idx_referencia` | Búsqueda rápida por referencia (validar entregas) |
| `idx_bodega` | Filtro por bodega |
| `idx_centro_operacion` | Filtro por C.O. |
| `idx_cantidad_disponible` | Identificar stock bajo |
| `idx_estado` | Filtro items activos |
| `idx_sincronizacion` | Identificar última sincronización |

---

## 🎯 Diferencia vs. Tabla `inventario` Original

**Tabla `inventario` (original):**
- Almacena stock ACTUAL post-entregas/devoluciones
- Es la fuente de verdad local durante operaciones
- Se modifica con cada entrega/devolución

**Tabla `inventario_siesa_snapshot` (nueva):**
- Almacena snapshot SINCRONIZADO desde SIESA
- Es lectura de SIESA, escribible solo por sincronización
- Se modifica solo cuando importa Excel desde SIESA
- `cantidad_disponible` es el dato usado en validación de entregas

**Integración:**
```
EntregaService.validarStockDisponible():
  ├─ Query: SELECT cantidad_disponible FROM inventario_siesa_snapshot
  │         WHERE referencia_siesa = ? AND codigo_bodega = ?
  ├─ Compara: cantidad_disponible >= cantidad_requerida?
  └─ Retorna: PERMITIR O RECHAZAR entrega
```

---

**Documento:** Modelo de Datos Inventario SIESA en MySQL  
**Versión:** 1.0  
**Última actualización:** 2026-04-27  
**Estado:** 🟢 Completo
