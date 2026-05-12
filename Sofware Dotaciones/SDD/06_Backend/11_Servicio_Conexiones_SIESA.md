# Servicio Backend: Gestión de Conexiones SIESA

## 🎯 Propósito

Definir la arquitectura del servicio backend para crear, editar, probar, activar y gestionar conexiones cifradas a SIESA Enterprise, incluyendo validación, cifrado reversible de credenciales y auditoría completa.

---

# 🏗️ RESPONSABILIDADES DEL SERVICIO

## Nivel Macroscópico

```
AdminController (HTTP endpoints)
        ↓
SIESAConnectionService
        ├─ createConnection()
        ├─ editConnection()
        ├─ testConnection()
        ├─ activateConnection()
        ├─ deactivateConnection()
        ├─ getConnection()
        ├─ listConnections()
        ├─ getConnectionHistory()
        └─ encryptCredential()
        ↓
Database (siesa_conexiones, siesa_credenciales, siesa_conexiones_logs)
        ↓
Encryption Service (AES-256-GCM)
        ↓
SIESA API Client (Test connection)
        ↓
Event Bus (DDD Events: ConnectionCreated, ConnectionTested, etc.)
```

---

# 🔧 MÉTODOS DEL SERVICIO

## Método 1: `createConnection()`

**Firma:**
```typescript
async createConnection(
  tipoConexion: 'NOMINA_WEB' | 'ENTERPRISE',
  connectionData: {
    nombre_conexion: string;
    url: string;
    ambiente: string;
    url_logon?: string;
    modo_acceso?: string;
    remote_app?: string;
    usuario_portal?: string;
    usuario_seguridad_interna: string;
    password_seguridad_interna: string;
    empresa?: string;
    conexion_siesa?: string;
    uso_principal: string;
  },
  usuarioAdmin: { id: number; email: string }
): Promise<ConnectionDTO>
```

**Validaciones Previas:**

```
1. Autorización:
   ✓ usuarioAdmin.role === 'ADMIN'
   └─ Si no: Lanzar UnauthorizedConnectionException

2. Datos de Conexión:
   ✓ nombre_conexion no existe y NO está en blanco
   ✓ url es URL válida (protocolo https, puerto, etc.)
   ✓ ambiente IN ('DEV', 'TEST', 'STAGING', 'PROD')
   ✓ tipo_conexion es válido

3. Credenciales:
   ✓ usuario_seguridad_interna no está en blanco
   ✓ password_seguridad_interna length >= 8 (mínimo)
   ✓ password_seguridad_interna no es común (rockyou.txt check)
   ✓ Según tipo SIESA: Validar campos específicos

4. Lógica de Negocio:
   ✓ No existe otra conexión ACTIVA del mismo tipo (para este contexto)
   └─ Si existe: Dejarla INACTIVA, nueva será INACTIVA por defecto
```

**Proceso Interno:**

```
1. Ejecutar validaciones (fallidas = exception)

2. Generar UUID para id

3. Cifrar credenciales:
   └─ password_seguridad_interna:
      ├─ Generar IV (16 bytes random)
      ├─ Obtener clave maestra de env var
      ├─ Encriptar con AES-256-GCM
      ├─ Generar authentication tag
      └─ Guardar: password_cifrado, iv, tag, salt (base64)

4. BEGIN TRANSACTION:
   ├─ INSERT siesa_conexiones
   │  ├─ id, nombre, tipo, url, ambiente, estado = INACTIVO
   │  ├─ creado_por = usuarioAdmin.id
   │  └─ creado_en = NOW()
   │
   ├─ INSERT siesa_credenciales (múltiples tipos si aplica)
   │  ├─ usuario (plaintext OK, no es secret)
   │  ├─ password_cifrado, iv, tag, salt
   │  └─ activo = TRUE
   │
   └─ INSERT siesa_conexiones_logs
      ├─ accion = CREATE
      ├─ resultado = ÉXITO
      ├─ usuario_app_id = usuarioAdmin.id
      └─ mensaje = "Nueva conexión creada"

5. Emitir evento:
   └─ SIESAConnectionCreatedEvent(connectionId, tipo, ambiente)

6. Retornar DTO (SIN credenciales en plaintext)
```

**Retorno:**
```typescript
{
  id: string (UUID),
  nombre_conexion: string,
  tipo_conexion: string,
  ambiente: string,
  estado: 'INACTIVO',
  ultima_conexion: null,
  mensaje: 'Conexión creada. Estado: INACTIVO. Prueba antes de activar.',
  requiereUiProbar: true
}
```

---

## Método 2: `testConnection()`

**Firma:**
```typescript
async testConnection(
  connectionId: string,
  usuarioAdmin: { id: number; email: string }
): Promise<TestConnectionResult>
```

**Validaciones:**

```
✓ conexión existe y está activa (activo = true)
✓ usuarioAdmin.role === 'ADMIN' o 'GESTOR_INTEGRACIONES'
```

**Proceso Interno (CRÍTICO):**

```
1. Obtener conexión (SELECT siesa_conexiones WHERE id = ...)

2. Obtener credenciales activas (SELECT siesa_credenciales 
   WHERE conexion_id = ... AND activo = true)

3. Descifrar credenciales EN MEMORIA SOLAMENTE:
   ├─ Obtener clave maestra del env var
   ├─ Desencriptar AES-256-GCM usando iv, tag, salt
   ├─ password_plaintext = solo en memoria (NO persistir)
   └─ NUNCA guardar plaintext en BD

4. Construir payload SIESA según tipo:
   ├─ Si NOMINA_WEB:
   │  ├─ url = conexion.url
   │  ├─ usuario = credencial.usuario
   │  └─ password = password_plaintext (descifrado)
   │
   └─ Si ENTERPRISE:
      ├─ url = conexion.url_logon
      ├─ modo = conexion.modo_acceso
      ├─ usuario = credencial.usuario
      └─ password = password_plaintext

5. HTTP POST a SIESA:
   ├─ Timeout: 30 segundos (hard limit)
   ├─ Retry: NO (una sola prueba)
   ├─ Headers: Content-Type, User-Agent
   └─ Body: usuario, password cifrados en tránsito (HTTPS)

6. Procesar respuesta:
   ├─ 200 OK: Autenticación exitosa
   │  ├─ Guardar: ultima_conexion = NOW()
   │  ├─ Guardar: ultimo_resultado = "ÉXITO (5.2s)"
   │  ├─ Guardar: estado = ACTIVO (opcionalmente)
   │  └─ Resultado: success
   │
   ├─ 401 Unauthorized: Credenciales inválidas
   │  ├─ Guardar: ultimo_resultado = "FALLO - Credenciales inválidas"
   │  ├─ Resultado: failure
   │  └─ Mensaje: "Usuario o contraseña incorrectos" (genérico)
   │
   ├─ Timeout / Network error:
   │  ├─ Guardar: ultimo_resultado = "FALLO - Timeout 30s"
   │  ├─ Resultado: reintentable
   │  └─ Mensaje: "La conexión tardó demasiado. Intenta más tarde."
   │
   └─ 5xx Server error:
      ├─ Guardar: ultimo_resultado = "FALLO - Servidor SIESA (500)"
      ├─ Resultado: reintentable
      └─ Mensaje: "El servidor SIESA está experimentando problemas."

7. UPDATE siesa_conexiones:
   ├─ ultima_conexion = NOW()
   ├─ ultimo_resultado = "ÉXITO" o "FALLO - {motivo}"
   └─ actualizado_en = NOW()

8. INSERT siesa_conexiones_logs:
   ├─ accion = TEST
   ├─ resultado = ÉXITO / FALLO
   ├─ usuario_app_id = usuarioAdmin.id
   ├─ ip_origen = req.ip
   ├─ motivo_fallo = null (si éxito) o "Credenciales inválidas" (si fallo)
   └─ fecha_hora = NOW()

9. Emitir evento:
   ├─ Si éxito: SIESAConnectionTestSuccessEvent(...)
   └─ Si fallo: SIESAConnectionTestFailedEvent(...)

10. NUNCA guardar password_plaintext en ningún lado
    └─ Limpiar variable de memoria
```

**Retorno (Éxito):**
```typescript
{
  success: true,
  connectionId: string,
  mensaje: "Conexión exitosa",
  detalles: {
    autenticacion: "OK",
    permisos: "OK (Instelec_Real accesible)",
    latencia: "2.3 segundos",
    versionSIESA: "9.3.1"
  },
  timestamp: Date
}
```

**Retorno (Fallo):**
```typescript
{
  success: false,
  connectionId: string,
  error_codigo: "AUTH_FAILED",
  mensaje: "Credenciales inválidas", // Genérico, sin exponer detalles
  reintentable: true,
  timestamp: Date
}
```

---

## Método 3: `activateConnection()`

**Firma:**
```typescript
async activateConnection(
  connectionId: string,
  usuarioAdmin: { id: number; email: string }
): Promise<ActivationResult>
```

**Validaciones:**

```
✓ Conexión existe
✓ Usuario es ADMIN
✓ Última prueba fue exitosa (último_resultado contiene ÉXITO)
✓ Credenciales están vigentes
```

**Proceso Interno:**

```
BEGIN TRANSACTION

1. Validar precondiciones:
   ├─ SELECT siesa_conexiones WHERE id = connectionId
   ├─ Si estado != INACTIVO: Error "Ya está activa"
   ├─ Si ultimo_resultado NO contiene "ÉXITO": 
   │  └─ Error "Debes probar conexión antes de activar"
   └─ Si no existe: 404 Not Found

2. Desactivar otra conexión del mismo tipo (si existe):
   ├─ UPDATE siesa_conexiones
   │  ├─ SET estado = INACTIVO
   │  ├─ WHERE tipo_conexion = connectionTipoConexion
   │  ├─ AND id != connectionId
   │  ├─ AND estado = ACTIVO
   │  └─ LIMIT 1
   │
   └─ UPDATE siesa_credenciales (cascada)
      ├─ SET activo = FALSE
      ├─ WHERE conexion_id = [el desactivado]
      └─ (Trigger puede hacerlo automático)

3. Activar la nueva conexión:
   ├─ UPDATE siesa_conexiones
   │  ├─ SET estado = ACTIVO
   │  ├─ SET version += 1 (optimistic locking)
   │  └─ WHERE id = connectionId
   │
   └─ UPDATE siesa_credenciales
      ├─ SET activo = TRUE
      ├─ WHERE conexion_id = connectionId
      └─ (Trigger puede hacerlo automático)

4. Registrar auditoría:
   └─ INSERT siesa_conexiones_logs
      ├─ accion = ACTIVATE
      ├─ resultado = ÉXITO
      ├─ usuario_app_id = usuarioAdmin.id
      ├─ mensaje = "Conexión X activada (desactivó Y)"
      └─ detalle_adicional = JSON {
         "desactivada_anterior": "connectionId_anterior"
      }

5. COMMIT

6. Emitir evento:
   └─ SIESAConnectionActivatedEvent(
      connectionId, 
      connectionAnteriorDesactivada
   )

7. Notificar otros contextos:
   ├─ InventarioContext: Recargar con nueva conexión
   └─ NominaContext: Recargar con nueva conexión (si aplica)
```

**Retorno:**
```typescript
{
  success: true,
  connectionId: string,
  connectionAnteriorDesactivada?: string,
  mensaje: "Conexión activada exitosamente",
  timestamp: Date
}
```

---

## Método 4: `editConnection()`

**Firma:**
```typescript
async editConnection(
  connectionId: string,
  updateData: {
    nombre_conexion?: string;
    url?: string;
    ambiente?: string;
    usuario_seguridad_interna?: string;
    password_seguridad_interna?: string; // Vacío = no cambiar
    uso_principal?: string;
    // ... otros campos
  },
  usuarioAdmin: { id: number; email: string }
): Promise<ConnectionDTO>
```

**Validaciones:**

```
✓ Usuario es ADMIN
✓ Conexión existe
✓ Si nombre_conexion cambió: no existe otro con ese nombre
✓ Si url cambió: es URL válida
✓ Si password cambió: cumple requisitos (length, etc.)
```

**Proceso Interno:**

```
BEGIN TRANSACTION

1. Obtener conexión actual (SELECT ... FOR UPDATE, lock)

2. Preparar cambios:
   ├─ Si password_seguridad_interna NO está vacío:
   │  ├─ Cifrar nueva contraseña (AES-256-GCM)
   │  ├─ Generar nuevo IV, tag, salt
   │  └─ guardar en payload
   │
   └─ Si password está vacío:
      └─ NO cambiar, guardar oldPassword

3. UPDATE siesa_conexiones:
   ├─ SET nombre_conexion = nuevo (si cambió)
   ├─ SET url = nuevo (si cambió)
   ├─ SET ambiente = nuevo (si cambió)
   ├─ SET uso_principal = nuevo (si cambió)
   ├─ SET actualizado_por_usuario_id = usuarioAdmin.id
   ├─ SET actualizado_en = NOW()
   ├─ SET version += 1 (optimistic locking)
   └─ WHERE id = connectionId

4. Si password cambió:
   └─ UPDATE siesa_credenciales
      ├─ SET password_cifrado = nuevo
      ├─ SET iv = nuevo
      ├─ SET tag = nuevo
      ├─ SET salt = nuevo
      ├─ SET fecha_ultima_actualizacion = NOW()
      ├─ SET actualizado_por_usuario_id = usuarioAdmin.id
      └─ WHERE conexion_id = connectionId

5. Registrar cambios en auditoría:
   └─ INSERT siesa_conexiones_logs
      ├─ accion = UPDATE
      ├─ resultado = ÉXITO
      ├─ campos_modificados = JSON {
      │  "url": { "antes": "https://old...", "despues": "https://new..." },
      │  "ambiente": { "antes": "TEST", "despues": "PROD" },
      │  "usuario": { "antes": "user1", "despues": "user2" },
      │  (NO incluir password en cambios)
      │ }
      └─ usuario_app_id = usuarioAdmin.id

6. COMMIT

7. Emitir evento:
   └─ SIESACredentialUpdatedEvent(connectionId, campos_modificados)

8. Si cambió algo crítico (url, ambiente):
   ├─ Avisar que debe probar nuevamente
   └─ Cambiar estado a PRUEBA_PENDIENTE (opcionalmente)
```

**Retorno:**
```typescript
{
  id: string,
  nombre_conexion: string,
  // ... otros campos
  mensaje: "Conexión actualizada. Se recomienda probar la conexión.",
  camposModificados: ["url", "usuario"]
}
```

---

## Método 5: `deactivateConnection()`

**Firma:**
```typescript
async deactivateConnection(
  connectionId: string,
  usuarioAdmin: { id: number; email: string }
): Promise<DeactivationResult>
```

**Validaciones:**

```
✓ Usuario es ADMIN
✓ Conexión existe
✓ Conexión está ACTIVA
```

**Proceso Interno:**

```
BEGIN TRANSACTION

1. Validar que existe fallback (otra conexión ACTIVA del mismo tipo):
   ├─ SELECT siesa_conexiones
   │  ├─ WHERE tipo_conexion = conn.tipo
   │  ├─ AND id != connectionId
   │  ├─ AND estado = ACTIVO
   │  └─ AND activo = TRUE
   │
   └─ Si no existe fallback:
      └─ Mostrar advertencia (pero permitir desactivar)

2. UPDATE siesa_conexiones:
   ├─ SET estado = INACTIVO
   ├─ SET version += 1
   └─ WHERE id = connectionId

3. UPDATE siesa_credenciales:
   ├─ SET activo = FALSE
   └─ WHERE conexion_id = connectionId

4. INSERT siesa_conexiones_logs:
   ├─ accion = DEACTIVATE
   ├─ resultado = ÉXITO
   ├─ usuario_app_id = usuarioAdmin.id
   └─ mensaje = "Conexión desactivada"

5. COMMIT

6. Emitir evento:
   └─ SIESAConnectionDeactivatedEvent(connectionId, tipo_conexion)
```

**Retorno:**
```typescript
{
  success: true,
  connectionId: string,
  mensaje: "Conexión desactivada",
  advertencia?: "No hay otra conexión SIESA Enterprise ACTIVA como fallback"
}
```

---

## Método 6: `encryptCredential()` (Utility)

**Firma:**
```typescript
private encryptCredential(
  password: string
): {
  password_cifrado: Buffer;
  iv: Buffer;
  tag: Buffer;
  salt: Buffer;
  algoritmo: string;
}
```

**Proceso:**

```
1. Obtener clave maestra:
   ├─ const MASTER_KEY = process.env.SIESA_MASTER_KEY
   ├─ Si no existe: throw Error("SIESA_MASTER_KEY no configurada")
   └─ Validar length (32 bytes para AES-256)

2. Generar IV (Initialization Vector):
   ├─ crypto.randomBytes(16)
   └─ 16 bytes = 128 bits (requerido para GCM)

3. Generar salt (si es necesario):
   ├─ crypto.randomBytes(16)
   └─ Usar si se hace key derivation adicional

4. Encriptar con AES-256-GCM:
   ├─ const cipher = crypto.createCipheriv('aes-256-gcm', MASTER_KEY, iv)
   ├─ cipher.update(password, 'utf8')
   ├─ const encrypted = cipher.final()
   ├─ const tag = cipher.getAuthTag() // GCM authentication tag
   └─ Retornar: encrypted, iv, tag, salt, algo

5. Retorno (para almacenar):
   ├─ password_cifrado = Buffer.concat([encrypted]).toString('base64')
   ├─ iv = iv.toString('base64')
   ├─ tag = tag.toString('base64')
   ├─ salt = salt.toString('base64')
   └─ algoritmo = 'AES-256-GCM'
```

---

## Método 7: `decryptCredential()` (Utility)

**Firma:**
```typescript
private decryptCredential(
  encryptedData: {
    password_cifrado: string; // base64
    iv: string;
    tag: string;
    salt?: string;
  }
): string
```

**Proceso:**

```
1. Obtener clave maestra (same as encrypt):
   ├─ const MASTER_KEY = process.env.SIESA_MASTER_KEY
   └─ Validar length

2. Convertir de base64 a Buffer:
   ├─ const encrypted = Buffer.from(encryptedData.password_cifrado, 'base64')
   ├─ const iv = Buffer.from(encryptedData.iv, 'base64')
   ├─ const tag = Buffer.from(encryptedData.tag, 'base64')
   └─ const salt = Buffer.from(encryptedData.salt || '', 'base64')

3. Desencriptar con AES-256-GCM:
   ├─ const decipher = crypto.createDecipheriv('aes-256-gcm', MASTER_KEY, iv)
   ├─ decipher.setAuthTag(tag)
   ├─ const decrypted = decipher.update(encrypted, null, 'utf8')
   ├─ decrypted += decipher.final('utf8')
   └─ Retornar: decrypted (plaintext password)

4. Retorno:
   └─ password_plaintext (string, en memoria solamente)
```

**CRÍTICO:**
- Nunca guardar plaintext en BD
- Nunca loguear plaintext
- Nunca retornar plaintext en respuesta HTTP
- Limpiar variable de memoria después de usarla

---

# 🔄 TRANSACCIONALIDAD

## ACID Guarantees

**Atomicidad:**
```
BEGIN TRANSACTION
  ├─ UPDATE siesa_conexiones
  ├─ UPDATE siesa_credenciales (si aplica)
  └─ INSERT siesa_conexiones_logs
COMMIT (todo o nada)
ROLLBACK (si error)
```

**Consistencia:**
```
✓ Restricciones CHECK verificadas
✓ Foreign keys validadas
✓ Una sola ACTIVA por tipo
✓ Credenciales coherentes con conexión
```

**Aislamiento:**
```
REPEATABLE READ (default MySQL InnoDB)
├─ SELECT ... FOR UPDATE (lock pessimistic durante edición)
└─ Evita race conditions en activación
```

**Durabilidad:**
```
✓ Innodb_flush_log_at_trx_commit = 1 (sync every commit)
✓ Binlog habilitado para recovery
```

---

# 📊 EVENTOS DE DOMINIO

```
1. SIESAConnectionCreatedEvent
   └─ connectionId, tipo, ambiente, creado_por, timestamp

2. SIESAConnectionTestSuccessEvent
   └─ connectionId, latencia_ms, versionSIESA, timestamp

3. SIESAConnectionTestFailedEvent
   └─ connectionId, error_code, motivo (sin password), reintentable, timestamp

4. SIESAConnectionActivatedEvent
   └─ connectionId, desactivada_anterior?, timestamp

5. SIESAConnectionDeactivatedEvent
   └─ connectionId, timestamp

6. SIESACredentialUpdatedEvent
   └─ connectionId, tipo_credencial, campos_modificados, timestamp
```

---

# 🔐 Seguridad Implementada en Backend

```
1. Cifrado de Credenciales:
   ├─ AES-256-GCM con clave maestra
   ├─ IV aleatorio por cada credencial
   ├─ Authentication tag para integridad
   └─ Desencripción solo en memoria (no persistente)

2. Autorización:
   ├─ @Authorized(roles: ['ADMIN'])
   ├─ @Authorized(roles: ['ADMIN', 'GESTOR_INTEGRACIONES']) para test
   └─ Valida en cada endpoint

3. Auditoría:
   ├─ Cada operación registra usuario, IP, timestamp
   ├─ Cambios registran "antes" y "después" (no passwords)
   └─ Fallos registran motivo genérico (sin exponer credenciales)

4. No Logging de Credenciales:
   ├─ Logger.info() NUNCA incluye password
   ├─ Error messages NUNCA mencionan password exacto
   ├─ Stack traces NUNCA muestran valores encriptados

5. Rate Limiting:
   ├─ Test connection: máximo 5 por minuto por usuario
   ├─ Create connection: máximo 1 por minuto por usuario
   └─ Evita fuerza bruta contra SIESA
```

---

**Documento:** Servicio Backend Gestión Conexiones SIESA
**Versión:** 1.0
**Última actualización:** 2026-04-28
**Estado:** 🟢 Completo
**Criticidad:** 🔴 CRÍTICA (Manejo de Credenciales)
