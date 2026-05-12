# Modelo de Datos: Salidas de Inventario SIESA (SDI) — Esquema Canónico

## 🎯 Propósito

Definir el esquema MySQL canónico para registrar y conciliar las salidas de inventario (SDI) en SIESA Enterprise, vinculándolas **1:1 con la entrega** registrada en la aplicación.

**Decisión aplicada (HC-004):** Se elimina del SDD la tabla `entregas_siesa_vinculadas`. La vinculación oficial es:

`entregas.id` → `siesa_salidas_inventario.entrega_id`

La trazabilidad por línea se realiza con:

`entrega_detalle.id` → `siesa_salidas_inventario_detalle.entrega_detalle_id`

---

# 📦 TABLAS CANÓNICAS

## 1. Tabla: `siesa_salidas_inventario`

**Propósito:** Encabezado de la salida SDI asociada a una entrega.

**Relación:** 1 Entrega (app) → 0..1 Salida SDI (SIESA) (normalmente 1:1).

**Estados mínimos (oficiales):**
- `pendiente_siesa`
- `en_elaboracion_siesa`
- `registrada_siesa`
- `conciliada_siesa`
- `error_siesa`
- `anulada`

```sql
CREATE TABLE siesa_salidas_inventario (
  id INT AUTO_INCREMENT PRIMARY KEY,
  entrega_id INT NOT NULL COMMENT 'FK: entregas.id (vínculo 1:1)',
  conexion_siesa_id INT NOT NULL COMMENT 'FK: siesa_conexiones.id (ENTERPRISE)',

  numero_sdi VARCHAR(20) NULL COMMENT 'Número SDI en SIESA (NULL hasta registro; puede llevar ceros iniciales)',
  fecha_documento DATE NOT NULL COMMENT 'Fecha del SDI (usualmente fecha de entrega)',
  centro_operacion_id INT NOT NULL COMMENT 'FK: centros_operacion.id',
  tercero_documento VARCHAR(50) NOT NULL COMMENT 'Documento del colaborador enviado a SIESA',
  nota_encabezado VARCHAR(255) NOT NULL DEFAULT 'ENTREGA DE DOTACION',

  estado_conciliacion ENUM(
    'pendiente_siesa',
    'en_elaboracion_siesa',
    'registrada_siesa',
    'conciliada_siesa',
    'error_siesa',
    'anulada'
  ) NOT NULL DEFAULT 'pendiente_siesa',

  cantidad_lineas_solicitadas INT NOT NULL DEFAULT 0,
  cantidad_lineas_registradas INT NOT NULL DEFAULT 0,

  registrado_en_siesa_en DATETIME NULL,
  conciliado_en DATETIME NULL,
  error_mensaje TEXT NULL,

  creado_por_usuario_id INT NOT NULL COMMENT 'FK: usuarios.id',
  actualizado_por_usuario_id INT NULL COMMENT 'FK: usuarios.id',
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  activo BOOLEAN NOT NULL DEFAULT TRUE,

  UNIQUE KEY uk_salida_por_entrega (entrega_id),
  UNIQUE KEY uk_numero_sdi (numero_sdi),
  INDEX idx_estado_conciliacion (estado_conciliacion),
  INDEX idx_fecha_documento (fecha_documento),
  INDEX idx_centro_operacion (centro_operacion_id),

  CONSTRAINT fk_siesa_salida_entrega FOREIGN KEY (entrega_id) REFERENCES entregas(id),
  CONSTRAINT fk_siesa_salida_conexion FOREIGN KEY (conexion_siesa_id) REFERENCES siesa_conexiones(id),
  CONSTRAINT fk_siesa_salida_centro_operacion FOREIGN KEY (centro_operacion_id) REFERENCES centros_operacion(id),
  CONSTRAINT fk_siesa_salida_creado_por FOREIGN KEY (creado_por_usuario_id) REFERENCES usuarios(id),
  CONSTRAINT fk_siesa_salida_actualizado_por FOREIGN KEY (actualizado_por_usuario_id) REFERENCES usuarios(id),

  CONSTRAINT chk_lineas_coherentes CHECK (cantidad_lineas_registradas <= cantidad_lineas_solicitadas)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

---

## 2. Tabla: `siesa_salidas_inventario_detalle`

**Propósito:** Líneas (movimientos) del SDI asociadas a líneas de entrega e inventario sincronizado.

```sql
CREATE TABLE siesa_salidas_inventario_detalle (
  id INT AUTO_INCREMENT PRIMARY KEY,
  siesa_salida_id INT NOT NULL COMMENT 'FK: siesa_salidas_inventario.id',
  entrega_detalle_id INT NOT NULL COMMENT 'FK: entrega_detalle.id',
  inventario_siesa_snapshot_id INT NOT NULL COMMENT 'FK: inventario_siesa_snapshot.id',

  numero_linea_sdi INT NULL COMMENT 'Línea en SDI (NULL hasta registro)',
  referencia_siesa VARCHAR(50) NOT NULL,
  descripcion_item VARCHAR(500) NOT NULL,
  cantidad_despachada DECIMAL(18,4) NOT NULL,
  unidad_medida VARCHAR(20) NULL,
  bodega_id INT NOT NULL COMMENT 'FK: bodegas.id',

  estado_linea ENUM(
    'pendiente_siesa',
    'en_elaboracion_siesa',
    'registrada_siesa',
    'conciliada_siesa',
    'error_siesa',
    'anulada'
  ) NOT NULL DEFAULT 'pendiente_siesa',
  registrado_en_siesa_en DATETIME NULL,
  error_mensaje TEXT NULL,

  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  activo BOOLEAN NOT NULL DEFAULT TRUE,

  UNIQUE KEY uk_salida_linea (siesa_salida_id, entrega_detalle_id),
  INDEX idx_estado_linea (estado_linea),
  INDEX idx_referencia (referencia_siesa),

  CONSTRAINT fk_siesa_salida_det_salida FOREIGN KEY (siesa_salida_id) REFERENCES siesa_salidas_inventario(id) ON DELETE CASCADE,
  CONSTRAINT fk_siesa_salida_det_entrega_det FOREIGN KEY (entrega_detalle_id) REFERENCES entrega_detalle(id),
  CONSTRAINT fk_siesa_salida_det_inventario FOREIGN KEY (inventario_siesa_snapshot_id) REFERENCES inventario_siesa_snapshot(id),
  CONSTRAINT fk_siesa_salida_det_bodega FOREIGN KEY (bodega_id) REFERENCES bodegas(id),

  CONSTRAINT chk_cantidad_positiva CHECK (cantidad_despachada > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

---

# 🔗 RELACIONES Y CARDINALIDADES

```
entregas (1)
  └─ (0..1) ─→ siesa_salidas_inventario (entrega_id UNIQUE)
                 └─ (1..N) ─→ siesa_salidas_inventario_detalle

entrega_detalle (1)
  └─ (0..1) ─→ siesa_salidas_inventario_detalle (entrega_detalle_id)

inventario_siesa_snapshot (1)
  └─ (N) ─→ siesa_salidas_inventario_detalle
```

---

# 📌 Nota

El DDL completo consolidado (ordenado por dependencias y coherente con el resto del modelo) vive en:

- `04_Modelo_Datos/12_DDL_MySQL_Consolidado_Corregido.md`
