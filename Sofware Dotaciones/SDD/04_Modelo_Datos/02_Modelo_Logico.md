# Modelo Lógico: INSTELEC Dotación & EPP

## 🎯 Propósito

Modelo lógico normalizado (3FN) sin detalles de SQL.

---

## 📊 Tablas Normalizadas (3FN)

### Entidad 1: USUARIO
- PK: usuario_id (INT)
- Atributos: email (UNIQUE), contraseña_hash, nombre, estado
- Sin violación 3FN

### Entidad 2: PERFIL / ROL
- PK: perfil_id (INT)
- Atributos: nombre (UNIQUE), descripción
- FK: permisos (JSON array)

### Entidad 3: USUARIO_PERFIL (Relación M:N)
- PK Compuesta: usuario_id, perfil_id
- FK: usuario_id, perfil_id

### Entidad 4: COLABORADOR
- PK: colaborador_id (INT)
- Atributos: cédula (UNIQUE), nombre, email, talla, estado, fecha_retiro
- FK: cargo_id, área_id, proyecto_id, centro_costo_id
- Índices: cédula, email, estado

### Entidad 5: CARGO
- PK: cargo_id (INT)
- Atributos: nombre (UNIQUE), descripción

### Entidad 6: ÁREA
- PK: área_id (INT)
- Atributos: nombre, descripción, jefe_id (FK autoreferenciado)

### Entidad 7: PROYECTO
- PK: proyecto_id (INT)
- Atributos: nombre (UNIQUE), descripción, presupuesto, estado

### Entidad 8: CENTRO_COSTO
- PK: centro_costo_id (INT)
- Atributos: código (UNIQUE), descripción, presupuesto

### Entidad 9: BODEGA
- PK: bodega_id (INT)
- Atributos: nombre, ubicación, responsable, estado, teléfono

### Entidad 10: ELEMENTO / ARTÍCULO
- PK: elemento_id (INT)
- Atributos: código (UNIQUE), descripción, precio, unidad, tamaños (JSON), estado
- FK: categoría_id

### Entidad 11: CATEGORÍA
- PK: categoría_id (INT)
- Atributos: nombre (UNIQUE), descripción

### Entidad 12: INVENTARIO (Fact Table)
- PK Compuesta: bodega_id, elemento_id
- Atributos: stock_disponible, stock_retirado, stock_mínimo, stock_máximo, última_actualización
- Índices: stock_disponible, stock_mínimo

### Entidad 13: ENTREGA (Order Header)
- PK: entrega_id (INT)
- Atributos: número (UNIQUE), fecha_creación, estado, valor_total, observaciones
- FK: colaborador_id, bodega_id, usuario_id (bodeguero)
- Índices: número, fecha_creación, estado

### Entidad 14: ENTREGA_DETALLE (Order Lines)
- PK Compuesta: entrega_id, línea
- Atributos: cantidad, talla, precio_unitario, total
- FK: entrega_id, elemento_id
- Índices: entrega_id

### Entidad 15: ENTREGA_FIRMA
- PK: entrega_firma_id (INT)
- Atributos: imagen (BLOB), timestamp, hash_integridad
- FK: entrega_id (UNIQUE)

### Entidad 16: ENTREGA_ACTA
- PK: acta_id (INT)
- Atributos: número_acta (UNIQUE), pdf (BLOB), ruta_archivo, timestamp_generación, hash_integridad, estado
- FK: entrega_id (UNIQUE)

### Entidad 17: DEVOLUCIÓN (Return Header)
- PK: devolución_id (INT)
- Atributos: número (UNIQUE), fecha_registro, estado, motivo
- FK: entrega_id, colaborador_id, usuario_id (bodeguero)

### Entidad 18: DEVOLUCIÓN_DETALLE (Return Lines)
- PK Compuesta: devolución_id, línea
- Atributos: cantidad, condición (ENUM: ÍNTEGRO, DAÑADO, VENCIDO), foto (BLOB - nullable)
- FK: devolución_id, elemento_id

### Entidad 19: PAZ_Y_SALVO
- PK: paz_y_salvo_id (INT)
- Atributos: número (UNIQUE), pdf (BLOB), ruta_archivo, fecha_generación, firmado_admin, firmado_colaborador, estado
- FK: colaborador_id, usuario_id (admin)
- Índices: colaborador_id, estado

### Entidad 20: PAZ_Y_SALVO_FIRMA
- PK: paz_y_salvo_firma_id (INT)
- Atributos: tipo_firma (ENUM: ADMIN, COLABORADOR), imagen (BLOB), timestamp
- FK: paz_y_salvo_id

### Entidad 21: MOVIMIENTOS_INVENTARIO (Append-only)
- PK: movimiento_id (UUID)
- Atributos: tipo (ENUM: SALIDA_ENTREGA, ENTRADA_DEVOLUCIÓN, ENTRADA_COMPRA), cantidad, referencia_tipo, referencia_id, timestamp
- FK: elemento_id, bodega_id, usuario_id
- Índices: elemento_id, bodega_id, timestamp, tipo

### Entidad 22: ALERTAS_STOCK
- PK: alerta_id (INT)
- Atributos: stock_actual, stock_mínimo, fecha_creación, estado, notificación_enviada
- FK: elemento_id, bodega_id

### Entidad 23: AUDITORÍA_EVENTOS (Append-only)
- PK: evento_id (UUID)
- Atributos: evento_tipo, entidad, entidad_id, cambios_json, ip_address, timestamp, estado
- FK: usuario_id
- Índices: usuario_id, timestamp, evento_tipo, entidad

---

## 🎯 Dependencias Funcionales (3FN)

✅ Todas las tablas cumplen 3FN:
- Ningún atributo no-clave depende de otro no-clave
- Todas las dependencias van hacia la clave primaria
- Sin ciclos de dependencia

---

## 📊 Diagrama Relacional Simplificado

```
USUARIOS (1) ──N─→ AUDITORÍA_EVENTOS
     │
     └─ USUARIO_PERFIL ─→ PERFIL

COLABORADOR (1) ──N─→ ENTREGA ──N─→ ENTREGA_DETALLE ──N─→ ELEMENTO
     │
     ├─→ CARGO
     ├─→ ÁREA
     ├─→ PROYECTO
     ├─→ CENTRO_COSTO
     │
     ├─ (1) ──→ PAZ_Y_SALVO
     │
     └─ (N) ──→ DEVOLUCIÓN

ELEMENTO (1) ──N─→ ENTREGA_DETALLE
     │
     ├─→ CATEGORÍA
     │
     ├─ (1,N) ──→ INVENTARIO ──N─→ BODEGA
     │
     ├─ (N) ──→ DEVOLUCIÓN_DETALLE
     │
     └─ (N) ──→ MOVIMIENTOS_INVENTARIO

ENTREGA (1) ──→ ENTREGA_FIRMA (1)
     │
     └─→ ENTREGA_ACTA (1)

ENTREGA (1) ──N─→ DEVOLUCIÓN

PAZ_Y_SALVO (1) ──N─→ PAZ_Y_SALVO_FIRMA
```

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
