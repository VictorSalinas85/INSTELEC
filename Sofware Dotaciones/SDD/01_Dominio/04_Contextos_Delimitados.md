# Contextos Delimitados (Bounded Contexts): INSTELEC Dotación & EPP

## 🎯 Propósito

Este documento define los **Bounded Contexts** (contextos delimitados) del sistema según DDD. Cada contexto es una frontera lingüística y técnica que encapsula un área específica del dominio.

**Principio DDD:** "Un Bounded Context es donde se aplica el Lenguaje Ubicuo de forma consistente."

---

## 📦 Contexto 1: Gestión de Colaboradores

### Objetivo
Administrar información de colaboradores, sus asignaciones organizacionales y ciclo de vida dentro de la empresa.

### Lenguaje Ubicuo Local
- Colaborador
- Cargo
- Área
- Centro de Costo
- Talla
- Estado (Activo, Inactivo, Retirado)
- Paz y Salvo

### Entidades Principales
```
┌─────────────────────────────────┐
│      Colaborador (Root)         │
├─────────────────────────────────┤
│ - ID (UUID)                     │
│ - Cédula (unique)               │
│ - Nombre, Email, Teléfono       │
│ - Cargo (referencia)            │
│ - Área (referencia)             │
│ - Centro de Costo               │
│ - Talla                         │
│ - Estado                        │
└─────────────────────────────────┘
        ↓          ↓
    Cargo      Área
    (Value     (Value
    Object)    Object)
```

### Agregados
- `Colaborador` (root)
  - Value Objects: Cargo, Área, Centro de Costo
  - Sub-agregado: PazYSalvo

### Responsabilidades
- ✅ CRUD de colaboradores
- ✅ Gestión de estados
- ✅ Cambios de asignación
- ✅ Control de tallas
- ✅ Generación de paz y salvo

### No Responsable De
- ❌ Entregas (contexto Entregas)
- ❌ Devoluciones (contexto Devoluciones)
- ❌ Inventario (contexto Inventario)

### Interfaces (Puertos)
```
[ENTRADA]
- CrearColaborador(datos)
- ActualizarColaborador(id, datos)
- ObtenerColaborador(id)
- CambiarTalla(id, talla)
- RetirarColaborador(id, pazYSalvo)

[SALIDA / Eventos]
- ColaboradorCreado
- ColaboradorActualizado
- ColaboradorRetirado
- TallaModificada
```

### Responsable
Analista de Recursos Humanos / Administrator

### Dependencies Externas
- Base de datos de colaboradores
- Validación de datos corporativos

---

## 📦 Contexto 2: Gestión de Inventario

### Objetivo
Mantener control centralizado del stock de todos los elementos (Dotación, EPP, Herramientas, Activos) en bodegas, incluyendo movimientos y alertas.

### Lenguaje Ubicuo Local
- Elemento
- Inventario
- Bodega
- Stock disponible, en tránsito, retirado
- Movimiento de inventario
- Stock mínimo
- Alerta de reposición

### Entidades Principales
```
┌──────────────────────────────┐
│   Bodega (Root)              │
├──────────────────────────────┤
│ - Código (unique)            │
│ - Nombre, Ubicación          │
│ - Responsable                │
│ - Inventario (nested)        │
└──────────────────────────────┘
           ↓
    InventarioSnapshot
    (por elemento)
    
┌──────────────────────────────┐
│   Elemento (Root)            │
├──────────────────────────────┤
│ - Código SKU (unique)        │
│ - Nombre, Descripción        │
│ - Tipo (Dotación/EPP/etc)    │
│ - Valor unitario             │
│ - Estado                     │
└──────────────────────────────┘
```

### Agregados
- `Bodega` (root, contains InventarioSnapshot)
- `Elemento` (root)
- `MovimientoInventario` (root, audit trail)

### Responsabilidades
- ✅ CRUD de elementos
- ✅ CRUD de bodegas
- ✅ Consultar stock por bodega/elemento
- ✅ Registrar movimientos de inventario
- ✅ Validar disponibilidad antes de entrega
- ✅ Generar alertas de stock mínimo
- ✅ Transferencias entre bodegas
- ✅ Histórico de movimientos (auditoría)

### No Responsable De
- ❌ Ejecutar entregas (contexto Entregas)
- ❌ Procesar devoluciones (contexto Devoluciones)
- ❌ Capturar firmas (contexto Actas)

### Interfaces
```
[ENTRADA]
- CrearElemento(datos)
- CrearBodega(datos)
- ObtenerStock(bodega, elemento)
- ObtenerStockTodo(bodega)
- ConsultarDisponibilidad(bodega, elemento, cantidad)

[SALIDA / Eventos]
- ElementoCreado
- StockActualizado
- AlertaStockMinimo
- MovimientoRegistrado
```

### Responsable
Bodeguero / Encargado de Inventario

---

## 📦 Contexto 3: Gestión de Entregas

### Objetivo
Ejecutar y registrar el proceso de entrega de elementos a colaboradores, incluyendo validaciones, actas y firmas digitales.

### Lenguaje Ubicuo Local
- Entrega
- Detalle de entrega
- Número de acta
- Firma digital
- Acta de entrega (PDF)
- Bodeguero responsable
- Completar entrega

### Entidades Principales
```
┌───────────────────────────────────┐
│   Entrega (Root)                  │
├───────────────────────────────────┤
│ - ID, Número Acta (unique)        │
│ - Bodega, Colaborador             │
│ - Detalles (nested collection)    │
│ - Firma Digital                   │
│ - PDF Acta                        │
│ - Estado                          │
└───────────────────────────────────┘
         ↓
   DetalleEntrega
   (Value Object)
   - Elemento
   - Cantidad
   - Talla
```

### Agregados
- `Entrega` (root, contains DetalleEntrega)

### Responsabilidades
- ✅ Crear entrega (con validaciones)
- ✅ Validar disponibilidad de stock
- ✅ Agregar elementos a entrega
- ✅ Capturar firma digital
- ✅ Generar acta PDF
- ✅ Completar entrega (transacción atómica)
- ✅ Anular entrega (solo si no completada)
- ✅ Consultar entregas por colaborador/fecha
- ✅ Descargar acta

### No Responsable De
- ❌ Modificar inventario (contexto Inventario hace)
- ❌ Almacenar firmas permanentemente (Actas hace)
- ❌ Procesar devoluciones (contexto Devoluciones)

### Interfaces
```
[ENTRADA]
- CrearEntrega(bodega, colaborador)
- AgregarElementoAEntrega(entrega, elemento, cantidad, talla)
- ValidarDisponibilidad(elementos)
- CapturarFirmaDigital(entrega, imagenFirma)
- CompletarEntrega(entrega)
- AnularEntrega(entrega, motivo)

[SALIDA / Eventos]
- EntregaCreada
- ElementoAgregado
- FirmaCapturada
- EntregaCompletada
- EntregaAnulada
```

### Responsable
Bodeguero / Encargado de Entregas

### Flujo Interno
```
1. CrearEntrega() → Estado: NUEVA
2. AgregarElemento() → Valida stock
3. CapturarFirma()
4. CompletarEntrega()
   a. Emite evento EntregaCompletada
   b. Contexto Inventario decrementa stock
   c. Contexto Actas genera PDF
   e. Estado: COMPLETADA (inmutable)
```

---

## 📦 Contexto 4: Gestión de Devoluciones

### Objetivo
Procesar retornos de elementos por parte de colaboradores, registrando condición y actualizando inventario.

### Lenguaje Ubicuo Local
- Devolución
- Condición del elemento (Íntegro, Dañado, Vencido)
- Motivo de devolución
- Reconciliación
- Foto evidencia
- Número de devolución

### Entidades Principales
```
┌────────────────────────────────┐
│  Devolución (Root)             │
├────────────────────────────────┤
│ - ID, Número Devolución        │
│ - Referencia Entrega Original  │
│ - Colaborador, Bodega          │
│ - Detalles (nested)            │
│ - Motivo, Fotos                │
│ - Estado                       │
└────────────────────────────────┘
         ↓
   DevolucionDetalle
```

### Agregados
- `Devolución` (root, contains DevolucionDetalle)

### Responsabilidades
- ✅ Crear devolución (valida referencia entrega)
- ✅ Registrar condición de elementos
- ✅ Adjuntar fotos evidencia
- ✅ Reconciliar (actualizar inventario)
- ✅ Rechazar si incumple
- ✅ Generar reportes de dañados/vencidos

### No Responsable De
- ❌ Modificar entrega original (contexto Entregas)
- ❌ Generar movimientos de inventario (contexto Inventario)

### Interfaces
```
[ENTRADA]
- CrearDevolución(entregaOriginal, colaborador)
- RegistrarCondición(devolucion, elemento, condicion, observacion)
- AdjuntarFoto(devolucion, imagen)
- Reconciliar(devolucion)
- Rechazar(devolucion, motivo)

[SALIDA / Eventos]
- DevolucionRegistrada
- DevolucionReconciliada
- DevolucionRechazada
- ElementoDañadoDetectado
```

### Responsable
Bodeguero / Inspector de Devoluciones

---

## 📦 Contexto 5: Gestión de Actas

### Objetivo
Generar, almacenar y recuperar actas digitales (PDFs) firmadas de entregas para auditoría y cumplimiento legal.

### Lenguaje Ubicuo Local
- Acta de entrega
- PDF
- Firma digital anexa
- Número de acta
- QR de trazabilidad
- Archivo de acta

### Entidades Principales
```
┌────────────────────────────────┐
│  Acta (Root)                   │
├────────────────────────────────┤
│ - ID (unique)                  │
│ - Número Acta (vinculado)      │
│ - Contenido PDF (blob)         │
│ - Firma Digital (imagen)       │
│ - QR Código                    │
│ - Fecha Generación             │
│ - Colaborador + Elementos      │
└────────────────────────────────┘
```

### Agregados
- `Acta` (root, inmutable)

### Responsabilidades
- ✅ Generar PDF acta (tras completar entrega)
- ✅ Almacenar PDF de forma segura
- ✅ Generar QR de validación
- ✅ Permitir descarga de acta
- ✅ Permitir impresión de acta
- ✅ Recuperar acta histórica
- ✅ Validar acta por QR

### No Responsable De
- ❌ Ejecutar entregas (contexto Entregas)
- ❌ Capturar firma (contexto Entregas)

### Interfaces
```
[ENTRADA]
- GenerarActa(entrega)
- DescargarActa(numeroActa)
- ImprimirActa(numeroActa)
- ValidarActa(qrCode)

[SALIDA / Eventos]
- ActaGenerada
- ActaDescargada
```

### Responsable
Sistema automático (generador PDFs)

---

## 📦 Contexto 6: Gestión de Paz y Salvo

### Objetivo
Certificar que colaboradores retirados no adeudan elementos, generando documentos legales.

### Lenguaje Ubicuo Local
- Paz y salvo
- Colaborador retirado
- Adeudos validados (debe ser cero)
- Certificación
- Firma bilateral

### Entidades Principales
```
┌────────────────────────────────┐
│  PazYSalvo (Root)              │
├────────────────────────────────┤
│ - ID (unique)                  │
│ - Colaborador (referencia)     │
│ - Validaciones                 │
│ - Firmas (Admin + Colaborador) │
│ - PDF Generado                 │
│ - Código QR                    │
└────────────────────────────────┘
```

### Agregados
- `PazYSalvo` (root)

### Responsabilidades
- ✅ Validar cero entregas sin devolver
- ✅ Generar certificación
- ✅ Recopilar firmas digitales
- ✅ Generar PDF comprobante
- ✅ Marcar colaborador como liquidado
- ✅ Notificar RRHH / Contabilidad

### No Responsable De
- ❌ Gestionar colaboradores (contexto Colaboradores)
- ❌ Procesar entregas/devoluciones

### Interfaces
```
[ENTRADA]
- GenerarPazYSalvo(colaborador)
- ValidarCeroAdeudos(colaborador)
- CapturarFirmaAdmin(pazYSalvo, firma)
- CapturarFirmaColaborador(pazYSalvo, firma)
- Completar(pazYSalvo)

[SALIDA / Eventos]
- PazYSalvoGenerado
- PazYSalvoFirmado
- ColaboradorLiquidado
```

### Responsable
Administrador del Sistema / RRHH

---

## 📦 Contexto 7: Gestión de Reportes

### Objetivo
Generar reportes operativos y gerenciales para análisis y toma de decisiones.

### Lenguaje Ubicuo Local
- Reporte
- Período de reporte
- Filtros (colaborador, proyecto, bodega, tipo elemento)
- Exportación (Excel)
- KPIs
- Gráficos

### Responsabilidades
- ✅ Reportes de entregas por período
- ✅ Reportes de devoluciones
- ✅ Reportes de stock
- ✅ Reportes de elementos más entregados
- ✅ Exportación a Excel
- ✅ Consultas ad-hoc
- ✅ Dashboard con KPIs

### No Responsable De
- ❌ Generar datos (otros contextos)
- ❌ Modificar entregas/devoluciones

### Interfaces
```
[ENTRADA - READ ONLY]
- ObtenerReporteEntregas(filtros)
- ObtenerReporteDevoluciones(filtros)
- ObtenerReporteStock(filtros)
- ExportarExcel(reporteID, formato)

[SALIDA / Eventos]
- ReporteGenerado
- ExportacionCompletada
```

### Responsable
Supervisor / Gerente

---

## 📦 Contexto 8: Gestión de Seguridad

### Objetivo
Controlar autenticación, autorización y acceso a funciones del sistema.

### Lenguaje Ubicuo Local
- Usuario
- Rol (Admin, Bodeguero, Supervisor, Viewer)
- Permisos
- Autenticación (JWT)
- Sesión

### Responsabilidades
- ✅ Autenticar usuarios (email/password)
- ✅ Gestionar tokens JWT
- ✅ Asignar roles a usuarios
- ✅ Validar permisos por acción
- ✅ Controlar acceso a funciones
- ✅ Suspender/reactivar acceso

### No Responsable De
- ❌ Autenticación externa (AD/SSO - será integración futura)

### Interfaces
```
[ENTRADA]
- Autenticar(email, password)
- CrearUsuario(email, rol)
- CambiarRol(usuario, nuevoRol)
- SuspenderAcceso(usuario)

[SALIDA / Eventos]
- UsuarioAutenticado
- UsuarioCreado
- PermisoVerificado
```

### Responsable
Administrador del Sistema

---

## 📦 Contexto 9: Gestión de Auditoría

### Objetivo
Mantener log completo de todos los eventos/cambios del sistema para cumplimiento normativo.

### Lenguaje Ubicuo Local
- Evento de auditoría
- Movimiento de inventario
- Cambio de datos
- Usuario responsable
- Timestamp

### Responsabilidades
- ✅ Registrar todos los movimientos
- ✅ Mantener trail de auditoría
- ✅ NO permitir eliminación de registros
- ✅ Generar reportes de auditoría
- ✅ Consultar historial completo

### Interfaces
```
[ENTRADA - APPEND ONLY]
- RegistrarEvento(tipo, usuario, detalles)

[SALIDA]
- ObtenerHistorial(filtros)
- GenerarReporteAuditoria(período)
```

---

## 🗺️ Mapa de Contextos Delimitados

```
┌────────────────────────────────────────────────┐
│                 INSTELEC Dotación & EPP        │
├────────────────────────────────────────────────┤
│                                                │
│  ┌──────────────────┐  ┌──────────────────┐  │
│  │  Colaboradores   │  │   Inventario     │  │
│  │  - CRUD Colab    │  │  - Elementos     │  │
│  │  - Estados       │  │  - Bodegas       │  │
│  │  - Paz y Salvo   │  │  - Stock         │  │
│  └────────┬─────────┘  └────────┬─────────┘  │
│           │                     │             │
│           └─────────┬───────────┘             │
│                     │                        │
│            ┌────────▼────────┐               │
│            │   Entregas      │               │
│            │  - Crear entry  │               │
│            │  - Validar stock│               │
│            │  - Completar    │               │
│            └────────┬────────┘               │
│                     │                        │
│        ┌────────────┼────────────┐           │
│        │            │            │           │
│   ┌────▼───┐  ┌────▼────┐  ┌───▼──┐        │
│   │ Actas  │  │Devoluc. │  │Paz Y │        │
│   │ - Gen  │  │- Regist │  │Salvo │        │
│   │- Firma │  │- Reconcil   │- Gen │       │
│   └────────┘  └────┬───┘  └──┬────┘        │
│                    │         │             │
│                    └────┬────┘             │
│                         │                 │
│        ┌────────────────┼────────────┐    │
│        │                │            │    │
│   ┌────▼────┐    ┌──────▼──┐  ┌────▼──┐  │
│   │Reportes │    │Seguridad│  │Auditoría│ │
│   │ - Generar   │- Auth   │  │- Log    │  │
│   │- Export │    │- Roles  │  │- Trail  │  │
│   └─────────┘    └────────┘  └────────┘  │
│                                           │
└────────────────────────────────────────────┘
```

---

## 🔗 Referencias Cruzadas

- [Glosario del Dominio](01_Glosario_del_Dominio.md)
- [Mapa de Contextos](05_Mapa_de_Contextos.md)
- [Reglas de Negocio](06_Reglas_de_Negocio.md)

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0  
**Estado:** 🟡 En Revisión
