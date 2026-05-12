# Mapa de Contextos: INSTELEC Dotación & EPP

## 🗺️ Visión General

Este documento proporciona una **representación visual y narrativa** de cómo los Bounded Contexts se relacionan, comunican y coordinan entre sí.

---

## 📊 Diagrama de Contextos y Dependencias

```
╔════════════════════════════════════════════════════════════════════════════╗
║           INSTELEC DOTACIÓN & EPP - MAPA DE CONTEXTOS COMPLETO            ║
╚════════════════════════════════════════════════════════════════════════════╝

┌─────────────────────────────────────────────────────────────────────────────┐
│                    [CORE: GESTIÓN DE ENTREGAS]                             │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                        CONTEXTO: ENTREGAS                            │  │
│  │ ┌───────────────────────────────────────────────────────────────┐  │  │
│  │ │ Agregado: Entrega                                            │  │  │
│  │ │ - Crear entrega                                              │  │  │
│  │ │ - Validar disponibilidad (→ Inventario)                     │  │  │
│  │ │ - Agregar elementos                                          │  │  │
│  │ │ - Capturar firma (→ Actas)                                  │  │  │
│  │ │ - Completar entrega (atómico)                               │  │  │
│  │ │                                                              │  │  │
│  │ │ Eventos Emitidos:                                           │  │  │
│  │ │ • EntregaCompletada (→ Inventario, Auditoría)             │  │  │
│  │ │ • EntregaAnulada (→ Auditoría)                            │  │  │
│  │ └───────────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────┐
│ [LEFT: COLABORADORES]            │
│                                  │
│ Contexto: Gestión Colaboradores  │
│ - Crear/Editar colaboradores     │
│ - Gestionar estado (A/I/R)       │
│ - Registrar talla                │
│ - Generar paz y salvo            │
│                                  │
│ Eventos Emitidos:                │
│ • ColaboradorCreado              │
│ • ColaboradorRetirado            │
│ • TallaModificada                │
└──────────────────────────────────┘
              │
              ├─────────(referencia)────────┐
              │                             │
              ▼                             ▼
    ┌────────────────────────┐    [ENTREGAS]
    │ Validaciones:          │    (ver arriba)
    │ - Email único          │
    │ - Cédula inmutable     │    ↓ lee datos de
    │ - No puede retirase    │
    │   sin Paz y Salvo      │    ┌─────────────────────┐
    │ - Talla requerida      │    │ VALIDACIONES:       │
    │ - Estado Activo para   │    │ • Colab Activo      │
    │   entregas             │    │ • Colab existe      │
    │ - No duplicar email    │    │ • Talla válida      │
    └────────────────────────┘    └─────────────────────┘


┌──────────────────────────────────┐
│ [RIGHT: INVENTARIO]              │
│                                  │
│ Contexto: Gestión de Inventario  │
│ - CRUD elementos                 │
│ - CRUD bodegas                   │
│ - Consultar stock                │
│ - Validar disponibilidad         │
│ - Registrar movimientos          │
│ - Generar alertas stock mín.     │
│                                  │
│ Eventos Emitidos:                │
│ • StockActualizado               │
│ • AlertaStockMinimo              │
│ • MovimientoRegistrado           │
└──────────────────────────────────┘
              ▲
              │
         ┌────┴─────────────────┐
         │ ESCUCHA EVENTOS DE:  │
         │ • EntregaCompletada  │
         │ • DevolucionReconciliada
         │ • ElementoDescontinuado
         │                      │
    Decrementa stock en Bodega  │
    Registra movimiento         │
    Recalcula alertas           │
    └──────────────────────────┘


┌──────────────────────────────────┐         ┌──────────────────────┐
│ [BOTTOM: DEVOLUCIONES]           │         │ [ACTAS PDF]          │
│                                  │         │                      │
│ Contexto: Gestión Devoluciones   │────────▶│ - GenerarActa()      │
│ - Crear devolución               │         │ - DescargarActa()    │
│ - Registrar condición            │         │ - ImprimirActa()     │
│ - Adjuntar fotos                 │         │ - ValidarQR()        │
│ - Reconciliar                    │         │                      │
│ - Rechazar si incumple           │         │ Eventos:             │
│                                  │         │ • ActaGenerada       │
│ Escucha: EntregaCompletada       │         │ • ActaDescargada     │
│ Referencia: Entrega original     │         └──────────────────────┘
│                                  │
│ Eventos Emitidos:                │
│ • DevolucionRegistrada           │
│ • DevolucionReconciliada         │
│ • ElementoDañadoDetectado        │
└──────────────────────────────────┘
         │
         ▼
    ┌─────────────────────────────────────┐
    │ ESCUCHA: DevolucionReconciliada     │
    │ → Incrementa stock en Inventario    │
    │ → Registra movimiento               │
    │ → Clasifica si dañado/vencido       │
    └─────────────────────────────────────┘


┌──────────────────────────────────┐
│ [PAZ Y SALVO]                    │
│                                  │
│ Contexto: Gestión Paz y Salvo    │
│ - Generar paz y salvo            │
│ - Validar cero adeudos           │
│ - Capturar firmas                │
│ - Exportar certificación         │
│                                  │
│ Consulta: Entregas de colab      │
│ Consulta: Devoluciones de colab  │
│ Validar: Cero diferencias        │
│                                  │
│ Eventos Emitidos:                │
│ • PazYSalvoGenerado              │
│ • ColaboradorLiquidado           │
└──────────────────────────────────┘
         │
         ▼
    ┌─────────────────────────────────────┐
    │ NOTIFICA:                           │
    │ - Contexto Colaboradores            │
    │   (marcar como RETIRADO)            │
    │ - Contexto Auditoría                │
    │   (registrar evento)                │
    │ - Contexto Reportes                 │
    │   (actualizar dashboard)            │
    └─────────────────────────────────────┘


┌──────────────────────────────────┐
│ [REPORTES]                       │
│                                  │
│ Contexto: Gestión de Reportes    │
│ - Reportes de entregas           │
│ - Reportes de devoluciones       │
│ - Reportes de stock              │
│ - Dashboard con KPIs             │
│ - Exportación a Excel            │
│                                  │
│ [READ-ONLY]                      │
│ Consume datos de:                │
│ • Entregas (histórico)           │
│ • Devoluciones (histórico)       │
│ • Inventario (stock actual)      │
│ • Colaboradores (datos)          │
│ • Auditoría (eventos)            │
│                                  │
│ NO genera eventos                │
│ NO modifica nada                 │
│                                  │
│ Usuarios: Supervisor, Gerente    │
└──────────────────────────────────┘


┌──────────────────────────────────┐
│ [SEGURIDAD]                      │
│                                  │
│ Contexto: Gestión de Seguridad   │
│ - Autenticar usuarios (JWT)      │
│ - Gestionar roles                │
│ - Validar permisos               │
│ - Suspender/Reactivar acceso     │
│                                  │
│ VALIDACIONES:                    │
│ • Cada acción requiere JWT       │
│ • JWT valida rol + permisos      │
│ • Excepciones: NO acceso         │
│                                  │
│ Protege: Todos los contextos     │
│ Consumido por: Middleware        │
└──────────────────────────────────┘


┌──────────────────────────────────┐
│ [AUDITORÍA]                      │
│                                  │
│ Contexto: Gestión de Auditoría   │
│ - Registrar eventos              │
│ - Mantener trail (append-only)   │
│ - Generar reportes de auditoría  │
│ - Consultar historial            │
│                                  │
│ ESCUCHA TODOS:                   │
│ • ColaboradorCreado              │
│ • EntregaCompletada              │
│ • DevolucionReconciliada         │
│ • PazYSalvoGenerado              │
│ • UsuarioAutenticado             │
│ • CambioElemento                 │
│ • (todos los eventos importantes)│
│                                  │
│ NO modifica nada más             │
│ APPEND ONLY (nunca borra)        │
└──────────────────────────────────┘
```

---

## 🔄 Flujos Principales de Comunicación

### Flujo 1: Entrega Completa

```
USUARIO inicia Entrega
    ↓
[ENTREGAS] crea entrega
    ├─ Llama: [INVENTARIO].validarDisponibilidad()
    │  Si NO disponible → RECHAZA
    │  Si disponible → Continúa
    │
    ├─ Usuario captura firma
    │
    └─ CompletarEntrega()
        ├─ Emite: EntregaCompletada
        │
        ├─→ [INVENTARIO] escucha
        │   ├─ Decrementa stock
        │   ├─ Registra movimiento
        │   └─ Valida alertas stock mín.
        │
        ├─→ [ACTAS] escucha
        │   ├─ Genera PDF
        │   ├─ Anexa firma
        │   └─ Generar QR
        │
        ├─→ [AUDITORÍA] escucha
        │   └─ Registra evento "EntregaCompletada"
        │
        └─→ [REPORTES]
            └─ Actualiza dashboard en tiempo real
```

### Flujo 2: Devolución y Reconciliación

```
USUARIO inicia Devolución
    ↓
[DEVOLUCIONES] crea devolución
    ├─ Valida referencia a Entrega original
    ├─ Usuario registra condición
    ├─ Adjunta fotos si dañado
    │
    └─ Reconciliar()
        ├─ Emite: DevolucionReconciliada
        │
        ├─→ [INVENTARIO] escucha
        │   ├─ Incrementa stock (si íntegro)
        │   ├─ Genera reportes de dañados
        │   └─ Registra movimiento
        │
        ├─→ [COLABORADORES]
        │   └─ Valida que devolvió su cuota
        │
        ├─→ [AUDITORÍA]
        │   └─ Registra evento
        │
        └─→ [PAZ Y SALVO]
            └─ Revalida si colab. está liquidado
```

### Flujo 3: Paz y Salvo

```
ADMIN inicia Paz y Salvo
    ↓
[PAZ Y SALVO] valida
    ├─ Consulta [ENTREGAS]: entregas del colab.
    ├─ Consulta [DEVOLUCIONES]: devoluciones del colab.
    ├─ Calcula: Entregas - Devoluciones = Adeudos
    │
    └─ SI Adeudos > 0 → RECHAZA
       SI Adeudos = 0 → Genera certificación
           │
           ├─ Captura firmas (Admin + Colab)
           ├─ Genera PDF
           │
           └─ Completar()
               ├─ Emite: PazYSalvoGenerado
               │
               ├─→ [COLABORADORES] escucha
               │   ├─ Marca colaborador como RETIRADO
               │   └─ Bloquea futuras entregas
               │
               ├─→ [AUDITORÍA]
               │   └─ Registra "ColaboradorLiquidado"
               │
               └─→ [REPORTES]
                   └─ Actualiza estado de liquidación
```

---

## 📡 Eventos de Dominio

### Emisores y Suscriptores

| Evento | Emitido Por | Suscriptores | Acción |
|---|---|---|---|
| **EntregaCompletada** | Entregas | Inventario, Actas, Auditoría | Decrementa stock, genera acta |
| **EntregaAnulada** | Entregas | Auditoría | Registra anulación |
| **DevolucionReconciliada** | Devoluciones | Inventario, PazYSalvo, Auditoría | Incrementa stock, valida adeudos |
| **ElementoDañadoDetectado** | Devoluciones | Reportes, Auditoría | Marca elemento como dañado |
| **PazYSalvoGenerado** | PazYSalvo | Colaboradores, Auditoría | Marca retirado, bloquea entregas |
| **ColaboradorCreado** | Colaboradores | Auditoría | Registra creación |
| **ColaboradorRetirado** | Colaboradores | Reportes, Auditoría | Actualiza dashboard |
| **StockActualizado** | Inventario | Reportes, Auditoría | Actualiza KPIs |
| **AlertaStockMinimo** | Inventario | Reportes, Notificaciones | Notifica compras |
| **UsuarioAutenticado** | Seguridad | Auditoría | Registra login |

---

## 🔒 Fronteras de Contextos

### Comunicación Permitida

```
✅ SÍNCRONA (HTTP/REST):
   - [ENTREGAS] → [INVENTARIO]: validarDisponibilidad()
   - [PAZ Y SALVO] → [ENTREGAS]: obtenerEntregasColaborador()
   - [PAZ Y SALVO] → [DEVOLUCIONES]: obtenerDevolucionesColaborador()
   - [REPORTES] → Todos: consultas de lectura

✅ ASÍNCRONA (Event Bus / Domain Events):
   - Todos emiten eventos de dominio
   - Auditoría escucha TODO
   - Reportes se actualiza en tiempo real
   - Cambios en cascada se propagan
```

### Comunicación PROHIBIDA

```
❌ NO PERMITIDO:
   - [ENTREGAS] → no modifica directamente [INVENTARIO]
     (usa eventos)
   
   - [DEVOLUCIONES] → no modifica [ENTREGAS] original
     (referencia inmutable)
   
   - [REPORTES] → no modifica nada
     (solo lectura)
   
   - Contextos modifican datos ajenos
     (van por agregados y eventos)
```

---

## 🏗️ Arquitectura de Persistencia

### Mapeo de Contextos → Tablas

```
[COLABORADORES]
├── usuarios
├── colaboradores
├── paz_y_salvo
└── cambios_talla_historia (audit)

[INVENTARIO]
├── elementos
├── bodegas
├── inventario_bodega_elemento
├── movimientos_inventario (append-only)
└── alertas_stock

[ENTREGAS]
├── entregas
├── entrega_detalle
├── entrega_firmas
└── entrega_actas

[DEVOLUCIONES]
├── devoluciones
├── devolucion_detalle
└── devolucion_fotos

[ACTAS]
└── actas_pdf (almacenamiento blob)

[SEGURIDAD]
├── usuarios
├── roles
└── permisos

[AUDITORÍA]
└── auditoria_eventos (append-only)
```

---

## 🔗 Referencias

- [Contextos Delimitados](04_Contextos_Delimitados.md)
- [Reglas de Negocio](06_Reglas_de_Negocio.md)
- [Arquitectura Backend](../06_Backend/01_Arquitectura_Backend.md)

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0  
**Estado:** 🟡 En Revisión
