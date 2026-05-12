# Requerimientos No-Funcionales: INSTELEC Dotación & EPP

## 🎯 Propósito

Especificar los atributos de calidad y comportamiento del sistema que no son funcionalidades directas pero son críticos para el éxito.

---

## 📊 Requerimientos de Rendimiento (Performance)

### RNF-PERF-001: Tiempo de Respuesta
- Consultas de lectura: < 2 segundos
- Transacciones de escritura: < 3 segundos
- Carga de dashboard: < 1.5 segundos
- Búsqueda de colaborador: < 500ms
- Validación de disponibilidad de stock: < 200ms

### RNF-PERF-002: Throughput
- Sistema soporta mínimo 100 usuarios concurrentes
- Mínimo 50 entregas/hora
- Máximo 10,000 registros en una consulta
- Generación de PDF: < 5 segundos

### RNF-PERF-003: Carga Máxima
- Peak: 200 usuarios simultáneos
- Horas pico: 8am - 10am, 12pm - 2pm, 4pm - 6pm
- Fin de mes: 3x volumen normal

---

## 🔒 Requerimientos de Seguridad

### RNF-SEG-001: Autenticación
- Contraseña mínimo 8 caracteres
- Contraseña con mayúscula, minúscula, número, símbolo
- Hash con bcrypt (rounds: 10+)
- Session timeout: 15 minutos
- 3 intentos fallidos → bloqueo 30 minutos

### RNF-SEG-002: Autorización
- RBAC (Role-Based Access Control)
- Validación en cada endpoint
- Principio de mínimo privilegio
- Logging de accesos denegados

### RNF-SEG-003: Transmisión de Datos
- HTTPS obligatorio (TLS 1.2+)
- Certificados válidos y actualizados
- Criptografía de datos en tránsito
- NO datos sensibles en URLs

### RNF-SEG-004: Almacenamiento de Datos
- Contraseñas: Hasheadas (bcrypt), nunca plaintext
- Datos personales: Protegidos según GDPR
- PDFs en servidor seguro con acceso controlado
- Backups: Encriptados en reposo

### RNF-SEG-005: Cumplimiento Normativo
- GDPR compliant (datos personales)
- Normativa SST (seguridad ocupacional)
- Auditoría interna de datos
- Retención de datos según política

---

## 🟢 Requerimientos de Disponibilidad

### RNF-AVAIL-001: SLA (Service Level Agreement)
- Disponibilidad mínima: 99.5% mensual
- RTO (Recovery Time Objective): 1 hora
- RPO (Recovery Point Objective): 15 minutos
- Downtime permitido: ~3.5 horas/mes

### RNF-AVAIL-002: Backup y Disaster Recovery
- Backup automático diario de BD
- Backups almacenados en múltiples ubicaciones
- Pruebas de recuperación mensuales
- Plan de disaster recovery documentado

### RNF-AVAIL-003: Monitoreo
- Monitoreo 24/7 de sistema
- Alertas de degradación de performance
- Alertas de errores no capturados
- Dashboards de salud del sistema

---

## 📈 Requerimientos de Escalabilidad

### RNF-SCAL-001: Crecimiento Horizontal
- BD preparada para replicación
- API stateless (escalable en múltiples servidores)
- Cache layer (Redis) para datos frecuentes
- CDN para activos estáticos

### RNF-SCAL-002: Crecimiento de Datos
- BD soporta 1 millón de transacciones
- Storage para 100k PDFs (100GB)
- Índices optimizados en tablas grandes

### RNF-SCAL-003: Crecimiento de Usuarios
- Arquitectura soporta 500+ usuarios simultáneos
- Preparada para microservicios en futuro
- Load balancing entre servidores

---

## 🔄 Requerimientos de Mantenibilidad

### RNF-MAINT-001: Código
- Cobertura mínima de tests: 80%
- Complejidad ciclomática < 10
- Documentación de código (JSDoc)
- Code review obligatorio en PRs
- Linting automático (ESLint)

### RNF-MAINT-002: Deployments
- Zero-downtime deployments
- Rollback automático si algo falla
- Versioning de BD (migraciones)
- Documentación de cambios (CHANGELOG)

### RNF-MAINT-003: Logging
- Logs centralizados (Winston → ELK)
- Diferentes niveles (ERROR, WARN, INFO, DEBUG)
- Logs estructurados en JSON
- Retención: 90 días

---

## 🎯 Requerimientos de Usabilidad

### RNF-USR-001: Accesibilidad
- WCAG 2.1 Level AA compliant
- Compatible con screen readers
- Navegación por teclado
- Contraste de colores adecuado

### RNF-USR-002: Compatibilidad de Navegadores
- Chrome (últimas 2 versiones)
- Firefox (últimas 2 versiones)
- Edge (últimas 2 versiones)
- Safari (últimas 2 versiones)
- Responsive: Desktop, Tablet, Mobile

### RNF-USR-003: Localización
- Idioma: Español (Colombia)
- Formato de fecha: dd/mm/yyyy
- Formato de moneda: COP ($)
- Zona horaria: UTC-5

### RNF-USR-004: Documentación
- Manual de usuario (PDF)
- Guías de cada módulo
- Videos de capacitación
- Help en línea (tooltips)

---

## 📦 Requerimientos de Confiabilidad

### RNF-REL-001: Manejo de Errores
- Todos los errores capturados
- Mensajes de error claros al usuario
- Error handling sin crashes
- Graceful degradation

### RNF-REL-002: Datos Consistentes
- Transacciones ACID
- No corrupción de datos
- Validación en todos los niveles
- Rollback automático en errores

### RNF-REL-003: Recuperación de Fallos
- Retry automático en fallos temporales
- Circuit breaker para servicios externos
- Fallback a modo degradado
- Alertas en fallos críticos

---

## 📊 Requerimientos de Integrabilidad

### RNF-INT-001: APIs
- REST API con OpenAPI 3.0
- Versioning semántico
- Documentación automática (Swagger)
- Ejemplos de uso en documentación

### RNF-INT-002: Formatos
- JSON para APIs
- CSV/Excel para reportes
- PDF para actas
- Soporte futuro: XML, SOAP

### RNF-INT-003: Integraciones Externas
- Webhooks para eventos
- OAuth 2.0 ready
- OIDC ready (para Azure AD)
- gRPC ready (futuro)

---

## 🔍 Requerimientos de Auditoría

### RNF-AUD-001: Trazabilidad Completa
- Audit trail completo de cambios
- Quién, qué, cuándo, dónde, por qué
- Imposible borrar o modificar logs
- Retención mínimo 7 años

### RNF-AUD-002: Cumplimiento
- Reportes de auditoría generables
- Logs listos para auditoría externa
- Conformidad con regulaciones
- Evidencia de compliance

---

## 📋 Requerimientos de Capacitación

### RNF-CAP-001: Materiales
- Manual de usuario completo
- Guías por rol (Admin, Bodeguero, Supervisor)
- Videos de cada proceso
- Glosario de términos

### RNF-CAP-002: Soporte
- Capacitación presencial (2 horas)
- Q&A post-capacitación
- Helpdesk disponible
- Chat con soporte

---

## 📈 Matriz de RNF

| Categoría | RNF | Importancia | MVP v1 | MVP v2 |
|---|---|---|---|---|
| Performance | PERF-001/002 | 🔴 Crítica | ✅ | ✅ |
| Seguridad | SEG-001/002 | 🔴 Crítica | ✅ | ✅ |
| Disponibilidad | AVAIL-001 | 🟠 Alta | 🟡 | ✅ |
| Scalabilidad | SCAL-001 | 🟠 Alta | 🟡 | ✅ |
| Mantenibilidad | MAINT-001 | 🟠 Alta | ✅ | ✅ |
| Usabilidad | USR-001 | 🟠 Alta | ✅ | ✅ |
| Confiabilidad | REL-001 | 🔴 Crítica | ✅ | ✅ |
| Integrabilidad | INT-001 | 🟡 Media | 🟡 | ✅ |
| Auditoría | AUD-001 | 🔴 Crítica | 🟡 | ✅ |

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0  
**Estado:** 🟡 En Revisión
