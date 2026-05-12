# Modelo Físico MySQL: INSTELEC Dotación & EPP

## 🎯 Propósito

DDL completo para MySQL 8.0 con todas las tablas, columnas, tipos, constraints e índices.

---

## 📋 DDL Completo

```sql
-- ============================================
-- USUARIOS & SEGURIDAD
-- ============================================

CREATE TABLE usuarios (
    usuario_id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    contraseña_hash VARCHAR(255) NOT NULL,
    nombre VARCHAR(255) NOT NULL,
    estado ENUM('ACTIVO', 'SUSPENDIDO', 'INACTIVO') DEFAULT 'ACTIVO',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE perfiles (
    perfil_id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT,
    permisos JSON,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE usuario_perfil (
    usuario_id INT NOT NULL,
    perfil_id INT NOT NULL,
    PRIMARY KEY (usuario_id, perfil_id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(usuario_id) ON DELETE CASCADE,
    FOREIGN KEY (perfil_id) REFERENCES perfiles(perfil_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- ESTRUCTURA ORGANIZACIONAL
-- ============================================

CREATE TABLE cargos (
    cargo_id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL UNIQUE,
    descripcion TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE areas (
    area_id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL UNIQUE,
    descripcion TEXT,
    jefe_id INT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (jefe_id) REFERENCES colaboradores(colaborador_id),
    INDEX idx_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE proyectos (
    proyecto_id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL UNIQUE,
    descripcion TEXT,
    presupuesto DECIMAL(15,2),
    estado ENUM('ACTIVO', 'CANCELADO', 'COMPLETADO') DEFAULT 'ACTIVO',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE centros_costo (
    centro_costo_id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(50) NOT NULL UNIQUE,
    descripcion TEXT,
    presupuesto DECIMAL(15,2),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE colaboradores (
    colaborador_id INT AUTO_INCREMENT PRIMARY KEY,
    cedula VARCHAR(50) NOT NULL UNIQUE,
    nombre VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    talla VARCHAR(10),
    cargo_id INT NOT NULL,
    area_id INT,
    proyecto_id INT,
    centro_costo_id INT,
    estado ENUM('ACTIVO', 'INACTIVO', 'RETIRADO') DEFAULT 'ACTIVO',
    fecha_ingreso DATE,
    fecha_retiro DATE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (cargo_id) REFERENCES cargos(cargo_id),
    FOREIGN KEY (area_id) REFERENCES areas(area_id),
    FOREIGN KEY (proyecto_id) REFERENCES proyectos(proyecto_id),
    FOREIGN KEY (centro_costo_id) REFERENCES centros_costo(centro_costo_id),
    INDEX idx_cedula (cedula),
    INDEX idx_email (email),
    INDEX idx_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CORRECCIÓN: area_id en areas referencia colaboradores
ALTER TABLE areas ADD CONSTRAINT fk_areas_jefe 
    FOREIGN KEY (jefe_id) REFERENCES colaboradores(colaborador_id) ON DELETE SET NULL;

-- ============================================
-- INVENTARIO
-- ============================================

CREATE TABLE bodegas (
    bodega_id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL UNIQUE,
    ubicacion VARCHAR(255),
    responsable VARCHAR(255),
    estado ENUM('ACTIVA', 'INACTIVA') DEFAULT 'ACTIVA',
    telefono VARCHAR(20),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_nombre (nombre),
    INDEX idx_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categorias_elementos (
    categoria_id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL UNIQUE,
    descripcion TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE elementos (
    elemento_id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(255) NOT NULL,
    categoria_id INT NOT NULL,
    precio DECIMAL(10,2) NOT NULL,
    unidad_medida VARCHAR(20) DEFAULT 'UN',
    tamaños JSON,
    estado ENUM('ACTIVO', 'DESCONTINUADO', 'OBSOLETO') DEFAULT 'ACTIVO',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (categoria_id) REFERENCES categorias_elementos(categoria_id),
    INDEX idx_codigo (codigo),
    INDEX idx_categoria (categoria_id),
    INDEX idx_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE inventario (
    bodega_id INT NOT NULL,
    elemento_id INT NOT NULL,
    stock_disponible INT NOT NULL DEFAULT 0,
    stock_retirado INT NOT NULL DEFAULT 0,
    stock_minimo INT NOT NULL DEFAULT 10,
    stock_maximo INT NOT NULL DEFAULT 1000,
    ultima_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (bodega_id, elemento_id),
    FOREIGN KEY (bodega_id) REFERENCES bodegas(bodega_id) ON DELETE CASCADE,
    FOREIGN KEY (elemento_id) REFERENCES elementos(elemento_id) ON DELETE CASCADE,
    INDEX idx_stock_bajo (stock_disponible),
    INDEX idx_stock_minimo (stock_minimo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- ENTREGAS
-- ============================================

CREATE TABLE entregas (
    entrega_id INT AUTO_INCREMENT PRIMARY KEY,
    numero VARCHAR(50) NOT NULL UNIQUE,
    colaborador_id INT NOT NULL,
    bodega_id INT NOT NULL,
    usuario_id INT NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_entrega TIMESTAMP,
    estado ENUM('PENDIENTE_FIRMA', 'COMPLETADA', 'CANCELADA') DEFAULT 'PENDIENTE_FIRMA',
    valor_total DECIMAL(12,2),
    observaciones TEXT,
    FOREIGN KEY (colaborador_id) REFERENCES colaboradores(colaborador_id),
    FOREIGN KEY (bodega_id) REFERENCES bodegas(bodega_id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(usuario_id),
    INDEX idx_numero (numero),
    INDEX idx_colaborador (colaborador_id),
    INDEX idx_estado (estado),
    INDEX idx_fecha (fecha_creacion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE entrega_detalle (
    entrega_id INT NOT NULL,
    linea INT NOT NULL,
    elemento_id INT NOT NULL,
    cantidad INT NOT NULL,
    talla VARCHAR(10),
    precio_unitario DECIMAL(10,2) NOT NULL,
    total DECIMAL(12,2) NOT NULL,
    PRIMARY KEY (entrega_id, linea),
    FOREIGN KEY (entrega_id) REFERENCES entregas(entrega_id) ON DELETE CASCADE,
    FOREIGN KEY (elemento_id) REFERENCES elementos(elemento_id),
    INDEX idx_elemento (elemento_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE entrega_firmas (
    entrega_firma_id INT AUTO_INCREMENT PRIMARY KEY,
    entrega_id INT NOT NULL UNIQUE,
    imagen LONGBLOB NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    hash_integridad VARCHAR(64),
    FOREIGN KEY (entrega_id) REFERENCES entregas(entrega_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE entrega_actas (
    acta_id INT AUTO_INCREMENT PRIMARY KEY,
    entrega_id INT NOT NULL UNIQUE,
    numero_acta VARCHAR(50) NOT NULL UNIQUE,
    pdf LONGBLOB NOT NULL,
    ruta_archivo VARCHAR(500),
    timestamp_generacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    hash_integridad VARCHAR(64),
    estado ENUM('GENERADA', 'DESCARGADA', 'IMPRESA', 'REEMPLAZADA') DEFAULT 'GENERADA',
    FOREIGN KEY (entrega_id) REFERENCES entregas(entrega_id) ON DELETE CASCADE,
    INDEX idx_numero_acta (numero_acta)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- DEVOLUCIONES
-- ============================================

CREATE TABLE devoluciones (
    devolución_id INT AUTO_INCREMENT PRIMARY KEY,
    numero VARCHAR(50) NOT NULL UNIQUE,
    entrega_id INT NOT NULL,
    colaborador_id INT NOT NULL,
    usuario_id INT NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_reconciliar TIMESTAMP,
    estado ENUM('REGISTRADA', 'RECONCILIADA', 'RECHAZADA') DEFAULT 'REGISTRADA',
    motivo TEXT,
    FOREIGN KEY (entrega_id) REFERENCES entregas(entrega_id),
    FOREIGN KEY (colaborador_id) REFERENCES colaboradores(colaborador_id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(usuario_id),
    INDEX idx_numero (numero),
    INDEX idx_entrega (entrega_id),
    INDEX idx_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE devolución_detalle (
    devolución_id INT NOT NULL,
    linea INT NOT NULL,
    elemento_id INT NOT NULL,
    cantidad INT NOT NULL,
    condicion ENUM('ÍNTEGRO', 'DAÑADO', 'VENCIDO') NOT NULL,
    foto LONGBLOB,
    motivo TEXT,
    PRIMARY KEY (devolución_id, linea),
    FOREIGN KEY (devolución_id) REFERENCES devoluciones(devolución_id) ON DELETE CASCADE,
    FOREIGN KEY (elemento_id) REFERENCES elementos(elemento_id),
    INDEX idx_elemento (elemento_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- PAZ Y SALVO
-- ============================================

CREATE TABLE paz_y_salvo (
    paz_y_salvo_id INT AUTO_INCREMENT PRIMARY KEY,
    numero VARCHAR(50) NOT NULL UNIQUE,
    colaborador_id INT NOT NULL UNIQUE,
    usuario_id INT NOT NULL,
    fecha_generacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    pdf LONGBLOB NOT NULL,
    ruta_archivo VARCHAR(500),
    firmado_admin BOOLEAN DEFAULT FALSE,
    firmado_colaborador BOOLEAN DEFAULT FALSE,
    estado ENUM('EN_PROCESO', 'FINALIZADO', 'RECHAZADO') DEFAULT 'EN_PROCESO',
    FOREIGN KEY (colaborador_id) REFERENCES colaboradores(colaborador_id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(usuario_id),
    INDEX idx_numero (numero),
    INDEX idx_colaborador (colaborador_id),
    INDEX idx_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE paz_y_salvo_firmas (
    paz_y_salvo_firma_id INT AUTO_INCREMENT PRIMARY KEY,
    paz_y_salvo_id INT NOT NULL,
    tipo_firma ENUM('ADMIN', 'COLABORADOR') NOT NULL,
    imagen LONGBLOB NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (paz_y_salvo_id) REFERENCES paz_y_salvo(paz_y_salvo_id) ON DELETE CASCADE,
    INDEX idx_paz_y_salvo (paz_y_salvo_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- MOVIMIENTOS (APPEND-ONLY)
-- ============================================

CREATE TABLE movimientos_inventario (
    movimiento_id CHAR(36) PRIMARY KEY,
    tipo ENUM('SALIDA_ENTREGA', 'ENTRADA_DEVOLUCIÓN', 'ENTRADA_COMPRA', 'TRANSFERENCIA') NOT NULL,
    elemento_id INT NOT NULL,
    bodega_id INT NOT NULL,
    cantidad INT NOT NULL,
    referencia_tipo VARCHAR(50),
    referencia_id INT,
    usuario_id INT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    observaciones TEXT,
    FOREIGN KEY (elemento_id) REFERENCES elementos(elemento_id),
    FOREIGN KEY (bodega_id) REFERENCES bodegas(bodega_id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(usuario_id),
    INDEX idx_elemento (elemento_id),
    INDEX idx_bodega (bodega_id),
    INDEX idx_timestamp (timestamp),
    INDEX idx_tipo (tipo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- ALERTAS
-- ============================================

CREATE TABLE alertas_stock (
    alerta_id INT AUTO_INCREMENT PRIMARY KEY,
    elemento_id INT NOT NULL,
    bodega_id INT NOT NULL,
    stock_actual INT NOT NULL,
    stock_minimo INT NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado ENUM('ACTIVA', 'RESUELTA') DEFAULT 'ACTIVA',
    notificacion_enviada BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (elemento_id) REFERENCES elementos(elemento_id),
    FOREIGN KEY (bodega_id) REFERENCES bodegas(bodega_id),
    INDEX idx_elemento_bodega (elemento_id, bodega_id),
    INDEX idx_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- AUDITORÍA (APPEND-ONLY, NO DELETE)
-- ============================================

CREATE TABLE auditoria_eventos (
    evento_id CHAR(36) PRIMARY KEY,
    usuario_id INT,
    evento_tipo VARCHAR(100) NOT NULL,
    entidad VARCHAR(100) NOT NULL,
    entidad_id INT,
    cambios_json JSON,
    ip_address VARCHAR(45),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado ENUM('EXITOSO', 'ERROR') DEFAULT 'EXITOSO',
    FOREIGN KEY (usuario_id) REFERENCES usuarios(usuario_id) SET NULL,
    INDEX idx_usuario (usuario_id),
    INDEX idx_timestamp (timestamp),
    INDEX idx_evento_tipo (evento_tipo),
    INDEX idx_entidad (entidad)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- CONSTRAINTS ADICIONALES
-- ============================================

-- Prohibir eliminar colaborador con entregas
ALTER TABLE entregas ADD CONSTRAINT fk_entregas_colaborador
    FOREIGN KEY (colaborador_id) REFERENCES colaboradores(colaborador_id) ON DELETE RESTRICT;

-- Stock debe ser no-negativo
ALTER TABLE inventario ADD CONSTRAINT check_stock_no_negativo
    CHECK (stock_disponible >= 0 AND stock_retirado >= 0);

-- Cantidad en entrega/devolución debe ser positiva
ALTER TABLE entrega_detalle ADD CONSTRAINT check_cantidad_positiva
    CHECK (cantidad > 0);

ALTER TABLE devolución_detalle ADD CONSTRAINT check_dev_cantidad_positiva
    CHECK (cantidad > 0);
```

---

## 📊 Índices de Rendimiento

| Tabla | Índice | Columnas | Razón |
|---|---|---|---|
| usuarios | idx_email | email | Login rápido |
| colaboradores | idx_cedula | cédula | Búsqueda común |
| entregas | idx_colaborador | colaborador_id | Filtrar entregas |
| inventario | idx_stock_bajo | stock_disponible | Alertas |
| movimientos | idx_elemento | elemento_id | Historial elemento |
| auditoria | idx_usuario | usuario_id | Auditar por usuario |

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
