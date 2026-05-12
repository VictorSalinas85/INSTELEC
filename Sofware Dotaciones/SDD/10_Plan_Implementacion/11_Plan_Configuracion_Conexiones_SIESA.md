# Plan de Implementación: Configuración de Conexiones SIESA (Fase 3)

## 🎯 Objetivo General

Implementar el módulo administrativo de configuración de conexiones a SIESA, permitiendo gestionar credenciales cifradas, probar conectividad y auditar todas las operaciones de forma segura.

---

# 📅 TIMELINE GENERAL

**Duración Total:** 11 días
**Esfuerzo Total:** 103.5 horas
**Equipo:** 2 devs + 1 QA + 1 DBA + 0.5 DevOps
**Dependencia:** Phase 1 (Inbound) + Phase 2 (Outbound) DEBEN estar 100% completas ✓

```
May 16 - May 27, 2026

FASE 0: PREPARACIÓN (1.5 días)
│  └─ Setup Seguridad: May 16 - May 16.5
│     Horas: 12h
│     Team: 1 Dev Senior + 1 DBA
│
FASE 1: BACKEND + CRIPTO (4 días)
│  └─ Desarrollo: May 17 - May 20
│     Horas: 32h
│     Team: 1 Dev Backend
│
FASE 2: FRONTEND (2 días)
│  └─ Desarrollo: May 21 - May 22
│     Horas: 16h
│     Team: 1 Dev Frontend
│
FASE 3: TESTING (2 días)
│  └─ QA + Security: May 23 - May 24
│     Horas: 16h
│     Team: 1 QA
│
FASE 4: DEPLOYMENT (1.5 días)
│  └─ Deploy: May 25 - May 27
│     Horas: 16h
│     Team: 1 DevOps + 1 DBA
│
└─ CONTINGENCIA: 11.5h (reservadas)
   └─ Ej: Issues de seguridad, bugs críticos
```

---

# 🔧 FASE 0: PREPARACIÓN (1.5 días, 12 horas)

## Actividades

### D1: Setup Seguridad & Database (12 horas)

**Participantes:** 1 DBA + 1 Dev Senior

| Tarea | Duración | Responsable | Deliverable |
|---|---|---|---|
| Generar clave maestra SIESA_MASTER_KEY | 1h | DBA | Clave 256-bit, env var configurada |
| Crear tablas MySQL (DDL) | 2h | DBA | 3 tablas + constraints + triggers |
| Crear índices para performance | 1h | DBA | Índices en estado, tipo, fecha |
| Setup encryption library (crypto) | 1h | Dev | crypto.js/bcryptjs validado |
| Validar AES-256-GCM en NodeJS | 1.5h | Dev | Proof of concept: encrypt/decrypt |
| Setup rate limiting (express-rate-limit) | 1h | Dev | Rate limit: 5 test/min por usuario |
| Configurar logging redactor | 1.5h | Dev | Logger no imprime passwords |
| Documentación quick-start criptografía | 1.5h | Dev | README.md para equipo |
| Setup branch de feature | 0.5h | Dev | Git branch: feature/siesa-connections |

**Entregables Esperados:**
- ✅ Base de datos lista con 3 tablas y triggers
- ✅ Clave maestra generada y segura
- ✅ Librería de cifrado validada
- ✅ Team actualizado en requisitos de seguridad

---

# 💻 FASE 1: BACKEND + CRIPTOGRAFÍA (4 días, 32 horas)

## Sprint 1.1: Core Service & Encryption (2 días, 16h)

### Día 1: Encryption Utils & Validators (8 horas)

**Dev 1 - Encryption Module:**
```typescript
src/modules/siesa/infrastructure/
├─ EncryptionService.ts
│  ├─ encrypt(password): { password_cifrado, iv, tag, salt }
│  ├─ decrypt(encryptedData): string
│  ├─ generateMasterKey(): void
│  └─ validateCipherAlgorithm(): void
│
└─ crypto.utils.ts
   ├─ generateIV(): Buffer
   ├─ generateSalt(): Buffer
   └─ validateKeyLength(): void

Duration: 4h
Tests: Unit tests (encrypt/decrypt round-trip)
```

**Dev 1 - Validators:**
```typescript
src/modules/siesa/application/validators/
├─ ConnectionValidator.ts
│  ├─ validateConnectionName()
│  ├─ validateURL()
│  ├─ validateAmbiente()
│  └─ validateNombreUnique()
│
├─ CredentialValidator.ts
│  ├─ validateUsuario()
│  ├─ validatePassword() // length >= 8, no common
│  ├─ validatePasswordStrength()
│  └─ validatePasswordConfirm()

Duration: 4h
Tests: Unit tests para cada validator
```

**Verification:** All encrypt/decrypt tests pass, validators work

---

### Día 2: Core Service Methods (8 horas)

**Dev 1 - Service Methods (Part 1):**
```typescript
src/modules/siesa/application/services/
└─ SIESAConnectionService.ts
   ├─ createConnection() [2h]
   │  └─ Validar → Cifrar → INSERT conexion + credenciales → Log → Event
   ├─ getConnection() [1.5h]
   │  └─ SELECT (sin password_cifrado)
   ├─ listConnections() [1.5h]
   │  └─ SELECT all (filtered, paged)
   └─ encryptCredential() [1h]
      └─ Utility para cifrar password

Duration: 6h
Tests: Integration tests con mock DB
```

**Dev 1 - Continued:**
```
Continuación:
├─ editConnection() [2h]
│  └─ UPDATE conexion + credenciales (si cambió password)
└─ auditLog() [2h]
   └─ Utility para registrar en siesa_conexiones_logs

Duration: 4h
Tests: Transaction tests (rollback on error)
```

**Verification:** Core methods working, tests passing

---

## Sprint 1.2: SIESA Integration & Events (2 días, 16h)

### Día 3: Test Connection & Events (8 horas)

**Dev 1 - Test Connection:**
```typescript
testConnection() [6h]
├─ Descifrar password (en memoria solamente)
├─ HTTP POST a SIESA
├─ Manejo de respuestas (200, 401, 500, timeout)
├─ UPDATE ultima_conexion, ultimo_resultado
├─ INSERT log con resultado
└─ Limpiar plaintext password

Duration: 6h
Tests: Mock SIESA, timeouts, error handling
```

**Dev 1 - Events:**
```typescript
src/modules/siesa/domain/events/
├─ SIESAConnectionCreatedEvent.ts
├─ SIESAConnectionTestSuccessEvent.ts
├─ SIESAConnectionTestFailedEvent.ts
├─ SIESAConnectionActivatedEvent.ts
└─ SIESAConnectionDeactivatedEvent.ts

Duration: 2h
Tests: Event emission verified
```

**Verification:** Test connection works, events fire correctly

---

### Día 4: Activate/Deactivate & Finalization (8 horas)

**Dev 1 - Remaining Methods:**
```typescript
activateConnection() [3h]
├─ Validar precondiciones
├─ Desactivar otra conexión del mismo tipo
├─ Activar nueva
├─ Transacción ACID
└─ Emitir evento

deactivateConnection() [2h]
├─ Cambiar estado a INACTIVO
├─ Marcar credenciales inactivas
└─ Auditoría

getConnectionHistory() [1.5h]
├─ SELECT siesa_conexiones_logs
├─ Filtrar por acción, resultado
└─ Paginación

Duration: 6.5h
Tests: Transactional integrity tests
```

**Dev 1 - Code Review + Cleanup:**
```
├─ Code quality checks
├─ Linting + formatting
├─ Documentation comments
├─ Remove console.logs
├─ Final security audit
└─ Prepare for PR

Duration: 1.5h
```

**Verification:** All backend complete, security audit OK

---

# 🎨 FASE 2: FRONTEND (2 días, 16 horas)

## Sprint 2.1: UI Components (2 días, 16h)

### Día 5: List & Create Form (8 horas)

**Dev 2 - Components:**
```typescript
src/modules/siesa/components/
├─ SIESAConnectionsList.tsx [3h]
│  ├─ Tabla con listado
│  ├─ Estado visual (badges)
│  ├─ Row actions (Edit, Test, History, Activate/Deactivate)
│  └─ Paginación + filtros
│
├─ CreateConnectionModal.tsx [3h]
│  ├─ Step 1: Seleccionar tipo
│  ├─ Step 2: Formulario según tipo
│  ├─ Step 3: Prueba de conexión
│  └─ Submit → API
│
└─ ConnectionForm.tsx [2h]
   ├─ Inputs reutilizable (URL, usuario, password)
   ├─ Validación on-blur
   ├─ Error messages

Duration: 8h
Tests: Component render, form validation
```

**Verification:** Components render correctly, form validation works

---

### Día 6: Edit & History Views (8 horas)

**Dev 2 - Components:**
```typescript
├─ EditConnectionModal.tsx [4h]
│  ├─ Pre-llenar datos
│  ├─ Password field vacío (nunca mostrar anterior)
│  ├─ Submit con partial update
│  └─ Validar cambios

├─ HistoryModal.tsx [2h]
│  ├─ Tabla con logs (fecha, acción, usuario, resultado)
│  ├─ Filtros (acción, resultado, rango fechas)
│  └─ "Ver detalles" → modal extra

└─ Styling + UX [2h]
   ├─ Tailwind CSS
   ├─ Responsive design
   ├─ Dark mode (si aplica)
   ├─ Accessibility (a11y)

Duration: 8h
Tests: E2E tests (full user flow)
```

**Verification:** UI complete, styled, accessible

---

# 🧪 FASE 3: QA & TESTING (2 días, 16 horas)

## Día 7: Functional Testing (8 horas)

**QA 1 - Test Execution:**
```
Test Cases:
├─ Happy Path: Create → Test → Activate ✓
├─ Validation: Invalid URL, Weak password → Error ✓
├─ SIESA Integration:
│  ├─ Mock OK → Success ✓
│  ├─ Mock 401 → Auth failed ✓
│  ├─ Mock timeout → Reintentable ✓
│  └─ Mock 500 → Error ✓
├─ Security:
│  ├─ Password NEVER returned ✓
│  ├─ Password NEVER in logs ✓
│  ├─ Non-admin cannot create ✓
│  └─ Only admin can activate ✓
├─ Auditoría: Every action logged ✓
└─ Concurrency: Two admins editing (ACID) ✓

Duration: 8h
Entrega: Test report >95% pass
```

**Verification:** All functional tests pass

---

## Día 8: Security & Performance Testing (8 horas)

**QA 1 - Security Tests:**
```
Security:
├─ Encryption: AES-256-GCM verified ✓
├─ Rate limiting: 5 test/min enforced ✓
├─ SQL Injection: Parameterized queries ✓
├─ XSS: HTML escaped ✓
├─ CSRF: Tokens present ✓
├─ Password strength: Min 8 chars, no weak ✓
├─ Clave maestra: Not in code/logs ✓
└─ Credentials never leaked: Log audit ✓

Performance:
├─ Create connection < 500ms ✓
├─ Test connection < 30s (with SIESA) ✓
├─ List connections < 200ms ✓
├─ Load 100 connections < 1s ✓
└─ Edit connection < 300ms ✓

Duration: 8h
Entrega: Security & Performance report
```

**Verification:** All security checks pass, no vulns

---

# 🚀 FASE 4: DEPLOYMENT (1.5 días, 16 horas)

## Día 9: Pre-Deployment & Staging (8 horas)

**DevOps 1 + DBA 1 - Staging Setup:**
```
├─ Deploy code to staging
│  ├─ Git merge, pipeline run
│  └─ Docker image built
│
├─ Database migration (staging)
│  ├─ Run DDL scripts
│  ├─ Create tables, indices, triggers
│  ├─ Seed test data (mock connections)
│  └─ Verify schema integrity
│
├─ Environment setup
│  ├─ SIESA_MASTER_KEY configured
│  ├─ Rate limiting configured
│  ├─ Logging redactor active
│  └─ HTTPS/TLS cert valid
│
└─ Smoke tests (staging)
   ├─ Create connection
   ├─ Test with mock SIESA
   ├─ View history
   └─ Verify logs (no passwords)

Duration: 8h
Entrega: Staging ready, smoke tests pass
```

**Verification:** All staging tests green

---

## Día 9.5-10: Production Deployment (8 horas)

**DevOps 1 + DBA 1 - Production Deploy:**

```
DEPLOY WINDOW: 2am-4am UTC (minimal traffic)

Timeline:
├─ T-60min: Final staging verification
│
├─ T-30min: Communicate maintenance window
│           "Mantenimiento: Nueva pantalla de configuración SIESA"
│
├─ T-0min: BEGIN DEPLOYMENT
│  ├─ [1] Database backup
│  │  └─ mysqldump → S3 + local
│  │
│  ├─ [2] Run DDL migrations
│  │  ├─ CREATE TABLE siesa_conexiones
│  │  ├─ CREATE TABLE siesa_credenciales
│  │  ├─ CREATE TABLE siesa_conexiones_logs
│  │  ├─ CREATE TRIGGER (deactivate cascada)
│  │  └─ CREATE INDICES
│  │
│  ├─ [3] Deploy backend code
│  │  ├─ Docker: Pull new image
│  │  ├─ Docker: Start new container
│  │  └─ Health check: GET /api/health → 200?
│  │
│  ├─ [4] Deploy frontend code
│  │  ├─ S3: Upload new build
│  │  ├─ CloudFront: Invalidate cache
│  │  └─ Verify: Load app, check version
│  │
│  └─ [5] Initialize:
│     ├─ Seed test SIESA connections (para demo)
│     ├─ Generate audit logs iniciales
│     └─ Verify clave maestra accessible
│
├─ T+15min: Smoke tests (production)
│  ├─ Create test connection
│  ├─ Verify DB tables exist
│  ├─ Check logs for errors
│  └─ Verify clave maestra working
│
├─ T+30min: ALL GREEN? → Communicate to users
│           "Pantalla de configuración SIESA está disponible."
│
└─ T+120min: Monitor closely
             └─ Watch error rates, performance metrics
```

**Contingency - ROLLBACK:**
```
IF anything fails:
├─ Restore database from backup
├─ Revert code to previous version
├─ Notify users
└─ Schedule retry for next window
```

**Duration:** 8h
**Entrega:** Production live

---

# 🎯 MILESTONES & GATEKEEPING

| Milestone | Date | Owner | Gate Condition |
|---|---|---|---|
| Preparación: Clave maestra + DB | May 16 | DBA | Encryption validated |
| Backend: Métodos core | May 19 | Dev | Unit tests 80%+ |
| Backend: SIESA integration | May 20 | Dev | Test connection working |
| Frontend: UI completa | May 22 | Dev | E2E tests passing |
| QA: Funcional | May 23 | QA | 95%+ pass rate |
| QA: Seguridad | May 24 | QA | 0 vulns críticas |
| Staging ready | May 25 | DevOps | Smoke tests green |
| **Production Go-Live** | **May 27** | **DevOps** | **All checks passed ✅** |

---

# 👥 EQUIPO Y ASIGNACIÓN

| Rol | Nombre | Horas | Fases | Responsabilidad |
|---|---|---|---|---|
| **Dev Backend 1** | TBD | 60h | 0, 1 | Cifrado, service, SIESA client |
| **Dev Frontend 1** | TBD | 24h | 2 | Componentes React, E2E tests |
| **QA 1** | TBD | 16h | 3 | Funcional + Security testing |
| **DBA 1** | TBD | 12h | 0, 4 | DDL, migrations, backup/restore |
| **DevOps 1** | TBD | 8h | 0, 4 | CI/CD, deployment, monitoring |

**Total:** 120 horas (+ 11.5h contingencia)

---

# 📊 BUDGET & RECURSOS

```
Horas por rol:
├─ Dev Backend (1x): 60h @ $80/h = $4,800
├─ Dev Frontend (1x): 24h @ $70/h = $1,680
├─ QA (1x): 16h @ $60/h = $960
├─ DBA (1x): 12h @ $75/h = $900
└─ DevOps (0.5x): 8h @ $70/h = $560
───────────────────────────────────
Total Budget: $8,900 USD
+ Contingency 15%: $1,335
───────────────────────────────────
TOTAL: $10,235 USD (11 días)
```

---

# ⚠️ RIESGOS & MITIGACIÓN

| Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| **Clave maestra perdida** | Baja | 🔴 CRÍTICO | Backup en HSM, procedimiento recovery |
| **Fallo de cifrado AES** | Muy baja | Alto | Proof of concept antes de dev |
| **Credencial expuesta en logs** | Baja | Crítico | Logger redactor, auditoría de logs |
| **SIESA API no disponible** | Media | Medio | Mock SIESA para testing |
| **Problema de performance** | Baja | Medio | Load testing, índices optimizados |
| **Non-admin accede a credentials** | Baja | Crítico | RBAC validado, tests de autorización |
| **Integración incompleta** | Muy baja | Bajo | Integración temprana (Day 1) |

---

# ✅ CRITERIOS DE ÉXITO

- ✅ Pantalla administrativa funcional y secure
- ✅ Conexiones SIESA cifradas (AES-256-GCM)
- ✅ Pruebas de conexión con auditoría
- ✅ Solo admins pueden crear/editar
- ✅ 100% auditoría (quién, qué, cuándo)
- ✅ Cero exposición de credenciales
- ✅ 95%+ test coverage
- ✅ Zero critical security vulns
- ✅ Performance SLAs met (< 500ms operaciones)
- ✅ Rate limiting activo

---

# 📋 CHECKLIST PRE-DEPLOYMENT

**DBA:**
- [ ] Backup de producción tomado
- [ ] DDL scripts testeados en staging
- [ ] Indices creados y verificados
- [ ] Triggers activos
- [ ] Rollback plan documentado y testeado

**DevOps:**
- [ ] CI/CD pipeline completo
- [ ] Docker images built y pushed
- [ ] Environment vars configuradas (SIESA_MASTER_KEY, etc.)
- [ ] Health checks configurados
- [ ] Logging/monitoring setup

**Backend Team:**
- [ ] Unit tests: >80% coverage
- [ ] Integration tests passing
- [ ] Code review: 0 criticals
- [ ] Security audit completed
- [ ] No hardcoded credentials

**Frontend Team:**
- [ ] Components fully styled
- [ ] E2E tests passing
- [ ] Browser compatibility verified
- [ ] Responsive mobile confirmed
- [ ] Accessibility verified

**QA:**
- [ ] Functional test cases: 95%+ pass
- [ ] Security tests: 0 vulns críticas
- [ ] Performance SLAs verified
- [ ] Regression tests run
- [ ] Known issues documented

**Tech Lead / Security:**
- [ ] Clave maestra generation verified
- [ ] Encryption algorithm validated (AES-256-GCM)
- [ ] Authorization matrix verified
- [ ] Audit log format correct
- [ ] Go/No-Go decision made

---

# 📞 ESCALATION & SUPPORT

**Durante Development:**
- Daily standup: 9am
- Blockers: Slack #siesa-connections-blockers
- Crypto issues: Tech Lead + Dev Backend
- DB issues: DBA on-call

**Durante QA:**
- QA-Dev sync: 2pm daily
- Bug severity: P0 (stop), P1 (today), P2 (sprint)

**Durante Deployment:**
- DevOps lead: Primary
- DBA standby: Database issues
- Tech Lead standby: Architecture issues
- Rollback decision: CTO approval

**Post-Go-Live (First 48h):**
- Team monitoring: Every hour
- Escalation: Any production error → CTO
- Help desk: On standby para usuarios

---

**Documento:** Plan Implementación Configuración Conexiones SIESA
**Versión:** 1.0
**Última actualización:** 2026-04-28
**Estado:** 🟢 Completo
**Aprobación Requerida:** CTO, Security Lead, DBA Lead
**Criticidad:** 🔴 CRÍTICA (Gestión de Credenciales)
