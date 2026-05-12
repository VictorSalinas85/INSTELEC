# Modelo Conceptual: INSTELEC Dotación & EPP

## 🎯 Propósito

Diagrama entidad-relación conceptual (sin SQL, visión de negocio).

---

## 📊 Diagrama Entidad-Relación Conceptual

```
┌────────────────────────────────────────────────────────────────┐
│                      USUARIOS & SEGURIDAD                      │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│   USUARIO (1)                    PERFIL (1,N)                 │
│   ├─ ID                          ├─ ID                        │
│   ├─ Email (UNIQUE)              ├─ Nombre (Admin, Bodeguero) │
│   ├─ Contraseña (Hash)           └─ Permisos (Array)          │
│   ├─ Nombre                                                    │
│   └─ Estado (ACTIVO, SUSPENDIDO) │                           │
│        └─────────────────────────┘                           │
│                                                                │
└────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│              ESTRUCTURA ORGANIZACIONAL                         │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│ COLABORADOR (1) ─── CARGO (1,N) ─── ÁREA (1,N)              │
│ ├─ ID                ├─ ID          ├─ ID                     │
│ ├─ Cédula            ├─ Nombre      ├─ Nombre                 │
│ ├─ Nombre            └─ Descripción └─ Jefe                   │
│ ├─ Email                                                      │
│ ├─ Talla             PROYECTO (1,N)                          │
│ ├─ Cargo FK          ├─ ID                                    │
│ ├─ Área FK           ├─ Nombre                                │
│ ├─ Proyecto FK       ├─ Descripción                           │
│ ├─ Centro Costo FK   └─ Presupuesto                           │
│ └─ Estado (ACTIVO,RETIRADO)                                   │
│                      CENTRO_COSTO (1,N)                       │
│                      ├─ ID                                    │
│                      ├─ Código                                │
│                      ├─ Descripción                           │
│                      └─ Presupuesto                           │
│                                                                │
└────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│                 GESTIÓN DE INVENTARIO                         │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│ BODEGA (1,N) ──────────┐                                      │
│ ├─ ID                  │                                      │
│ ├─ Nombre              │                                      │
│ ├─ Ubicación           │                                      │
│ ├─ Responsable         │                                      │
│ ├─ Estado              │  INVENTARIO (N,M)                    │
│ └─ Teléfono            │  ├─ Bodega FK                        │
│                        └──├─ Elemento FK                      │
│                           ├─ Stock Disponible                 │
│ ELEMENTO (1,N)            ├─ Stock Retirado                   │
│ ├─ ID                      ├─ Stock Mínimo                    │
│ ├─ Código (UNIQUE)         ├─ Stock Máximo                    │
│ ├─ Descripción             ├─ Última Actualización            │
│ ├─ Categoría FK            └─ Alertas Activas                 │
│ ├─ Precio                                                     │
│ ├─ Unidad medida       CATEGORÍA (1,N)                        │
│ ├─ Tamaños (Array)     ├─ ID                                  │
│ └─ Estado              ├─ Nombre                              │
│                        └─ Descripción                         │
│                                                                │
└────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│              PROCESOS DE ENTREGA-DEVOLUCIÓN                   │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│ ENTREGA (1,N)                   ENTREGA_DETALLE (1,N)         │
│ ├─ ID                           ├─ Entrega FK                 │
│ ├─ Número (UNIQUE)              ├─ Elemento FK                │
│ ├─ Colaborador FK               ├─ Cantidad                   │
│ ├─ Bodega FK                    ├─ Talla                      │
│ ├─ Bodeguero FK                 ├─ Precio Unitario            │
│ ├─ Fecha Creación               └─ Total                      │
│ ├─ Fecha Entrega                                              │
│ ├─ Estado (PENDIENTE, COMPLETADA)  ENTREGA_FIRMA (1,1)       │
│ ├─ Valor Total                  ├─ Entrega FK                │
│ └─ Observaciones                ├─ Imagen PNG (BLOB)         │
│                                 ├─ Timestamp                  │
│ ACTA (1,1)                      └─ Hash Integridad            │
│ ├─ ID                                                         │
│ ├─ Entrega FK                   DEVOLUCIÓN (1,N)              │
│ ├─ Número (UNIQUE)              ├─ ID                        │
│ ├─ PDF (BLOB)                   ├─ Número (UNIQUE)           │
│ ├─ Ruta Archivo                 ├─ Entrega FK                │
│ ├─ Timestamp Generación         ├─ Colaborador FK            │
│ ├─ Hash Integridad              ├─ Bodeguero FK              │
│ └─ Estado                       ├─ Fecha Registro            │
│                                 ├─ Estado (REGISTRADA, RECONC.)
│                                 └─ Motivo                    │
│                                                                │
│                                 DEVOLUCIÓN_DETALLE (1,N)      │
│                                 ├─ Devolución FK             │
│                                 ├─ Elemento FK               │
│                                 ├─ Cantidad                  │
│                                 ├─ Condición (ÍNTEGRO, DAÑADO)
│                                 ├─ Foto (BLOB - opcional)    │
│                                 └─ Motivo                    │
│                                                                │
└────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│                  GESTIÓN DE MOVIMIENTOS                       │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│ MOVIMIENTOS_INVENTARIO (append-only)                          │
│ ├─ ID                                                         │
│ ├─ Tipo (SALIDA_ENTREGA, ENTRADA_DEVOLUCIÓN, ENTRADA_COMPRA) │
│ ├─ Elemento FK                                                │
│ ├─ Bodega FK                                                  │
│ ├─ Cantidad (±)                                               │
│ ├─ Referencia_Tipo (entrega, devolución, compra)             │
│ ├─ Referencia_ID FK                                           │
│ ├─ Usuario FK                                                 │
│ ├─ Timestamp                                                  │
│ └─ Observaciones                                              │
│                                                                │
└────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│                   PAZ Y SALVO (DESVINCULACIÓN)                │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│ PAZ_Y_SALVO (1,1)                                             │
│ ├─ ID                                                         │
│ ├─ Colaborador FK                                             │
│ ├─ Admin FK                                                   │
│ ├─ Fecha Generación                                           │
│ ├─ PDF (BLOB)                                                 │
│ ├─ Ruta Archivo                                               │
│ ├─ Firmado Admin (bool)                                       │
│ ├─ Firmado Colaborador (bool)                                 │
│ └─ Estado (EN_PROCESO, FINALIZADO, RECHAZADO)               │
│                                                                │
│ PAZ_Y_SALVO_FIRMA (1,N)                                       │
│ ├─ ID                                                         │
│ ├─ Paz y Salvo FK                                             │
│ ├─ Tipo Firma (ADMIN, COLABORADOR)                           │
│ ├─ Imagen PNG (BLOB)                                          │
│ └─ Timestamp                                                  │
│                                                                │
└────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│                    AUDITORÍA (INMUTABLE)                      │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│ AUDITORIA_EVENTOS (append-only, NO delete)                    │
│ ├─ ID (UUID)                                                  │
│ ├─ Usuario FK                                                 │
│ ├─ Evento_Tipo (CREAR, MODIFICAR, ELIMINAR, etc.)            │
│ ├─ Entidad (usuario, colaborador, entrega, etc.)             │
│ ├─ Entidad_ID                                                 │
│ ├─ Cambios_JSON (antes → después)                            │
│ ├─ IP Address                                                │
│ ├─ Timestamp                                                  │
│ └─ Estado (EXITOSO, ERROR)                                    │
│                                                                │
└────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│                      ALERTAS & REPORTES                       │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│ ALERTAS_STOCK (1,N)            REPORTES (1,N)               │
│ ├─ ID                          ├─ ID                        │
│ ├─ Elemento FK                 ├─ Nombre                    │
│ ├─ Bodega FK                   ├─ Descripción               │
│ ├─ Stock Actual                ├─ SQL Query                 │
│ ├─ Stock Mínimo                ├─ Parámetros Filtro         │
│ ├─ Fecha Creación              ├─ Tipo (ENTREGAS, DEVOLUC.) │
│ ├─ Estado (ACTIVA, RESUELTA)   └─ Frecuencia                │
│ └─ Notificación Enviada                                      │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

---

## 📋 Agregados DDD (Desde Modelo Conceptual)

### Agregado 1: Entrega
- Root: Entrega
- Compuesto: EntregaDetalle, EntregaFirma, Acta
- Invariante: stock >= cantidad

### Agregado 2: Devolución
- Root: Devolución
- Compuesto: DevoluciónDetalle
- Invariante: no devuelve más de lo recibido

### Agregado 3: Colaborador
- Root: Colaborador
- Compuesto: Contacto, Ubicación
- Invariante: estado ACTIVO o RETIRADO

### Agregado 4: Paz y Salvo
- Root: PazYSalvo
- Compuesto: Firmas
- Invariante: debe tener adeudos = 0

---

## 🎯 Relaciones Principales

| Relación | Tipo | Obligatoria |
|---|---|---|
| Entrega → Colaborador | N:1 | Sí |
| Entrega → Bodega | N:1 | Sí |
| EntregaDetalle → Elemento | N:1 | Sí |
| Devolución → Entrega | N:1 | Sí |
| PazYSalvo → Colaborador | 1:1 | Sí |
| Movimiento → Elemento | N:1 | Sí |

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
