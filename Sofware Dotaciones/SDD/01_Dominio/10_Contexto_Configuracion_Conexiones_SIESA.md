# Dominio: Contexto de Configuración de Conexiones SIESA

## 🎯 Propósito

Definir el bounded context de DDD para gestión de configuraciones de conexión a SIESA Enterprise, incluyendo autenticación, cifrado de credenciales, auditoría y validación de conectividad.

---

# 📍 BOUNDED CONTEXT: Configuración de Conexiones SIESA

## Nombre Canónico

**"SIESA Connection Management Context"** o **"Contexto de Gestión de Conexiones SIESA"**

---

# 🏛️ INVARIANTES DE NEGOCIO

Las siguientes invariantes DEBEN cumplirse en TODO momento (son restricciones de dominio, no validaciones):

1. **Invariante: Credenciales Siempre Cifradas**
   - Una contraseña NUNCA puede existir en texto plano en la BD
   - Una contraseña NUNCA puede existir en texto plano en logs
   - Una contraseña NUNCA puede existir en texto plano en mensajes de error
   - Si se incumple: Lanzar `CredentialEncryptionViolationException`

2. **Invariante: Coherencia Credenciales-Conexión**
   - Cada conexión SIESA tiene al menos 1 conjunto de credenciales activo
   - Credenciales sin conexión padre no pueden existir (huérfanas)
   - Si conexión es INACTIVA, todas sus credenciales deben ser inactivas
   - Si se incumple: Lanzar `CredentialOrphanException`

3. **Invariante: Una Conexión Activa por Tipo**
   - Solo UNA conexión SIESA Nómina Web puede estar ACTIVA a la vez
   - Solo UNA conexión SIESA Enterprise puede estar ACTIVA a la vez
   - (Permite múltiples para fallover, pero solo 1 activa)
   - Si se incumple: Lanzar `MultipleActiveConnectionsException`

4. **Invariante: Auditoría Completa**
   - Cada operación (crear, actualizar, probar, activar, desactivar) debe generar log
   - Log debe incluir: usuario, fecha/hora, IP, acción, resultado
   - Si conexión falla, motivo del error debe estar en log
   - Si se incumple: Lanzar `AuditLogViolationException`

5. **Invariante: Credenciales Reversibles si Se Reutilizan**
   - Si la app reutiliza contraseña para iniciar sesión en SIESA: USE CIFRADO REVERSIBLE
   - NO use hash (no puede descifrarse)
   - NUNCA use plaintext
   - Clave maestra debe estar protegida (env var, no código)
   - Si se incumple: Lanzar `IrreversibleEncryptionException`

6. **Invariante: Solo Administradores Pueden Gestionar Conexiones**
   - CREATE conexión → Solo rol ADMIN
   - UPDATE conexión → Solo rol ADMIN
   - DELETE/DESACTIVAR conexión → Solo rol ADMIN
   - PROBAR conexión → Solo rol ADMIN o GESTOR (auditable)
   - Si se incumple: Lanzar `UnauthorizedConnectionModificationException`

7. **Invariante: No Evadir Captchas/Controles SIESA**
   - La app NUNCA debe intentar automatizar captchas
   - La app NUNCA debe intentar evadir autenticación multi-factor (2FA)
   - La app NUNCA debe usar scrapers o bots no autorizados
   - Si se incumple: Violación de términos SIESA + riesgo de bloqueo

8. **Invariante: Usuarios Técnicos con Permisos Mínimos**
   - Usuario de conexión en SIESA debe ser técnico (no personal)
   - Usuario debe tener SOLO permisos necesarios
   - Recomendación: Usuario debe ser de lectura (para inventario)
   - Si se incumple: Riesgo de seguridad, auditoría SIESA puede fallar

9. **Invariante: Última Conexión Registrada**
   - Cada conexión registra `ultima_conexion` = fecha/hora último éxito
   - Cada conexión registra `ultimo_resultado` = estado último intento
   - Datos son read-only (solo actualizar en success/failure)
   - Si se incumple: Histórico de conectividad incompleto

10. **Invariante: Separación de Credenciales por Tipo SIESA**
    - Credenciales Nómina Web ≠ Credenciales Enterprise
    - Tipos: "NOMINA_WEB" vs "ENTERPRISE" vs "PORTAL" vs "SEGURIDAD_INTERNA"
    - Cada tipo tiene campos específicos
    - Si se incumple: Datos inconsistentes, fallos de autenticación

11. **Invariante: Ambiente Debe Coincidir Entre Conexión y Credencial**
    - Ambiente de conexión (DEV, TEST, PROD)
    - Credenciales deben ser para el mismo ambiente
    - No permitir mezclar credenciales DEV con conexión PROD
    - Si se incumple: Fallo de autenticación o acceso a BD incorrecta

12. **Invariante: Contraseña Nunca Devuelta Después de Guardar**
    - GET /api/conexiones/{id} NUNCA retorna password_cifrado en plaintext
    - Si usuario necesita cambiar: Debe reescribir (no muestra anterior)
    - En auditoria: Mostrar fecha cambio, NO valor anterior/nuevo
    - Si se incumple: Exposición de credenciales

---

# 📚 LENGUAJE UBICUO (Ubiquitous Language)

## Términos del Dominio

| Término | Definición | Ejemplo |
|---|---|---|
| **Conexión SIESA** | Configuración de URL, ambiente, tipo, datos de acceso a SIESA | "Conexión: SIESA Enterprise Producción" |
| **Credencial** | Par de usuario + contraseña cifrada para autenticarse en SIESA | "Usuario: siesa_tecnico_eppmep" |
| **Cifrado Reversible** | Algoritmo que permite desencriptar contraseña (no hash) | "AES-256-GCM con clave maestra" |
| **Tipo de Conexión** | Categoría de SIESA (Nómina Web o Enterprise) | "NOMINA_WEB", "ENTERPRISE" |
| **Ambiente** | Instancia SIESA (DEV, TEST, STAGING, PROD) | "PRODUCCION", "TESTING" |
| **Prueba de Conexión** | Test de autenticación a SIESA sin guardar datos | "POST /api/conexiones/test" |
| **Activación** | Cambiar conexión a estado ACTIVO (una única por tipo) | "Activar conexión Nómina Web" |
| **Desactivación** | Cambiar conexión a INACTIVO (no la elimina) | "Desactivar conexión anterior" |
| **Auditoría** | Log de quién hizo qué, cuándo, desde dónde | "ADMIN creó conexión SIESA Enterprise" |
| **Permisos Mínimos** | Usuario técnico en SIESA con acceso limitado | "Usuario solo lectura de inventario" |
| **Credencial Huérfana** | Credencial sin conexión padre | "Credencial sin conexion_id válido" |
| **Failover** | Cambiar de conexión activa a fallback | "Si Enterprise falla, usar Enterprise_Backup" |
| **Clave Maestra** | Secret key para cifrar/desencriptar contraseñas | "Guardada en environment variable" |

---

# 🎭 ACTORES Y ROLES

| Actor | Rol | Permisos |
|---|---|---|
| **Administrador Sistema** | ADMIN | Crear, editar, eliminar, probar, activar, desactivar conexiones |
| **Gestor de Integraciones** | GESTOR_INTEGRACIONES | Probar, ver estado conexiones, ver logs (no editar credentials) |
| **DBA** | DBA | Ver conexiones, auditoría, backup credenciales (role especial) |
| **Usuario Final** | USUARIO | Ver estado conexiones (no interactuar) |
| **Sistema (API)** | SYSTEM | Usar credenciales para conectar a SIESA (interno, no UI) |

---

# 📊 AGREGADOS Y ENTITIES

## Agregado: `SIESAConnection`

**Aggregate Root:** `SIESAConnection`

```
SIESAConnection (Aggregate Root)
├─ id: UUID
├─ nombre_conexion: string
├─ tipo_conexion: enum (NOMINA_WEB, ENTERPRISE)
├─ url: string
├─ ambiente: enum (DEV, TEST, STAGING, PROD)
├─ estado: enum (ACTIVO, INACTIVO, PRUEBA_PENDIENTE, ERROR)
├─ uso_principal: string (descripción de para qué se usa)
├─ ultima_conexion: Date (last successful connection)
├─ ultimo_resultado: string (success/failure message)
├─
├─ Credenciales (Value Object Collection)
│  ├─ credencial_id: UUID
│  ├─ tipo_credencial: enum (PORTAL, SEGURIDAD_INTERNA, etc.)
│  ├─ usuario: string
│  ├─ password_cifrado: EncryptedPassword (Value Object)
│  └─ activo: boolean
│
├─ Metadata (Value Object)
│  ├─ creado_por: Usuario (reference)
│  ├─ creado_en: Date
│  ├─ actualizado_por: Usuario (reference)
│  ├─ actualizado_en: Date
│  └─ version: number (para optimistic locking)
│
└─ Logs (Value Object Collection)
   ├─ log_id: UUID
   ├─ accion: enum (CREATE, UPDATE, TEST, ACTIVATE, DEACTIVATE)
   ├─ resultado: enum (EXITO, FALLO)
   ├─ fecha_hora: Date
   ├─ usuario: Usuario
   └─ detalles: string
```

## Value Objects

**`EncryptedPassword`:**
```
{
  password_cifrado: string (base64),
  algoritmo_cifrado: string ("AES-256-GCM"),
  iv: string (initialization vector, base64),
  tag: string (authentication tag, base64),
  salt: string (derivation salt, base64) - si aplica
  fecha_encriptacion: Date
}
```

---

# 🔄 CASOS DE USO PRINCIPALES

### UC-1: Crear Nueva Conexión SIESA

**Actor:** Administrador
**Flujo:**
```
1. Admin accede a "Configuración > Conexiones SIESA"
2. Click "Nueva Conexión"
3. Selecciona tipo (NOMINA_WEB o ENTERPRISE)
4. Completa formulario (url, ambiente, datos conexión)
5. Click "Guardar"
6. Sistema: Cifra credenciales, guarda en BD, genera log
7. Resultado: Conexión creada, INACTIVA por defecto
```

**Invariantes Validadas:**
- Solo ADMIN puede crear ✓
- Credenciales cifradas antes de guardar ✓
- Log auditado ✓
- Credencial no devuelta en respuesta ✓

---

### UC-2: Probar Conexión

**Actor:** Administrador
**Flujo:**
```
1. Admin selecciona conexión
2. Click "Probar Conexión"
3. Sistema descifra credencial (clave maestra)
4. Sistema intenta autenticarse en SIESA (sin cambios)
5. Resultado: Éxito / Fallo
6. Sistema registra: timestamp, resultado, IP, usuario
7. Si éxito: Mostrar "Conexión OK"
8. Si fallo: Mostrar error (sin exponer credencial)
```

**Invariantes Validadas:**
- Credencial desencriptada solo en memoria ✓
- No guardar credencial en plaintext ✓
- Auditar prueba ✓
- No exponer contraseña en error ✓

---

### UC-3: Activar Conexión

**Actor:** Administrador
**Flujo:**
```
1. Admin selecciona conexión (estado INACTIVO)
2. Click "Activar"
3. Sistema valida:
   - Solo 1 ACTIVA por tipo (desactivar anterior si existe)
   - Credenciales vigentes
   - Último test exitoso
4. Cambiar estado a ACTIVO
5. Generar log: "Admin activó conexión X"
6. Otras conexiones del mismo tipo → INACTIVO
```

**Invariantes Validadas:**
- Una sola ACTIVA por tipo ✓
- Auditoría ✓

---

### UC-4: Editar Credenciales

**Actor:** Administrador
**Flujo:**
```
1. Admin selecciona conexión
2. Click "Editar"
3. Formulario muestra campos de conexión
4. Campo "Contraseña": Vacío (nunca muestra valor anterior)
5. Admin reescribe contraseña
6. Click "Guardar"
7. Sistema: Cifra nueva contraseña, actualiza BD
8. Log: "Admin cambió credenciales conexión X" (sin mostrar valores)
```

**Invariantes Validadas:**
- Credencial nunca mostrada después de guardar ✓
- Cifrado reversible ✓
- Auditoría sin exponer valores ✓

---

### UC-5: Desactivar Conexión

**Actor:** Administrador
**Flujo:**
```
1. Admin selecciona conexión ACTIVA
2. Click "Desactivar"
3. Validar si hay fallover disponible
4. Cambiar estado a INACTIVO
5. Log: "Admin desactivó conexión X"
```

**Invariantes Validadas:**
- Auditoría ✓
- Conexión no eliminada, solo inactiva ✓

---

### UC-6: Ver Historial de Conexiones

**Actor:** Administrador, Gestor de Integraciones
**Flujo:**
```
1. Admin/Gestor selecciona conexión
2. Click "Ver Historial"
3. Tabla con logs:
   - Fecha/Hora
   - Acción (CREATE, UPDATE, TEST, ACTIVATE, etc.)
   - Usuario
   - Resultado (ÉXITO, FALLO)
   - IP Origen
   - Detalles (sin exponer credenciales)
4. Filtrar por rango de fechas, acción, resultado
```

**Invariantes Validadas:**
- Auditoría completa ✓
- Sin exponer credenciales en logs ✓

---

# 📤 EVENTOS DE DOMINIO

```
1. SIESAConnectionCreatedEvent
   ├─ connectionId: UUID
   ├─ tipo_conexion: string
   ├─ ambiente: string
   ├─ creado_por: Usuario
   └─ timestamp: Date

2. SIESAConnectionTestSuccessEvent
   ├─ connectionId: UUID
   ├─ timestamp: Date
   ├─ usuario: Usuario
   └─ mensaje: "Conexión exitosa"

3. SIESAConnectionTestFailedEvent
   ├─ connectionId: UUID
   ├─ timestamp: Date
   ├─ usuario: Usuario
   ├─ motivo_fallo: string (sin exponer credencial)
   └─ reintentable: boolean

4. SIESAConnectionActivatedEvent
   ├─ connectionId: UUID
   ├─ tipo_conexion: string
   ├─ activado_por: Usuario
   ├─ connectionId_anterior_desactivada: UUID (si aplica)
   └─ timestamp: Date

5. SIESAConnectionDeactivatedEvent
   ├─ connectionId: UUID
   ├─ desactivado_por: Usuario
   └─ timestamp: Date

6. SIESACredentialUpdatedEvent
   ├─ connectionId: UUID
   ├─ tipo_credencial: string
   ├─ usuario: Usuario (nuevo usuario, no contraseña)
   ├─ actualizado_por: Usuario
   └─ timestamp: Date

7. SIESACredentialCompromisedEvent (alerta)
   ├─ connectionId: UUID
   ├─ motivo: "Multiple failed attempts", etc.
   ├─ alertado_a: ADMIN
   └─ timestamp: Date
```

**Subscribers (otros bounded contexts):**
- **InventarioContext:** Si SIESA Enterprise activada → Recargar inventario
- **NominaContext:** Si SIESA Nómina Web activada → Recargar personal
- **AlertaContext:** Si prueba fallida → Notificar admin
- **AuditoriaContext:** Todo evento → Registrar en auditoría central

---

# 🎯 MÉTRICAS DE ÉXITO DEL BOUNDED CONTEXT

- ✅ Credenciales NUNCA guardadas en plaintext
- ✅ 100% de operaciones auditadas
- ✅ Pruebas de conexión completadas en < 10s
- ✅ Encriptación reversible funcionando sin exponer secretos
- ✅ Una sola conexión ACTIVA por tipo
- ✅ 0 credenciales huérfanas o inconsistentes
- ✅ Logs sin exposición de credenciales
- ✅ Solo ADMIN puede crear/editar conexiones
- ✅ Failover disponible (múltiples conexiones INACTIVAS para backup)

---

# 🔐 Restricciones de Seguridad (Enfatizadas)

Este contexto tiene RESTRICCIONES CRÍTICAS DE SEGURIDAD:

1. **Nunca** guardar plaintext passwords
2. **Nunca** mostrar passwords después de guardar
3. **Nunca** incluir passwords en logs
4. **Nunca** permitir no-admins crear/editar conexiones
5. **Nunca** evitar captchas o controles SIESA
6. **Siempre** auditar TODO
7. **Siempre** usar clave maestra protegida
8. **Siempre** usar cifrado reversible (AES-256-GCM)

---

**Documento:** Contexto Configuración Conexiones SIESA (DDD)
**Versión:** 1.0
**Última actualización:** 2026-04-28
**Estado:** 🟢 Completo
**Criticidad:** 🔴 CRÍTICA (Seguridad de Credenciales)
