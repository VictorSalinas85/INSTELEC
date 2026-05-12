# Modelo de Datos: Conexiones SIESA (MySQL 8.0)

## 🎯 Propósito

Definir el esquema MySQL que almacena configuraciones de conexión a SIESA Enterprise y Nómina Web, incluyendo credenciales cifradas, auditoría y control de acceso.

---

# 📦 TABLAS PRINCIPALES

## 1. Tabla: `siesa_conexiones`

**Propósito:** Almacenar configuraciones de conexión a SIESA (URL, ambiente, tipo, estado).

**Nota Crítica:** Esta tabla NO almacena credenciales (esas van en tabla separada por seguridad).

```sql
CREATE TABLE siesa_conexiones (
  id CHAR(36) PRIMARY KEY COMMENT 'UUID (PK)',
  nombre_conexion VARCHAR(100) NOT NULL UNIQUE COMMENT 'Nombre descriptivo (ej: "SIESA Enterprise PROD")',
  tipo_conexion VARCHAR(50) NOT NULL COMMENT 'NOMINA_WEB, ENTERPRISE (discriminador)',
  url VARCHAR(500) NOT NULL COMMENT 'URL SIESA (ej: https://siesa.com.co/...)',
  ambiente VARCHAR(50) NOT NULL COMMENT 'DEV, TEST, STAGING, PROD',
  
  -- Campos específicos para SIESA Nómina Web
  conexion_siesa VARCHAR(100) COMMENT 'Conexión BD para Nómina (ej: "Instelec_Nomina")',
  
  -- Campos específicos para SIESA Enterprise
  url_logon VARCHAR(500) COMMENT 'URL login Enterprise',
  modo_acceso VARCHAR(100) COMMENT 'HTTP, HTTPS, etc.',
  remote_app VARCHAR(255) COMMENT 'Aplicación remota (ej: "Instelec_Real")',
  usuario_portal VARCHAR(100) COMMENT 'Usuario portal principal (opcional)',
  usuario_seguridad_interna VARCHAR(100) COMMENT 'Usuario seguridad interna (opcional)',
  empresa VARCHAR(50) COMMENT 'Código empresa en SIESA',
  
  -- Metadata
  estado VARCHAR(50) NOT NULL DEFAULT 'INACTIVO' COMMENT 'ACTIVO, INACTIVO, PRUEBA_PENDIENTE, ERROR',
  uso_principal VARCHAR(500) COMMENT 'Descripción de uso (ej: "Sincronizar inventario EPP")',
  ultima_conexion DATETIME COMMENT 'Fecha/hora último intento exitoso',
  ultimo_resultado VARCHAR(255) COMMENT 'Resultado del último intento (ÉXITO, FALLO con motivo)',
  
  -- Auditoría
  creado_por_usuario_id INT NOT NULL COMMENT 'FK: usuarios.id',
  actualizado_por_usuario_id INT COMMENT 'FK: usuarios.id',
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  version INT DEFAULT 1 COMMENT 'Para optimistic locking',
  activo BOOLEAN DEFAULT TRUE COMMENT 'Soft delete',
  
  -- Índices
  UNIQUE KEY uk_nombre_ambiente (nombre_conexion, ambiente),
  INDEX idx_tipo_conexion (tipo_conexion),
  INDEX idx_ambiente (ambiente),
  INDEX idx_estado (estado),
  INDEX idx_creado_en (creado_en),
  FOREIGN KEY (creado_por_usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (actualizado_por_usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Configuraciones de conexión a SIESA (sin credenciales)';
```

**Restricciones de Negocio:**

```sql
-- Una sola conexión ACTIVA por tipo
ALTER TABLE siesa_conexiones ADD CONSTRAINT chk_una_activa_por_tipo
UNIQUE KEY (tipo_conexion, IF(estado = 'ACTIVO', 1, NULL));
-- (MySQL permite UNIQUE con NULL, así permite múltiples INACTIVAS)

-- Ambiente debe ser válido
ALTER TABLE siesa_conexiones ADD CONSTRAINT chk_ambiente_valido
CHECK (ambiente IN ('DEV', 'TEST', 'STAGING', 'PROD'));

-- Estado debe ser válido
ALTER TABLE siesa_conexiones ADD CONSTRAINT chk_estado_valido
CHECK (estado IN ('ACTIVO', 'INACTIVO', 'PRUEBA_PENDIENTE', 'ERROR'));

-- Tipo conexión debe ser válido
ALTER TABLE siesa_conexiones ADD CONSTRAINT chk_tipo_valido
CHECK (tipo_conexion IN ('NOMINA_WEB', 'ENTERPRISE'));
```

---

## 2. Tabla: `siesa_credenciales`

**Propósito:** Almacenar credenciales CIFRADAS asociadas a conexiones SIESA.

**CRITICIDAD:** Esta tabla contiene datos sensibles. Acceso restricto a DBA + ADMIN.

```sql
CREATE TABLE siesa_credenciales (
  id CHAR(36) PRIMARY KEY COMMENT 'UUID (PK)',
  conexion_id CHAR(36) NOT NULL COMMENT 'FK: siesa_conexiones.id',
  tipo_credencial VARCHAR(100) NOT NULL COMMENT 'PORTAL, SEGURIDAD_INTERNA, NOMINA, etc.',
  
  -- Credencial (cifrada)
  usuario VARCHAR(255) NOT NULL COMMENT 'Usuario para SIESA (NO es secret)',
  password_cifrado BLOB NOT NULL COMMENT 'Contraseña cifrada (AES-256-GCM)',
  
  -- Metadata de Cifrado
  algoritmo_cifrado VARCHAR(50) NOT NULL DEFAULT 'AES-256-GCM' COMMENT 'Algoritmo usado',
  iv BLOB NOT NULL COMMENT 'Initialization Vector (base64 decoded)',
  tag BLOB COMMENT 'Authentication tag (GCM)',
  salt BLOB COMMENT 'Salt para key derivation (si aplica)',
  
  -- Control
  fecha_ultima_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Cuándo se encriptó/actualizó',
  actualizado_por_usuario_id INT NOT NULL COMMENT 'FK: usuarios.id (quién actualizó)',
  activo BOOLEAN DEFAULT TRUE COMMENT 'Credencial activa o desactivada',
  
  -- Auditoría
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  -- Índices
  UNIQUE KEY uk_conexion_tipo_credencial (conexion_id, tipo_credencial, activo),
  INDEX idx_conexion_id (conexion_id),
  INDEX idx_tipo_credencial (tipo_credencial),
  INDEX idx_activo (activo),
  FOREIGN KEY (conexion_id) REFERENCES siesa_conexiones(id) ON DELETE CASCADE,
  FOREIGN KEY (actualizado_por_usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Credenciales CIFRADAS para SIESA (datos sensibles)';
```

**Restricciones de Negocio:**

```sql
-- Credenciales no pueden quedar huérfanas
ALTER TABLE siesa_credenciales ADD CONSTRAINT fk_conexion_exists
FOREIGN KEY (conexion_id) REFERENCES siesa_conexiones(id) ON DELETE CASCADE;

-- Tipo credencial debe ser válido
ALTER TABLE siesa_credenciales ADD CONSTRAINT chk_tipo_valido
CHECK (tipo_credencial IN ('PORTAL', 'SEGURIDAD_INTERNA', 'NOMINA', 'OTRO'));

-- Usuario no puede ser vacío
ALTER TABLE siesa_credenciales ADD CONSTRAINT chk_usuario_no_vacio
CHECK (LENGTH(TRIM(usuario)) > 0);

-- Password cifrado no puede ser vacío
ALTER TABLE siesa_credenciales ADD CONSTRAINT chk_password_no_vacio
CHECK (LENGTH(password_cifrado) > 0);
```

**Política de Acceso:**

```
SELECT / INSERT / UPDATE / DELETE
├─ ADMIN: Acceso completo
├─ DBA: SELECT, UPDATE (for key rotation)
└─ Otros roles: DENEGADO (sin excepciones)

En la API:
├─ GET /api/conexiones/{id}: 
│  ├─ Retorna password_cifrado = NULL (nunca expone)
│  └─ Retorna usuario = sí (informativo)
│
└─ POST /api/conexiones/test:
   ├─ Internamente: Descifra password en memoria (solo)
   ├─ Usa password para autenticarse
   ├─ Nunca guarda plaintext
   └─ Nunca retorna password en respuesta
```

---

## 3. Tabla: `siesa_conexiones_logs`

**Propósito:** Auditoría completa de todas las operaciones en conexiones SIESA.

**Acceso:** ADMIN, DBA, Gestor Auditoría (read-only).

```sql
CREATE TABLE siesa_conexiones_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'PK auto-incremental',
  conexion_id CHAR(36) NOT NULL COMMENT 'FK: siesa_conexiones.id (qué conexión)',
  
  -- Acción
  accion VARCHAR(50) NOT NULL COMMENT 'CREATE, UPDATE, DELETE, TEST, ACTIVATE, DEACTIVATE, ENCRYPT_KEY_ROTATION',
  resultado VARCHAR(50) NOT NULL COMMENT 'EXITO, FALLO, PARCIAL',
  mensaje_resultado VARCHAR(1000) COMMENT 'Mensaje descriptivo (sin credenciales)',
  
  -- Usuario y Timestamp
  usuario_app_id INT NOT NULL COMMENT 'FK: usuarios.id (quién ejecutó)',
  fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Cuándo se ejecutó',
  
  -- Detalles Técnicos
  ip_origen VARCHAR(45) COMMENT 'IP del cliente (v4 o v6)',
  user_agent VARCHAR(500) COMMENT 'User-Agent (navegador)',
  sesion_id VARCHAR(100) COMMENT 'Session ID (rastrear sesión)',
  
  -- Detalles de Error/Éxito
  motivo_fallo TEXT COMMENT 'Si resultado=FALLO, por qué (sin exponer credenciales)',
  detalle_adicional JSON COMMENT 'JSON con metadata (timestamps internos, códigos, etc.)',
  
  -- Referencia a cambios
  campos_modificados JSON COMMENT 'Si UPDATE: {"campo": {"antes": X, "despues": Y}}; sin password',
  
  -- Índices
  INDEX idx_conexion (conexion_id),
  INDEX idx_usuario_app (usuario_app_id),
  INDEX idx_fecha_hora (fecha_hora),
  INDEX idx_accion (accion),
  INDEX idx_resultado (resultado),
  FOREIGN KEY (conexion_id) REFERENCES siesa_conexiones(id) ON DELETE CASCADE,
  FOREIGN KEY (usuario_app_id) REFERENCES usuarios(id)
) ENGINE=InnoDB CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Auditoría de operaciones en conexiones SIESA';
```

**Política de Auditoría:**

```
Evento: CREATE conexión
├─ Log: "Admin creó conexión SIESA Enterprise PROD"
├─ Incluye: Tipo, ambiente, URL
└─ NO incluye: Credenciales

Evento: TEST conexión
├─ Log: "Prueba de conexión: ÉXITO" o "FALLO - Timeout 30s"
├─ Incluye: Resultado, duración, timestamp
└─ NO incluye: Usuario/contraseña usado

Evento: UPDATE credencial
├─ Log: "Credencial actualizada para tipo PORTAL"
├─ Incluye: Usuario anterior → nuevo usuario, timestamp
└─ NO incluye: Contraseña anterior o nueva

Evento: UPDATE campos conexión
├─ Log: "URL actualizada de X a Y"
├─ Incluye: Campo, valor anterior, valor nuevo (si no es sensible)
└─ NO incluye: Credenciales

Evento: ACTIVATE conexión
├─ Log: "Conexión SIESA Enterprise PROD activada (desactivó PROD_OLD)"
├─ Incluye: Desplazadas qué conexión anterior
└─ NO incluye: Credenciales
```

---

# 🔗 RELACIONES Y CARDINALIDADES

```
usuarios (1)
  ↑ (creado_por_usuario_id)
  |
siesa_conexiones (N)
  ├─ (1:N) ─→ siesa_credenciales (múltiples tipos de credencial por conexión)
  │
  └─ (1:N) ─→ siesa_conexiones_logs (múltiples eventos por conexión)

siesa_credenciales (N)
  └─ (N:1) ─→ siesa_conexiones

siesa_conexiones_logs (N)
  ├─ (N:1) ─→ siesa_conexiones
  └─ (N:1) ─→ usuarios (usuario_app_id)
```

**Cardinalidades Clave:**
- 1 Conexión SIESA : N Credenciales (PORTAL + SEGURIDAD_INTERNA, p.ej.)
- 1 Conexión SIESA : N Logs (auditoría completa)
- 1 Usuario App : N Logs (qué hizo cada admin)

---

# 🚨 RESTRICCIONES Y VALIDACIONES

```sql
-- Una sola credencial ACTIVA por tipo por conexión
ALTER TABLE siesa_credenciales ADD CONSTRAINT ck_una_activa_por_tipo
UNIQUE KEY (conexion_id, tipo_credencial, IF(activo = TRUE, 1, NULL));

-- Credencial no puede ser más antigua que su conexión
ALTER TABLE siesa_credenciales ADD CONSTRAINT ck_fecha_coherente
CHECK (fecha_ultima_actualizacion >= (
  SELECT creado_en FROM siesa_conexiones 
  WHERE id = siesa_credenciales.conexion_id
));

-- Si conexión es INACTIVO, todas sus credenciales deben ser inactivas
-- (Trigger: Si conexión INACTIVO, marcar todas credenciales como INACTIVO)

CREATE TRIGGER trg_deactivate_credentials_on_connection
BEFORE UPDATE ON siesa_conexiones
FOR EACH ROW
BEGIN
  IF NEW.estado = 'INACTIVO' AND OLD.estado != 'INACTIVO' THEN
    UPDATE siesa_credenciales 
    SET activo = FALSE 
    WHERE conexion_id = NEW.id;
  END IF;
END;
```

---

# 📊 ÍNDICES PARA PERFORMANCE

```sql
-- Búsquedas frecuentes en conexiones
CREATE INDEX idx_siesa_conexiones_tipo_estado 
ON siesa_conexiones(tipo_conexion, estado);

CREATE INDEX idx_siesa_conexiones_ambiente 
ON siesa_conexiones(ambiente, estado);

-- Búsquedas frecuentes en credenciales
CREATE INDEX idx_siesa_credenciales_conexion_activa 
ON siesa_credenciales(conexion_id, activo);

CREATE INDEX idx_siesa_credenciales_tipo 
ON siesa_credenciales(tipo_credencial, activo);

-- Auditoría: búsquedas por fecha y acción
CREATE INDEX idx_siesa_logs_fecha_accion 
ON siesa_conexiones_logs(fecha_hora DESC, accion);

CREATE INDEX idx_siesa_logs_usuario_fecha 
ON siesa_conexiones_logs(usuario_app_id, fecha_hora DESC);

-- Búsquedas de alertas: fallos recientes
CREATE INDEX idx_siesa_logs_fallo 
ON siesa_conexiones_logs(resultado, fecha_hora DESC) 
WHERE resultado = 'FALLO';
```

---

# 🔄 CICLOS DE VIDA DE LOS DATOS

## Ciclo de Vida de una Conexión SIESA

```
[1] CREACIÓN (Admin crea conexión)
    ├─ INSERT siesa_conexiones
    │  ├─ estado = INACTIVO (nunca ACTIVO por defecto)
    │  ├─ ultima_conexion = NULL
    │  └─ ultimo_resultado = NULL
    ├─ INSERT siesa_credenciales (múltiples tipos si aplica)
    │  ├─ usuario = ingresado (plaintext en formulario)
    │  ├─ password_cifrado = AES-256-GCM(password, clave_maestra)
    │  ├─ iv, tag, salt = generados
    │  └─ activo = TRUE
    └─ INSERT siesa_conexiones_logs
       └─ accion = CREATE, resultado = ÉXITO

[2] PRUEBA (Admin prueba conexión)
    ├─ SELECT siesa_credenciales WHERE conexion_id = X
    ├─ Descifrar password en memoria (solo)
    ├─ Intentar autenticarse en SIESA
    ├─ UPDATE siesa_conexiones
    │  ├─ ultima_conexion = NOW()
    │  ├─ ultimo_resultado = "ÉXITO" o "FALLO - {motivo}"
    │  └─ estado = ERROR (si fallo)
    └─ INSERT siesa_conexiones_logs
       └─ accion = TEST, resultado = ÉXITO/FALLO

[3] ACTIVACIÓN (Admin activa después de prueba OK)
    ├─ UPDATE siesa_conexiones
    │  ├─ estado = ACTIVO
    │  └─ version += 1 (optimistic locking)
    ├─ UPDATE siesa_conexiones (anterior del mismo tipo)
    │  └─ estado = INACTIVO (si existía)
    ├─ UPDATE siesa_credenciales (todas)
    │  └─ activo = TRUE
    └─ INSERT siesa_conexiones_logs
       └─ accion = ACTIVATE, resultado = ÉXITO

[4] USO (Sistema usa credenciales para conectar a SIESA)
    ├─ SELECT siesa_conexiones WHERE tipo = X AND estado = ACTIVO
    ├─ SELECT siesa_credenciales WHERE conexion_id = Y
    ├─ Descifrar password en memoria
    ├─ Ejecutar operación en SIESA (ej: leer inventario)
    └─ NO actualizar la tabla (operación transparente)

[5] EDICIÓN (Admin edita URL o credenciales)
    ├─ UPDATE siesa_conexiones (URL, ambiente, etc.)
    │  └─ actualizado_en = NOW(), version += 1
    ├─ UPDATE siesa_credenciales (si cambió password)
    │  ├─ password_cifrado = nuevo cifrado
    │  ├─ iv, tag, salt = nuevos
    │  └─ fecha_ultima_actualizacion = NOW()
    └─ INSERT siesa_conexiones_logs
       ├─ accion = UPDATE
       ├─ campos_modificados = {URL: ..., usuario: ...}
       └─ NO incluye password

[6] DESACTIVACIÓN (Admin desactiva)
    ├─ UPDATE siesa_conexiones
    │  ├─ estado = INACTIVO
    │  └─ version += 1
    ├─ UPDATE siesa_credenciales
    │  └─ activo = FALSE
    └─ INSERT siesa_conexiones_logs
       └─ accion = DEACTIVATE, resultado = ÉXITO

[7] SOFT DELETE (Admin intenta eliminar)
    ├─ UPDATE siesa_conexiones
    │  └─ activo = FALSE (nunca DROP, solo soft delete)
    ├─ UPDATE siesa_credenciales
    │  └─ activo = FALSE (en cascada)
    └─ INSERT siesa_conexiones_logs
       └─ accion = DELETE, resultado = ÉXITO

[8] KEY ROTATION (Cambiar clave maestra anualmente)
    ├─ SELECT siesa_credenciales (todas)
    ├─ Para cada credencial:
    │  ├─ Descifrar con clave_maestra_antigua
    │  ├─ Re-cifrar con clave_maestra_nueva
    │  ├─ UPDATE password_cifrado, iv, tag, salt
    │  └─ INSERT LOG: accion = ENCRYPT_KEY_ROTATION
    └─ (Operación batch, auditable)
```

---

# 📋 VISTA: Monitoreo de Conexiones

**Propósito:** Permitir admin ver estado rápido de todas las conexiones.

```sql
CREATE VIEW v_siesa_conexiones_estado AS
SELECT 
  sc.id,
  sc.nombre_conexion,
  sc.tipo_conexion,
  sc.ambiente,
  sc.estado,
  CASE 
    WHEN sc.estado = 'ACTIVO' THEN '✓ ACTIVA'
    WHEN sc.estado = 'INACTIVO' THEN '⊘ Inactiva'
    WHEN sc.estado = 'PRUEBA_PENDIENTE' THEN '⏳ Pendiente prueba'
    WHEN sc.estado = 'ERROR' THEN '✗ Error'
    ELSE '?' 
  END as estado_visual,
  sc.ultima_conexion,
  CASE 
    WHEN sc.ultima_conexion IS NULL THEN 'Nunca'
    ELSE CONCAT(
      DATEDIFF(NOW(), sc.ultima_conexion), 
      ' días atrás'
    )
  END as hace_cuanto,
  sc.ultimo_resultado,
  CASE 
    WHEN DATEDIFF(NOW(), sc.ultima_conexion) > 7 THEN '⚠ Revisar'
    ELSE '✓ OK'
  END as salud,
  COUNT(DISTINCT scc.id) as credenciales_activas,
  COUNT(DISTINCT scl.id) as eventos_auditoría_7d
FROM siesa_conexiones sc
LEFT JOIN siesa_credenciales scc ON sc.id = scc.conexion_id AND scc.activo = TRUE
LEFT JOIN siesa_conexiones_logs scl 
  ON sc.id = scl.conexion_id 
  AND scl.fecha_hora >= DATE_SUB(NOW(), INTERVAL 7 DAY)
WHERE sc.activo = TRUE
GROUP BY sc.id;
```

---

# 🔐 Tabla de Permisos por Tabla

| Tabla | SELECT | INSERT | UPDATE | DELETE | Quién |
|---|---|---|---|---|---|
| **siesa_conexiones** | ADMIN, GESTOR | ADMIN | ADMIN | ADMIN (soft) | |
| **siesa_credenciales** | ADMIN, DBA | ADMIN | ADMIN, DBA | ADMIN (soft) | |
| **siesa_conexiones_logs** | ADMIN, GESTOR, DBA | Sistema (auto) | No | No | |

---

**Documento:** Modelo de Datos Conexiones SIESA
**Versión:** 1.0
**Última actualización:** 2026-04-28
**Estado:** 🟢 Completo
**Criticidad:** 🔴 CRÍTICA (Datos Sensibles)
