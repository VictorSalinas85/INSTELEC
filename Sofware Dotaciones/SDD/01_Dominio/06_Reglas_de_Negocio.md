# Reglas de Negocio: INSTELEC Dotación & EPP

## 🎯 Propósito

Este documento especifica todas las **reglas de negocio** que gobiernan el dominio de INSTELEC Dotación & EPP. Las reglas son invariantes que NUNCA pueden violarse, incluso en situaciones excepcionales.

**Principio DDD:** "Las reglas de negocio son el corazón del software, no un detalle técnico."

---

## 📋 Reglas de Negocio por Área

## 🟢 Reglas: Colaboradores

### R-COL-001: Identidad Única
**Enunciado:** Un colaborador se identifica de forma única por su número de documento (Cédula o Pasaporte) en toda la empresa.

**Invariante:** `Colaborador.Cédula es ÚNICA`

**Consecuencia:** 
- No puede haber dos colaboradores con misma cédula
- Búsqueda de colaborador es por cédula
- Sistema rechaza duplicados al crear

**Implementación:**
```sql
CREATE UNIQUE INDEX idx_colaboradores_cedula ON colaboradores(cedula);
```

---

### R-COL-002: Email Único por Colaborador
**Enunciado:** Un colaborador tiene un email corporativo único.

**Invariante:** `Colaborador.Email es ÚNICA y VÁLIDA`

**Reglas Asociadas:**
- Email debe ser formato válido (RFC 5322)
- Email es único en toda la empresa
- Email no puede ser compartido

**Validación:**
```javascript
// Formato válido
/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

// Único en BD
SELECT COUNT(*) FROM colaboradores WHERE email = ? AND id != ?
```

---

### R-COL-003: Colaborador Activo para Entregas
**Enunciado:** Solo colaboradores con estado ACTIVO pueden recibir entregas.

**Invariante:** `Entrega.Colaborador.Estado = ACTIVO`

**Estados Permitidos para Entrega:**
- ✅ ACTIVO
- ❌ INACTIVO (pausado)
- ❌ RETIRADO (liquidado)

**Validación:** Antes de crear entrega:
```
SI Colaborador.Estado != ACTIVO ENTONCES
   RECHAZAR Entrega con error
FIN SI
```

---

### R-COL-004: Talla Requerida para Dotación
**Enunciado:** Un colaborador debe tener talla asignada si su cargo requiere dotación.

**Invariante:** 
```
SI Cargo_Requiere_Dotacion ENTONCES
   Colaborador.Talla is NOT NULL
FIN SI
```

**Implementación:**
```javascript
const cargoRequiereDotacion = [
  'Técnico Instalador',
  'Supervisor de Obra',
  'Operario'
];

if (cargoRequiereDotacion.includes(colaborador.cargo)) {
  if (!colaborador.talla) {
    throw new ValidationError('Talla requerida para este cargo');
  }
}
```

---

### R-COL-005: Paz y Salvo Obligatorio al Retirar
**Enunciado:** Un colaborador NO puede ser marcado como RETIRADO sin tener Paz y Salvo completado.

**Invariante:** 
```
SI Colaborador.Estado cambia a RETIRADO ENTONCES
   Existe Paz_Y_Salvo.Estado = FIRMADO
FIN SI
```

**Regla de Bloqueo:**
```
Marcar_Como_Retirado() requiere {
  • Paz y Salvo generado
  • Paz y Salvo firmado por ambas partes
  • Cero adeudos validados
}
```

---

### R-COL-006: Cambio de Talla Registrado
**Enunciado:** Cuando un colaborador cambia de talla, el cambio debe quedar registrado como evento auditado.

**Requisito:** 
```
colaborador.cambiarTalla(nuevaTalla) {
  registra:
    - Talla anterior
    - Talla nueva
    - Usuario que realizó cambio
    - Fecha y hora
    - Motivo
}
```

---

## 🔵 Reglas: Elementos e Inventario

### R-INV-001: Código de Elemento Único
**Enunciado:** Cada elemento tiene un código (SKU) único e inmutable.

**Invariante:** 
```
Elemento.Código es ÚNICO
Elemento.Código es INMUTABLE
```

**Implicación:** 
- No puede haber elementos duplicados
- Código no puede cambiar después de creación
- Sistema rechaza reasignación de código

---

### R-INV-002: Tipo de Elemento Inmutable
**Enunciado:** El tipo de elemento (Dotación, EPP, Herramienta, Activo) no puede cambiar después de creación.

**Invariante:** 
```
Elemento.Tipo es INMUTABLE
```

**Razón:** 
- Auditoría y trazabilidad requieren consistencia
- Reportes financieros dependen de clasificación fija
- Políticas de devolución varían por tipo

---

### R-INV-003: Valor Positivo de Elemento
**Enunciado:** El valor unitario de un elemento es no-negativo.

**Invariante:** `Elemento.ValorUnitario >= 0`

**Validación:**
```javascript
if (elemento.valorUnitario < 0) {
  throw new ValidationError('Valor no puede ser negativo');
}
```

---

### R-INV-004: Stock No Negativo
**Enunciado:** La cantidad disponible de un elemento en una bodega nunca puede ser negativa.

**Invariante:** 
```
Bodega.Stock[Elemento] >= 0
```

**Mecanismo de Protección:**
```
ANTES de CUALQUIER operación que decremente stock:
1. Validar disponibilidad
2. SI disponible < cantidad requerida → RECHAZAR
3. SI disponible >= cantidad requerida → Permitir
4. Después: registrar movimiento (append-only)
```

---

### R-INV-005: Alerta de Stock Mínimo
**Enunciado:** Cuando el stock de un elemento cae al nivel mínimo, se genera automáticamente una alerta de reposición.

**Invariante:** 
```
SI Bodega.Stock[Elemento] <= Stock_Minimo ENTONCES
   GENERAR Alerta_Reposicion
   NOTIFICAR Responsable_Compras
FIN SI
```

**Condiciones:**
- Alerta se genera solo una vez por nivel
- Alerta se limpia cuando stock se recupera
- Histórico de alertas se mantiene

---

### R-INV-006: Movimiento Inmutable (Append-Only)
**Enunciado:** Una vez registrado un movimiento de inventario, NO PUEDE ser modificado o eliminado. Solo se agrega información.

**Invariante:** 
```
MovimientoInventario es INMUTABLE (append-only)
MovimientoInventario.FechaCreacion <= NOW()
```

**Propósito:** Auditoría y cumplimiento normativo

---

### R-INV-007: Vida Útil de EPP
**Enunciado:** Elementos tipo EPP tienen una vida útil máxima (días), después de la cual expiran.

**Invariante:** 
```
SI Elemento.Tipo = EPP ENTONCES
   Elemento.VidaUtil > 0
   FechaVencimiento = FechaEntrega + VidaUtil
FIN SI
```

**Regla de Devolución:**
```
SI Elemento.Tipo = EPP AND FechaActual >= FechaVencimiento ENTONCES
   Estado_Devolución = VENCIDO
   NO se reincorpora a stock
   Se genera Reporte_Descarte
FIN SI
```

---

## 🟠 Reglas: Entregas

### R-ENT-001: Validación de Stock ANTES de Entrega
**Enunciado:** Antes de completar una entrega, DEBE validarse que existe stock suficiente en la bodega.

**Invariante:** 
```
ANTES DE Entrega.Completar():
   PARA CADA elemento en detalle:
      SI Bodega.Stock[elemento] < cantidad_a_entregar ENTONCES
         RECHAZAR Entrega
         LANZAR Error: "Stock Insuficiente"
      FIN SI
   FIN PARA
```

**Validación Transaccional:**
```javascript
await db.transaction(async (trx) => {
  // 1. Lock del inventario
  const stock = await trx.select('cantidad')
    .from('inventario')
    .where({ bodega_id, elemento_id })
    .forUpdate();
  
  // 2. Validar
  if (stock.cantidad < cantidadRequerida) {
    throw new InsufficientStockError();
  }
  
  // 3. Decrementar
  await trx('inventario')
    .where({ bodega_id, elemento_id })
    .decrement('cantidad', cantidadRequerida);
  
  // 4. Registrar movimiento
  await registrarMovimiento(...);
});
```

---

### R-ENT-002: Firma Digital Obligatoria
**Enunciado:** Una entrega NO puede completarse sin firma digital del colaborador.

**Invariante:** 
```
SI Entrega.Estado = COMPLETADA ENTONCES
   Entrega.FirmaDigital is NOT NULL
   Entrega.FirmaDigital.Size > 0
FIN SI
```

**Validación:**
```javascript
if (!entrega.firmaDigital || entrega.firmaDigital.length === 0) {
  throw new ValidationError('Firma digital requerida');
}
```

---

### R-ENT-003: Acta Generada Automáticamente
**Enunciado:** Cuando una entrega se completa, el sistema genera automáticamente un acta PDF.

**Invariante:** 
```
EVENTO: Entrega.Completada()
  → TRIGGER: GenerarActa()
  → RESULTADO: Entrega.ActaPDF is NOT NULL
```

**Timing:** Generación síncrona o asíncrona con confirmación

---

### R-ENT-004: Entrega Completada es Inmutable
**Enunciado:** Una entrega completada NO puede ser modificada ni anulada.

**Invariante:** 
```
SI Entrega.Estado = COMPLETADA ENTONCES
   Entrega es READ-ONLY
   NO se permite anular
   NO se permiten cambios
FIN SI
```

**Protección:**
```javascript
if (entrega.estado === 'COMPLETADA') {
  throw new ImmutableEntityError('Entrega completada no puede modificarse');
}
```

---

### R-ENT-005: Anulación Solo Antes de Completar
**Enunciado:** Una entrega solo puede anularse si su estado es PENDIENTE, NUEVA o SIN_FIRMAR.

**Invariante:** 
```
SI Entrega.Estado in [COMPLETADA, ANULADA] ENTONCES
   NO se permite anular
FIN SI
```

**Estados Permitidos para Anular:**
- ✅ NUEVA
- ✅ PENDIENTE_FIRMA
- ❌ COMPLETADA
- ❌ ANULADA (ya anulada)

---

### R-ENT-006: Número de Acta Secuencial y Único
**Enunciado:** El número de acta es secuencial, único y no reutilizable.

**Invariante:** 
```
Entrega.NumeroActa es ÚNICO
Entrega.NumeroActa = ACT-AAAA-NNNNN (formato)
NNNNN es SECUENCIAL por año
```

**Implementación:**
```sql
-- Trigger o secuencia
CREATE SEQUENCE seq_numero_acta;

-- Al completar entrega
INSERT INTO entregas (numero_acta) 
VALUES ('ACT-' || YEAR(NOW()) || '-' || LPAD(NEXTVAL('seq_numero_acta'), 5, '0'));
```

---

### R-ENT-007: Bodega Debe Estar Activa
**Enunciado:** Una entrega solo puede completarse desde una bodega que está ACTIVA.

**Invariante:** 
```
SI Entrega.Bodega.Estado != ACTIVA ENTONCES
   RECHAZAR Entrega
FIN SI
```

---

## 🟣 Reglas: Devoluciones

### R-DEV-001: Referencia a Entrega Original
**Enunciado:** Una devolución DEBE referenciar una entrega original válida.

**Invariante:** 
```
Devolución.EntregaOriginal_ID referencia a Entrega valida
Entrega.Estado = COMPLETADA
```

**Validación:** 
```javascript
const entregaOriginal = await entregas.findById(devolucion.entregaOriginalId);
if (!entregaOriginal || entregaOriginal.estado !== 'COMPLETADA') {
  throw new ValidationError('Referencia a entrega inválida');
}
```

---

### R-DEV-002: Cantidad Devuelta <= Cantidad Entregada
**Enunciado:** La cantidad de un elemento que se devuelve NO PUEDE exceder la cantidad originalmente entregada.

**Invariante:** 
```
PARA CADA elemento en DevolucionDetalle:
   Cantidad_Devuelta <= Cantidad_Entregada_Original
FIN PARA
```

---

### R-DEV-003: Condición de Elemento Obligatoria
**Enunciado:** Cada elemento en una devolución debe tener registrada su condición (Íntegro, Dañado, Vencido).

**Invariante:** 
```
DevolucionDetalle.Condicion in [ÍNTEGRO, DAÑADO, VENCIDO]
DevolucionDetalle.Condicion is NOT NULL
```

---

### R-DEV-004: Foto Evidencia si Dañado
**Enunciado:** Si un elemento se devuelve en condición DAÑADO, DEBE adjuntarse foto evidencia.

**Invariante:** 
```
SI DevolucionDetalle.Condición = DAÑADO ENTONCES
   DevolucionDetalle.FotosEvidencia.count >= 1
   CADA foto tiene timestamp
FIN SI
```

---

### R-DEV-005: Reconciliación Incrementa Stock
**Enunciado:** Cuando una devolución se reconcilia y el elemento está ÍNTEGRO, el stock de la bodega se incrementa.

**Invariante:** 
```
EVENTO: Devolución.Reconciliar()
  SI Condición = ÍNTEGRO ENTONCES
    Bodega.Stock[Elemento] += Cantidad_Devuelta
    REGISTRAR MovimientoInventario (tipo: ENTRADA_DEVOLUCIÓN)
  FIN SI
```

---

### R-DEV-006: Elemento Dañado se Reporta
**Enunciado:** Si un elemento se devuelve DAÑADO, NO se reincorpora a stock disponible, genera reporte.

**Invariante:** 
```
SI Condición = DAÑADO ENTONCES
  NO incrementa stock
  GENERA Reporte_Elemento_Dañado
  NOTIFICA Supervisor
FIN SI
```

---

## 🟡 Reglas: Paz y Salvo

### R-PYS-001: Validación de Cero Adeudos
**Enunciado:** Un paz y salvo SOLO puede generarse si el colaborador NO tiene elementos sin devolver.

**Invariante:** 
```
Suma(Entregas) - Suma(Devoluciones) = 0
O
Suma(Entregas_No_Devueltas) = 0
```

**Validación:**
```javascript
const entregas = await obtenerEntregasColaborador(colaboradorId);
const devoluciones = await obtenerDevolucionesColaborador(colaboradorId);

const adeudos = calcularAdeudos(entregas, devoluciones);
if (adeudos.length > 0) {
  throw new PendingDeliveriesError('Colaborador tiene adeudos pendientes');
}
```

---

### R-PYS-002: Firma Bilateral Obligatoria
**Enunciado:** Un paz y salvo debe estar firmado por ADMINISTRADOR y COLABORADOR.

**Invariante:** 
```
PazYSalvo.FirmaAdmin is NOT NULL AND
PazYSalvo.FirmaColaborador is NOT NULL AND
PazYSalvo.Estado = FIRMADO
```

---

### R-PYS-003: Inmutabilidad Tras Generación
**Enunciado:** Un paz y salvo generado y firmado es inmutable.

**Invariante:** 
```
SI PazYSalvo.Estado = FIRMADO ENTONCES
  PazYSalvo es READ-ONLY
FIN SI
```

---

### R-PYS-004: Marca Colaborador como Retirado
**Enunciado:** Cuando un paz y salvo se completa, el colaborador se marca como RETIRADO.

**Invariante:** 
```
EVENTO: PazYSalvo.Completar()
  TRIGGER: Colaborador.Estado = RETIRADO
```

---

## 🔴 Reglas: Seguridad y Auditoría

### R-SEG-001: Autenticación Requerida
**Enunciado:** Toda acción en el sistema requiere usuario autenticado con JWT válido.

**Invariante:** 
```
PARA TODA acción/endpoint:
  SI NO existe JWT válido ENTONCES
    RECHAZAR con 401 Unauthorized
  FIN SI
```

---

### R-SEG-002: Autorización por Rol
**Enunciado:** Cada función/permiso está asociado a un rol, y usuario debe tener rol correspondiente.

**Invariante:** 
```
Usuario.Rol debe estar en Función.RolesPermitidos
```

**Matriz de Permisos:**

| Función | Admin | Bodeguero | Supervisor | Viewer |
|---|---|---|---|---|
| Crear Colaborador | ✅ | ❌ | ❌ | ❌ |
| Crear Entrega | ✅ | ✅ | ❌ | ❌ |
| Completar Entrega | ✅ | ✅ | ❌ | ❌ |
| Ver Reportes | ✅ | ✅ | ✅ | ✅ |
| Generar Paz y Salvo | ✅ | ❌ | ✅ | ❌ |
| Modificar Usuario | ✅ | ❌ | ❌ | ❌ |

---

### R-AUD-001: Cada Movimiento es Auditado
**Enunciado:** Cada transacción/cambio importante genera un registro de auditoría.

**Invariante:** 
```
EVENTOS A AUDITAR:
  • Entregas completadas
  • Devoluciones reconciliadas
  • Cambios de estado
  • Modificaciones de datos
  • Logins (intentos fallidos)
  • Generación de reportes
```

---

### R-AUD-002: Logs Append-Only
**Enunciado:** Los registros de auditoría son append-only, nunca se modifican ni eliminan.

**Invariante:** 
```
AuditoriaEvento.FechaCreacion <= NOW()
AuditoriaEvento.FechaModificacion = NULL (nunca se modifica)
```

---

### R-AUD-003: Timestamp Exacto
**Enunciado:** Cada evento debe incluir timestamp preciso del momento de ocurrencia.

**Invariante:** 
```
Evento.Timestamp no puede estar en FUTURO
Evento.Timestamp es generado en servidor (no cliente)
```

---

## 📊 Matriz Resumen de Invariantes

| Área | Invariante | Crítica | Tipo |
|---|---|---|---|
| Colaborador | Cédula única | ✅ | Constraint |
| Colaborador | Email único | ✅ | Constraint |
| Colaborador | Activo para entregar | ✅ | Business Rule |
| Inventario | Stock >= 0 | ✅ | Constraint |
| Inventario | Stock validado antes de entrega | ✅ | Business Rule |
| Entrega | Firma digital obligatoria | ✅ | Business Rule |
| Entrega | Completada es inmutable | ✅ | Business Rule |
| Devolución | Ref. a entrega válida | ✅ | Constraint |
| PazYSalvo | Cero adeudos | ✅ | Business Rule |
| PazYSalvo | Firma bilateral | ✅ | Business Rule |
| Auditoría | Append-only | ✅ | Constraint |
| Seguridad | Auth requerida | ✅ | Security |

---

## 🛡️ Mecanismos de Protección

### 1. Validación en Nivel de Aplicación
```javascript
// Validaciones sincronizadas con reglas
class EntregaValidator {
  validar(entrega) {
    // R-ENT-001
    this.validarStock(entrega);
    
    // R-ENT-002
    this.validarFirmaDigital(entrega);
    
    // R-ENT-007
    this.validarBodegaActiva(entrega);
  }
}
```

### 2. Constraints en Base de Datos
```sql
-- R-COL-001
ALTER TABLE colaboradores ADD CONSTRAINT uk_cedula UNIQUE(cedula);

-- R-INV-004
ALTER TABLE inventario ADD CONSTRAINT ck_stock_positivo CHECK(cantidad >= 0);

-- R-DEV-002
ALTER TABLE devolucion_detalle 
  ADD CONSTRAINT fk_cantidad_devuelta 
  FOREIGN KEY (entrega_id, elemento_id) 
  REFERENCES entrega_detalle(entrega_id, elemento_id);

-- R-AUD-002
CREATE TABLE auditoria_eventos (
  ...
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT ck_no_futuro CHECK(creado_en <= CURRENT_TIMESTAMP)
);
```

### 3. Transacciones Atómicas
```javascript
// Para operaciones multi-paso
await db.transaction(async (trx) => {
  // Todo o nada
  await completarEntrega(trx);
  await decrementarStock(trx);
  await generarActa(trx);
  await registrarMovimiento(trx);
  // Si algo falla: ROLLBACK automático
});
```

---

## ✅ Criterios de Aceptación

Una característica es ACEPTADA solo si:

1. ✅ Todas las reglas aplicables se validan
2. ✅ No hay bypass de reglas por UI o API
3. ✅ Constraints en BD refuerzan las reglas
4. ✅ Tests unitarios cubren cada regla
5. ✅ Auditoría registra violaciones intentadas
6. ✅ Error messages son claros y actionables

---

## 📋 Referencias

- [Contextos Delimitados](04_Contextos_Delimitados.md)
- [Glosario del Dominio](01_Glosario_del_Dominio.md)
- [Requerimientos Funcionales](../02_Requerimientos/01_Requerimientos_Funcionales.md)

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0  
**Estado:** 🟡 En Revisión
