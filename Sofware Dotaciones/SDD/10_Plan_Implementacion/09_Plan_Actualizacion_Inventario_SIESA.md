# Plan Implementación: Actualización de Inventario desde SIESA

## 🎯 Alcance de la Integración

### Tipos de Inventario a Sincronizar (MVP v1)

**Fase 1 - Prioridad Máxima: INVDOPROTE**
- Equipos de Protección Personal (EPP)
- Artículos Seguridad y Salud en el Trabajo (SST)
- **Justificación:** Impacto directo en seguridad laboral
- **Timeline:** Semana 4 (post Sprint 3)
- **Criticidad:** MÁXIMA - entregas sin EPP = incidente regulatorio

**Fase 2 - Prioridad Alta: INVDOTYPP**
- Dotación personal (uniformes, camisetas, pantalones, abrigos)
- Accesorios de vestuario (corbatas, bufandas)
- **Justificación:** Rotación anual predecible, impacto RH
- **Timeline:** Semana 4 (paralelo a INVDOPROTE o semana 5)
- **Criticidad:** ALTA - Entregas anual comprometida si no disponible

**Fases Futuras (Post-MVP):**
- INVEQUIPOS: Herramientas y equipos
- INVMATERIALES: Materiales de consumo
- INVMEDICAMENTOS: Medicamentos para botiquín

---

## 📅 Cronograma Integración Inventario SIESA

### Fase 1: Preparación (Fin S3)

**Tareas:**

| Tarea | Responsable | Duración | Entregable |
|---|---|---|---|
| Obtener grilla Excel ejemplo SIESA | Admin SIESA | 1 día | Archivo exportado real (1000-5000 registros) |
| Analizar estructura 12 columnas | Senior Dev + DBA | 1 día | Documento mapeo detallado |
| Crear base de datos tablas | DBA | 1 día | DDL ejecutado en MySQL |
| Setup entorno testing | DevOps | 1 día | Docker compose configurado |
| Validar formato monetario SIESA | PM + Finance | 0.5 día | Decisión sobre normalización |

**Duración:** 4-5 días

---

### Fase 2: Backend Development (Semana 4.1 - primeros 3 días)

#### 2.1 Repositorios de Datos (12 horas)
```
Archivos a crear:
├── inventorySiesaRepository.js (queryByRef, queryByBodega)
├── siesaInventoryImportationRepository.js (new)
├── siesaInventoryStagingRepository.js (new)
├── siesaInventoryErrorRepository.js (new)
└── dimensionRepository.js (centrosOp, bodegas, tiposInv)

Métodos:
- insertStaging()
- upsertInventory()
- inactivateReferences()
- getImportLog()
- logErrors()
```

**Testing:** 8 horas → 85%+ coverage

#### 2.2 Servicio Principal (24 horas)

```
InventorySiesaImportService

Métodos (9):
├── validateFileStructure()            [2h]
├── normalizeColumnNames()             [1h]
├── normalizeMonetaryValues()          [2h]
├── loadToStaging()                    [3h]
├── validateRows()                     [4h]
├── inactivateRemovedReferences()      [3h]
├── upsertInventory()                  [5h]
├── detectSignificantChanges()         [2h]
├── registerImportLog()                [2h]

Tests unitarios (14h):
├── Validación estructura              [2h]
├── Normalización (column names + valores monetarios) [2h]
├── Staging load & performance         [2h]
├── Validación rows + edge cases       [3h]
├── Inactivación de referencias        [2h]
├── Upsert lógica (insert/update)      [2h]
├── Detectar cambios significativos    [1h]

Total: 24h dev + 14h test = 38 horas
```

#### 2.3 Controlador & Rutas API (10 horas)

```
siesaInventoryImportController.js

Endpoints:
├── POST /api/v1/siesa/import-inventario
│   ├─ Validar auth + RBAC
│   ├─ Parsear FormData + parámetros (C.O., bodega, tipo)
│   ├─ Llamar service.executeSynchronization()
│   └─ Retorna: InventorySyncSummary + 202 Accepted
│
├── GET /api/v1/siesa/inventario-status/:syncId
│   └─ Retorna: Estado actual + progreso
│
├── GET /api/v1/siesa/inventario-errores/:syncId
│   └─ Retorna: Detalles de errores
│
└── GET /api/v1/siesa-inventario/validar-stock
    ├─ Query params: referencia, bodega, cantidad_requerida
    └─ Retorna: { disponible: bool, cantidad_disponible: number }

Middlewares:
├── validateInventoryAccess (RBAC)
├── validateFormFile
└── errorHandler

Tests (6h):
├── Autenticación requerida [1h]
├── Autorización [1h]
├── Upload file [1h]
├── Query stock [1h]
├── Respuesta exitosa [1h]
├── Error handling [1h]

Total: 10h dev + 6h test = 16 horas
```

#### 2.4 Eventos de Dominio (4 horas)

```
Eventos a emitir:
├── InventarioSincronizadoEvent (siempre)
├── ReferenciasInactivadasEvent (si hay inactivadas)
├── StockBajoAlertaEvent (si hay referencias críticas)
├── ReferenciasNuevasEvent (si hay nuevas)

Consumidores:
├── EntregaService: Recarga validación stock
├── ReportesService: Actualiza dashboard
├── AlertasService: Notifica cambios críticos

Total: 4 horas
```

#### 2.5 Configuración (3 horas)

```
├── Prisma schema (modelos nuevos)
├── Migrations BD
├── .env variables (max file size, batch size, retención)
├── Seed data dimensiones (si needed)

Total: 3 horas
```

**Subtotal Fase 2 Backend: 61 horas (7.5 días)**

---

### Fase 3: Frontend Development (Semana 4.1 - últimas 1.5 días)

**Pantalla Admin: Actualizar Inventario SIESA (14 horas)**

```
Componentes:
├── ActualizarInventarioPage.jsx       [7h]
│   ├─ Selectors: Centro Op, Bodega, Tipo Inventario
│   ├─ Área drag-drop file upload
│   ├─ Campo observaciones
│   ├─ Botón "Actualizar Inventario"
│   ├─ Progress bar durante upload
│   └─ Resultados (resumen)
│
├── InventorySyncSummary.jsx (componente) [4h]
│   ├─ Cards: Nuevas, Actualizadas, Inactivadas, Errores
│   ├─ Estados: COMPLETADA, CON_ADVERTENCIAS, FALLIDA
│   ├─ Cambios significativos (stock bajo, variaciones)
│   ├─ Botón "Ver Detalles Errores"
│   └─ Botón "Descargar Log"
│
└─ InventoryErrorsModal.jsx              [3h]
    ├─ Tabla detalle de errores
    ├─ Filtro por código error
    └─ Exportar a CSV
```

**API Integration (4 horas)**
```javascript
// En servicio/siesaInventoryAPI.js
├── uploadExcelInventario(file, centroOp, bodega, tipoInv, observaciones)
├── getInventorySyncStatus(syncId)
├── getInventorySyncErrors(syncId)
└── validateStock(referencia, bodega, cantidadRequerida)
```

**Testing Frontend (2 horas)**

**Subtotal Fase 3 Frontend: 20 horas (2.5 días)**

---

### Fase 4: Testing Integral (Semana 4.2 - 2 días)

#### 4.1 Integración End-to-End (8 horas)

```
Escenarios E2E:

├── Happy Path: Sincronización 100% exitosa
│   ├─ Upload Excel (5000 registros)
│   ├─ Validación estructura
│   ├─ Carga a staging
│   ├─ Validación filas
│   ├─ Upsert a BD
│   ├─ Inactivación referencias removidas
│   ├─ Auditoría registrada
│   └─ Resumen correcto
│
├── Parcial: Algunos registros con error
│   ├─ Upload Excel (5000 con 50 errores)
│   ├─ Procesa válidos (4950)
│   ├─ Registra errores (50)
│   ├─ Estado: COMPLETADA_CON_ADVERTENCIAS
│   └─ Usuario puede ver detalles
│
├── Inactivación de Referencias
│   ├─ BD tiene 100 referencias activas
│   ├─ Excel nuevo tiene 90 (10 omitidas)
│   ├─ Sistema marca 10 como inactivas
│   ├─ Evento emitido: ReferenciasInactivadasEvent
│   └─ Auditoría registra
│
├── Stock Crítico
│   ├─ Excel contiene referencias con cantidad < 10
│   ├─ Sistema detecta y emite: StockBajoAlertaEvent
│   └─ Admin notificado
│
└─ Cambios Significativos
    ├─ Cantidad_disponible cambió 50%+
    ├─ Sistema registra en auditoría
    └─ Evento emitido: CambiosSignificativosEvent
```

#### 4.2 Performance Testing (4 horas)

```
├── Scenario: 5000 registros normales
│   ├─ Execution time: Medir (target < 30s)
│   ├─ Memory usage: Validar
│   └─ DB connection pool: No agotamiento
│
├── Scenario: Upsert mixto (4000 update, 1000 insert)
│   ├─ Transacción atomicity validada
│   ├─ Locks no prolongados
│   └─ Concurrent requests manejo
│
└─ Scenario: Valores monetarios (conversión)
    ├─ 5000 valores en formato colombiano
    ├─ Conversión exacta a DECIMAL
    └─ Precision de 4 decimales
```

#### 4.3 Seguridad Testing (4 horas)

```
├── Authorization bypass
│   ├─ Intenta importar sin ADMIN → 403
│   ├─ Intenta con BODEGUERO → 403
│   └─ Solo ADMIN/GESTOR_INV → 200
│
├── Validación Entrada
│   ├─ Archivo > 50 MB → 413
│   ├─ Centro Op inválido → 400
│   ├─ Bodega vacía → 400
│   └─ Solo .xlsx aceptado
│
├── Integridad Datos
│   ├─ cantidad_disponible > existencia → rechaza
│   ├─ Referencia nula → rechaza
│   ├─ Costos negativos → rechaza
│   └─ Datos inválidos registrados en errores

└─ Preservación Referencia
    ├─ "00234" permanece como "00234"
    ├─ No se convierte a INT
    └─ Búsqueda case-sensitive exacta
```

#### 4.4 Regression Testing (2 horas)

```
✅ Entregas aún validan contra stock
✅ Búsqueda inventario funciona
✅ Dashboard KPIs intactos
✅ Reportes correctos
✅ Auditoría general registro
```

**Subtotal Fase 4 Testing: 18 horas (2.5 días)**

---

### Fase 5: Deployment & Staging (Semana 4.2 - última 1 día)

| Tarea | Duración | Entregable |
|---|---|---|
| Deploy a staging | 2h | Endpoints disponibles |
| Smoke tests | 2h | Tests exitosos |
| Load test staging (5000 registros) | 2h | Reporte performance |
| Security scan | 1h | Reporte vulnerabilidades |
| Documentación API | 1h | OpenAPI spec |
| Runbook deployment | 1h | Procedimiento rollout |

**Subtotal Fase 5: 9 horas (1 día)**

---

## 📊 Estimación Total

| Fase | Tarea | Horas | Días |
|---|---|---|---|
| **1. Preparación** | Setup, Excel ejemplo, análisis | 20 | 2.5 |
| **2. Backend** | Servicios, repos, controller | 61 | 7.5 |
| **3. Frontend** | Pantalla admin, API integration | 20 | 2.5 |
| **4. Testing** | E2E, performance, security | 18 | 2.5 |
| **5. Deployment** | Staging, smoke, runbook | 9 | 1 |
| **Buffer (20%)** | Contingencia | 25.6 | 3.2 |
| **TOTAL** | | **153.6 horas** | **19 días** |

**Equipo Recomendado:**
- 2 desarrolladores (backend + frontend)
- 1 QA engineer (testing)
- 1 DevOps (deployment)

**Timeline:** Semana 4 (5 días de trabajo de equipo)

---

## 🚀 Post-Deployment

### Primeras 2 Semanas (Monitoreo)

**Diariamente (antes de entregas):**
- Sincronizar inventario desde SIESA
- Revisar errores y cambios significativos
- Validar entregas usan stock correcto

**Weekly (viernes):**
- Reporte de stock crítico
- Revisión de cambios significativos
- Performance metrics

---

## 📋 Riesgos Identificados

| Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| **Formato Excel cambia SIESA** | MEDIA | ALTO | Validar estructura, alertar cambio |
| **Inconsistencia cantidad > existencia** | BAJA | MUY ALTO | CHECK constraint + validación |
| **Performance < esperada** | BAJA | MEDIO | Load testing anticipado |
| **Ceros iniciales perdidos** | BAJA | ALTO | VARCHAR en BD, test case |
| **Valores monetarios mal normalizados** | BAJA | MEDIO | Auditoría conversiones, tests |
| **Referencias críticas inactivadas** | BAJA | ALTO | Validación manual, alertas |

---

## ✅ Criterios de Aceptación

**Fase 1:** ✅ Excel ejemplo obtenido, tablas BD creadas, mapeo documentado

**Fase 2:** ✅ Backend 85%+ coverage, endpoints testeados, eventos emitidos

**Fase 3:** ✅ Frontend pantalla funcional, upload works, resumen displays

**Fase 4:** ✅ E2E scenarios PASSED, performance < 30s, 0 vulnerabilidades críticas

**Fase 5:** ✅ Staging deployment exitoso, runbook documentado, on-call setup

---

**Documento:** Plan Actualización Inventario SIESA  
**Versión:** 1.0  
**Última actualización:** 2026-04-27  
**Estado:** 🟢 Completo
