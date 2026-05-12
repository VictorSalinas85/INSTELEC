# 14 - Tablas Complementarias para Backend Local, Multiusuario y SIESA Técnico

## 1. Objetivo

Definir las tablas complementarias necesarias para soportar:

- Backend en servidor local.
- Múltiples usuarios.
- Múltiples ubicaciones.
- Conexión segura a SIESA.
- RPA controlado.
- Auditoría.
- Asociación referencial de usuarios de la app con usuarios SIESA.

---

## 2. Tablas nuevas o reforzadas

### 2.1 usuarios

Agregar campos conceptuales:

```text
usuario_siesa_codigo
usuario_siesa_nombre
```

Regla:

- Estos campos son referenciales.
- No almacenan contraseña SIESA.
- Sirven para trazabilidad y auditoría.

---

### 2.2 usuarios_centros_operacion

Controla a qué C.O. puede acceder cada usuario.

```sql
CREATE TABLE usuarios_centros_operacion (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id BIGINT NOT NULL,
    centro_operacion_id BIGINT NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    actualizado_en DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_usuario_co (usuario_id, centro_operacion_id)
);
```

---

### 2.3 usuarios_bodegas

Controla a qué bodegas puede acceder cada usuario.

```sql
CREATE TABLE usuarios_bodegas (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id BIGINT NOT NULL,
    bodega_id BIGINT NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    actualizado_en DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_usuario_bodega (usuario_id, bodega_id)
);
```

---

### 2.4 usuarios_proyectos

Controla a qué proyectos puede acceder cada usuario.

```sql
CREATE TABLE usuarios_proyectos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id BIGINT NOT NULL,
    proyecto_id BIGINT NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    actualizado_en DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_usuario_proyecto (usuario_id, proyecto_id)
);
```

---

### 2.5 siesa_usuarios_tecnicos

Usuarios técnicos controlados para ejecución RPA/SIESA.

```sql
CREATE TABLE siesa_usuarios_tecnicos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    siesa_conexion_id BIGINT NOT NULL,
    codigo_usuario VARCHAR(80) NOT NULL,
    nombre_usuario VARCHAR(150) NULL,
    tipo_uso VARCHAR(50) NOT NULL, -- nomina_personal, comercial_inventarios
    estado VARCHAR(30) NOT NULL DEFAULT 'disponible',
    permite_concurrencia BOOLEAN NOT NULL DEFAULT FALSE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_ultimo_uso DATETIME NULL,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    actualizado_en DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_siesa_usuario_tecnico (siesa_conexion_id, codigo_usuario)
);
```

---

### 2.6 rpa_sesiones_siesa

Controla sesiones SIESA usadas por RPA.

```sql
CREATE TABLE rpa_sesiones_siesa (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    siesa_usuario_tecnico_id BIGINT NOT NULL,
    rpa_ejecucion_id BIGINT NULL,
    estado VARCHAR(30) NOT NULL,
    fecha_inicio DATETIME NOT NULL,
    fecha_fin DATETIME NULL,
    mensaje_estado TEXT NULL,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    actualizado_en DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

Estados sugeridos:

```text
disponible
en_uso
bloqueada
error
expirada
cerrada
```

---

### 2.7 rpa_locks_operacion

Evita ejecuciones duplicadas o colisiones de RPA.

```sql
CREATE TABLE rpa_locks_operacion (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tipo_operacion VARCHAR(80) NOT NULL,
    entidad_tipo VARCHAR(80) NOT NULL,
    entidad_id BIGINT NOT NULL,
    estado VARCHAR(30) NOT NULL DEFAULT 'activo',
    token_lock VARCHAR(120) NOT NULL,
    fecha_inicio DATETIME NOT NULL,
    fecha_expiracion DATETIME NOT NULL,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_lock_activo (tipo_operacion, entidad_tipo, entidad_id, estado)
);
```

Ejemplo:

```text
tipo_operacion = salida_sdi
entidad_tipo = entrega
entidad_id = 123
estado = activo
```

---

### 2.8 api_clientes

Permite soportar varios frontend o clientes externos autorizados.

```sql
CREATE TABLE api_clientes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    codigo VARCHAR(80) NOT NULL,
    tipo_cliente VARCHAR(50) NOT NULL, -- web_admin, web_operativo, movil, externo
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    actualizado_en DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_api_clientes_codigo (codigo)
);
```

---

### 2.9 sesiones_usuario

Permite auditoría de sesiones de usuario app.

```sql
CREATE TABLE sesiones_usuario (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id BIGINT NOT NULL,
    api_cliente_id BIGINT NULL,
    token_id VARCHAR(120) NULL,
    ip_origen VARCHAR(80) NULL,
    user_agent VARCHAR(255) NULL,
    fecha_inicio DATETIME NOT NULL,
    fecha_fin DATETIME NULL,
    estado VARCHAR(30) NOT NULL DEFAULT 'activa',
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 3. Reglas de seguridad

- Las contraseñas SIESA nunca se guardan en estas tablas de usuario app.
- Las contraseñas técnicas deben estar cifradas en `siesa_credenciales`.
- Los usuarios técnicos SIESA deben ser administrados por rol autorizado.
- RPA debe registrar qué usuario técnico usó.
- El usuario app que inicia la acción siempre debe quedar auditado.

---

## 4. Tablas de alto impacto para trazabilidad

Reforzar uso de:

```text
auditoria_eventos
rpa_ejecuciones
rpa_pasos_ejecucion
rpa_errores
siesa_conexiones_logs
siesa_importaciones
```

---

## 5. Veredicto

Estas tablas son necesarias para que el backend local sea:

- Seguro.
- Multiusuario.
- Multiubicación.
- Escalable.
- Preparado para varios frontend.
- Preparado para RPA controlado.
- Alineado con SIESA.
