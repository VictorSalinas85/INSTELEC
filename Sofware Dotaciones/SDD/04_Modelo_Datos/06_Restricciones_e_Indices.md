# Restricciones e Índices: INSTELEC Dotación & EPP

## 🎯 Propósito

Especificación completa de constraints e índices de BD para integridad y rendimiento.

---

## 🔐 Restricciones (Constraints)

### 1. Restricciones de Clave Primaria (PK)

| Tabla | PK | Tipo | Razón |
|---|---|---|---|
| usuarios | usuario_id | AUTO_INCREMENT | Identificación única |
| colaboradores | colaborador_id | AUTO_INCREMENT | Identificación única |
| entregas | entrega_id | AUTO_INCREMENT | Identificación única |
| movimientos_inventario | movimiento_id | UUID (CHAR 36) | Identidad distribuida |
| auditoria_eventos | evento_id | UUID (CHAR 36) | Audit trail inmutable |

---

### 2. Restricciones UNIQUE

| Tabla | Columna(s) | Aplicación | Razón |
|---|---|---|---|
| usuarios | email | UNIQUE INDEX | Login único |
| colaboradores | cedula | UNIQUE INDEX | Identidad legal |
| elementos | codigo | UNIQUE INDEX | SKU producto |
| entregas | numero | UNIQUE INDEX | Número acta secuencial |
| entregas_actas | numero_acta | UNIQUE INDEX | Acta global única |
| entrega_firma | entrega_id | UNIQUE | Una firma por entrega |
| devoluciones | numero | UNIQUE INDEX | Referencia devolución |
| paz_y_salvo | numero | UNIQUE INDEX | Documento legal |
| paz_y_salvo | colaborador_id | UNIQUE | Un paz y salvo por persona |

---

### 3. Restricciones NOT NULL

| Tabla | Columna | Razón |
|---|---|---|
| usuarios | email, contraseña_hash, nombre | Datos esenciales login |
| colaboradores | cedula, nombre, cargo_id | Datos requeridos |
| entregas | numero, colaborador_id, bodega_id, usuario_id | Entidad completa |
| elementos | codigo, descripcion, categoria_id, precio | Producto definido |
| inventario | bodega_id, elemento_id, stock_disponible | Ubicación y cantidad |

---

### 4. Restricciones CHECK (Validación)

```sql
-- Inventario
ALTER TABLE inventario 
ADD CONSTRAINT check_stock_no_negativo
CHECK (stock_disponible >= 0 AND stock_retirado >= 0);

-- Stock mínimo < máximo
ALTER TABLE inventario
ADD CONSTRAINT check_stock_rango
CHECK (stock_minimo <= stock_maximo);

-- Cantidades positivas
ALTER TABLE entrega_detalle
ADD CONSTRAINT check_cantidad_positiva
CHECK (cantidad > 0);

ALTER TABLE devolución_detalle
ADD CONSTRAINT check_dev_cantidad_positiva
CHECK (cantidad > 0);

-- Precios positivos
ALTER TABLE elementos
ADD CONSTRAINT check_precio_positivo
CHECK (precio > 0);

-- Estado válido para PAZ_Y_SALVO
ALTER TABLE paz_y_salvo
ADD CONSTRAINT check_paz_y_salvo_firma
CHECK (
    (estado = 'EN_PROCESO' AND firmado_admin = FALSE AND firmado_colaborador = FALSE) OR
    (estado = 'FINALIZADO' AND firmado_admin = TRUE AND firmado_colaborador = TRUE) OR
    (estado = 'RECHAZADO')
);
```

---

### 5. Restricciones de Clave Foránea (FK)

| Tabla | Columna | Referencia | ON DELETE | ON UPDATE | Razón |
|---|---|---|---|---|---|
| usuario_perfil | usuario_id | usuarios | CASCADE | CASCADE | Limpiar permisos |
| usuario_perfil | perfil_id | perfiles | CASCADE | CASCADE | Desactivar perfil |
| colaboradores | cargo_id | cargos | RESTRICT | CASCADE | No borrar cargo usado |
| entregas | colaborador_id | colaboradores | RESTRICT | CASCADE | No borrar con entregas |
| entregas | usuario_id | usuarios | RESTRICT | CASCADE | Rastrear bodeguero |
| entrega_detalle | entrega_id | entregas | CASCADE | CASCADE | Limpiar líneas |
| entrega_firma | entrega_id | entregas | CASCADE | CASCADE | Limpiar firma |
| devoluciones | entrega_id | entregas | RESTRICT | CASCADE | Auditar entregas |
| paz_y_salvo | colaborador_id | colaboradores | RESTRICT | CASCADE | Impedir olvidos |
| movimientos_inventario | elemento_id | elementos | RESTRICT | CASCADE | Auditar movimientos |

---

## 🚀 Índices (Para Rendimiento)

### Índices de Búsqueda Frecuente

```sql
-- Usuarios
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_estado ON usuarios(estado);

-- Colaboradores
CREATE INDEX idx_colaboradores_cedula ON colaboradores(cedula);
CREATE INDEX idx_colaboradores_email ON colaboradores(email);
CREATE INDEX idx_colaboradores_estado ON colaboradores(estado);

-- Entregas
CREATE INDEX idx_entregas_numero ON entregas(numero);
CREATE INDEX idx_entregas_colaborador ON entregas(colaborador_id);
CREATE INDEX idx_entregas_estado ON entregas(estado);
CREATE INDEX idx_entregas_fecha ON entregas(fecha_creacion);

-- Devoluciones
CREATE INDEX idx_devoluciones_numero ON devoluciones(numero);
CREATE INDEX idx_devoluciones_entrega ON devoluciones(entrega_id);
CREATE INDEX idx_devoluciones_estado ON devoluciones(estado);

-- Elementos
CREATE INDEX idx_elementos_codigo ON elementos(codigo);
CREATE INDEX idx_elementos_categoria ON elementos(categoria_id);

-- Inventario (CRÍTICO)
CREATE INDEX idx_inventario_stock_bajo ON inventario(stock_disponible);
CREATE INDEX idx_inventario_stock_minimo ON inventario(stock_minimo);
CREATE INDEX idx_inventario_bodega ON inventario(bodega_id);
CREATE INDEX idx_inventario_elemento ON inventario(elemento_id);

-- Movimientos (APPEND-ONLY)
CREATE INDEX idx_movimientos_elemento ON movimientos_inventario(elemento_id);
CREATE INDEX idx_movimientos_bodega ON movimientos_inventario(bodega_id);
CREATE INDEX idx_movimientos_timestamp ON movimientos_inventario(timestamp);
CREATE INDEX idx_movimientos_tipo ON movimientos_inventario(tipo);
CREATE INDEX idx_movimientos_usuario ON movimientos_inventario(usuario_id);

-- Auditoría (APPEND-ONLY)
CREATE INDEX idx_auditoria_usuario ON auditoria_eventos(usuario_id);
CREATE INDEX idx_auditoria_timestamp ON auditoria_eventos(timestamp);
CREATE INDEX idx_auditoria_evento_tipo ON auditoria_eventos(evento_tipo);
CREATE INDEX idx_auditoria_entidad ON auditoria_eventos(entidad);
CREATE COMPOSITE INDEX idx_auditoria_entidad_id ON auditoria_eventos(entidad, entidad_id);

-- Paz y Salvo
CREATE INDEX idx_paz_salvo_numero ON paz_y_salvo(numero);
CREATE INDEX idx_paz_salvo_colaborador ON paz_y_salvo(colaborador_id);
CREATE INDEX idx_paz_salvo_estado ON paz_y_salvo(estado);
```

---

### Índices Compuestos (Multi-columna)

```sql
-- Búsqueda de inventario por bodega + elemento
CREATE COMPOSITE INDEX idx_inventario_bodega_elemento 
ON inventario(bodega_id, elemento_id);

-- Auditoría completa por entidad
CREATE COMPOSITE INDEX idx_auditoria_entidad_id 
ON auditoria_eventos(entidad, entidad_id, timestamp);

-- Entregas del colaborador en período
CREATE COMPOSITE INDEX idx_entregas_colab_fecha 
ON entregas(colaborador_id, fecha_creacion);

-- Devoluciones de una entrega
CREATE COMPOSITE INDEX idx_devoluciones_entrega_estado 
ON devoluciones(entrega_id, estado);
```

---

## 📊 Estrategia de Índices

### Índices de LECTURA (Select frecuente)

✅ Crear índice si:
- Columna está en WHERE, JOIN, ORDER BY
- Selectividad > 20% (diversidad)
- Tabla > 10,000 filas
- Consulta ejecuta >100 veces/día

**Índices críticos:**
- usuarios.email (login)
- colaboradores.cedula (búsqueda)
- entregas.numero, estado, fecha
- inventario.stock_disponible (alertas)

---

### Índices de ESCRITURA (Insert, Update, Delete)

⚠️ Cada índice ralentiza INSERT/UPDATE
**Balanceo:** Trade-off lectura vs escritura

**Índices de escritura frecuente (4-5 máximo):**
- PK (automático)
- UNIQUE constraints
- FK (para cascadas)
- Top 2 columnas más consultadas

---

### Índices NO recomendados

❌ No crear índice en:
- Columnas booleanas (poca selectividad)
- Texto libre muy largo
- Columnas con muchos NULLs
- Columnas pocas veces consultadas
- Columnas con valores repetidos (< 5 distintos)

---

## 🔍 Cobertura de Índices

### Tabla: inventario (CRÍTICA)

```
Query común: SELECT stock_disponible FROM inventario 
             WHERE bodega_id = 1 AND stock_disponible <= stock_minimo

Índices:
✓ idx_inventario_bodega (WHERE bodega_id)
✓ idx_inventario_stock_bajo (WHERE stock_disponible)

Mejor: índice compuesto
CREATE COMPOSITE INDEX idx_inv_bodega_stock 
ON inventario(bodega_id, stock_disponible);
```

---

### Tabla: auditoria_eventos (APPEND-ONLY)

```
Query: SELECT * FROM auditoria_eventos 
       WHERE usuario_id = 5 AND timestamp > '2026-04-01' 
       ORDER BY timestamp DESC

Índices:
✓ idx_auditoria_usuario
✓ idx_auditoria_timestamp

Mejor: índice compuesto
CREATE COMPOSITE INDEX idx_audit_usuario_timestamp 
ON auditoria_eventos(usuario_id, timestamp DESC);
```

---

## 📈 Análisis de Rendimiento Esperado

| Query | Tipo | Índice | Tiempo Esperado |
|---|---|---|---|
| Login usuario | SELECT | idx_email | <50ms |
| Buscar colaborador | SELECT | idx_cedula | <50ms |
| Listar entregas | SELECT | idx_estado, idx_fecha | <500ms |
| Stock por bodega | SELECT | idx_inv_bodega_stock | <200ms |
| Auditoría usuario | SELECT | idx_audit_usuario | <300ms |
| Insert entrega | INSERT | PK + FK | <100ms |

---

## 🧹 Mantenimiento de Índices

```sql
-- Analizar tabla después de cambios grandes
ANALYZE TABLE inventario;
ANALYZE TABLE movimientos_inventario;

-- Optimizar índices
OPTIMIZE TABLE entregas;
OPTIMIZE TABLE devoluciones;

-- Verificar integridad
CHECK TABLE usuarios;
CHECK TABLE colaboradores;

-- Reconstruir índice fragmentado
ALTER TABLE movimientos_inventario ENGINE=InnoDB;
```

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
