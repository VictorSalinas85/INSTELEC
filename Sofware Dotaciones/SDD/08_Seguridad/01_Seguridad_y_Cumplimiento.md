# Seguridad & Compliance: INSTELEC Dotación & EPP

## 🎯 Propósito

Especificación de seguridad, cumplimiento normativo y protección de datos.

---

## 🔐 Autenticación & Autorización

### Autenticación

**Método:** JWT (JSON Web Tokens) + Refresh Tokens

```
Login (Email + Password)
    ↓
Validar credenciales en BD (bcrypt)
    ↓
Generar JWT:
  - exp: 15 minutos
  - iss: instelec-dotacion
  - sub: usuario_id
  - rol: [Admin, Bodeguero, Supervisor]
    ↓
Generar Refresh Token:
  - exp: 7 días
  - httpOnly: true
  - secure: true
    ↓
Client almacena:
  - Access Token: localStorage (JWT)
  - Refresh Token: httpOnly cookie
```

**Validación en cada request:**
```
Authorization: Bearer {access_token}
```

**Brute force protection:**
- 3 intentos fallidos → bloqueo 30min
- Email del usuario notificado
- Evento auditado

---

### Autorización (RBAC)

**Roles:**

| Rol | Permisos |
|---|---|
| **Admin** | CRUD usuarios, CRUD colaboradores, CRUD elementos, generar paz y salvo, acceso auditoría |
| **Bodeguero** | Crear entrega, registrar devolución, ver stock |
| **Supervisor** | Ver reportes, aprobar paz y salvo (futuro), validar entregas |
| **Viewer** | Solo lectura reportes, sin edición |

**Matriz de permisos:**

| Funcionalidad | Admin | Bodeguero | Supervisor |
|---|---|---|---|
| Crear Entrega | ✅ | ✅ | - |
| Generar Paz y Salvo | ✅ | - | - |
| Ver Reportes | ✅ | 🟡 | ✅ |
| Auditar Sistema | ✅ | - | - |
| Crear Usuario | ✅ | - | - |

---

## 🛡️ Seguridad de Datos en Tránsito

**HTTPS obligatorio:**
- TLS 1.2+ mínimo
- Certificado SSL válido
- HSTS habilitado (12 meses)

**Headers de seguridad:**

```
Content-Security-Policy: default-src 'self'
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000
```

**Encriptación de datos:**
- Contraseñas: bcrypt (rounds: 10+)
- Tokens: Firma con RS256
- Datos en tránsito: TLS

---

## 🔒 Seguridad en Reposo

**Base de datos:**
- Backups encriptados (AES-256)
- Acceso restringido por firewall
- Solo lectura desde aplicación

**Archivos (PDFs, firmas):**
- Almacenados en /documentos/ protegido
- Permisos: 0600 (solo owner)
- Acceso vía API autenticada
- No expuestos públicamente

---

## 📋 Cumplimiento Normativo

### GDPR (Si aplica con datos UE)

- ✅ Derecho a acceso: Usuario puede descargar sus datos
- ✅ Derecho a olvido: Borrar datos colaborador retirado (después X años)
- ✅ Portabilidad: Exportar datos en formato abierto
- ✅ Consentimiento: Registrado en auditoria
- ✅ Data Protection Officer: Designado

### Normativa SST (Colombia)

- ✅ Trazabilidad dotación: Actas firmadas
- ✅ Control de EPP: Historial completo
- ✅ Auditoría: Log inmutable 7 años
- ✅ Responsabilidad: Registro de entregas

### Normativa Laboral (Colombia)

- ✅ Paz y Salvo: Legal + digital
- ✅ Finiquito: Acta PDF firmada
- ✅ Retención datos: 7 años

---

## 🚨 Control de Acceso

### Niveles de Acceso

**Nivel 1: Público (sin auth)**
- Login
- Health check API

**Nivel 2: Autenticado (JWT válido)**
- Dashboard personal
- Ver entregas propias

**Nivel 3: Por Rol**
- Admin: acceso a todo
- Bodeguero: entregas, devoluciones
- Supervisor: reportes, validaciones

**Nivel 4: Por Propiedad**
- Usuario no puede ver entregas de otro usuario
- Query: filtrar por `usuario_id = JWT.sub`

---

## 🔍 Auditoría & Logging

### Eventos Auditados

✅ Login/Logout
✅ Crear entrega
✅ Modificar entrega
✅ Generar paz y salvo
✅ Acceso a reportes
✅ Cambio de usuario
✅ Error de seguridad

### Log Centralizado

**Winston + ELK Stack:**

```
{
  "timestamp": "2026-04-27T14:35:42.123Z",
  "level": "INFO",
  "usuario": "bodeguero@instelec.com",
  "accion": "ENTREGA_CREADA",
  "entidad": "entregas",
  "entidad_id": 1234,
  "ip_address": "192.168.1.100",
  "resultado": "EXITOSO",
  "detalles": { "colaborador": "Juan", "elementos": 3 }
}
```

**Retención:** 90 días en memoria, archivado en cold storage

---

## 🛑 OWASP Top 10 Mitigaciones

| Vulnerabilidad | Mitigación |
|---|---|
| Injection | Prepared statements, Prisma ORM |
| Broken Auth | JWT + bcrypt, session timeout |
| Sensitive Data | HTTPS, encriptación, no logs de secrets |
| XML External | No parseamos XML en MVP |
| Broken Access | RBAC + middleware check en cada endpoint |
| Security Misconfiguration | Docker, vars de entorno, no defaults |
| XSS | React (sanitización automática), CSP headers |
| Insecure Deserialization | No pasamos objetos sin validar |
| Using Components with Vulnerabilities | npm audit, dependabot |
| Insufficient Logging | Winston + Kibana, 90 días mínimo |

---

## 🔑 Gestión de Secretos

**Nunca en código:**
```
❌ const PASSWORD = "admin123"
❌ const API_KEY = "sk-12345"
```

**Usar variables de entorno:**
```
.env (local):
  DB_PASSWORD=xxxxx
  JWT_SECRET=xxxxx
  
.env.production (servidor):
  Secure vault (HashiCorp Vault o AWS Secrets Manager)
```

---

## 📊 Matriz de Seguridad

| Área | MVP v1 | MVP v2 |
|---|---|---|
| HTTPS | ✅ | ✅ |
| JWT Auth | ✅ | ✅ |
| RBAC | ✅ | ✅ |
| Auditoría | 🟡 | ✅ |
| Encriptación BD | - | ✅ |
| 2FA | - | ✅ |
| Data Residency | - | ✅ |

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
