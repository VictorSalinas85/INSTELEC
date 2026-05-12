# Casos de Uso: INSTELEC Dotación & EPP

## 🎯 Propósito

Define los principales casos de uso (use cases) del sistema usando notación UML.

---

## 🔄 Diagrama de Casos de Uso Global

```
┌─────────────────────────────────────────────────────────────┐
│                  SISTEMA DOTACIÓN & EPP                     │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │                  ACTORES EXTERNOS                    │ │
│  │                                                       │ │
│  │  ┌─────────────┐  ┌─────────────┐  ┌────────────┐ │ │
│  │  │ Bodeguero   │  │ Supervisor  │  │   Admin    │ │ │
│  │  └─────────────┘  └─────────────┘  └────────────┘ │ │
│  │                                                       │ │
│  │  ┌──────────────────────────────────────────────┐    │ │
│  │  │         CASOS DE USO PRINCIPALES             │    │ │
│  │  │                                              │    │ │
│  │  │  UC-001: Crear Entrega ◄──────── Bodeguero  │    │ │
│  │  │  UC-002: Capturar Firma                      │    │ │
│  │  │  UC-003: Completar Entrega                   │    │ │
│  │  │  UC-004: Registrar Devolución ◄──Bodeguero  │    │ │
│  │  │  UC-005: Reconciliar Devolución              │    │ │
│  │  │  UC-006: Generar Paz y Salvo ◄──Admin       │    │ │
│  │  │  UC-007: Consultar Reportes ◄──Supervisor   │    │ │
│  │  │  UC-008: Gestionar Usuarios ◄──Admin        │    │ │
│  │  │  UC-009: Consultar Stock                      │    │ │
│  │  │                                              │    │ │
│  │  └──────────────────────────────────────────────┘    │ │
│  │                                                       │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 📋 Casos de Uso Detallados

### UC-001: Crear Entrega

**Actor Primario:** Bodeguero

**Precondiciones:**
- Bodeguero autenticado
- Colaborador está en estado ACTIVO
- Bodega está en estado ACTIVA
- Elemento(s) existen y tienen stock disponible

**Flujo Principal:**
1. Bodeguero accede a "Nueva Entrega"
2. Selecciona bodega (predeterminada: su bodega asignada)
3. Busca y selecciona colaborador
4. Sistema valida: colaborador ACTIVO ✓
5. Bodeguero agrega elemento
6. Sistema valida: disponibilidad de stock ✓
7. Bodeguero especifica cantidad y talla
8. Sistema calcula automáticamente
9. Bodeguero completa adición de elementos
10. Procede a UC-002 (Capturar Firma)

**Flujos Alternativos:**
- FA-001: Colaborador no existe → Error
- FA-002: Colaborador está inactivo → Error
- FA-003: Stock insuficiente → Error
- FA-004: Bodega no activa → Error

**Postcondiciones:**
- Entrega creada en estado PENDIENTE_FIRMA
- Entrada no se ha decrementado (await firma)
- Puede cancelarse sin afectar stock

---

### UC-002: Capturar Firma Digital

**Actor Primario:** Bodeguero o Colaborador

**Precondiciones:**
- Entrega en estado PENDIENTE_FIRMA
- Canvas disponible

**Flujo Principal:**
1. Sistema presenta canvas interactivo
2. Usuario dibuja firma
3. Usuario valida firma (puede limpiar)
4. Usuario confirma firma
5. Sistema almacena imagen PNG
6. Sistema registra timestamp

**Flujos Alternativos:**
- FA-001: Usuario limpia y reinicia

**Postcondiciones:**
- Firma almacenada
- Entrega lista para completar
- Pasa a UC-003

---

### UC-003: Completar Entrega

**Actor Primario:** Sistema (trigger tras firma)

**Precondiciones:**
- Firma digital capturada
- Stock aún disponible (validar nuevamente)

**Flujo Principal (Transacción Atómica):**
1. LOCK: Inventario de elementos
2. VALIDAR: Stock disponible (nuevamente)
3. DECREMENTAR: Stock de bodega
4. REGISTRAR: Movimiento inventario
5. GENERAR: Número de acta secuencial
6. CREAR: PDF acta con firma
7. ALMACENAR: Acta en servidor
8. MARCAR: Entrega como COMPLETADA
9. EMIT: Evento "EntregaCompletada"
10. UNLOCK: Inventario

**Flujos Alternativos:**
- FA-001: Stock cambió entre validación y lock → Rollback total

**Postcondiciones:**
- Stock decrementado en BD
- Acta PDF generada y descargable
- Entrega INMUTABLE
- Movimiento registrado en auditoría
- Bodeguero puede descargar/imprimir acta

---

### UC-004: Registrar Devolución

**Actor Primario:** Bodeguero

**Precondiciones:**
- Entrega original completada
- Colaborador tiene elementos para devolver

**Flujo Principal:**
1. Bodeguero accede a "Nueva Devolución"
2. Busca y selecciona colaborador
3. Sistema carga entregas completadas del colaborador
4. Bodeguero selecciona entrega a devolver
5. Sistema muestra elementos de esa entrega
6. Para cada elemento:
   - Bodeguero especifica cantidad devuelta
   - Bodeguero selecciona condición (Íntegro, Dañado, Vencido)
   - Si DAÑADO: Sistema requiere foto
   - Bodeguero adjunta foto
7. Bodeguero agrega observaciones (opcional)
8. Procede a UC-005

**Flujos Alternativos:**
- FA-001: Cantidad devuelta > cantidad original → Error

**Postcondiciones:**
- Devolución creada en estado REGISTRADA
- Stock NO modificado aún
- Pasa a UC-005 para reconciliación

---

### UC-005: Reconciliar Devolución

**Actor Primario:** Sistema o Bodeguero (manual)

**Precondiciones:**
- Devolución en estado REGISTRADA
- Todas las condiciones especificadas

**Flujo Principal:**
1. Sistema/Bodeguero inicia reconciliación
2. PARA CADA elemento:
   - SI Condición = ÍNTEGRO:
     * Incrementar stock bodega
     * Registrar movimiento ENTRADA
   - SI Condición = DAÑADO:
     * NO incrementar stock
     * Generar reporte dañado
     * Notificar supervisor
   - SI Condición = VENCIDO:
     * Marcar como descarte
     * NO incrementar stock
3. Marcar devolución como RECONCILIADA
4. EMIT: Evento "DevolucionReconciliada"

**Flujos Alternativos:**
- FA-001: Rechazo manual (elemento no cumple) → UC-006 (Rechazar)

**Postcondiciones:**
- Stock actualizado (si aplica)
- Movimientos registrados
- Auditoría completa
- Colaborador puede tener paz y salvo si todo devuelto

---

### UC-006: Generar Paz y Salvo

**Actor Primario:** Administrador

**Precondiciones:**
- Colaborador estado ACTIVO (a retirarse)
- Todas sus entregas tienen devoluciones registradas
- Adeudos = 0

**Flujo Principal:**
1. Admin accede a "Paz y Salvo"
2. Busca colaborador
3. Solicita "Generar Paz y Salvo"
4. Sistema VALIDA:
   - Suma(Entregas) - Suma(Devoluciones) = 0
   - Si NO → Error "Adeudos pendientes"
   - Si SÍ → Continúa
5. Sistema genera documento PDF
6. Presenta para firma de Admin
7. Admin captura firma digital
8. Sistema solicita firma de Colaborador
9. Colaborador captura firma digital
10. Sistema MARCA: Colaborador estado RETIRADO
11. Genera evento "PazYSalvoGenerado"

**Flujos Alternativos:**
- FA-001: Hay adeudos → Error + listado adeudos
- FA-002: Admin rechaza firma → Abortado

**Postcondiciones:**
- Paz y Salvo firmado
- Colaborador RETIRADO
- Futuras entregas bloqueadas
- PDF descargable para RRHH
- Auditoría completa

---

### UC-007: Consultar Reportes

**Actor Primario:** Supervisor

**Precondiciones:**
- Supervisor autenticado
- Datos existen en BD

**Flujo Principal:**
1. Supervisor accede a "Reportes"
2. Selecciona tipo reporte:
   - Entregas
   - Devoluciones
   - Stock
   - Auditoría
3. Especifica período (fecha inicio/fin)
4. Especifica filtros (opcional):
   - Bodega
   - Colaborador
   - Elemento
   - etc.
5. Hace clic "Generar"
6. Sistema ejecuta query con filtros
7. Muestra resultados en tabla
8. Supervisor puede:
   - Exportar a Excel
   - Imprimir
   - Clonar filtros
   - Guardar reporte (favoritos)

**Flujos Alternativos:**
- FA-001: Sin datos en rango → Tabla vacía (sin error)
- FA-002: Query lenta → Indicador de carga

**Postcondiciones:**
- Datos consolidados disponibles
- Excel descargado (si aplica)
- Auditoría registra acceso a reporte

---

### UC-008: Gestionar Usuarios

**Actor Primario:** Administrador

**Precondiciones:**
- Admin autenticado

**Flujo Principal:**

**A) Crear Usuario:**
1. Admin accede a "Usuarios"
2. Hace clic "Nuevo Usuario"
3. Ingresa: Email, Nombre, Rol
4. Sistema valida email único
5. Hace clic "Crear"
6. Sistema genera contraseña temporal
7. Envía email con link para set password
8. Usuario recibe email y crea contraseña

**B) Modificar Rol:**
1. Admin selecciona usuario
2. Hace clic "Editar"
3. Cambia rol de la dropdown
4. Hace clic "Guardar"

**C) Suspender/Reactivar:**
1. Admin selecciona usuario
2. Hace clic "Suspender" o "Activar"
3. Usuario bloqueado/desbloqueado

**Postcondiciones:**
- Usuario creado/modificado
- Cambios en BD
- Auditoría registra acción

---

### UC-009: Consultar Stock

**Actor Primario:** Bodeguero (cualquiera)

**Precondiciones:**
- Usuario autenticado
- BD actualizada

**Flujo Principal:**
1. Usuario accede a "Inventario" o "Stock"
2. Selecciona bodega (opcional, predeterminada: suya)
3. Opción 1: Ver listado completo
   - Sistema muestra tabla: Elemento, Disponible, En Tránsito, Retirado
4. Opción 2: Buscar elemento específico
   - Usuario busca por código o nombre
   - Sistema muestra solo ese elemento
5. Usuario puede:
   - Ver historial de movimientos
   - Ver alertas de stock mínimo
   - Descargar reporte

**Postcondiciones:**
- Stock consultado (sin modificación)
- Auditoría registra acceso

---

## 📊 Matriz de Flujos por Actor

| Caso de Uso | Bodeguero | Supervisor | Admin |
|---|---|---|---|
| UC-001 Crear Entrega | ✅ | - | ✅ |
| UC-002 Capturar Firma | ✅ | - | ✅ |
| UC-003 Completar Entrega | Automático | - | - |
| UC-004 Registrar Devolución | ✅ | - | ✅ |
| UC-005 Reconciliar Devolución | ✅ | - | ✅ |
| UC-006 Generar Paz y Salvo | - | - | ✅ |
| UC-007 Consultar Reportes | 🟡 | ✅ | ✅ |
| UC-008 Gestionar Usuarios | - | - | ✅ |
| UC-009 Consultar Stock | ✅ | ✅ | ✅ |

---

## 🔄 Secuencia de Flujos Principales

### Flujo Completo: Entrega → Devolución → Paz y Salvo

```
┌─────────────────────────────────────────────────────┐
│  SEMANA 1: ENTREGA                                  │
│                                                     │
│  Bodeguero:                                         │
│  UC-001: Crear Entrega                             │
│  UC-002: Capturar Firma                            │
│  UC-003: Completar Entrega (automático)            │
│                                                     │
│  Resultado: ACT-2026-00001 generada                │
└─────────────────────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│  SEMANA 2-3: OPERACIÓN                              │
│                                                     │
│  Empleado usa elementos entregados                 │
│  Stock está "retirado" (no disponible)             │
└─────────────────────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│  SEMANA 4: DEVOLUCIÓN                               │
│                                                     │
│  Bodeguero:                                         │
│  UC-004: Registrar Devolución                      │
│  Especifica condición de elementos                 │
│                                                     │
│  UC-005: Reconciliar Devolución                    │
│  Stock se incrementa (si íntegro)                  │
└─────────────────────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│  RETIRO DEL EMPLEADO: PAZ Y SALVO                   │
│                                                     │
│  Admin:                                             │
│  UC-006: Generar Paz y Salvo                       │
│  Validar cero adeudos                              │
│  Capturar firmas bilaterales                       │
│  Marcar Colaborador como RETIRADO                  │
│                                                     │
│  Resultado: Documentación legal completa           │
└─────────────────────────────────────────────────────┘
```

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0  
**Estado:** 🟡 En Revisión
