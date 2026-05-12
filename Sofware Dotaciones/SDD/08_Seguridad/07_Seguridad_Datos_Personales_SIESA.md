# Seguridad & Privacidad: Datos Personales SIESA

## 🎯 Propósito

Documentar controles de seguridad, privacidad y cumplimiento normativo para datos personales sincronizados desde SIESA.

---

## 🔐 Principios Fundamentales

### 1. SIESA es Fuente Oficial (No Replicación Completa)

**Regla:**
- BD local contiene copia operativa de personal ACTIVO solamente
- No replicar ni almacenar histórico de despidos, suspensiones, etc.
- Datos históricos permanecen en SIESA

**Implementación:**
- Importación solo incluye Estado = "Activo"
- Estados inactivos omitidos explícitamente
- Limpieza de staging cada 30 días
- Auditoría registra omisiones para trazabilidad

---

### 2. Datos Personales No Pueden Exponerse

**Definición de Datos Personales:**
- Nombres completos
- Números de Documento (NDC, Cédula)
- Correos personales (si están en SIESA)
- Números de teléfono
- Direcciones

**Restricciones:**
- ❌ NO mostrar en logs públicos
- ❌ NO mostrar en reportes sin autorización
- ❌ NO enviar en emails sin encriptación
- ❌ NO exponerse en APIs sin autenticación RBAC
- ✅ Mascarar en debug logs (ej. "XXXXXX6789")

---

## 🔑 Control de Acceso (RBAC)

### Roles y Permisos en SIESA Context

| Rol | Importar | Ver Errores | Descargar Log | Editar Colaborador |
|---|---|---|---|---|
| **ADMIN** | ✅ | ✅ | ✅ | ✅ |
| **GESTOR_RRHH** | ✅ | ✅ | ❌ | ❌ |
| **BODEGUERO** | ❌ | ❌ | ❌ | ❌ |
| **SUPERVISOR** | ❌ | ❌ | ❌ | ❌ |
| **VIEWER** | ❌ | ❌ | ❌ | ❌ |

**Implementación:**
```javascript
// Middleware: validateImportAccess
if (usuario.rol !== 'ADMIN' && usuario.rol !== 'GESTOR_RRHH') {
  return 403 Forbidden
}
```

---

## 🔒 Encriptación de Datos

### En Tránsito

**HTTPS Obligatorio:**
- TLS 1.2+ (mínimo)
- Certificate pinning (futuro v2.1+)
- Perfect Forward Secrecy (PFS)

**Upload de Excel:**
```
POST /api/v1/siesa/import-personal (HTTPS)
Content-Type: multipart/form-data
Authorization: Bearer [JWT_TOKEN]
```

**Descarga de Reportes:**
```
GET /api/v1/siesa/import-log (HTTPS)
Response: application/json o application/vnd.ms-excel (encriptado TLS)
```

### En Reposo

**Base de Datos MySQL:**
- Campos sensibles (NDC, nombres): NO encriptados en MVIP (se considera)
- Opción futura v2.1+: AES-256 para NDC
- Contraseñas usuario: bcrypt (nunca plaintext)

**Archivos Temporales:**
- Excel en memoria: descartado tras procesamiento
- Staging table: borrada cada 30 días
- Permisos archivo: 0600 (solo lectura propietario)

**Backups:**
- AES-256 para backups nightly
- Almacenado en almacenamiento seguro (S3 con KMS)
- Replicación encriptada

---

## 📋 Compliance Normativo

### GDPR (Europa, si aplica)

| Derecho | Implementación | Status |
|---|---|---|
| **Derecho de Acceso** | Usuario ADMIN puede descargar datos personales | ✅ MVP |
| **Derecho de Olvido** | 7 años post-retiro → anonimizar registros | ✅ Política |
| **Derecho de Portabilidad** | Export JSON de colaborador activo | ⏳ v2.1 |
| **Consentimiento** | Documentar en SIESA (no en INSTELEC) | ✅ SIESA |
| **Breach Notification** | Plan de respuesta a incidentes | ⏳ v2.1 |

**Nota:** SIESA es responsable de consentimiento inicial. INSTELEC hereda datos con consentimiento previo.

### Normativa Colombiana (Ley 1581 de 2012 - Protección de Datos Personales)

| Aspecto | Requisito | Implementación |
|---|---|---|
| **Responsable** | INSTELEC S.A.S. (empresa) | Documentado |
| **Encargado** | MySQL BD local | Controlado por INSTELEC |
| **Propósito** | Gestión dotación, EPP, herramientas | Especificado |
| **Consentimiento** | Informado previo (en SIESA) | Relevo de SIESA |
| **Retención** | 7 años post-retiro | Política definida |
| **Seguridad** | TLS, RBAC, auditoría | Implementado |
| **Derechos** | Acceso, rectificación, olvido | Plan definido |

### SST (Seguridad y Salud en el Trabajo)

**Relevancia:** Datos de EPP/dotaciones son datos laborales críticos

**Protecciones:**
- ✅ Trazabilidad completa (quién, qué, cuándo)
- ✅ No modificación histórica (auditoría append-only)
- ✅ Acceso controlado (RBAC)
- ✅ Reportes para autoridades (si requieren)

---

## 🛡️ Controles de Seguridad Implementados

### 1. Autenticación

**Requisito:** Toda importación requiere usuario autenticado

```javascript
// Endpoint requiere JWT válido
POST /api/v1/siesa/import-personal
Authorization: Bearer eyJhbGc...
```

- Token JWT expira cada 15 minutos
- Refresh token válido 7 días
- Contraseña bcrypt rounds 10+

**Nota:** No almacenar credenciales SIESA en INSTELEC

---

### 2. Autorización (RBAC)

**Verificación por rol:**

```javascript
@Middleware requireRole('ADMIN', 'GESTOR_RRHH')
async importPersonal(req, res) {
  // Solo ejecutar si usuario tiene rol válido
}
```

---

### 3. Auditoría Completa

**Cada importación registra:**

```sql
INSERT INTO siesa_importaciones (
  id, usuario_importador, fecha_importacion,
  total_registros, estado_importacion, ...
)

INSERT INTO auditoria_eventos (
  evento_tipo: 'IMPORTACION_SIESA_COMPLETADA',
  entidad: 'colaboradores',
  usuario_id: [admin],
  cambios_json: { registros: 500, nuevos: 250, ... },
  resultado: 'EXITOSA'
)
```

**Auditoría por Fila (opcional):**
```sql
INSERT INTO siesa_personal_errores (
  importation_id, fila_numero, codigo_error, datos_fila_json, ...
)
```

---

### 4. Validación de Entrada (Input Validation)

**Archivo Excel:**
```javascript
// Validar tipo MIME
if (file.mimetype !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
  return 400 Bad Request
}

// Validar tamaño
if (file.size > 10 * 1024 * 1024) { // 10 MB max
  return 413 Payload Too Large
}

// Validar estructura
validateFileStructure(file)
```

**Datos de Fila:**
```javascript
// Validar NDC format (si presente)
if (ndc && !/^\d{8,10}$/.test(ndc)) {
  throw ValidationError('NDC_FORMAT_INVALID')
}

// Validar fecha
if (fecha_ingreso && !isValidDate(fecha_ingreso)) {
  throw ValidationError('DATE_FORMAT_INVALID')
}

// Validar longitud nombre
if (nombre.length > 150) {
  throw ValidationError('NOMBRE_TOO_LONG')
}
```

---

### 5. Rate Limiting

**Importaciones por usuario:**
```javascript
// Max 10 importaciones por día por usuario
rateLimiter('siesa:import', {
  points: 10,        // 10 importaciones
  duration: 86400,   // por 24 horas
  blockDuration: 3600 // bloqueo 1 hora si excede
})
```

**Justificación:** Prevenir abuso o automatización no autorizada

---

### 6. Mask de Datos en Logs

**Datos Sensibles Siempre Mascarados en Debug:**

```javascript
// LOG PERMITIDO:
logger.info('Importación completada', {
  importation_id: 'uuid-123',
  registros: 500,
  estado: 'COMPLETADA'
})

// LOG PROHIBIDO (información sensible):
logger.info('Importación completada', {
  colaboradores: [
    { ndc: '1023456789', nombre: 'Juan Pérez' }
  ]
})

// CORRECCIÓN (mascarado):
logger.info('Importación completada', {
  colaboradores: [
    { ndc: 'XXXXXX6789', nombre: 'XXXX XXXXX' }
  ]
})
```

---

### 7. Limpieza de Datos Temporales

**Tabla siesa_personal_staging:**
- Retención: 30 días máximo
- Eliminación automática: cada 7 días (limpieza de importaciones > 30 días)
- O: eliminación manual post-importación exitosa

**Archivos Excel:**
- Temporal en memoria durante procesamiento
- Eliminado tras 30 minutos si se descarga a servidor
- NO almacenar en repositorio (agregar a .gitignore)

**Query Limpieza Automática:**
```sql
DELETE FROM siesa_personal_staging
WHERE DATE_ADD(timestamp_carga, INTERVAL 30 DAY) < NOW()
AND importation_id NOT IN (
  SELECT id FROM siesa_importaciones 
  WHERE estado_importacion IN ('PENDIENTE', 'EN_PROCESO')
)
```

---

## 📊 Incident Response Plan

### Escenarios Críticos

| Incidente | Respuesta | Timeline |
|---|---|---|
| **Acceso no autorizado a datos** | Revocar JWT, auditar logs, notificar | <30 min |
| **Exportación no autorizada** | Bloquear usuario, cambiar permisos | <1 hora |
| **Base datos filtrada (breach)** | Incident response team, GDPR notification | <24 horas |
| **Importación fallida repetida** | Investigar, registrar en incidentes | <2 horas |

### Contactos de Escalación

```
Nivel 1 (Admin app): admin@instelec.com
Nivel 2 (Seguridad): security@instelec.com
Nivel 3 (Directiva): directiva@instelec.com
```

---

## 🔐 Configuración de Producción (Checklist)

- [ ] HTTPS TLS 1.2+ habilitado
- [ ] Certificado SSL válido y renovado
- [ ] RBAC implementado en middleware
- [ ] Logging sin datos sensibles
- [ ] Auditoría registrando todos los accesos
- [ ] Backups encriptados (AES-256)
- [ ] MySQL con password fuerte (bcrypt)
- [ ] .env con variables sensibles (no en código)
- [ ] Limpieza automática de staging cada 7 días
- [ ] Rate limiting activo
- [ ] Firewall restringiendo origen de conexiones
- [ ] Monitoreo de anomalías en importaciones

---

## 📝 Política de Retención

| Dato | Retención | Acción Post-Retención |
|---|---|---|
| **Colaborador activo** | Indefinido (mientras esté activo) | Marcado INACTIVO |
| **Colaborador retirado** | 7 años | Anonimizar (GDPR) |
| **Auditoría de importaciones** | 7 años | Archivar |
| **Errores de importación** | 2 años | Eliminar |
| **Logs de aplicación** | 90 días | Archivar en S3 |
| **Staging temporal** | 30 días | Eliminar automático |

---

**Documento:** Seguridad Datos Personales SIESA  
**Versión:** 1.0  
**Última actualización:** 2026-04-27  
**Estado:** 🟢 Completo
