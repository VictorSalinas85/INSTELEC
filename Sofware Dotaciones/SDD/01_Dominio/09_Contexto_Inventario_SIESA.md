# Contexto Delimitado: Actualización de Inventario desde SIESA

## 🎯 Propósito

Definir el Bounded Context de sincronización de inventarios (existencias) desde SIESA Módulo Comercial como fuente oficial de stock.

---

## 📍 Contexto Delimitado: SIESA Inventory Sync

### Ubicación en Arquitectura DDD

**Nombre:** `siesa-inventory-context`

**Responsabilidades Principales:**
1. Leer grilla de existencias desde SIESA (por C.O., Bodega, Tipo inventario)
2. Validar integridad de datos exportados
3. Almacenar snapshot temporal en staging
4. Sincronizar con tabla inventario_siesa_snapshot (fuente local)
5. Marcar como inactivos items que ya no aparecen en SIESA
6. Registrar auditoría completa de cambios
7. Notificar sobre cambios críticos (stock bajo, referencias nuevas)

**Agregados dentro del contexto:**
- `InventorioSnapshot` (raíz): Representa estado actual del inventario sincronizado
- `ExistenciaRecord` (valor): Registro individual de existencia (referencia, bodega, cantidad)
- `InventorySyncResult` (valor): Resumen de sincronización

---

## 🔄 Relación con Otros Contextos

```
SIESA Comercial (externo)
        ↓
        │ Grilla de existencias
        ↓
[SIESA Inventory Context] ← ← ← Fuente oficial de stock
        ↓
        │ cantidad_disponible sincronizada
        ↓
[Gestión de Entregas Context]
        │ ├─ Valida stock antes de entregar
        │ └─ Decrementa disponible
        ↓
[Gestión de Devoluciones Context]
        │ └─ Incrementa disponible (si ÍNTEGRO)
        ↓
[Gestión de Reportes Context]
        └─ Consulta stock por referencia/bodega

[Gestión de Auditoría Context]
        ↑ ← Registra cambios de inventario
```

### Eventos Publicados
- `InventarioSincronizadoEvent` → Gestión de Entregas (stock actualizado)
- `StockBajoAlertaEvent` → Gestión de Reportes (reorden sugerido)
- `ReferenciaNuevaEvent` → Gestión de Reportes (nuevo item disponible)
- `ReferenciaInactivadaEvent` → Gestión de Reportes (item ya no en SIESA)
- `InventarioCambiadoEvent` → Auditoría (cambio de existencias registrado)

### Eventos Consumidos
- `SiesaExcelArrivedEvent` (desde interfaz UI)

---

## 🎭 Ubiquitous Language - SIESA Inventory Context

| Término | Definición | Ejemplo |
|---|---|---|
| **Inventario** | Conjunto de existencias de un C.O./Bodega | Inventario Bogotá - Bodega Principal |
| **Referencia SIESA** | Código único del item en SIESA (texto, conserva ceros) | `00234`, `ABC-001` |
| **Descripción Item** | Nombre/descripción comercial del producto | `Casco de seguridad amarillo ABS` |
| **Bodega** | Ubicación de almacenamiento en SIESA | `Bodega Principal`, `Bodega Auxiliar` |
| **Centro de Operación** | Sede/sucursal (Bogotá, Medellín, Cali) | `BOG`, `MED` |
| **Ubicación** | Pasillo/estante/posición dentro bodega (puede ser nulo) | `Pasillo A-3`, `Estante 5` |
| **Lote** | Número de lote del proveedor (puede ser nulo) | `LOT-2024-001` |
| **Unidad de Medida** | U.M. del item (piezas, docenas, metros, etc.) | `Pzas`, `Dz`, `Mt` |
| **Existencia** | Cantidad total física en bodega | 150 piezas |
| **Cantidad Disponible** | Cantidad que puede entregarse (usado para validación) | 145 piezas (5 reservadas) |
| **Existencia Actual** | Existencia actualizada post-transacciones | 150 (sincronizado) |
| **Costo Promedio Unitario** | Costo unitario promedio ponderado SIESA | COP $5,250.00 |
| **Costo Promedio Total** | Costo total de existencias (unitario × cantidad) | COP $787,500.00 |
| **Último Costo Unitario** | Costo más reciente de compra | COP $5,300.00 |
| **Snapshot** | Fotografía sincronizada del inventario en momento específico | Snapshot 2026-04-27 09:15 |
| **Fuente Oficial** | SIESA es la verdad única; BD local es copia operativa | Reconciliación diaria |

---

## 📋 Invariantes del Contexto

| Invariante | Descripción | Consecuencia de Violación |
|---|---|---|
| **I-INV-001** | SIESA es fuente oficial del inventario | Rechazar actualización local sin sincronización SIESA |
| **I-INV-002** | Cantidad_disponible nunca puede ser > Existencia | Rechazar registro, registrar en errores |
| **I-INV-003** | Referencia debe conservar ceros iniciales (VARCHAR) | Usar tipo TEXT/VARCHAR, nunca INT |
| **I-INV-004** | Toda sincronización debe registrarse en auditoría | Transacción atómica: fallar si no se registra |
| **I-INV-005** | Si referencia ya existe, actualizar (no duplicar) | Upsert por (referencia_siesa, codigo_bodega, tipo_inventario, codigo_centro_operacion) |
| **I-INV-006** | Si referencia NO aparece en nueva consulta SIESA, marcar inactivo | UPDATE activo = FALSE en snapshot |
| **I-INV-007** | Cantidad_disponible es dato usado para validar entregas | EntregaService.validarStockDisponible() usa este campo ÚNICAMENTE |
| **I-INV-008** | Costos deben ser DECIMAL (no FLOAT) para exactitud | Evitar errores de redondeo en contabilidad |
| **I-INV-009** | Snapshot es inmutable post-importación | No permitir edición manual (solo via sincronización) |
| **I-INV-010** | Importación por C.O./Bodega/Tipo aislada | No mezclar datos de diferentes C.O. en mismo import |
| **I-INV-011** | INVDOPROTE es EXCLUSIVAMENTE para EPP/SST | No mezclar EPP con Dotación personal |
| **I-INV-012** | INVDOTYPP es EXCLUSIVAMENTE para Dotación | Uniformes, camisetas, ropa (no protección) |

---

## 🏢 Tipos de Inventario en SIESA

El contexto debe soportar múltiples tipos de inventario. Los principales para INSTELEC son:

### INVDOPROTE - Inventario de Seguridad y Salud en el Trabajo

**Definición:** Equipos de Protección Personal (EPP) y elementos de Seguridad y Salud en el Trabajo (SST).

**Uso en INSTELEC:** 
- Entregas de EPP/SST desde contexto "Gestión de Entregas"
- Items no son dotación personal, son reemplazo/complemento

**Incluye items típicos:**
- Cascos de seguridad (amarillo, blanco, naranja)
- Guantes (nitrilo, cuero, amianto)
- Arneses y sistemas de caída (línea de vida, mosquetones)
- Tapabocas (3M N95, FFP2)
- Botines/zapatos de seguridad (punta de acero, suela antideslizante)
- Gafas de protección/lentes (polycarbonato, oscuros)
- Chalecos reflectivos (naranja, amarillo)
- Protectores auditivos (orejeras, tapones)
- Traje de bombero, bata química, overol térmico
- Extintores, botiquines, camillas

**Características:**
- ✅ Items reemplazables según desgaste/caducidad
- ✅ No pertenecen a una persona específica (comunitario)
- ✅ Pueden ser devueltos en mal estado (consumo)
- ✅ Cantidad_disponible crítica para seguridad laboral

### INVDOTYPP - Inventario de Dotación

**Definición:** Dotación personal: uniformes, camisetas, pantalones, accesorios de vestuario.

**Uso en INSTELEC:**
- Entregas de dotación personal desde contexto "Gestión de Entregas"
- Items son considerados dotación por colaborador
- Control por talla, género, preferencia

**Incluye items típicos:**
- Uniformes completos (pantalón + camisa/blusa)
- Camisetas (polo, cuello V, manga larga)
- Pantalones (algodón, drill, gabardina)
- Abrigos y chalecos (lana, plumalón, denim)
- Corbatas, moños, pañoletas
- Bufandas, gorros, guantes (moda, no protección)
- Cinturones, suspensores
- Chaquetas formales

**Características:**
- ✅ Items asignados por persona
- ✅ Duración típica: 1 año
- ✅ No son reemplazables por desgaste, son dotación anual
- ✅ Cantidad_disponible crítica para cumplir rotación anual

### Otros Tipos Posibles

- **INVEQUIPOS:** Herramientas y equipos
- **INVMATERIALES:** Materiales de consumo
- **INVMEDICAMENTOS:** Medicamentos (para botiquín)

---

## 👥 Actores Primarios Refinados

1. **Analista SIESA (externo):** Ejecuta consulta de existencias en SIESA Comercial
2. **Administrador Local (interno):** Descarga grilla SIESA y la carga en INSTELEC Dotación & EPP
3. **Sistema de Sincronización:** Procesa automáticamente la carga (backend)
4. **Servicio de Entregas:** Valida stock disponible antes de permitir entrega (consume snapshot)
5. **Auditoría:** Registra cambios de existencias para cumplimiento normativo

---

## 🔌 Interfaces del Contexto Refinadas

### Interface de Entrada (Upload File)

```
POST /api/v1/siesa/import-inventario
Content-Type: multipart/form-data

Body:
{
  file: FormData (archivo Excel "Existencias_*.xlsx"),
  centro_operacion: "BOG" (ej),
  bodega: "Bodega Principal" (ej),
  tipo_inventario: "INVDOPROTE" o "INVDOTYPP" (selector),
  observaciones: "Importación diaria, turno mañana" (opcional),
  usuario_id: "550e8400-e29b-41d4-a716-446655440000" (JWT)
}

Header:
  Authorization: Bearer [JWT_TOKEN_15MIN_EXPIRY]
  Cookie: refresh_token=[7_DAYS_VALID]
```

### Interface de Salida (Eventos Dominio)

```
InventarioSincronizadoEvent {
  sync_id: UUID,
  centro_operacion: string,
  bodega: string,
  tipo_inventario: "INVDOPROTE" | "INVDOTYPP" | string,
  total_referencias: number,
  referencias_nuevas: number,
  referencias_actualizadas: number,
  referencias_inactivadas: number,
  referencias_error: number,
  snapshot_timestamp: ISO-8601,
  estado: "COMPLETADA" | "COMPLETADA_CON_ADVERTENCIAS" | "FALLIDA",
  duracion_segundos: number
}
```

### Interface Validación Stock (para Entregas)

```
GET /api/v1/siesa-inventario/validar-stock?
  referencia=00234&
  bodega=Bodega%20Principal&
  cantidad_requerida=5&
  tipo_inventario=INVDOPROTE

Response:
{
  disponible: boolean,
  cantidad_disponible: number,
  cantidad_requerida: number,
  deficit: number,  // Si no disponible: cantidad faltante
  referencia: string,
  tipo_inventario: string,
  mensajes: string[] // Alertas si stock bajo
}
```

---

## 👥 Actores Primarios

1. **Analista SIESA (externo):** Ejecuta consulta de existencias en SIESA
2. **Administrador Local (interno):** Descarga grilla y la carga en INSTELEC
3. **Sistema de Sincronización:** Procesa automáticamente la carga
4. **Servicio de Entregas:** Valida stock disponible antes de permitir entrega
5. **Auditoría:** Registra cambios de existencias

---

## 🔌 Interfaces del Contexto

### Interface de Entrada
```
POST /api/v1/siesa/import-inventario
{
  file: FormData (archivo Excel grilla SIESA),
  centro_operacion: string (ej. "BOG"),
  bodega: string (ej. "Bodega Principal"),
  tipo_inventario: string (ej. "Equipos"),
  usuario_id: UUID,
  timestamp: ISO-8601
}
```

### Interface de Salida (Eventos)
```
InventarioSincronizadoEvent {
  sync_id: UUID,
  centro_operacion: string,
  bodega: string,
  total_referencias: number,
  referencias_nuevas: number,
  referencias_actualizadas: number,
  referencias_inactivadas: number,
  referencias_error: number,
  snapshot_timestamp: ISO-8601,
  estado: "COMPLETADA" | "PARCIAL" | "FALLIDA"
}
```

### Interface Consulta (para Entregas)
```
GET /api/v1/siesa-inventario/validar-stock
{
  referencia: string,
  bodega: string,
  cantidad_requerida: number
}

Response:
{
  disponible: boolean,
  cantidad_disponible: number,
  cantidad_requerida: number,
  deficit: number (si no disponible)
}
```

---

## 🗄️ Persistencia

**Tablas Principales:**
- `inventario_siesa_snapshot`: Estado actual sincronizado (consulta frecuente)
- `siesa_inventario_staging`: Datos crudos del Excel (temporal)
- `siesa_importaciones_inventario`: Histórico de sincronizaciones
- `siesa_inventario_errores`: Registros con validación fallida
- `centros_operacion`, `bodegas`, `tipos_inventario_siesa`: Dimensiones

---

## ✅ Criterios de Éxito

- [ ] 100% de referencias activas en SIESA sincronizadas a BD local
- [ ] 0 duplicados en inventario_siesa_snapshot
- [ ] Cantidad_disponible exacta para validación de entregas
- [ ] Referencias inactivadas correctamente marcadas
- [ ] Auditoría registra cambios de existencias
- [ ] Performance: < 30 segundos para 5000 referencias
- [ ] Entregas validan correctamente contra stock sincronizado

---

**Documento:** Contexto Delimitado - SIESA Inventory  
**Versión:** 1.0  
**Última actualización:** 2026-04-27  
**Estado:** 🟢 Completo
