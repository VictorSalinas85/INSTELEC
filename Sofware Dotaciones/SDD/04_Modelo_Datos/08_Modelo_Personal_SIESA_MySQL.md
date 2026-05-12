# Modelo de Datos: Personal SIESA en MySQL

## 🎯 Propósito

Definir tablas, columnas, relaciones, constraints e índices para sincronizar y gestionar personal desde SIESA.

---

## 📋 Tablas Principales del Contexto SIESA

### 1. Tabla: `colaboradores` (EXTENDIDA)

**Descripción:** Colaboradores activos de INSTELEC, sincronizados desde SIESA.

```sql
CREATE TABLE colaboradores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  
  -- Campos SIESA (origen)
  codigo_interno_siesa VARCHAR(50) NOT NULL UNIQUE,
  empleado_siesa VARCHAR(50),
  
  -- Datos personales
  nombre_completo VARCHAR(150) NOT NULL,
  ndc VARCHAR(20),
  
  -- Estado en contexto local
  estado ENUM('ACTIVO', 'INACTIVO', 'SUSPENDIDO') DEFAULT 'ACTIVO',
  
  -- Estado reflejado de SIESA
  estado_siesa VARCHAR(50) NOT NULL DEFAULT 'Activo',
  descripcion_estado_siesa VARCHAR(255),
  
  -- Dimensiones SIESA: Cargo
  id_cargo_siesa VARCHAR(50),
  cargo VARCHAR(100),
  id_cargo INT,
  
  -- Dimensiones SIESA: Centro de Operación
  id_centro_operacion_siesa VARCHAR(50),
  centro_operacion VARCHAR(100),
  id_centro_operacion INT,
  
  -- Dimensiones SIESA: Centro de Costo
  id_centro_costo_siesa VARCHAR(50),
  centro_costo VARCHAR(100),
  id_centro_costo INT,
  
  -- Dimensiones SIESA: Proyecto
  id_proyecto_siesa VARCHAR(50),
  proyecto VARCHAR(100),
  id_proyecto INT,
  
  -- Dimensiones SIESA: Unidad de Negocio
  id_unidad_negocio_siesa VARCHAR(50),
  unidad_negocio VARCHAR(100),
  id_unidad_negocio INT,
  
  -- Dimensiones SIESA: Grupo de Empleados
  id_grupo_empleados_siesa VARCHAR(50),
  grupo_empleados VARCHAR(100),
  id_grupo_empleados INT,
  
  -- Fechas laborales
  fecha_ingreso DATE,
  fecha_sustitucion DATE,
  
  -- Campos descriptivos
  descripcion_genera_etiqueta VARCHAR(255),
  notas TEXT,
  
  -- Control local
  activo BOOLEAN DEFAULT TRUE,
  fecha_ultima_sincronizacion DATETIME,
  
  -- Auditoría local
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  -- Índices
  INDEX idx_codigo_interno_siesa (codigo_interno_siesa),
  INDEX idx_empleado_siesa (empleado_siesa),
  INDEX idx_ndc (ndc),
  INDEX idx_estado (estado),
  INDEX idx_centro_costo (id_centro_costo_siesa),
  INDEX idx_fecha_ingreso (fecha_ingreso),
  INDEX idx_ultima_sincronizacion (fecha_ultima_sincronizacion),
  
  CONSTRAINT fk_cargo FOREIGN KEY (id_cargo) 
    REFERENCES cargos(id) ON DELETE SET NULL,
  CONSTRAINT fk_centro_operacion FOREIGN KEY (id_centro_operacion)
    REFERENCES centros_operacion(id) ON DELETE SET NULL,
  CONSTRAINT fk_centro_costo FOREIGN KEY (id_centro_costo)
    REFERENCES centros_costo(id) ON DELETE SET NULL,
  CONSTRAINT fk_proyecto FOREIGN KEY (id_proyecto)
    REFERENCES proyectos(id) ON DELETE SET NULL,
  CONSTRAINT fk_unidad_negocio FOREIGN KEY (id_unidad_negocio)
    REFERENCES unidades_negocio(id) ON DELETE SET NULL,
  CONSTRAINT fk_grupo_empleados FOREIGN KEY (id_grupo_empleados)
    REFERENCES grupos_empleados(id) ON DELETE SET NULL
);
```

**Notas de Diseño:**
- `codigo_interno_siesa` es UNIQUE: garantiza no duplicados por SIESA ID
- `estado` es ENUM local; `estado_siesa` es VARCHAR para reflejar exactamente SIESA
- Campos `id_*_siesa` son strings (VARCHAR) para preservar IDs originales SIESA
- Campos `id_*` son INT locales, con FK a tablas dimensiones (opcional upsert)
- `fecha_ultima_sincronizacion`: marca última importación de este colaborador
- `activo`: BOOLEAN para soft-delete local (no eliminar colaboradores históricos)

---

### 2. Tabla: `cargos`

```sql
CREATE TABLE cargos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_siesa VARCHAR(50) UNIQUE,
  descripcion VARCHAR(150) NOT NULL,
  activo BOOLEAN DEFAULT TRUE,
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_id_siesa (id_siesa)
);
```

---

### 3. Tabla: `centros_operacion`

```sql
CREATE TABLE centros_operacion (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_siesa VARCHAR(50) UNIQUE,
  descripcion VARCHAR(150) NOT NULL,
  ciudad VARCHAR(100),
  activo BOOLEAN DEFAULT TRUE,
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_id_siesa (id_siesa)
);
```

---

### 4. Tabla: `centros_costo`

```sql
CREATE TABLE centros_costo (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_siesa VARCHAR(50) UNIQUE,
  descripcion VARCHAR(150) NOT NULL,
  activo BOOLEAN DEFAULT TRUE,
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_id_siesa (id_siesa)
);
```

---

### 5. Tabla: `proyectos`

```sql
CREATE TABLE proyectos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_siesa VARCHAR(50) UNIQUE,
  descripcion VARCHAR(150) NOT NULL,
  estado VARCHAR(50),
  activo BOOLEAN DEFAULT TRUE,
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_id_siesa (id_siesa)
);
```

---

### 6. Tabla: `unidades_negocio`

```sql
CREATE TABLE unidades_negocio (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_siesa VARCHAR(50) UNIQUE,
  descripcion VARCHAR(150) NOT NULL,
  activo BOOLEAN DEFAULT TRUE,
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_id_siesa (id_siesa)
);
```

---

### 7. Tabla: `grupos_empleados`

```sql
CREATE TABLE grupos_empleados (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_siesa VARCHAR(50) UNIQUE,
  descripcion VARCHAR(150) NOT NULL,
  activo BOOLEAN DEFAULT TRUE,
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_id_siesa (id_siesa)
);
```

---

## 📊 Tablas de Integración (Staging & Auditoría)

### 8. Tabla: `siesa_importaciones` (Auditoría de Importaciones)

```sql
CREATE TABLE siesa_importaciones (
  id CHAR(36) PRIMARY KEY, -- UUID
  
  -- Identificación
  tipo_importacion VARCHAR(50) NOT NULL DEFAULT 'CARGA_PERSONAL_ACTIVO',
  nombre_archivo VARCHAR(255) NOT NULL,
  usuario_importador INT NOT NULL,
  
  -- Timestamps
  fecha_importacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_completacion DATETIME,
  
  -- Conteos
  total_registros INT NOT NULL,
  registros_activos INT,
  registros_insertados INT DEFAULT 0,
  registros_actualizados INT DEFAULT 0,
  registros_omitidos INT DEFAULT 0,
  registros_error INT DEFAULT 0,
  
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
  INDEX idx_usuario (usuario_importador)
);
```

**Notas:**
- `estado_importacion` transita: PENDIENTE → EN_PROCESO → ETAPA_STAGING → VALIDANDO → COMPLETADA (o FALLIDA)
- `registros_omitidos`: cantidad de filas con Estado != "Activo" (esperado ≥ 0)
- Permite rastrear histórico completo de importaciones

---

### 9. Tabla: `siesa_personal_staging` (Datos Temporales)

```sql
CREATE TABLE siesa_personal_staging (
  id INT AUTO_INCREMENT PRIMARY KEY,
  
  -- FK a importación
  importation_id CHAR(36) NOT NULL,
  
  -- Fila del Excel
  fila_numero INT NOT NULL,
  
  -- Datos crudos del Excel (22 campos)
  codigo_interno VARCHAR(50),
  empleado VARCHAR(50),
  nombre_del_empleado VARCHAR(150),
  ndc VARCHAR(20),
  estado VARCHAR(50),
  descripcion_estado VARCHAR(255),
  id_cargo VARCHAR(50),
  descripcion_del_cargo VARCHAR(100),
  id_c_o VARCHAR(50),
  descripcion_c_o VARCHAR(100),
  id_ccosto VARCHAR(50),
  descripcion_ccosto VARCHAR(100),
  id_proyecto VARCHAR(50),
  descripcion_proyecto VARCHAR(100),
  id_un VARCHAR(50),
  descripcion_un VARCHAR(100),
  id_grupo_empleados VARCHAR(50),
  descripcion_grupo_empleados VARCHAR(100),
  fecha_ingreso VARCHAR(50),
  descripcion_genera_etiqueta VARCHAR(255),
  notas TEXT,
  fecha_sustitucion VARCHAR(50),
  
  -- Control
  timestamp_carga DATETIME DEFAULT CURRENT_TIMESTAMP,
  procesado BOOLEAN DEFAULT FALSE,
  
  -- FK & Índices
  FOREIGN KEY fk_importacion FOREIGN KEY (importation_id)
    REFERENCES siesa_importaciones(id) ON DELETE CASCADE,
  
  INDEX idx_importation_id (importation_id),
  INDEX idx_fila_numero (fila_numero),
  INDEX idx_codigo_interno (codigo_interno),
  INDEX idx_procesado (procesado)
);
```

**Notas:**
- Almacena DATOS CRUDOS tal como vienen del Excel (sin transformación)
- Nombres de columnas normalizados a snake_case
- `procesado` = FALSE: aún sin sincronizar; TRUE: ya procesado
- Retención: 30 días para auditoría (cleanup automático)
- **Importante:** No almacena datos sensibles sin encriptación

---

### 10. Tabla: `siesa_personal_errores` (Registros Rechazados)

```sql
CREATE TABLE siesa_personal_errores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  
  -- Referencia a importación
  importation_id CHAR(36) NOT NULL,
  fila_numero INT NOT NULL,
  
  -- Códigos y descripción de error
  codigo_error VARCHAR(100) NOT NULL,
  descripcion_error VARCHAR(500),
  
  -- Datos de la fila (JSON completa para auditoría)
  datos_fila_json JSON,
  
  -- Timestamp
  timestamp_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  -- FK & Índices
  FOREIGN KEY fk_importacion FOREIGN KEY (importation_id)
    REFERENCES siesa_importaciones(id) ON DELETE CASCADE,
  
  INDEX idx_importation_id (importation_id),
  INDEX idx_codigo_error (codigo_error),
  INDEX idx_fila_numero (fila_numero)
);
```

**Códigos de Error Esperados:**
- `VALIDATION_PERSONAL_ID_MISSING`: NDC y Empleado ambos vacíos
- `VALIDATION_NOMBRE_EMPTY`: Nombre completo vacío
- `VALIDATION_FECHA_FORMATO`: Fecha de ingreso formato inválido
- `DUPLICATE_IN_FILE`: Código interno repetido en mismo archivo
- `ESTADO_NO_ACTIVO`: Estado != "Activo" (registrado como omitido, no error)

---

## 🔗 Relaciones Finales

```
siesa_importaciones (1) ──→ (N) siesa_personal_staging
  └─ registra cada importación
  └─ vincula a todos los staging records

siesa_importaciones (1) ──→ (N) siesa_personal_errores
  └─ registra errores de esa importación

siesa_personal_staging (M) → (1) colaboradores (mediante upsert)
  └─ staging sin PK de colaboradores (FK no aplicable)
  └─ match por codigo_interno_siesa

colaboradores (N) ←── (1) cargos
  └─ colaborador puede tener cargo

colaboradores (N) ←── (1) centros_operacion
  └─ colaborador asignado a C.O.

colaboradores (N) ←── (1) centros_costo
  └─ colaborador asignado a C.C.

colaboradores (N) ←── (1) proyectos
colaboradores (N) ←── (1) unidades_negocio
colaboradores (N) ←── (1) grupos_empleados
```

---

## 📊 Diccionario de Datos: Tabla `colaboradores`

| Campo | Tipo | Nulidad | Descripción |
|---|---|---|---|
| `id` | INT | NOT NULL | PK, autoincrement |
| `codigo_interno_siesa` | VARCHAR(50) | NOT NULL | UNIQUE, ID SIESA |
| `empleado_siesa` | VARCHAR(50) | NULL | Campo Empleado SIESA |
| `nombre_completo` | VARCHAR(150) | NOT NULL | Nombre completo (obligatorio) |
| `ndc` | VARCHAR(20) | NULL | Número documento o cédula |
| `estado` | ENUM | NOT NULL | Local: ACTIVO/INACTIVO/SUSPENDIDO |
| `estado_siesa` | VARCHAR(50) | NOT NULL | Estado SIESA exactamente |
| `descripcion_estado_siesa` | VARCHAR(255) | NULL | Descripción del estado |
| `id_cargo_siesa` | VARCHAR(50) | NULL | ID cargo en SIESA |
| `cargo` | VARCHAR(100) | NULL | Nombre cargo |
| `id_cargo` | INT | NULL | FK cargos tabla |
| `id_centro_operacion_siesa` | VARCHAR(50) | NULL | ID C.O. en SIESA |
| `centro_operacion` | VARCHAR(100) | NULL | Nombre C.O. |
| `id_centro_operacion` | INT | NULL | FK centros_operacion |
| `id_centro_costo_siesa` | VARCHAR(50) | NULL | ID C.C. en SIESA |
| `centro_costo` | VARCHAR(100) | NULL | Nombre C.C. |
| `id_centro_costo` | INT | NULL | FK centros_costo |
| `id_proyecto_siesa` | VARCHAR(50) | NULL | ID proyecto SIESA |
| `proyecto` | VARCHAR(100) | NULL | Nombre proyecto |
| `id_proyecto` | INT | NULL | FK proyectos |
| `id_unidad_negocio_siesa` | VARCHAR(50) | NULL | ID U.N. SIESA |
| `unidad_negocio` | VARCHAR(100) | NULL | Nombre U.N. |
| `id_unidad_negocio` | INT | NULL | FK unidades_negocio |
| `id_grupo_empleados_siesa` | VARCHAR(50) | NULL | ID grupo SIESA |
| `grupo_empleados` | VARCHAR(100) | NULL | Nombre grupo |
| `id_grupo_empleados` | INT | NULL | FK grupos_empleados |
| `fecha_ingreso` | DATE | NULL | Fecha ingreso a INSTELEC |
| `fecha_sustitucion` | DATE | NULL | Fecha sustitución (si aplica) |
| `descripcion_genera_etiqueta` | VARCHAR(255) | NULL | Campo descriptivo SIESA |
| `notas` | TEXT | NULL | Notas adicionales |
| `activo` | BOOLEAN | NOT NULL | Soft-delete (TRUE = vigente) |
| `fecha_ultima_sincronizacion` | DATETIME | NULL | Última importación SIESA |
| `creado_en` | DATETIME | NOT NULL | Auditoría: cuándo creado |
| `actualizado_en` | DATETIME | NOT NULL | Auditoría: última actualización |

---

## ✅ Constraints e Índices Resumen

| Constraint | Aplicación |
|---|---|
| **PK** | `colaboradores(id)`, `cargos(id)`, `centros_operacion(id)`, etc. |
| **UNIQUE** | `colaboradores(codigo_interno_siesa)`, `cargos(id_siesa)`, `centros_operacion(id_siesa)`, ... |
| **NOT NULL** | Campos esenciales: nombre_completo, estado, estado_siesa, codigo_interno_siesa |
| **FK** | colaboradores → cargos, centros_operacion, centros_costo, proyectos, unidades_negocio, grupos_empleados |
| **FK Cascade** | siesa_importaciones → siesa_personal_staging/siesa_personal_errores (ON DELETE CASCADE) |

| Índice | Uso |
|---|---|
| `idx_codigo_interno_siesa` | Búsqueda rápida por ID SIESA (upsert) |
| `idx_empleado_siesa` | Búsqueda alternativa |
| `idx_ndc` | Búsqueda por documento |
| `idx_estado` | Filtro activos/inactivos |
| `idx_centro_costo_siesa` | Reportes por C.C. |
| `idx_ultima_sincronizacion` | Identificar colaboradores antiguo importados |
| `idx_importacion_id` (staging) | Limpieza por importación |
| `idx_codigo_error` (errores) | Análisis de patrones de error |

---

**Documento:** Modelo de Datos SIESA en MySQL  
**Versión:** 1.0  
**Última actualización:** 2026-04-27  
**Estado:** 🟢 Completo
