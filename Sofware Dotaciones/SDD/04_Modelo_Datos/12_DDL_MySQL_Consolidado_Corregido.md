# DDL MySQL Consolidado (Corregido) — INSTELEC Dotación & EPP

| Atributo | Detalle |
|---|---|
| Documento | 12_DDL_MySQL_Consolidado_Corregido.md |
| Versión | 1.0 |
| Fecha | 2026-04-28 |
| Motor | MySQL 8.x / InnoDB |
| Charset | utf8mb4 |
| Collation | utf8mb4_0900_ai_ci |
| Fuente de verdad inventario | **SIESA** (snapshot operativo en `inventario_siesa_snapshot`) |

---

## 1. Alcance

Este documento define el **DDL canónico** y **válido** para MySQL 8, ordenado por dependencias (FKs). Sustituye el uso operativo de DDLs dispersos en:

- `03_Modelo_Fisico_MySQL.md`
- `08_Modelo_Personal_SIESA_MySQL.md`
- `09_Modelo_Inventario_SIESA_MySQL.md`
- `10_Modelo_Salidas_SIESA_MySQL.md`
- `11_Modelo_Conexiones_SIESA_MySQL.md`

> Nota: Los documentos anteriores se mantienen como referencia histórica, pero **la implementación debe seguir este DDL**.

---

## 2. Convenciones

- Todas las tablas usan `ENGINE=InnoDB`, `DEFAULT CHARSET=utf8mb4`, `COLLATE=utf8mb4_0900_ai_ci`.
- PKs: `id INT AUTO_INCREMENT` (autoincrementales).
- Auditoría: `creado_en` y `actualizado_en` (DATETIME(3)).
- Referencias con ceros iniciales (ej. `numero_sdi`): `VARCHAR`.
- Cantidades/costos: `DECIMAL(18,4)`.

---

## 3. DDL (ordenado por dependencias)

```sql
-- =====================================================================================
-- INSTELEC Dotación & EPP — DDL Canónico (MySQL 8)
-- =====================================================================================

-- Recomendado (opcional):
-- CREATE DATABASE instelec_dotacion_epp
--   DEFAULT CHARACTER SET utf8mb4
--   DEFAULT COLLATE utf8mb4_0900_ai_ci;
-- USE instelec_dotacion_epp;

SET sql_mode = 'STRICT_TRANS_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- ---------------------------------
-- 1) Seguridad: usuarios / roles / permisos
-- ---------------------------------

CREATE TABLE roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) NOT NULL,
  descripcion VARCHAR(255) NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_roles_codigo (codigo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE permisos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(100) NOT NULL,
  descripcion VARCHAR(255) NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_permisos_codigo (codigo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE roles_permisos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  rol_id INT NOT NULL,
  permiso_id INT NOT NULL,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_roles_permisos (rol_id, permiso_id),
  CONSTRAINT fk_roles_permisos_rol FOREIGN KEY (rol_id) REFERENCES roles(id),
  CONSTRAINT fk_roles_permisos_permiso FOREIGN KEY (permiso_id) REFERENCES permisos(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  nombre VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  ultimo_login_en DATETIME(3) NULL,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_usuarios_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE usuarios_roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  rol_id INT NOT NULL,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_usuarios_roles (usuario_id, rol_id),
  CONSTRAINT fk_usuarios_roles_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  CONSTRAINT fk_usuarios_roles_rol FOREIGN KEY (rol_id) REFERENCES roles(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ---------------------------------
-- 2) Catálogos/Dimensiones SIESA
-- ---------------------------------

CREATE TABLE cargos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo_siesa VARCHAR(50) NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_cargos_codigo_siesa (codigo_siesa)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE centros_operacion (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo_siesa VARCHAR(50) NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_centros_operacion_codigo_siesa (codigo_siesa)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE centros_costo (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo_siesa VARCHAR(50) NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  mayor VARCHAR(50) NULL,
  descripcion_mayor VARCHAR(255) NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_centros_costo_codigo_siesa (codigo_siesa)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE proyectos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo_siesa VARCHAR(50) NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_proyectos_codigo_siesa (codigo_siesa)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE unidades_negocio (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo_siesa VARCHAR(50) NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_unidades_negocio_codigo_siesa (codigo_siesa)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE grupos_empleados (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo_siesa VARCHAR(50) NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_grupos_empleados_codigo_siesa (codigo_siesa)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE bodegas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo_siesa VARCHAR(50) NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  centro_operacion_id INT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_bodegas_codigo_siesa (codigo_siesa),
  INDEX idx_bodegas_centro_operacion (centro_operacion_id),
  CONSTRAINT fk_bodegas_centro_operacion FOREIGN KEY (centro_operacion_id) REFERENCES centros_operacion(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE tipos_inventario_siesa (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo_siesa VARCHAR(50) NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uk_tipos_inventario_siesa_codigo_siesa (codigo_siesa)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ---------------------------------
-- 3) Colaboradores (canónico unificado)
-- ---------------------------------

CREATE TABLE colaboradores (
  id INT AUTO_INCREMENT PRIMARY KEY,

  -- Identificadores SIESA
  codigo_interno_siesa VARCHAR(50) NULL,
  empleado_siesa VARCHAR(50) NULL,

  -- Identidad
  documento VARCHAR(50) NULL,
  nombre_completo VARCHAR(150) NOT NULL,
  ndc VARCHAR(20) NULL,

  -- Estado
  estado VARCHAR(50) NULL,
  estado_siesa VARCHAR(50) NULL,
  descripcion_estado_siesa VARCHAR(255) NULL,

  -- Dimensiones
  cargo_id INT NULL,
  centro_operacion_id INT NULL,
  centro_costo_id INT NULL,
  proyecto_id INT NULL,
  unidad_negocio_id INT NULL,
  grupo_empleado_id INT NULL,

  -- Fechas
  fecha_ingreso DATE NULL,
  fecha_sustitucion DATE NULL,

  -- Atributos operativos
  descripcion_genera_etiqueta VARCHAR(255) NULL,
  notas TEXT NULL,

  -- Tallas
  talla_camisa VARCHAR(50) NULL,
  talla_pantalon VARCHAR(50) NULL,
  talla_botas VARCHAR(50) NULL,
  talla_guantes VARCHAR(50) NULL,
  talla_chaqueta VARCHAR(50) NULL,

  activo BOOLEAN NOT NULL DEFAULT TRUE,
  ambiente_origen VARCHAR(50) NULL,
  fecha_ultima_sincronizacion DATETIME(3) NULL,

  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

  UNIQUE KEY uk_colaboradores_codigo_interno_siesa (codigo_interno_siesa),
  UNIQUE KEY uk_colaboradores_empleado_siesa (empleado_siesa),
  UNIQUE KEY uk_colaboradores_documento (documento),
  INDEX idx_colaboradores_activo (activo),
  INDEX idx_colaboradores_centro_operacion (centro_operacion_id),

  CONSTRAINT fk_colaboradores_cargo FOREIGN KEY (cargo_id) REFERENCES cargos(id),
  CONSTRAINT fk_colaboradores_centro_operacion FOREIGN KEY (centro_operacion_id) REFERENCES centros_operacion(id),
  CONSTRAINT fk_colaboradores_centro_costo FOREIGN KEY (centro_costo_id) REFERENCES centros_costo(id),
  CONSTRAINT fk_colaboradores_proyecto FOREIGN KEY (proyecto_id) REFERENCES proyectos(id),
  CONSTRAINT fk_colaboradores_unidad_negocio FOREIGN KEY (unidad_negocio_id) REFERENCES unidades_negocio(id),
  CONSTRAINT fk_colaboradores_grupo_empleado FOREIGN KEY (grupo_empleado_id) REFERENCES grupos_empleados(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ---------------------------------
-- 4) Conexiones SIESA + credenciales + logs (canónico)
-- ---------------------------------

CREATE TABLE siesa_conexiones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre_conexion VARCHAR(100) NOT NULL,
  tipo_conexion ENUM('NOMINA_WEB','ENTERPRISE') NOT NULL,
  ambiente ENUM('DEV','TEST','STAGING','PROD') NOT NULL,

  url VARCHAR(500) NULL,
  url_logon VARCHAR(500) NULL,
  remote_app VARCHAR(255) NULL,
  empresa VARCHAR(50) NULL,

  estado ENUM('ACTIVO','INACTIVO','PRUEBA_PENDIENTE','ERROR') NOT NULL DEFAULT 'INACTIVO',
  ultima_conexion DATETIME(3) NULL,
  ultimo_resultado VARCHAR(255) NULL,

  creado_por_usuario_id INT NOT NULL,
  actualizado_por_usuario_id INT NULL,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  activo BOOLEAN NOT NULL DEFAULT TRUE,

  UNIQUE KEY uk_siesa_conexiones_nombre_ambiente (nombre_conexion, ambiente),
  INDEX idx_siesa_conexiones_tipo (tipo_conexion),
  INDEX idx_siesa_conexiones_estado (estado),

  CONSTRAINT fk_siesa_conexiones_creado_por FOREIGN KEY (creado_por_usuario_id) REFERENCES usuarios(id),
  CONSTRAINT fk_siesa_conexiones_actualizado_por FOREIGN KEY (actualizado_por_usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE siesa_credenciales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  conexion_id INT NOT NULL,
  tipo_credencial ENUM('PORTAL','SEGURIDAD_INTERNA','NOMINA','OTRO') NOT NULL,

  usuario VARCHAR(255) NOT NULL,
  password_cifrado BLOB NOT NULL,
  algoritmo_cifrado VARCHAR(50) NOT NULL DEFAULT 'AES-256-GCM',
  iv BLOB NOT NULL,
  tag BLOB NULL,
  salt BLOB NULL,

  actualizado_por_usuario_id INT NOT NULL,
  fecha_ultima_actualizacion DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  activo BOOLEAN NOT NULL DEFAULT TRUE,

  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

  UNIQUE KEY uk_siesa_credenciales (conexion_id, tipo_credencial, activo),
  INDEX idx_siesa_credenciales_conexion (conexion_id),

  CONSTRAINT fk_siesa_credenciales_conexion FOREIGN KEY (conexion_id) REFERENCES siesa_conexiones(id) ON DELETE CASCADE,
  CONSTRAINT fk_siesa_credenciales_actualizado_por FOREIGN KEY (actualizado_por_usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE siesa_conexiones_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  conexion_id INT NOT NULL,
  accion ENUM('CREATE','UPDATE','DELETE','TEST','ACTIVATE','DEACTIVATE','ENCRYPT_KEY_ROTATION') NOT NULL,
  resultado ENUM('EXITO','FALLO','PARCIAL') NOT NULL,
  mensaje_resultado VARCHAR(1000) NULL,
  usuario_app_id INT NOT NULL,
  fecha_hora DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ip_origen VARCHAR(45) NULL,
  user_agent VARCHAR(500) NULL,
  sesion_id VARCHAR(100) NULL,
  motivo_fallo TEXT NULL,
  detalle_adicional JSON NULL,
  campos_modificados JSON NULL,

  INDEX idx_siesa_logs_conexion (conexion_id),
  INDEX idx_siesa_logs_usuario (usuario_app_id),
  INDEX idx_siesa_logs_fecha (fecha_hora),

  CONSTRAINT fk_siesa_logs_conexion FOREIGN KEY (conexion_id) REFERENCES siesa_conexiones(id) ON DELETE CASCADE,
  CONSTRAINT fk_siesa_logs_usuario FOREIGN KEY (usuario_app_id) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ---------------------------------
-- 5) Inventario (snapshot operativo sincronizado desde SIESA)
-- ---------------------------------

CREATE TABLE inventario_siesa_snapshot (
  id INT AUTO_INCREMENT PRIMARY KEY,
  centro_operacion_id INT NOT NULL,
  bodega_id INT NOT NULL,
  tipo_inventario_siesa_id INT NULL,

  referencia_siesa VARCHAR(50) NOT NULL,
  descripcion_item VARCHAR(500) NOT NULL,

  color VARCHAR(100) NOT NULL DEFAULT '',
  talla VARCHAR(50) NOT NULL DEFAULT '',
  unidad_medida VARCHAR(20) NULL,

  cantidad_disponible_siesa DECIMAL(18,4) NOT NULL DEFAULT 0,
  costo_unitario DECIMAL(18,4) NULL,

  fecha_ultima_sincronizacion DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

  UNIQUE KEY uk_inventario_snapshot (bodega_id, referencia_siesa, color, talla),
  INDEX idx_inventario_snapshot_referencia (referencia_siesa),
  INDEX idx_inventario_snapshot_bodega (bodega_id),

  CONSTRAINT fk_inventario_snapshot_centro_operacion FOREIGN KEY (centro_operacion_id) REFERENCES centros_operacion(id),
  CONSTRAINT fk_inventario_snapshot_bodega FOREIGN KEY (bodega_id) REFERENCES bodegas(id),
  CONSTRAINT fk_inventario_snapshot_tipo FOREIGN KEY (tipo_inventario_siesa_id) REFERENCES tipos_inventario_siesa(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ---------------------------------
-- 6) Entregas
-- ---------------------------------

CREATE TABLE entregas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  colaborador_id INT NOT NULL,
  creado_por_usuario_id INT NOT NULL,

  fecha_entrega DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  estado ENUM('NUEVA','PENDIENTE_FIRMA','COMPLETADA','CANCELADA') NOT NULL DEFAULT 'NUEVA',

  observaciones VARCHAR(1000) NULL,

  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  activo BOOLEAN NOT NULL DEFAULT TRUE,

  INDEX idx_entregas_colaborador (colaborador_id),
  INDEX idx_entregas_estado (estado),

  CONSTRAINT fk_entregas_colaborador FOREIGN KEY (colaborador_id) REFERENCES colaboradores(id),
  CONSTRAINT fk_entregas_creado_por FOREIGN KEY (creado_por_usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE entrega_detalle (
  id INT AUTO_INCREMENT PRIMARY KEY,
  entrega_id INT NOT NULL,

  inventario_siesa_snapshot_id INT NOT NULL,
  referencia_siesa VARCHAR(50) NOT NULL,
  descripcion_item VARCHAR(500) NOT NULL,
  cantidad DECIMAL(18,4) NOT NULL,
  unidad_medida VARCHAR(20) NULL,
  bodega_id INT NOT NULL,

  estado_siesa ENUM(
    'pendiente_siesa',
    'en_elaboracion_siesa',
    'registrada_siesa',
    'conciliada_siesa',
    'error_siesa',
    'anulada'
  ) NOT NULL DEFAULT 'pendiente_siesa',

  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  activo BOOLEAN NOT NULL DEFAULT TRUE,

  INDEX idx_entrega_detalle_entrega (entrega_id),
  INDEX idx_entrega_detalle_estado_siesa (estado_siesa),

  CONSTRAINT fk_entrega_detalle_entrega FOREIGN KEY (entrega_id) REFERENCES entregas(id) ON DELETE CASCADE,
  CONSTRAINT fk_entrega_detalle_snapshot FOREIGN KEY (inventario_siesa_snapshot_id) REFERENCES inventario_siesa_snapshot(id),
  CONSTRAINT fk_entrega_detalle_bodega FOREIGN KEY (bodega_id) REFERENCES bodegas(id),
  CONSTRAINT chk_entrega_detalle_cantidad_positiva CHECK (cantidad > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ---------------------------------
-- 7) Salidas SDI (SIESA)
-- ---------------------------------

CREATE TABLE siesa_salidas_inventario (
  id INT AUTO_INCREMENT PRIMARY KEY,
  entrega_id INT NOT NULL,
  conexion_siesa_id INT NOT NULL,

  numero_sdi VARCHAR(20) NULL,
  fecha_documento DATE NOT NULL,
  centro_operacion_id INT NOT NULL,
  tercero_documento VARCHAR(50) NOT NULL,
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

  registrado_en_siesa_en DATETIME(3) NULL,
  conciliado_en DATETIME(3) NULL,
  error_mensaje TEXT NULL,

  creado_por_usuario_id INT NOT NULL,
  actualizado_por_usuario_id INT NULL,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  activo BOOLEAN NOT NULL DEFAULT TRUE,

  UNIQUE KEY uk_siesa_salidas_entrega (entrega_id),
  UNIQUE KEY uk_siesa_salidas_numero_sdi (numero_sdi),
  INDEX idx_siesa_salidas_estado (estado_conciliacion),

  CONSTRAINT fk_siesa_salidas_entrega FOREIGN KEY (entrega_id) REFERENCES entregas(id),
  CONSTRAINT fk_siesa_salidas_conexion FOREIGN KEY (conexion_siesa_id) REFERENCES siesa_conexiones(id),
  CONSTRAINT fk_siesa_salidas_centro_operacion FOREIGN KEY (centro_operacion_id) REFERENCES centros_operacion(id),
  CONSTRAINT fk_siesa_salidas_creado_por FOREIGN KEY (creado_por_usuario_id) REFERENCES usuarios(id),
  CONSTRAINT fk_siesa_salidas_actualizado_por FOREIGN KEY (actualizado_por_usuario_id) REFERENCES usuarios(id),
  CONSTRAINT chk_siesa_lineas_coherentes CHECK (cantidad_lineas_registradas <= cantidad_lineas_solicitadas)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE siesa_salidas_inventario_detalle (
  id INT AUTO_INCREMENT PRIMARY KEY,
  siesa_salida_id INT NOT NULL,
  entrega_detalle_id INT NOT NULL,
  inventario_siesa_snapshot_id INT NOT NULL,

  numero_linea_sdi INT NULL,
  referencia_siesa VARCHAR(50) NOT NULL,
  descripcion_item VARCHAR(500) NOT NULL,
  cantidad_despachada DECIMAL(18,4) NOT NULL,
  unidad_medida VARCHAR(20) NULL,
  bodega_id INT NOT NULL,

  estado_linea ENUM(
    'pendiente_siesa',
    'en_elaboracion_siesa',
    'registrada_siesa',
    'conciliada_siesa',
    'error_siesa',
    'anulada'
  ) NOT NULL DEFAULT 'pendiente_siesa',
  registrado_en_siesa_en DATETIME(3) NULL,
  error_mensaje TEXT NULL,

  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actualizado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  activo BOOLEAN NOT NULL DEFAULT TRUE,

  UNIQUE KEY uk_siesa_salida_linea (siesa_salida_id, entrega_detalle_id),
  INDEX idx_siesa_salida_det_estado (estado_linea),

  CONSTRAINT fk_siesa_salida_det_salida FOREIGN KEY (siesa_salida_id) REFERENCES siesa_salidas_inventario(id) ON DELETE CASCADE,
  CONSTRAINT fk_siesa_salida_det_entrega_det FOREIGN KEY (entrega_detalle_id) REFERENCES entrega_detalle(id),
  CONSTRAINT fk_siesa_salida_det_snapshot FOREIGN KEY (inventario_siesa_snapshot_id) REFERENCES inventario_siesa_snapshot(id),
  CONSTRAINT fk_siesa_salida_det_bodega FOREIGN KEY (bodega_id) REFERENCES bodegas(id),
  CONSTRAINT chk_siesa_salida_det_cantidad_positiva CHECK (cantidad_despachada > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ---------------------------------
-- 8) Importaciones SIESA (logs + staging + errores)
-- ---------------------------------

CREATE TABLE siesa_importaciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tipo_importacion ENUM('PERSONAL','INVENTARIO') NOT NULL,
  archivo_nombre VARCHAR(255) NULL,
  hash_archivo VARCHAR(128) NULL,
  estado ENUM('INICIADA','EN_PROCESO','FINALIZADA','FINALIZADA_CON_ERRORES','FALLIDA') NOT NULL DEFAULT 'INICIADA',
  total_registros INT NOT NULL DEFAULT 0,
  total_ok INT NOT NULL DEFAULT 0,
  total_error INT NOT NULL DEFAULT 0,
  iniciado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  finalizado_en DATETIME(3) NULL,
  usuario_id INT NOT NULL,
  mensaje TEXT NULL,

  INDEX idx_importaciones_tipo (tipo_importacion),
  INDEX idx_importaciones_estado (estado),
  INDEX idx_importaciones_iniciado (iniciado_en),

  CONSTRAINT fk_importaciones_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE siesa_personal_staging (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  importacion_id INT NOT NULL,

  codigo_interno_siesa VARCHAR(50) NULL,
  empleado_siesa VARCHAR(50) NULL,
  documento VARCHAR(50) NULL,
  nombre_completo VARCHAR(150) NULL,
  ndc VARCHAR(20) NULL,

  cargo_codigo_siesa VARCHAR(50) NULL,
  centro_operacion_codigo_siesa VARCHAR(50) NULL,
  centro_costo_codigo_siesa VARCHAR(50) NULL,
  proyecto_codigo_siesa VARCHAR(50) NULL,
  unidad_negocio_codigo_siesa VARCHAR(50) NULL,
  grupo_empleado_codigo_siesa VARCHAR(50) NULL,

  estado_siesa VARCHAR(50) NULL,
  descripcion_estado_siesa VARCHAR(255) NULL,
  fecha_ingreso DATE NULL,

  fila_numero INT NULL,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

  INDEX idx_personal_staging_importacion (importacion_id),

  CONSTRAINT fk_personal_staging_importacion FOREIGN KEY (importacion_id) REFERENCES siesa_importaciones(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE siesa_personal_errores (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  importacion_id INT NOT NULL,
  fila_numero INT NULL,
  campo VARCHAR(100) NULL,
  valor VARCHAR(500) NULL,
  error_mensaje TEXT NOT NULL,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

  INDEX idx_personal_errores_importacion (importacion_id),

  CONSTRAINT fk_personal_errores_importacion FOREIGN KEY (importacion_id) REFERENCES siesa_importaciones(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE siesa_inventario_staging (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  importacion_id INT NOT NULL,

  centro_operacion_codigo_siesa VARCHAR(50) NULL,
  bodega_codigo_siesa VARCHAR(50) NULL,
  tipo_inventario_codigo_siesa VARCHAR(50) NULL,

  referencia_siesa VARCHAR(50) NULL,
  descripcion_item VARCHAR(500) NULL,
  color VARCHAR(100) NULL,
  talla VARCHAR(50) NULL,
  unidad_medida VARCHAR(20) NULL,

  cantidad_disponible_siesa DECIMAL(18,4) NULL,
  costo_unitario DECIMAL(18,4) NULL,

  fila_numero INT NULL,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

  INDEX idx_inventario_staging_importacion (importacion_id),

  CONSTRAINT fk_inventario_staging_importacion FOREIGN KEY (importacion_id) REFERENCES siesa_importaciones(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE siesa_inventario_errores (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  importacion_id INT NOT NULL,
  fila_numero INT NULL,
  campo VARCHAR(100) NULL,
  valor VARCHAR(500) NULL,
  error_mensaje TEXT NOT NULL,
  creado_en DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

  INDEX idx_inventario_errores_importacion (importacion_id),

  CONSTRAINT fk_inventario_errores_importacion FOREIGN KEY (importacion_id) REFERENCES siesa_importaciones(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ---------------------------------
-- 9) Auditoría técnica (append-only)
-- ---------------------------------

CREATE TABLE auditoria_eventos (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  entidad VARCHAR(100) NOT NULL,
  entidad_id VARCHAR(100) NOT NULL,
  accion VARCHAR(50) NOT NULL,
  usuario_id INT NULL,
  fecha_hora DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  metadata JSON NULL,
  payload JSON NULL,

  INDEX idx_auditoria_entidad (entidad, entidad_id),
  INDEX idx_auditoria_fecha (fecha_hora),
  INDEX idx_auditoria_usuario (usuario_id),

  CONSTRAINT fk_auditoria_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =====================================================================================
-- FIN
-- =====================================================================================
```

---

## 4. Notas de implementación

- **Fuente de verdad de inventario:** ver `01_Dominio/11_Decision_Fuente_Verdad_Stock_SIESA.md`.
- **Disponibilidad operativa:** se calcula como `cantidad_disponible_siesa - pendientes` (no se guarda en tabla dedicada).
- **Prisma:** el schema se documenta en `04_Modelo_Datos/13_Schema_Prisma_Consolidado.md`.
