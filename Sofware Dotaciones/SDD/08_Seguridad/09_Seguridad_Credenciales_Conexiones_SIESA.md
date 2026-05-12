# Seguridad: Gestión de Credenciales en Conexiones SIESA

## 🎯 Propósito

Definir los requisitos y controles de seguridad obligatorios para el manejo de credenciales SIESA, incluyendo cifrado, auditoría, control de acceso y protección contra exposición.

---

# 🔒 12 PRINCIPIOS DE SEGURIDAD OBLIGATORIOS

## 1. ❌ Las Contraseñas NO Se Guardan en Texto Plano

**Regla:** Una contraseña jamás debe existir sin cifrar en la base de datos.

**Implementación:**

```sql
-- PERMITIDO (Cifrado)
INSERT INTO siesa_credenciales (password_cifrado, iv, tag, salt)
VALUES (
  0x4a5f3d2e...,           -- AES-256-GCM encrypted
  0x1234567890abcdef...,   -- IV
  0xfedcba9876543210...,   -- Auth tag
  0xaabbccdd...             -- Salt
);

-- PROHIBIDO (Plaintext)
INSERT INTO siesa_credenciales (password)
VALUES ('MiContraseña123'); -- NUNCA permitir
```

**Validación:**
```
Pre-insert trigger:
IF NEW.password IS NOT NULL AND NEW.password_cifrado IS NULL THEN
  RAISE ERROR "Las contraseñas deben estar cifradas"
END IF;
```

**Control:** Auditor verifica que no hay valores en plaintext en la tabla.

---

## 2. 🔐 Las Contraseñas Se Guardan Cifradas

**Algoritmo Requerido:** AES-256-GCM

**Especificación:**

```
Algoritmo: AES-256-GCM
├─ Modo: Galois/Counter Mode (proporciona confidencialidad + autenticidad)
├─ Tamaño de clave: 256 bits (32 bytes)
├─ Tamaño de IV: 128 bits (16 bytes, aleatorio por credencial)
├─ Tamaño de tag: 128 bits (16 bytes, para GCM autenticación)
└─ Derivación de clave: PBKDF2-SHA256 (si es necesario)

Configuración en NodeJS:
├─ crypto.createCipheriv('aes-256-gcm', masterKey, iv)
├─ cipher.update(password, 'utf8')
├─ cipher.final()
├─ tag = cipher.getAuthTag()
└─ Resultado: base64(encrypted + tag + iv + salt)
```

**Clave Maestra:**
```
- Fuente: process.env.SIESA_MASTER_KEY
- Generación: `openssl rand -hex 32` (32 bytes = 256 bits)
- Almacenamiento: 
  ├─ Archivo .env.local (gitignore)
  ├─ Secrets Manager (AWS Secrets Manager, HashiCorp Vault)
  └─ NUNCA en código fuente
- Rotación anual recomendada (con re-encriptación)
- Backup: Clave maestra debe estar en HSM o bóveda de seguridad
```

**Validación en Backend:**

```typescript
function validateCipherAlgorithm(credencial) {
  if (credencial.algoritmo_cifrado !== 'AES-256-GCM') {
    throw new SecurityException('Solo AES-256-GCM permitido');
  }
  if (!credencial.iv || !credencial.tag || !credencial.salt) {
    throw new SecurityException('IV, tag y salt obligatorios');
  }
}
```

---

## 3. 🚫 Las Contraseñas NO Se Muestran Después de Guardarse

**Regla:** Una vez guardada, una contraseña NUNCA se retorna en la respuesta.

**API Responses:**

```typescript
// PERMITIDO: password_cifrado = null (nunca mostrar valor cifrado)
GET /api/conexiones/123
Response: {
  id: "...",
  nombre: "SIESA Enterprise PROD",
  usuario: "tecnico_seguridad",
  password_cifrado: null,          // Nunca enviar
  password_plaintext: null,        // Nunca enviar
  ultima_conexion: "2026-04-28 14:30"
}

// PERMITIDO: Cambiar contraseña requiere reescribir
PUT /api/conexiones/123/credenciales
Request: {
  usuario: "nuevo_usuario",
  password: "nueva_contraseña",  // Reescribir completa
  confirmar_password: "nueva_contraseña"
}
Response: {
  success: true,
  mensaje: "Credencial actualizada"
}

// PERMITIDO: Password reset requiere token
POST /api/conexiones/123/reset-credenciales
Response: {
  mensajeEscondido: "La contraseña será reestablecida"
}
```

**En la UI:**

```typescript
// Campo input vacío = contraseña guardada
<input 
  type="password" 
  name="password"
  placeholder="Si deseas cambiar, ingresa la nueva"
  value="" // NUNCA pre-llenar
/>

// Label informativo
<label>
  Contraseña Seguridad Interna
  (Dejar en blanco para mantener la actual)
</label>
```

---

## 4. 🚫 Las Contraseñas NO Aparecen en Logs

**Regla:** Logs de aplicación NUNCA deben contener contraseñas.

**Logger Configuration:**

```typescript
// Redactor de logs (middleware)
function redactLogs(logEntry) {
  const redactedFields = ['password', 'credential', 'secret', 'token'];
  const redacted = { ...logEntry };
  
  redactedFields.forEach(field => {
    if (redacted[field]) {
      redacted[field] = '[REDACTED]';
    }
  });
  
  return redacted;
}

// Ejemplo de log
Logger.info('Credencial actualizada', {
  connectionId: 'abc123',
  usuario: 'tecnico_seguridad',
  password: '[REDACTED]', // NO el valor real
  timestamp: new Date()
});

// ✗ NUNCA:
Logger.info(`User ${usuario} logged in with password ${password}`);

// ✓ SIEMPRE:
Logger.info(`User ${usuario} logged in successfully`);
```

**Niveles de Log:**

```
DEBUG:   Máximo detalle (solo dev environment)
         ├─ No incluye passwords
         ├─ Incluye valores de variables (no secrets)
         └─ Puede incluir stack traces

INFO:    Operaciones importantes
         ├─ Conexión creada/actualizada
         ├─ Prueba de conexión exitosa/falla
         └─ SIN detalles de credenciales

WARN:    Advertencias
         ├─ Intento fallido de autenticación
         ├─ Credencial próxima a vencer
         └─ Cambios de configuración críticos

ERROR:   Errores
         ├─ Fallo de conexión a SIESA
         ├─ Violación de validación
         └─ SIN exposición de credenciales
```

**Auditoría de Logs:**

```
Para "Conexión fallida con SIESA Enterprise PROD":
├─ ✓ Se registra: ConnectionId, motivo genérico, timestamp, usuario IP
└─ ✗ NUNCA: password intentado, detalles de crypto, valores cifrados

Para "Credencial actualizada":
├─ ✓ Se registra: Campos modificados, usuario, timestamp, IP
├─ ✓ Usuario anterior ≠ Usuario nuevo (if changed)
└─ ✗ NUNCA: valores de passwords (anterior o nuevo)
```

---

## 5. 🚫 Las Credenciales NO Quedan en Código Fuente

**Regla:** Código fuente NUNCA debe contener credenciales literales.

**Código PROHIBIDO:**

```typescript
// ✗ PROHIBIDO (hardcoded credentials)
const SIESA_USER = 'tecnico_seguridad';
const SIESA_PASSWORD = 'MiContrasena123'; // ¡NUNCA!

const connection = {
  usuario: 'siesa_admin',
  password: 'Password123!' // ¡NUNCA!
};
```

**Código PERMITIDO:**

```typescript
// ✓ PERMITIDO (environment variables)
const SIESA_USER = process.env.SIESA_PRODUCTION_USER;
const SIESA_PASSWORD = process.env.SIESA_PRODUCTION_PASSWORD;

// ✓ PERMITIDO (configuración desde BD)
const credentials = await database.getActiveCredential('ENTERPRISE');
// credentials.usuario (plaintext, es ref)
// credentials.password_cifrado (cifrado)

// ✓ PERMITIDO (descifrado en tiempo de ejecución)
const plainPassword = decrypt(credentials.password_cifrado, masterKey);
```

**Validación (.gitignore):**

```
# .gitignore
.env
.env.local
.env.*.local
*.key
*.pem
config/credentials.json
src/config/secrets.ts

# Evitar accidentalmente commitar credenciales
```

**Pre-commit Hook:**

```bash
#!/bin/bash
# .git/hooks/pre-commit

# Buscar patrones de credenciales en archivos staged
if git diff --cached | grep -E "(password|secret|key|credential).*=.*[\"']" ; then
  echo "❌ ERROR: Se detectó posible credencial en el código."
  echo "No se permitirá el commit."
  exit 1
fi
```

---

## 6. 🚫 Las Credenciales NO Se Suben al Repositorio

**Regla:** Repositorio de código (GitHub, GitLab) NUNCA debe contener credenciales.

**Controles:**

```
1. .gitignore absoluto:
   └─ .env* archivos NUNCA se agregan

2. Pre-commit hooks:
   └─ Scan de secrets antes de permitir commit

3. Branch protection rules:
   └─ Pull request review + checks de secrets

4. Secret scanning (GitHub):
   ├─ Detecta patrones de credenciales
   ├─ Alerta si encuentra AWS keys, tokens, etc.
   └─ Puede revocar automáticamente

5. Si accidentalmente se subió:
   ├─ git filter-branch (borrar del historio)
   ├─ Revocar credenciales inmediatamente
   ├─ Regenerar en SIESA
   └─ Investigar quién accedió
```

**Verificación:**

```bash
# Escanear historio git para credenciales
git log -p | grep -i "password\|secret\|credential"

# Verificar .gitignore
cat .gitignore | grep -E "\.env|\.key|secrets"

# Listar archivos .env
git status | grep "\.env"
```

---

## 7. 👤 Solo Administradores Pueden Gestionar Conexiones

**Regla:** CREATE, UPDATE, DELETE conexiones = Solo ADMIN.

**Matriz de Permisos:**

```
Acción                    | ADMIN | GESTOR_INT | VIEWER | PUBLIC
──────────────────────────────────────────────────────────────────
CREATE conexión           | ✓     | ✗          | ✗      | ✗
EDIT conexión             | ✓     | ✗          | ✗      | ✗
DELETE conexión (soft)    | ✓     | ✗          | ✗      | ✗
TEST conexión             | ✓     | ✓          | ✗      | ✗
ACTIVATE conexión         | ✓     | ✗          | ✗      | ✗
DEACTIVATE conexión       | ✓     | ✗          | ✗      | ✗
VIEW lista conexiones     | ✓     | ✓          | ✓      | ✗
VIEW detalle conexión     | ✓     | ✓          | ✗      | ✗
VIEW historial auditoría  | ✓     | ✓ (propio) | ✗      | ✗
```

**Implementación en Backend:**

```typescript
// Middleware de autorización
@Post('/conexiones')
@Authorized(['ADMIN'])
async createConnection(req, res) {
  if (!req.user.hasRole('ADMIN')) {
    return res.status(403).json({ error: 'Solo admins pueden crear conexiones' });
  }
  // ... continuar
}

@Post('/conexiones/:id/probar')
@Authorized(['ADMIN', 'GESTOR_INTEGRACIONES'])
async testConnection(req, res) {
  // ... continuar
}
```

**En la UI:**

```typescript
// Botones visibles según rol
{user.role === 'ADMIN' && (
  <>
    <button onClick={handleCreate}>+ Nueva Conexión</button>
    <button onClick={handleEdit}>Editar</button>
    <button onClick={handleDeactivate}>Desactivar</button>
  </>
)}

{(user.role === 'ADMIN' || user.role === 'GESTOR_INTEGRACIONES') && (
  <button onClick={handleTest}>Probar Conexión</button>
)}
```

---

## 8. 🔍 Toda Prueba de Conexión Se Audita

**Regla:** Cada TEST genera log inmutable con: Usuario, IP, Resultado, Timestamp.

**Log Requerido:**

```sql
INSERT INTO siesa_conexiones_logs (
  conexion_id,
  accion,
  resultado,
  usuario_app_id,
  fecha_hora,
  ip_origen,
  user_agent,
  sesion_id,
  motivo_fallo,
  detalle_adicional
) VALUES (
  'conexion-123',
  'TEST',
  'ÉXITO', -- o 'FALLO'
  45,      -- usuario_app.id
  '2026-04-28 14:30:12',
  '192.168.1.100',
  'Mozilla/5.0 (Windows 10)',
  'sess_abc123xyz',
  NULL, -- si éxito; si fallo: "Timeout 30s"
  JSON_OBJECT(
    'latencia_ms', 2345,
    'version_siesa', '9.3.1',
    'autenticacion', 'OK'
  )
);
```

**Consulta de Auditoría:**

```sql
-- ¿Quién probó qué conexión?
SELECT 
  scl.fecha_hora,
  u.email,
  sc.nombre_conexion,
  scl.resultado,
  scl.ip_origen
FROM siesa_conexiones_logs scl
JOIN siesa_conexiones sc ON scl.conexion_id = sc.id
JOIN usuarios u ON scl.usuario_app_id = u.id
WHERE scl.accion = 'TEST'
ORDER BY scl.fecha_hora DESC;

-- ¿Qué fallos tuvo esta conexión en 7 días?
SELECT 
  scl.fecha_hora,
  scl.motivo_fallo,
  scl.usuario_app_id
FROM siesa_conexiones_logs scl
WHERE scl.conexion_id = 'conexion-123'
  AND scl.resultado = 'FALLO'
  AND scl.fecha_hora >= DATE_SUB(NOW(), INTERVAL 7 DAY)
ORDER BY scl.fecha_hora DESC;
```

---

## 9. 📝 Toda Modificación Registra Usuario, Fecha y Hora

**Regla:** CREATE, UPDATE, DELETE (soft) deben registrarse inmediatamente.

**Auditoría Requerida:**

```sql
-- En siesa_conexiones
creado_por_usuario_id INT       -- Quién creó
creado_en DATETIME              -- Cuándo
actualizado_por_usuario_id INT  -- Quién last updated
actualizado_en DATETIME         -- Cuándo

-- En siesa_conexiones_logs
usuario_app_id INT              -- Quién ejecutó acción
fecha_hora DATETIME             -- Cuándo
accion VARCHAR(50)              -- CREATE, UPDATE, DELETE
campos_modificados JSON         -- Qué cambió
```

**Ejemplo Completo:**

```
Evento: Admin actualiza URL de conexión
├─ Quién: admin@instelec.com (user_id = 42)
├─ Cuándo: 2026-04-28 11:45:33
├─ Qué: URL anterior → nueva URL
├─ Por qué: Migración a nuevo servidor SIESA
│
└─ Registros:
   ├─ siesa_conexiones:
   │  └─ actualizado_por_usuario_id = 42
   │     actualizado_en = 2026-04-28 11:45:33
   │
   └─ siesa_conexiones_logs:
      ├─ usuario_app_id = 42
      ├─ fecha_hora = 2026-04-28 11:45:33
      ├─ accion = UPDATE
      ├─ campos_modificados = {
      │    "url": {
      │      "antes": "https://siesa-old.com/enterprise",
      │      "despues": "https://siesa-new.com/enterprise"
      │    }
      │  }
      └─ ip_origen = 192.168.1.100
```

---

## 10. 🚫 NO Evadir Captchas o Controles SIESA

**Regla:** La app NUNCA debe intentar automatizar captchas, 2FA o controles de seguridad.

**Prohibiciones:**

```
✗ PROHIBIDO:
├─ Resolver CAPTCHAs automáticamente (anti-CAPTCHA services)
├─ Evadir autenticación multi-factor (2FA)
├─ Usar bots o scrapers no autorizados
├─ Intentar ataques de fuerza bruta
├─ Automatizar respuestas a preguntas de seguridad
└─ Saltarse certificados SSL/TLS

✓ PERMITIDO:
├─ Usar credenciales válidas
├─ Autenticación estándar usuario/contraseña
├─ Si SIESA requiere 2FA: Pausar, solicitar al usuario
├─ Respetar rate limiting de SIESA
├─ Seguir términos de servicio SIESA
└─ Usar API oficial si está disponible
```

**Implementación:**

```typescript
// Si SIESA retorna 403 Forbidden o CAPTCHA:
if (response.status === 403 || response.data.requiresCaptcha) {
  // NO intentar resolver
  // Informar al usuario
  throw new SIESASecurityBlockException(
    'SIESA requiere validación manual. Intenta desde la web.'
  );
}

// Respetar Retry-After header
if (response.headers['retry-after']) {
  const retryAfter = parseInt(response.headers['retry-after']) * 1000;
  Logger.info(`Esperando ${retryAfter}ms antes de reintentar`);
  await sleep(retryAfter);
}
```

**Términos de Uso SIESA:**

```
• Contactar a SIESA si la app necesita acceso automatizado
• Solicitar usuario técnico con permisos API (si lo ofrecen)
• Cumplir términos de servicio SIESA
• No compartir credenciales entre aplicaciones
• Reportar vulnerabilidades responsablemente
```

---

## 11. 👤 Usuarios Técnicos con Permisos Mínimos

**Recomendación:** Usar usuario técnico con PERMISOS MÍNIMOS en SIESA.

**Configuración en SIESA:**

```
Usuario en SIESA:
├─ Nombre: siesa_tecnico_eppmep (técnico, no personal)
├─ Email: integracion@instelec.com (correo corporativo)
├─ Tipo: Usuario técnico (sistema)
├─ Permisos:
│  ├─ [✓] Lectura de inventario (Instelec_Real → Inventarios)
│  ├─ [✓] Lectura de centros de operación
│  ├─ [✓] Lectura de bodegas
│  ├─ [ ] Escribir en maestro de artículos (NO)
│  ├─ [✓] Crear movimientos (SDI) - Salida de inventario
│  ├─ [ ] Acceso nómina (NO)
│  ├─ [ ] Acceso finanzas (NO)
│  └─ [ ] Acceso contabilidad (NO)
│
├─ Restricciones:
│  ├─ Solo desde IP del servidor app (si SIESA lo permite)
│  ├─ Válido solo durante horario de operación
│  └─ Expira anualment (debe renovarse)
│
└─ Auditoría SIESA:
   └─ Todos los accesos del usuario técnico quedan en log SIESA
```

**En Base de Datos App:**

```sql
-- Documentar el usuario técnico usado
INSERT INTO siesa_credenciales (
  usuario,
  password_cifrado,
  tipo_credencial
) VALUES (
  'siesa_tecnico_eppmep', -- DOCUMENTADO
  0x4a5f3d2e...,
  'SEGURIDAD_INTERNA'
);

-- Comentario en tabla:
-- "Usuario técnico autorizado por SIESA el 2026-04-15"
-- "Permisos: Lectura inventario, Crear movimientos SDI"
-- "Renovación requerida: 2027-04-15"
```

**Auditoría Anual:**

```
Cada año, validar:
1. Usuario técnico aún está vigente en SIESA
2. Permisos no han cambiado (mínimos requeridos)
3. Cambiar contraseña (generar nueva, cifrar, guardar en app)
4. Documentar en bitácora de seguridad
```

---

## 12. 🔄 Cifrado Reversible (NO Hash) Si Se Reutiliza

**Regla:** Si la app reutiliza la contraseña para autenticarse, debe ser CIFRADO REVERSIBLE.

**NO USAR HASH:**

```typescript
// ✗ NUNCA: Hash (no reversible)
import bcrypt from 'bcrypt';

const hashedPassword = await bcrypt.hash('password123', 10);
// Una vez hashed, NUNCA se puede recuperar la contraseña original
// Si necesitas reutilizarla: No funciona

// ✓ SIEMPRE: Cifrado Reversible
import crypto from 'crypto';

const plainPassword = 'password123';
const encrypted = cipher.update(plainPassword, 'utf8');
// Puedes desencriptar:
const decrypted = decipher.update(encrypted);
// decrypted === plainPassword ✓
```

**Cuándo Usar Cada Uno:**

```
Hash (PBKDF2, bcrypt, scrypt, Argon2):
├─ Usar para: Credenciales de usuarios de la app
├─ Razón: Solo verificamos si coinciden, no necesitamos recuperar
├─ Seguridad: Incluso si se filtra hash, se perdió la contraseña
└─ Ejemplo: user@instelec.com : password_hash

Cifrado Reversible (AES-256-GCM):
├─ Usar para: Credenciales de sistemas externos (SIESA, APIs)
├─ Razón: Necesitamos recuperar plaintext para autenticarnos
├─ Seguridad: Clave maestra está protegida, credencial está cifrada
└─ Ejemplo: siesa_tecnico : AES(password)
```

**Implementación en App:**

```typescript
// Cuando necesitamos usar credencial de SIESA:
async function authenticateWithSIESA(connectionId: string) {
  // 1. Obtener credencial cifrada
  const credential = await db.getCredential(connectionId);
  // credential.password_cifrado = base64 encrypted
  
  // 2. Descifrar en memoria
  const plainPassword = decrypt(
    credential.password_cifrado,
    masterKey
  );
  
  // 3. Usar plaintext para conectar
  const siesaResponse = await siesa.login({
    usuario: credential.usuario,
    password: plainPassword // plaintext, solo en memoria
  });
  
  // 4. Limpiar plaintext
  plainPassword = null; // garbage collect
  
  // 5. Retornar resultado (sin exponer password)
  return {
    success: siesaResponse.ok,
    mensaje: 'Autenticación en SIESA OK'
    // NO incluir plainPassword
  };
}
```

---

# 🛡️ RESUMEN DE CONTROLES DE SEGURIDAD

| Control | Nivel | Responsable | Verificación |
|---------|-------|-------------|--------------|
| Cifrado AES-256-GCM | Application | Dev + Security | Code review |
| Clave Maestra Protegida | Infrastructure | DevOps | Secrets audit |
| Autorización RBAC | Application | Dev | Unit tests |
| Auditoría Inmutable | Database | DBA | Logs check |
| No Hardcoding | Source Control | Dev | Pre-commit hook |
| Redacción de Logs | Application | Dev + Ops | Log inspection |
| Rate Limiting | API | Dev | Load tests |
| HTTPS/TLS | Transport | DevOps | SSL/TLS cert |
| Backup Encriptado | Infrastructure | DBA | Encryption verify |
| Rotación de Claves | Operations | Security | Annual task |

---

# 📊 Tabla de Incidentes de Seguridad

| Escenario | Severidad | Acción |
|-----------|-----------|--------|
| Contraseña encontrada en código | 🔴 CRÍTICA | Revocar inmediatamente, regenerar, investigar |
| Credencial expuesta en logs | 🔴 CRÍTICA | Auditar quién vio logs, revocar credencial |
| Acceso no autorizado a tabla credenciales | 🔴 CRÍTICA | Incidente SIESA, forense completo |
| Clave maestra comprometida | 🔴 CRÍTICA | Re-encriptar TODAS las credenciales con nueva clave |
| No-admin modifica conexión | 🟠 ALTA | Reversión, auditoría, notificar admin |
| Rate limiting superado | 🟡 MEDIA | Bloquear usuario, investigar patrón |
| Credencial expirada en SIESA | 🟡 MEDIA | Regenerar, actualizar en BD cifrada |
| Test de conexión fallando | 🟡 MEDIA | Diagnosticar, notificar admin |

---

**Documento:** Seguridad Gestión de Credenciales SIESA
**Versión:** 1.0
**Última actualización:** 2026-04-28
**Estado:** 🟢 Completo
**Criticidad:** 🔴 CRÍTICA (Seguridad Máxima)
**Cumplimiento:** Todas las 12 reglas son OBLIGATORIAS
