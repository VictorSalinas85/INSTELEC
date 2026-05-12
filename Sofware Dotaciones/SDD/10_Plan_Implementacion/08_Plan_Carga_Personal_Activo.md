# Plan de Implementación: Carga de Personal Activo desde SIESA

## 🎯 Propósito

Roadmap de desarrollo, testing, deployment e integración de funcionalidad de importación SIESA.

---

## 📅 Cronograma Integración SIESA

**Ubicación en Timeline General:**
```
Sprint 1 (S1.1-1.2)   └─ Infraestructura base
  ↓
Sprint 2 (S2.1-2.2)   └─ MVP v1 core (entregas)
  ↓
⚠️ INTEGRACIÓN SIESA ← [Semana 3.5 - Antes de S3]
  ├─ Backend: Personalización
  ├─ Frontend: Pantalla admin
  ├─ Testing
  └─ Deployment testing
  ↓
Sprint 3 (S3.1-3.2)   └─ Devoluciones, P&S, Auditoría
  ↓
Sprint 4 (S4)         └─ Optimización, Go-Live
```

**Justificación:**
- Después de MVP v1 core (entregas operacional)
- Antes de S3 (necesita colaboradores desde SIESA)
- Semana 3.5 = "integración week" dedicada

---

## 🎯 Fases de Implementación

### Fase 1: Preparación (Fin S2)

**Tareas:**

| Tarea | Responsable | Duración | Entregable |
|---|---|---|---|
| Solicitar acceso SIESA pruebas | PM + Admin SIESA | 1 día | Usuario/pass pruebas |
| Crear archivo Excel de ejemplo | SIESA Admin | 1 día | Archivo exportado reales (10 registros) |
| Revisar mapeo SIESA ↔ BD | Senior Dev + DBA | 1 día | Mapeo documento (22 campos) |
| Crear base de datos tablas | DBA | 0.5 día | DDL ejecutado en MySQL |
| Setup entorno testing | DevOps | 1 día | Docker compose configurado |

**Duración:** 4-5 días de trabajo

---

### Fase 2: Backend Development (S3.1 - primeros 2.5 días)

**Módulos a Construir:**

#### 2.1 Repositorio de Datos (16 horas)
```
Archivos a crear:
├── PersonalSiesaImportService.js (completo)
├── collaboratorRepository.js (extender)
├── siesaImportationRepository.js (nuevo)
├── siesaStagingRepository.js (nuevo)
├── siesaErrorRepository.js (nuevo)
└── dimensionRepository.js (nuevo para cargos, C.O., etc.)

Métodos clave:
- insertStaging(rows)
- updateCollaborator(id, data)
- insertCollaborator(data)
- getImportLog(importationId)
- logErrors(importationId, errors)
```

**Testing:**
- Unit tests repositorios: 8 horas
- Coverage: 85%+

#### 2.2 Servicio Principal (20 horas)
```
PersonalSiesaImportService

Métodos (8):
├── validateFileStructure()      [2h]
├── normalizeColumnNames()       [1h]
├── loadToStaging()              [3h]
├── filterActiveEmployees()      [2h]
├── validateRows()               [4h]
├── upsertEmployees()            [5h]
├── registerImportLog()          [2h]
├── registerRowErrors()          [1h]

Tests unitarios (12h):
├── Validación estructura        [2h]
├── Normalización                [1h]
├── Staging load & performance   [2h]
├── Filtrado activos             [1h]
├── Validación rows + edge cases [3h]
├── Upsert lógica (insert/update) [2h]
├── Manejo de errores            [1h]

Total: 20 horas dev + 12 horas test = 32 horas
```

#### 2.3 Controlador & Rutas API (8 horas)
```
siesaImportController.js

Endpoints:
├── POST /api/v1/siesa/import-personal
│   ├── Validar auth + RBAC
│   ├── Parsear FormData
│   ├── Llamar service.executeImportation()
│   └─ Retorna: ImportationSummary + 202 Accepted
│
├── GET /api/v1/siesa/import-status/:id
│   └─ Retorna: Estado actual + progreso
│
└── GET /api/v1/siesa/import-errors/:id
    └─ Retorna: Detalles de errores

Middlewares:
├── validateImportAccess (RBAC)
├── validateFormFile
└── errorHandler

Tests:
├── Autenticación requerida       [1h]
├── Autorización (ADMIN/GESTOR)   [1h]
├── Upload y parseo Excel         [1.5h]
├── Respuesta exitosa             [0.5h]
├── Error handling                [1h]

Total: 8 horas dev + 4 horas test = 12 horas
```

#### 2.4 Integración con Eventos de Dominio (4 horas)
```
EmitImportationEvent cuando COMPLETADA

Implementar:
├── PersonalImportedEvent (clase)
├── EventEmitter o MessageBroker (según arquitectura)
├── Subscriber en Gestión de Colaboradores (stub)
└─ Tests pub/sub básicos

Total: 4 horas
```

#### 2.5 Configuración y Migrations (4 horas)
```
├── Prisma schema.prisma (si usa Prisma)
│   ├── model Colaborador (extend)
│   ├── model SiesaImportation
│   ├── model SiesaPersonalStaging
│   └─ model SiesaPersonalError
│
├── Seed data (opcional): registros dimensión
│
├── .env variables
│   └─ SIESA_MAX_FILE_SIZE = 10485760
│   └─ SIESA_BATCH_SIZE = 100
│   └─ SIESA_STAGING_RETENTION_DAYS = 30
│
└─ Migrations a aplicar en BD

Total: 4 horas
```

**Subtotal Fase 2 Backend: 52 horas (6.5 días)**

---

### Fase 3: Frontend Development (S3.1 - últimas 1.5 días)

**Pantalla Admin: Importar Personal SIESA (12 horas)**

```
Componentes a crear:
├── ImportarPersonalPage.jsx           [6h]
│   ├── Título y descripción
│   ├─ Área de drag-drop o input file
│   ├─ Campo observaciones
│   ├─ Botón "Importar"
│   ├─ Progress bar durante upload
│   └─ Resultados (tabla de resumen)
│
├── ImportationSummary.jsx (componente) [3h]
│   ├─ Cards: Nuevos, Actualizados, Omitidos, Errores
│   ├─ Estados: COMPLETADA, CON_ADVERTENCIAS, FALLIDA
│   ├─ Botón "Ver Detalles Errores"
│   └─ Botón "Descargar Log"
│
└─ ImportationErrorsModal.jsx           [3h]
    ├─ Tabla detalle de errores
    ├─ Filtro por código error
    └─ Exportar a CSV
```

**API Integration (4 horas)**
```javascript
// En servicio/siesaAPI.js
├── uploadExcelPersonal(file, observaciones)
│   └─ POST /api/v1/siesa/import-personal (FormData)
│
├── getImportStatus(importationId)
│   └─ GET /api/v1/siesa/import-status/:id (polling)
│
└─ getImportErrors(importationId)
    └─ GET /api/v1/siesa/import-errors/:id
```

**Testing Frontend (3 horas)**
```
├── Validación de file upload       [1h]
├── Manejo de respuesta exitosa     [1h]
├── Manejo de errores               [1h]
```

**Subtotal Fase 3 Frontend: 19 horas (2.5 días)**

---

### Fase 4: Testing Integral (S3.2 - 2 días)

#### 4.1 Integración End-to-End (8 horas)
```
Escenarios E2E:

├── Happy Path: Importación exitosa 100%
│   ├─ Upload Excel completo (500 registros)
│   ├─ Validación estructura
│   ├─ Carga a staging
│   ├─ Sincronización a colaboradores
│   ├─ Auditoría registrada
│   └─ Resumen correcto
│
├── Parcial: Algunos registros con error
│   ├─ Upload Excel (500 con 5 errores)
│   ├─ Procesa válidos (495)
│   ├─ Registra errores (5)
│   ├─ Estado: COMPLETADA_CON_ADVERTENCIAS
│   └─ Usuario puede ver detalles
│
├── Falla Crítica: Estructura inválida
│   ├─ Upload archivo corrupto o diferente estructura
│   ├─ Sistema rechaza
│   ├─ Usuario notificado
│   └─ Estado: FALLIDA
│
└─ Duplicados en archivo
    ├─ Upload Excel con código duplicado
    ├─ Procesa última ocurrencia
    ├─ Registra advertencia
    └─ No crea duplicados en BD
```

**Testing Tools:**
- Supertest (API testing)
- Jest (test runner)
- Fixtures de Excel reales

#### 4.2 Performance Testing (4 horas)
```
Objetivo: < 60 segundos para 500 registros

├── Scenario: 500 registros normales
│   ├─ Execution time: Medir
│   ├─ Target: < 60s
│   ├─ Acceptable: < 90s
│   └─ Fail: > 120s
│
├── Scenario: 2000 registros (stress test)
│   ├─ Execution time: Medir
│   ├─ Memory usage: Monitorear
│   └─ DB connection pool: Validar no se agota
│
└─ Scenario: Upsert (update 1000, insert 500)
    ├─ Transacción atomicity
    ├─ No locks prolongados
    └─ Concurrent requests: ¿Maneja 3 simultáneos?
```

#### 4.3 Seguridad Testing (4 horas)
```
├── Authorization bypass
│   ├─ Intenta importar sin ADMIN
│   ├─ Intenta con rol BODEGUERO
│   └─ Sistema rechaza (403)
│
├── File upload attack
│   ├─ Archivo > 10 MB → rechaza
│   ├─ Archivo malware → rechaza
│   ├─ Extensión rar/zip → rechaza
│   └─ Solo .xlsx aceptado
│
├── SQL Injection (si datos vienen sin sanitizar)
│   ├─ Intenta payload SQL en nombre
│   ├─ Sistema escapea/valida
│   └─ Inserta como string literal
│
└─ Sensitive data in logs
    ├─ Revisa logs de importación
    ├─ NDC no aparece (XXX-masked)
    ├─ Nombres no aparecen (XX-masked)
    └─ Solo auditoría tiene datos completos
```

#### 4.4 Regression Testing (2 horas)
```
✅ Entregas no affectadas
✅ Búsqueda colaboradores aún funciona
✅ Dashboard KPIs intactos
✅ Reportes no impactados
✅ Auditoría general aún logging
```

**Subtotal Fase 4 Testing: 18 horas (2.5 días)**

---

### Fase 5: Deployment & Staging (S3.3 - 1 día)

**Tareas:**

| Tarea | Duración | Entregable |
|---|---|---|
| Deploy a staging (similar prod) | 2h | Endpoints disponibles |
| Smoke tests en staging | 2h | Tests exitosos |
| Load test staging (100 usuarios) | 2h | Reporte performance |
| Security scan (OWASP) | 2h | Reporte vulnerabilidades |
| Documentación API (OpenAPI) | 1h | Spec actualizada |
| Rollback plan | 1h | Runbook para rollback |

**Subtotal Fase 5: 10 horas (1.25 días)**

---

## 🚀 Deployment a Producción

### Pre-Producción Checklist

- [ ] Backend tests: 85%+ coverage
- [ ] Frontend tests: 70%+ coverage
- [ ] E2E tests: 10 escenarios, todos PASSED
- [ ] Performance: < 60s para 500 registros
- [ ] Security scan: 0 críticas, < 3 medias
- [ ] Rollback plan documentado
- [ ] On-call engineer identificado
- [ ] Runbook de operación disponible

### Deployment Process

**Timeline:**
```
Lunes pre-deploy: Deploy a staging, test
Viernes: Deploy a producción (baja demanda)
08:00 - Última sincronización datos SIESA
09:00 - Deploy backend + frontend
09:15 - Smoke tests en producción
09:30 - Notificar a admin que está disponible
10:00 - First import de prueba (50 registros)
11:00 - Monitor por 1 hora
```

**Rollback Criteria:**
- > 5 errores en primera importación
- Performance > 120 segundos
- Datos duplicados en colaboradores
- Auditoría no registrando

**Rollback Command:**
```bash
git revert [commit-hash]
npm run migrate:down
npm run deploy
```

---

## 📊 Estimación de Horas

| Fase | Tarea | Horas | Días |
|---|---|---|---|
| **1. Preparación** | Setup, acceso SIESA | 20 | 2.5 |
| **2. Backend** | Servicios, repos, controller | 52 | 6.5 |
| **3. Frontend** | Pantalla admin, API integration | 19 | 2.5 |
| **4. Testing** | E2E, performance, security | 18 | 2.5 |
| **5. Deployment** | Staging, smoke, runbook | 10 | 1.25 |
| **Buffer (20%)** | Contingencia, imprevistos | 23 | 2.75 |
| **TOTAL** | | **142 horas** | **18 días** |

**Esfuerzo Recomendado:**
- 2 desarrolladores (backend + frontend)
- 1 QA engineer (testing)
- 1 DevOps (deployment)

**Timeline Recomendado:** Semana 3.5 (5 días de trabajo de equipo)

---

## 🔄 Post-Deployment

### Primeras 2 Semanas (Monitoreo)

**Daily (08:00 AM):**
- Revisar logs de importación
- Verificar cero errores críticos
- Confirmar auditoría registrando

**Weekly (viernes):**
- Importación manual de prueba (50 registros)
- Revisión de performance
- Feedback de usuarios

### Mejoras Futuras (v2.1+)

- [ ] Automatización RPA login SIESA (si se autoriza)
- [ ] Descarga automática Excel (scheduler)
- [ ] Encriptación de NDC en BD
- [ ] Mobile app para importación (futura)
- [ ] Integración API SIESA (si presupuesto permite)

---

## 📋 Riesgos Identificados

| Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| Formato Excel cambia SIESA | MEDIA | ALTO | Validar estructura cada import, alertar si cambio |
| Performance < esperada | BAJA | MEDIO | Load testing anticipado, batch optimization |
| Duplicados no detectados | BAJA | ALTO | Validación NDC+código SIESA, test cases |
| Datos personales expuestos | MUY BAJA | MUY ALTO | Masking, auditoría, RBAC estricto |
| Usuario olvida descargar Excel | MEDIA | BAJO | UI reminder, auto-delete después 7 días |

---

## ✅ Criterios de Aceptación por Fase

**Fase 1:** ✅ Acceso SIESA confirmado, tablas BD creadas, Excel ejemplo disponible

**Fase 2:** ✅ Backend 85%+ coverage, API endpoints testiados, eventos emitidos

**Fase 3:** ✅ Frontend pantalla funcional, upload file works, resumen displays correctamente

**Fase 4:** ✅ 10 escenarios E2E PASSED, performance < 60s, 0 vulnerabilidades críticas

**Fase 5:** ✅ Staging deployment exitoso, runbook documentado, on-call setup

---

**Documento:** Plan Carga Personal Activo SIESA  
**Versión:** 1.0  
**Última actualización:** 2026-04-27  
**Estado:** 🟢 Completo
