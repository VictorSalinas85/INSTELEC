# Diccionario de Datos: INSTELEC Dotación & EPP

## 🎯 Propósito

Documentación completa de cada columna en la BD.

---

## 📋 Diccionario por Tabla

### TABLA: usuarios

| Columna | Tipo | Tamaño | Nulidad | Descripción | Restricciones |
|---|---|---|---|---|---|
| usuario_id | INT | 11 | NO | PK autoincremental | AUTO_INCREMENT |
| email | VARCHAR | 255 | NO | Email único usuario | UNIQUE, INDEX |
| contraseña_hash | VARCHAR | 255 | NO | Hash bcrypt contraseña | - |
| nombre | VARCHAR | 255 | NO | Nombre completo | - |
| estado | ENUM | - | NO | ACTIVO, SUSPENDIDO | DEFAULT='ACTIVO' |
| fecha_creacion | TIMESTAMP | - | NO | Creación registro | DEFAULT=NOW() |
| fecha_actualizacion | TIMESTAMP | - | NO | Última actualización | AUTO UPDATE |

---

### TABLA: colaboradores

| Columna | Tipo | Tamaño | Nulidad | Descripción | Restricciones |
|---|---|---|---|---|---|
| colaborador_id | INT | 11 | NO | PK | AUTO_INCREMENT |
| cedula | VARCHAR | 50 | NO | Cédula identidad | UNIQUE, INDEX |
| nombre | VARCHAR | 255 | NO | Nombre completo | - |
| email | VARCHAR | 255 | SÍ | Email contacto | - |
| talla | VARCHAR | 10 | SÍ | Talla dotación (S,M,L,XL) | - |
| cargo_id | INT | 11 | NO | FK a cargos | FOREIGN KEY |
| area_id | INT | 11 | SÍ | FK a áreas | FOREIGN KEY |
| proyecto_id | INT | 11 | SÍ | FK a proyectos | FOREIGN KEY |
| centro_costo_id | INT | 11 | SÍ | FK a centros costo | FOREIGN KEY |
| estado | ENUM | - | NO | ACTIVO, INACTIVO, RETIRADO | DEFAULT='ACTIVO' |
| fecha_ingreso | DATE | - | SÍ | Fecha ingreso empresa | - |
| fecha_retiro | DATE | - | SÍ | Fecha desvinculación | - |

---

### TABLA: entregas

| Columna | Tipo | Tamaño | Nulidad | Descripción | Restricciones |
|---|---|---|---|---|---|
| entrega_id | INT | 11 | NO | PK | AUTO_INCREMENT |
| numero | VARCHAR | 50 | NO | Número acta (ACT-AAAA-NNNNN) | UNIQUE, INDEX |
| colaborador_id | INT | 11 | NO | FK colaboradores | FOREIGN KEY, INDEX |
| bodega_id | INT | 11 | NO | FK bodegas | FOREIGN KEY |
| usuario_id | INT | 11 | NO | Bodeguero que entrega | FOREIGN KEY |
| fecha_creacion | TIMESTAMP | - | NO | Cuándo se creó | INDEX |
| fecha_entrega | TIMESTAMP | - | SÍ | Cuándo se completó | - |
| estado | ENUM | - | NO | PENDIENTE_FIRMA, COMPLETADA | DEFAULT='PENDIENTE_FIRMA', INDEX |
| valor_total | DECIMAL | 12,2 | SÍ | Suma elementos | - |
| observaciones | TEXT | - | SÍ | Notas adicionales | - |

---

### TABLA: entrega_detalle

| Columna | Tipo | Tamaño | Nulidad | Descripción | Restricciones |
|---|---|---|---|---|---|
| entrega_id | INT | 11 | NO | FK entregas (PK compuesta) | FOREIGN KEY |
| linea | INT | 11 | NO | Número línea (1,2,3...) | PK compuesta |
| elemento_id | INT | 11 | NO | FK elementos | FOREIGN KEY, INDEX |
| cantidad | INT | 11 | NO | Cantidad entregada | CHECK > 0 |
| talla | VARCHAR | 10 | SÍ | Talla específica | - |
| precio_unitario | DECIMAL | 10,2 | NO | Precio en ese momento | - |
| total | DECIMAL | 12,2 | NO | cantidad × precio_unitario | - |

---

### TABLA: inventario

| Columna | Tipo | Tamaño | Nulidad | Descripción | Restricciones |
|---|---|---|---|---|---|
| bodega_id | INT | 11 | NO | FK bodegas (PK compuesta) | FOREIGN KEY |
| elemento_id | INT | 11 | NO | FK elementos (PK compuesta) | FOREIGN KEY |
| stock_disponible | INT | 11 | NO | Cantidad lista para entregar | DEFAULT=0, CHECK>=0, INDEX |
| stock_retirado | INT | 11 | NO | Cantidad con colaboradores | DEFAULT=0, CHECK>=0 |
| stock_minimo | INT | 11 | NO | Nivel de alerta | DEFAULT=10 |
| stock_maximo | INT | 11 | NO | Capacidad máxima | DEFAULT=1000 |
| ultima_actualizacion | TIMESTAMP | - | NO | Cuándo cambió stock | AUTO UPDATE |

**Fórmula:** stock_disponible + stock_retirado = stock_total_en_bodega

---

### TABLA: entrega_firmas

| Columna | Tipo | Tamaño | Nulidad | Descripción | Restricciones |
|---|---|---|---|---|---|
| entrega_firma_id | INT | 11 | NO | PK | AUTO_INCREMENT |
| entrega_id | INT | 11 | NO | FK entregas | FOREIGN KEY, UNIQUE |
| imagen | LONGBLOB | - | NO | Firma PNG (max 5MB) | - |
| timestamp | TIMESTAMP | - | NO | Cuándo se capturó | DEFAULT=NOW() |
| hash_integridad | VARCHAR | 64 | SÍ | SHA256 para validar | - |

---

### TABLA: devoluciones

| Columna | Tipo | Tamaño | Nulidad | Descripción | Restricciones |
|---|---|---|---|---|---|
| devolución_id | INT | 11 | NO | PK | AUTO_INCREMENT |
| numero | VARCHAR | 50 | NO | Número devolución | UNIQUE, INDEX |
| entrega_id | INT | 11 | NO | FK entregas | FOREIGN KEY, INDEX |
| colaborador_id | INT | 11 | NO | FK colaboradores | FOREIGN KEY |
| usuario_id | INT | 11 | NO | Bodeguero que recibe | FOREIGN KEY |
| fecha_registro | TIMESTAMP | - | NO | Cuándo se registró | DEFAULT=NOW() |
| fecha_reconciliar | TIMESTAMP | - | SÍ | Cuándo se reconcilió | - |
| estado | ENUM | - | NO | REGISTRADA, RECONCILIADA, RECHAZADA | DEFAULT='REGISTRADA', INDEX |
| motivo | TEXT | - | SÍ | Razón devolución | - |

---

### TABLA: devolución_detalle

| Columna | Tipo | Tamaño | Nulidad | Descripción | Restricciones |
|---|---|---|---|---|---|
| devolución_id | INT | 11 | NO | FK devoluciones (PK compuesta) | FOREIGN KEY |
| linea | INT | 11 | NO | Número línea (1,2,3...) | PK compuesta |
| elemento_id | INT | 11 | NO | FK elementos | FOREIGN KEY |
| cantidad | INT | 11 | NO | Cantidad devuelta | CHECK > 0 |
| condicion | ENUM | - | NO | ÍNTEGRO, DAÑADO, VENCIDO | - |
| foto | LONGBLOB | - | SÍ | Foto si DAÑADO | - |
| motivo | TEXT | - | SÍ | Descripción condición | - |

**Validación:** cantidad devuelta <= cantidad entregada en original

---

### TABLA: paz_y_salvo

| Columna | Tipo | Tamaño | Nulidad | Descripción | Restricciones |
|---|---|---|---|---|---|
| paz_y_salvo_id | INT | 11 | NO | PK | AUTO_INCREMENT |
| numero | VARCHAR | 50 | NO | Número paz y salvo | UNIQUE, INDEX |
| colaborador_id | INT | 11 | NO | FK colaboradores | FOREIGN KEY, UNIQUE, INDEX |
| usuario_id | INT | 11 | NO | Admin que genera | FOREIGN KEY |
| fecha_generacion | TIMESTAMP | - | NO | Cuándo se generó | DEFAULT=NOW() |
| pdf | LONGBLOB | - | NO | PDF paz y salvo | - |
| ruta_archivo | VARCHAR | 500 | SÍ | Path en filesystem | - |
| firmado_admin | BOOLEAN | - | NO | Si admin ya firmó | DEFAULT=FALSE |
| firmado_colaborador | BOOLEAN | - | NO | Si colaborador ya firmó | DEFAULT=FALSE |
| estado | ENUM | - | NO | EN_PROCESO, FINALIZADO, RECHAZADO | DEFAULT='EN_PROCESO', INDEX |

**Invariante:** Solo FINALIZAR si ambos estados de firma son TRUE

---

### TABLA: movimientos_inventario (APPEND-ONLY)

| Columna | Tipo | Tamaño | Nulidad | Descripción | Restricciones |
|---|---|---|---|---|---|
| movimiento_id | CHAR | 36 | NO | UUID único | PRIMARY KEY |
| tipo | ENUM | - | NO | SALIDA_ENTREGA, ENTRADA_DEVOLUCIÓN, ENTRADA_COMPRA | INDEX |
| elemento_id | INT | 11 | NO | FK elementos | FOREIGN KEY, INDEX |
| bodega_id | INT | 11 | NO | FK bodegas | FOREIGN KEY, INDEX |
| cantidad | INT | 11 | NO | Cantidad ± | - |
| referencia_tipo | VARCHAR | 50 | SÍ | 'entrega', 'devolución', 'compra' | - |
| referencia_id | INT | 11 | SÍ | ID del documento origen | - |
| usuario_id | INT | 11 | NO | FK usuarios | FOREIGN KEY, INDEX |
| timestamp | TIMESTAMP | - | NO | Cuándo ocurrió | DEFAULT=NOW(), INDEX |
| observaciones | TEXT | - | SÍ | Notas del movimiento | - |

**IMPORTANTE:** NO PERMITE DELETE, NO PERMITE UPDATE

---

### TABLA: auditoria_eventos (APPEND-ONLY)

| Columna | Tipo | Tamaño | Nulidad | Descripción | Restricciones |
|---|---|---|---|---|---|
| evento_id | CHAR | 36 | NO | UUID único | PRIMARY KEY |
| usuario_id | INT | 11 | SÍ | FK usuarios | FOREIGN KEY, INDEX, SET NULL |
| evento_tipo | VARCHAR | 100 | NO | CREAR, MODIFICAR, ELIMINAR, ACCESO | INDEX |
| entidad | VARCHAR | 100 | NO | 'usuario', 'colaborador', 'entrega' | INDEX |
| entidad_id | INT | 11 | SÍ | ID del documento modificado | - |
| cambios_json | JSON | - | SÍ | {campo_anterior: valor, nuevo: valor} | - |
| ip_address | VARCHAR | 45 | SÍ | IP cliente (IPv4 o IPv6) | - |
| timestamp | TIMESTAMP | - | NO | Cuándo ocurrió | DEFAULT=NOW(), INDEX |
| estado | ENUM | - | NO | EXITOSO, ERROR | DEFAULT='EXITOSO' |

**IMPORTANTE:** NO PERMITE DELETE, NO PERMITE UPDATE

---

## 📊 Tipos de Datos Usados

| Tipo | Uso | Razón |
|---|---|---|
| INT | IDs, cantidades | Rápido, compacto |
| VARCHAR(255) | Textos cortos | Flexible, índexable |
| VARCHAR(50) | Códigos | Búsqueda frecuente |
| DECIMAL(12,2) | Dinero | Precisión exacta |
| LONGBLOB | PDFs, firmas, fotos | Archivos binarios |
| JSON | Permisos, cambios | Flexibilidad nativa |
| ENUM | Estados | Eficiencia, validación |
| TIMESTAMP | Fechas | Automático, timezone |
| CHAR(36) | UUIDs | Append-only tables |

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
