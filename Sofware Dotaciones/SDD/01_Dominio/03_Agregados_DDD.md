# Agregados DDD: INSTELEC Dotación & EPP

## 🎯 Propósito

Este documento especifica los **Agregados** del dominio bajo DDD. Un agregado es un cluster de objetos tratados como una unidad única para propósitos de cambio de datos. Solo accedemos a través del Aggregate Root.

**Principio DDD:** "Los agregados son el mecanismo para mantener la integridad de los datos y establecer límites transaccionales."

---

## 📦 Agregado 1: Colaborador

### Raíz del Agregado (Aggregate Root)
`Colaborador`

### Composición

```
Colaborador (ROOT)
├── ID: UUID
├── Información Personal
│   ├── Cédula
│   ├── Nombre
│   ├── Email
│   └── Teléfono
├── Asignación Organizacional
│   ├── Cargo
│   ├── Área
│   ├── Centro de Costo
│   └── Fecha de Ingreso
├── Datos Físicos
│   ├── Talla
│   └── Tipo de Cuerpo (futuro)
├── Estado
│   ├── Estado Actual (Activo/Inactivo/Retirado)
│   └── Historial de Estados
└── Paz y Salvo (nested sub-aggregate)
    ├── Validación de Devoluciones
    ├── Certificación
    └── Firmas Digitales
```

### Límites del Agregado

**Dentro del Agregado:**
- Cambio de talla
- Cambio de cargo/área (si es en mismo período)
- Activación/Inactivación
- Generación de paz y salvo

**Fuera del Agregado:**
- Entregas (agregado Entrega)
- Devoluciones (agregado Devolución)
- Cambios salariales (HR externo)

### Invariantes del Agregado

```
1. Email debe ser único en toda la empresa
2. Cédula es inmutable
3. Solo puede retirarse con Paz y Salvo
4. Talla no puede ser nula si cargo requiere dotación
5. Colaborador retirado no puede recibir entregas
```

### Operaciones del Agregado

```typescript
// Cambio de Talla
colaborador.cambiarTalla(nuevaTalla)
  → Registra cambio en historial
  → Nota para próxima entrega

// Retirada con Paz y Salvo
colaborador.retirar(pazYSalvo)
  → Valida cero entregas sin devolver
  → Genera certificación
  → Marca como retirado

// Activación
colaborador.activar()
  → Cambia estado a Activo
  → Permite entregas nuevamente
```

### Persistencia

**Entidades persistidas:**
- `colaboradores` (tabla)
- `paz_y_salvo` (tabla)
- `cambios_talla_historia` (tabla de auditoría)

---

## 📦 Agregado 2: Elemento

### Raíz del Agregado
`Elemento`

### Composición

```
Elemento (ROOT)
├── Identificación
│   ├── ID: UUID
│   ├── Código (SKU)
│   └── Nombre
├── Clasificación
│   ├── Tipo (Dotación/EPP/Herramienta/Activo)
│   ├── Categoría
│   └── Subcategoría
├── Atributos Físicos
│   ├── Descripción
│   ├── Tiene Talla (Boolean)
│   ├── Vida Útil (días)
│   └── Especificaciones Técnicas
├── Datos Financieros
│   ├── Valor Unitario
│   └── Historial de Precios
└── Estado
    └── Activo/Descontinuado
```

### Límites del Agregado

**Dentro:**
- Cambio de precio
- Actualización de descripción
- Descontinuación
- Gestión de tallas aplicables

**Fuera:**
- Stock actual (agregado Inventario)
- Entregas específicas (agregado Entrega)

### Invariantes

```
1. Código es único
2. Tipo es inmutable
3. Valor unitario >= 0
4. Vida útil es > 0 si EPP
```

### Operaciones

```typescript
// Actualizar Valor
elemento.actualizarValor(nuevoValor)
  → Registra cambio en historial
  → Genera reporte de cambio

// Descontinuar
elemento.descontinuar()
  → Marca como descontinuado
  → Bloquea nuevas entregas
  → Permite devoluciones existentes
```

---

## 📦 Agregado 3: Bodega

### Raíz del Agregado
`Bodega`

### Composición

```
Bodega (ROOT)
├── Identificación
│   ├── ID: UUID
│   └── Código
├── Información Física
│   ├── Nombre
│   ├── Ubicación (Dirección)
│   ├── Coordenadas GPS
│   └── Capacidad Máxima
├── Administración
│   ├── Responsable (Bodeguero)
│   ├── Horario de Atención
│   └── Contacto
├── Inventario (Value Object)
│   └── Stock por Elemento
│       ├── Disponible
│       ├── En Tránsito
│       ├── Retirado
│       └── Dañado
└── Estado
    └── Activa/Mantenimiento/Cerrada
```

### Límites del Agregado

**Dentro:**
- Consultar inventario
- Transferencia entre bodegas
- Puesta en mantenimiento
- Cambio de responsable

**Fuera:**
- Entregas específicas (agregado Entrega)
- Devoluciones (agregado Devolución)

### Invariantes

```
1. Código es único
2. Capacidad >= 0
3. Responsable debe estar activo
4. Stock no puede ser negativo
5. Stock_Disponible <= Capacidad_Maxima
```

### Operaciones

```typescript
// Transferencia de Stock
bodega.transferirStock(bodegaDestino, elementos)
  → Valida disponibilidad
  → Decrementa origen
  → Incrementa destino
  → Registra movimiento

// Consultar Stock
bodega.obtenerStock(elemento)
  → Retorna disponible por talla
```

---

## 📦 Agregado 4: Entrega

### Raíz del Agregado
`Entrega`

### Composición

```
Entrega (ROOT)
├── Cabecera
│   ├── ID: UUID
│   ├── Número de Acta (Secuencial)
│   ├── Fecha/Hora
│   └── Bodega de Origen
├── Actores
│   ├── Bodeguero Responsable
│   └── Colaborador Receptor
├── Detalle de Entregas (Collection)
│   └── DetalleEntrega (Value Object)
│       ├── Elemento
│       ├── Cantidad
│       └── Talla
├── Documentación
│   ├── Firma Digital (imagen)
│   ├── Acta PDF (archivo)
│   └── Observaciones
└── Estado
    └── Pendiente/Completada/Anulada
```

### Value Objects Anidados

**DetalleEntrega** (no tiene ID propio)
```typescript
{
  elemento: Elemento
  cantidad: Integer
  talla?: String
  precioUnitarioEnMomento: Decimal
}
```

### Límites del Agregado

**Dentro:**
- Agregar elementos a entregar
- Capturar firma
- Generar acta
- Completar entrega
- Anular (si no completada)

**Fuera:**
- Modificar datos de Colaborador
- Cambiar bodega (transacción nueva)
- Devoluciones posteriores (nuevo agregado)

### Invariantes Críticas

```
1. Stock disponible >= cantidad a entregar
   SI NO → RECHAZAR entrega

2. Colaborador debe estar ACTIVO
   SI NO → RECHAZAR entrega

3. Bodega debe estar ACTIVA
   SI NO → RECHAZAR entrega

4. Firma digital es OBLIGATORIA
   SI NO → NO se puede completar

5. Una entrega COMPLETADA es INMUTABLE
   NO se puede modificar/anular

6. Números de acta son SECUENCIALES
   NO puede haber duplicados
```

### Operaciones Críticas

```typescript
// CREAR entrega (validación inicial)
entrega = Entrega.crear({
  bodega, colaborador, elementos
})
→ Valida stock ANTES de crear
→ Si algo falla, NO se crea

// AGREGAR elemento
entrega.agregarElemento(elemento, cantidad, talla)
→ Valida disponibilidad nuevamente
→ Valida talla si aplicable

// CAPTURAR FIRMA
entrega.capturarFirma(imagenFirma)
→ Valida no vacía
→ Almacena imagen

// COMPLETAR ENTREGA (punto de no retorno)
entrega.completar()
→ Decrementa stock de bodega
→ Registra movimiento de inventario
→ Genera acta PDF
→ Marca como COMPLETADA (inmutable)
→ Notifica a sistemas

// ANULAR (solo si no completada)
entrega.anular(motivo)
→ Revierte a estado ANULADA
→ NO decrementa stock
→ Registra razón de anulación
```

### Persistencia

**Tablas:**
- `entregas` (cabecera)
- `entrega_detalle` (items)
- `entrega_firmas` (blob firma)
- `entrega_actas` (PDFs generados)

---

## 📦 Agregado 5: Devolución

### Raíz del Agregado
`Devolución`

### Composición

```
Devolución (ROOT)
├── Cabecera
│   ├── ID: UUID
│   ├── Número de Devolución
│   ├── Fecha/Hora
│   └── Referencia Entrega Original
├── Actores
│   ├── Colaborador que Devuelve
│   ├── Bodeguero que Recibe
│   └── Bodega Destino
├── Detalle (Collection)
│   └── DevolucionDetalle (Value Object)
│       ├── Elemento
│       ├── Cantidad Devuelta
│       ├── Condición (Íntegro/Dañado/Vencido)
│       └── Observaciones
├── Justificación
│   ├── Motivo (Enum)
│   ├── Detalle Motivo
│   └── Fotos Evidencia
└── Estado
    └── Registrada/Reconciliada/Rechazada
```

### Límites del Agregado

**Dentro:**
- Registrar devolución
- Agregar fotos de condición
- Reconciliar y actualizar stock
- Rechazar si incumple

**Fuera:**
- Entregas anteriores (agregado Entrega)
- Cambios de Colaborador

### Invariantes

```
1. Cantidad devuelta <= cantidad original entregada

2. Elemento debe ser del mismo tipo original

3. Condición debe ser válida
   (Íntegro, Dañado, Vencido)

4. Si condición es DAÑADA
   → Requiere foto evidencia

5. Motivo debe ser uno de los permitidos
```

### Operaciones

```typescript
// Crear devolución
devolucion = Devolución.crear({
  entregaOriginal, colaborador, elementos
})
→ Valida referencia a entrega
→ Valida cantidades

// Registrar condición
devolucion.registrarCondicion(elemento, condicion, observacion)
→ Marca condición
→ Si dañado, requiere foto

// Adjuntar evidencia
devolucion.adjuntarFoto(imagen)
→ Comprime imagen
→ Almacena con timestamp

// Reconciliar
devolucion.reconciliar()
→ Si condición ÍNTEGRA → Incrementa stock
→ Si condición DAÑADA → Genera reporte
→ Si condición VENCIDA → Genera desecho
→ Marca como RECONCILIADA

// Rechazar
devolucion.rechazar(motivo)
→ Marca como RECHAZADA
→ Notifica colaborador
→ Elemento sigue en poder colaborador
```

---

## 📦 Agregado 6: RegistroMovimientoInventario

### Raíz del Agregado
`MovimientoInventario`

### Composición

```
MovimientoInventario (ROOT)
├── Identificación
│   ├── ID: UUID
│   └── Número Secuencial
├── Tipo de Movimiento (Enum)
│   ├── ENTRADA_ENTREGA
│   ├── SALIDA_ENTREGA
│   ├── ENTRADA_COMPRA
│   ├── SALIDA_AJUSTE
│   └── TRANSFERENCIA
├── Detalles
│   ├── Elemento
│   ├── Cantidad
│   ├── Bodega Origen
│   ├── Bodega Destino (si aplica)
│   ├── Precio Unitario en Momento
│   └── Usuario Responsable
├── Trazabilidad
│   ├── Referencia (EntregaID, DevolID, CompraID)
│   ├── Fecha/Hora Exacta
│   ├── Timestamp del Sistema
│   └── Detalles de Auditoría
└── Estado
    └── Registrado (nunca modifica)
```

### Invariantes

```
1. Movimiento es INMUTABLE (audit trail)
2. Cantidad es > 0
3. Usuario responsable debe existir
4. Referencia debe ser válida
5. Timestamp no puede estar en futuro
```

---

## 🔗 Relaciones Entre Agregados

```
┌─────────────────────────────┐
│   COLABORADOR (Agregado)    │
│   Root: Colaborador         │
└──────────────┬──────────────┘
               │
               ├──(referencia)──→ ENTREGA (Agregado)
               │                   Root: Entrega
               │                   Contains: DetalleEntrega
               │
               └──(referencia)──→ DEVOLUCIÓN (Agregado)
                                   Root: Devolución
                                   Contains: DevolucionDetalle

┌─────────────────────────────┐
│   BODEGA (Agregado)         │
│   Root: Bodega              │
│   Contains: Inventario      │
└──────────────┬──────────────┘
               │
               └──(referencia)──→ MOVIMIENTO (Agregado)
                                  Root: MovimientoInventario
```

### Comunicación Entre Agregados

**Regla:** Los agregados NO se modifican directamente entre sí. Usan **Repositorios** y **Domain Events**.

```typescript
// ✅ CORRECTO
entrega.completar()
→ Emite evento: "EntregaCompletada"
→ Manejador actualiza MovimientoInventario
→ Manejador actualiza stock en Bodega

// ❌ INCORRECTO
entrega.completar()
bodega.decrementarStock(...) // Directo - viola encapsulación
```

---

## 📊 Matriz de Agregados

| Agregado | Root | Value Objects | Persistencia | Boundary |
|---|---|---|---|---|
| Colaborador | Colaborador | - | 1 tabla | Email, Cédula |
| Elemento | Elemento | - | 1 tabla | Código |
| Bodega | Bodega | InventarioSnapshot | 2 tablas | Código |
| Entrega | Entrega | DetalleEntrega | 2-3 tablas | Número Acta |
| Devolución | Devolución | DevolucionDetalle | 2-3 tablas | Número Dev |
| Movimiento | Movimiento | - | 1 tabla (audit) | ID único |

---

## 📋 Referencias

- [Entidades Principales](02_Entidades_Principales.md)
- [Reglas de Negocio](06_Reglas_de_Negocio.md)
- [Contextos Delimitados](04_Contextos_Delimitados.md)

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0  
**Estado:** 🟡 En Revisión
