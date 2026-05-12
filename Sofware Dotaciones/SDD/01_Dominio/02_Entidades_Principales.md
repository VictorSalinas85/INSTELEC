# Entidades Principales: INSTELEC Dotación & EPP

## 🎯 Propósito

Este documento identifica y especifica las **Entidades** principales del dominio bajo principios DDD. Las entidades tienen identidad única (ID), ciclo de vida y comportamiento específico.

**Patrón DDD:** Entidades tienen identidad que persiste más allá de cambios de atributos.

---

## 📋 Entidades Core

### Entidad 1: Colaborador

**Responsabilidad:** Representar un empleado de INSTELEC con su identidad, capacidades y estado dentro del sistema.

**Identidad:** Único por Cédula o Pasaporte

```typescript
// Estructura Conceptual
Colaborador {
  id: UUID                      // Identificador único del sistema
  cedula: String (único)        // Documento de identidad
  nombre: String
  email: String (único)
  telefono: String
  cargo: Cargo (referencia)
  area: Area (referencia)
  centroCosto: CentroCosto
  talla: Talla
  estado: Estado              // Activo, Inactivo, Retirado
  fechaIngreso: Date
  fechaSalida: Date? (nullable)
  creadoEn: DateTime
  actualizadoEn: DateTime
}
```

**Ciclo de Vida:**
```
NUEVO → ACTIVO → INACTIVO → RETIRADO
                   ↓
                (pausado)
                   ↓
                 ACTIVO
```

**Comportamientos:**
- `crear(datos)` → Validar documentación única
- `activar()` → Cambiar a estado Activo
- `inactivar()` → Pausar temporalmente
- `retirar()` → Marcar como retirado (requiere Paz y Salvo)
- `cambiarTalla(nuevaTalla)` → Registra cambio
- `obtenerHistorialEntregas()` → Consulta entregas

**Invariantes:**
- Email es único en sistema
- Cédula no puede cambiar
- Solo puede retirarse con Paz y Salvo
- Debe tener Cargo y Área

---

### Entidad 2: Elemento

**Responsabilidad:** Representar un artículo administrable en inventario (Dotación, EPP, Herramienta o Activo).

**Identidad:** Único por Código de Elemento

```typescript
Elemento {
  id: UUID
  codigo: String (único)            // SKU o código identificador
  nombre: String
  descripcion: String
  tipo: TipoElemento               // Dotación, EPP, Herramienta, Activo
  categoria: Categoría
  tallaAplicable: Boolean           // ¿Tiene variantes de talla?
  valorUnitario: Decimal            // Para reportes financieros
  vidaUtil: Integer?                // Días (solo para EPP)
  estado: Estado                   // Activo, Descontinuado, En_Revision
  creadoEn: DateTime
  actualizadoEn: DateTime
}
```

**Ciclo de Vida:**
```
NUEVO (En Revisión) → ACTIVO → DESCONTINUADO
```

**Comportamientos:**
- `crear(datos)` → Validar código único
- `activar()` → Disponible para entregas
- `descontinuar()` → No se asigna más
- `actualizarValor(nuevoValor)` → Registra cambio de precio
- `obtenerStock()` → Consulta stock por bodega

**Invariantes:**
- Código es único en sistema
- Tipo no puede cambiar
- Valor unitario es >= 0

---

### Entidad 3: Bodega

**Responsabilidad:** Representar una ubicación física de almacenamiento con capacidad y responsable.

**Identidad:** Único por Código de Bodega

```typescript
Bodega {
  id: UUID
  codigo: String (único)
  nombre: String
  ubicacion: String                 // Dirección física
  responsable: UUID (Colaborador)   // Bodeguero
  capacidadMaxima: Integer          // Espacios disponibles
  horarioApertura: String           // "08:00"
  horarioCierre: String             // "18:00"
  estado: Estado                    // Activa, Mantenimiento, Cerrada
  creadoEn: DateTime
  actualizadoEn: DateTime
}
```

**Ciclo de Vida:**
```
NUEVA → ACTIVA → MANTENIMIENTO → CERRADA
```

**Comportamientos:**
- `crear(datos)` → Validar responsable es Bodeguero
- `activar()` → Operativa para entregas
- `ponerMantenimiento()` → No permite nuevas transacciones
- `transferirStock(bodegaDestino, elementos)` → Intercambio
- `obtenerInventario()` → Stock total y por elemento

**Invariantes:**
- Código único
- Siempre tiene responsable activo
- Capacidad >= 0

---

### Entidad 4: Entrega

**Responsabilidad:** Registrar la transferencia de elementos desde Bodega a Colaborador, generando obligación legal.

**Identidad:** Único por ID de Entrega (Secuencial o UUID)

```typescript
Entrega {
  id: UUID
  numeroActa: Integer (único)       // Secuencial (ACT-2026-0001)
  bodega: UUID (Bodega)
  colaborador: UUID (Colaborador)
  bodegueroResponsable: UUID (User)
  fechaEntrega: DateTime
  elementosEntregados: Array<{
    elemento: UUID
    cantidad: Integer
    talla?: String
  }>
  observaciones: String?
  firmaDigital: Buffer?             // PNG/SVG de firma
  tieneActa: Boolean                // ¿Se generó PDF?
  estado: Estado                    // Pendiente, Completada, Anulada
  creadoEn: DateTime
  actualizadoEn: DateTime
}
```

**Ciclo de Vida:**
```
NUEVA → PENDIENTE FIRMA → COMPLETADA
          ↓
        ANULADA (si no se completa)
```

**Comportamientos:**
- `crear(datos)` → Validar disponibilidad de stock
- `validarDisponibilidad()` → ¿Hay suficiente stock?
- `capturarFirma(imagenFirma)` → Registra firma digital
- `completar()` → Genera Acta, decrementa stock
- `anular()` → Revierte cambios (solo si Pendiente)
- `generarActa()` → Crea PDF descargable
- `obtenerActa()` → Recupera PDF archivado

**Invariantes:**
- Colaborador debe estar Activo
- Bodega debe estar Activa
- Stock disponible >= cantidad entregada
- Firma es obligatoria para completar
- No puede anularse una Entrega completada

---

### Entidad 5: Devolución

**Responsabilidad:** Registrar retorno de elementos previamente entregados, actualizando inventario.

**Identidad:** Único por ID de Devolución

```typescript
Devolución {
  id: UUID
  numeroDevolucio: String (único)   // Dev-2026-0001
  entregaOriginal: UUID (Entrega)   // Referencia a entrega original
  colaborador: UUID (Colaborador)
  bodega: UUID (Bodega)
  bodegueroRecibe: UUID (User)
  fechaDevolucion: DateTime
  elementosDevueltos: Array<{
    elemento: UUID
    cantidadDevuelta: Integer
    condicion: Condicion            // Íntegro, Dañado, Vencido
    observacionesCondicion: String?
  }>
  motivoDevolucion: Motivo          // Talla incorrecta, Fin proyecto, etc.
  detalleMotivo: String?
  fotosEvidencia: Array<Buffer>?    // Imágenes de condición
  estado: Estado                    // Registrada, Reconciliada, Rechazada
  creadoEn: DateTime
  actualizadoEn: DateTime
}
```

**Ciclo de Vida:**
```
NUEVA → REGISTRADA → RECONCILIADA
           ↓
        RECHAZADA (si no cumple condiciones)
```

**Comportamientos:**
- `crear(datos)` → Valida referencia a Entrega original
- `registrar()` → Ingresa elementos devueltos
- `reconciliar()` → Confirma y actualiza stock
- `rechazar(motivo)` → Devuelve elementos a colaborador
- `adjuntarFoto(imagen)` → Evidencia de condición
- `completar()` → Incrementa stock de bodega

**Invariantes:**
- Referencia a Entrega original válida
- Cantidad devuelta <= Cantidad original entregada
- Elemento debe ser del mismo tipo original
- Condición debe ser una de las permitidas

---

### Entidad 6: PazYSalvo

**Responsabilidad:** Certificar que colaborador retirado no adeuda elementos.

**Identidad:** Único por ID, anidado en Colaborador

```typescript
PazYSalvo {
  id: UUID
  colaborador: UUID (Colaborador)
  fechaGeneracion: DateTime
  validoHasta: DateTime
  estadoColaborador: String         // Retirado, Permiso
  totalEntregasHistóricas: Integer
  totalDevolucionesRegistradas: Integer
  elementosPendientes: Array<{     // Debe estar vacío
    elemento: UUID
    cantidadPendiente: Integer
  }>
  firmaAdministrador: Buffer        // Firma digital admin
  firmaColaborador: Buffer          // Firma digital trabajador
  estado: Estado                    // Generado, Firmado, Archivado
  codigoQR: String                  // Para verificación rápida
  creadoEn: DateTime
}
```

**Ciclo de Vida:**
```
NUEVO → GENERADO → FIRMADO → ARCHIVADO
```

**Comportamientos:**
- `generar(colaborador)` → Valida cero adeudos
- `validarCeroAdeudos()` → ¿Todos elementos devueltos?
- `firmar(firmaAdmin, firmaColaborador)` → Captura firmas
- `archivar()` → Almacena permanentemente
- `exportarPDF()` → Descargable para RRHH
- `validar(codigoQR)` → Verificación rápida

**Invariantes:**
- No puede generarse si hay elementos sin devolver
- Ambas firmas obligatorias
- Una vez archivado, no puede modificarse

---

### Entidad 7: Usuario

**Responsabilidad:** Representar credenciales y acceso al sistema.

**Identidad:** Único por Email

```typescript
Usuario {
  id: UUID
  email: String (único)
  passwordHash: String              // Bcrypt hasheada
  nombreCompleto: String
  rol: Rol                          // Admin, Bodeguero, Supervisor
  estado: Estado                    // Activo, Suspendido, Desactivado
  ultimoLogin: DateTime?
  intentosFallidosLogin: Integer    // Para lockout de seguridad
  creadoEn: DateTime
  actualizadoEn: DateTime
  creadoPor: UUID (Usuario)
}
```

**Comportamientos:**
- `crear(email, password)` → Hashea password con bcrypt
- `autenticar(password)` → Valida contra hash
- `cambiarPassword(passwordAntigua, passwordNueva)` → Auditado
- `suspender()` → Bloquea acceso
- `activar()` → Rehabilita acceso
- `resetPassword()` → Envía link de reset
- `registrarLogin()` → Auditoría de acceso

**Invariantes:**
- Email único y válido
- Password >= 8 caracteres
- Rol debe ser uno de los definidos
- Solo administrador puede crear Usuarios

---

## 🎯 Identidades y Generación

### ID Strategy

**Para Entidades Core:** UUID v4
- Generado en cliente-side para optimismo
- Garantiza unicidad global
- Preparado para microservicios futuro

**Para Referencias Empresariales:** Códigos naturales
- `Colaborador`: Cédula (natural id)
- `Elemento`: Código SKU (natural id)
- `Bodega`: Código bodega (natural id)
- `Entrega`: Secuencial (ACT-2026-0001)

### Generación de Código Secuencial

```
FORMATO: TIP-AAAA-NNNNN
EJEMPLO: ACT-2026-00001

TIP:   Prefijo del tipo
       ACT = Acta de Entrega
       DEV = Devolución
       PS  = Paz y Salvo

AAAA:  Año actual (2026)
NNNNN: Secuencial anual (00001-99999)
```

---

## 📊 Matriz de Entidades

| Entidad | Identidad | Ciclo Vida | Mutable | Deleteable |
|---|---|---|---|---|
| Colaborador | UUID + Cédula | 5 estados | Sí (parcial) | No |
| Elemento | UUID + Código | 3 estados | Sí (precio) | No |
| Bodega | UUID + Código | 4 estados | Sí (datos) | No |
| Entrega | UUID + Secuencial | 3 estados | No (inmutable) | No |
| Devolución | UUID + Secuencial | 3 estados | No (inmutable) | No |
| PazYSalvo | UUID | 4 estados | No (inmutable) | No |
| Usuario | UUID + Email | 3 estados | Sí (rol,status) | No |

---

## ✅ Reglas de Entidades

1. **Identidad:** Cada entidad tiene ID único que la distingue
2. **Ciclo de Vida:** Tienen estados definidos y transiciones válidas
3. **Comportamiento:** Encapsulan lógica de negocio
4. **Mutabilidad Controlada:** Cambios son trazables
5. **No Deleteable:** Se marcan como inactivas, nunca se eliminan
6. **Timestamp Automático:** Tienen `creadoEn` y `actualizadoEn`

---

## 🔗 Referencias

- [Glosario del Dominio](01_Glosario_del_Dominio.md)
- [Agregados DDD](03_Agregados_DDD.md)
- [Reglas de Negocio](06_Reglas_de_Negocio.md)

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0  
**Estado:** 🟡 En Revisión
