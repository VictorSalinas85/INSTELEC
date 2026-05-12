# 23 - Decisión Arquitectónica: Backend Local y Ejecución SIESA con Credenciales Técnicas

## 1. Contexto

El sistema **INSTELEC Dotaciones y Seguridad** se desplegará inicialmente en un **servidor local**.  
La aplicación será usada por varios usuarios ubicados en diferentes frentes, proyectos, centros de operación o bodegas.

Aunque varios usuarios interactúen desde el frontend, las operaciones críticas contra SIESA deben ser ejecutadas de forma controlada desde el backend/RPA.

---

## 2. Decisión principal

La aplicación **no debe usar las credenciales SIESA de los usuarios finales para ejecutar procesos en el ERP**.

Todas las operaciones técnicas contra SIESA deben ser ejecutadas por el backend/RPA mediante **credenciales técnicas controladas**, almacenadas de forma segura y administradas por un rol autorizado.

Los usuarios de la app podrán estar relacionados con un usuario SIESA solo para fines de:

- Trazabilidad.
- Auditoría.
- Identificación funcional.
- Asociación de responsable operativo.

Pero el frontend no debe manejar ni almacenar contraseñas de SIESA.

---

## 3. Flujo correcto de ejecución

```text
Usuario App
  ↓
Frontend Web
  ↓
Backend API local
  ↓
Caso de uso
  ↓
RPA / Integración SIESA
  ↓
SIESA
```

---

## 4. Reglas obligatorias

| Regla | Descripción |
|---|---|
| Credenciales SIESA protegidas | Las claves SIESA solo pueden almacenarse y usarse desde backend, cifradas o protegidas. |
| Frontend sin credenciales SIESA | El frontend nunca debe pedir, guardar ni enviar claves reales de SIESA. |
| Usuario SIESA referencial | El usuario de la app puede tener un campo `usuario_siesa_codigo` solo para auditoría. |
| Ejecución controlada | Sincronización de personal, inventario y SDI se ejecutan desde backend/RPA. |
| Concurrencia controlada | El backend debe evitar ejecuciones duplicadas de RPA sobre la misma entrega. |
| Auditoría obligatoria | Toda acción ejecutada en SIESA debe registrar usuario app, usuario técnico SIESA, fecha, estado y resultado. |
| Servidor local | El backend local debe centralizar acceso a base de datos, RPA, SIESA y APIs. |

---

## 5. Uso de SIESA por proceso

| Proceso | Quién inicia | Quién ejecuta técnicamente en SIESA | Observación |
|---|---|---|---|
| Sincronización personal | Job / administrador | Backend/RPA con credencial técnica Nómina | Cada 24 horas o manual controlado |
| Sincronización inventario | Job / administrador | Backend/RPA con credencial técnica Comercial | Cada 24 horas o manual controlado |
| Entrega dotación/EPP | Usuario app | Backend/RPA con credencial técnica Comercial | Se asocia al usuario app que inició |
| Generación SDI | Backend/RPA | Usuario técnico SIESA | Debe devolver número SDI y estado |
| Conciliación | Usuario app autorizado | Backend valida contra SIESA | Requiere documento firmado |

---

## 6. Relación usuario app ↔ usuario SIESA

La tabla `usuarios` debe permitir asociar un identificador SIESA referencial:

```text
usuario_siesa_codigo
usuario_siesa_nombre
```

Esto no representa credenciales.  
No debe almacenarse contraseña SIESA del usuario final.

Uso:

```text
Entrega creada por:
usuario_app_id = 10
usuario_app_nombre = Víctor Salinas
usuario_siesa_codigo = Telec15
```

---

## 7. Credenciales técnicas SIESA

Las credenciales técnicas deben almacenarse en:

```text
siesa_credenciales
```

Y estar asociadas a:

```text
siesa_conexiones
```

Tipos recomendados:

- `nomina_personal`
- `comercial_inventarios`

Campos conceptuales mínimos:

```text
id
siesa_conexion_id
tipo_credencial
usuario_logon
clave_logon_cifrada
usuario_siesa
clave_siesa_cifrada
activo
fecha_ultima_rotacion
creado_en
actualizado_en
```

---

## 8. Pool de usuarios técnicos SIESA

Si en el futuro se requiere mayor concurrencia, el sistema puede manejar un pool controlado de usuarios técnicos SIESA.

Tabla sugerida:

```text
siesa_usuarios_tecnicos
```

Uso:

```text
bot_siesa_nomina_1
bot_siesa_comercial_1
bot_siesa_comercial_2
```

Reglas:

- El backend asigna un usuario técnico disponible.
- El RPA bloquea temporalmente el usuario mientras ejecuta.
- Al finalizar, libera sesión o marca error.
- Nunca se asigna el mismo usuario técnico a dos ejecuciones concurrentes incompatibles.

---

## 9. Control de sesiones RPA

Tabla sugerida:

```text
rpa_sesiones_siesa
```

Objetivo:

- Controlar si hay sesión activa.
- Evitar login repetitivo cuando sea viable.
- Evitar colisiones de sesión.
- Registrar inicio, fin, error y usuario técnico usado.

Estados sugeridos:

```text
disponible
en_uso
bloqueada
error
expirada
cerrada
```

---

## 10. Multiusuario y multiubicación

El backend debe estar preparado para varios usuarios y ubicaciones.

Debe soportar:

- Varios usuarios simultáneos.
- Diferentes centros de operación.
- Diferentes bodegas.
- Diferentes roles.
- Restricción por permisos.
- Auditoría por usuario.

Tablas sugeridas:

```text
usuarios_centros_operacion
usuarios_bodegas
usuarios_proyectos
```

Estas tablas permiten controlar qué puede consultar u operar cada usuario.

---

## 11. Endpoints relacionados

Los endpoints deben estar versionados:

```text
/api/v1/siesa/conexiones
/api/v1/siesa/conexiones/:id/probar
/api/v1/siesa/sincronizaciones/personal
/api/v1/siesa/sincronizaciones/inventario
/api/v1/rpa/sdi/ejecutar
/api/v1/rpa/sdi/:id/estado
/api/v1/entregas/:id/iniciar-sdi
/api/v1/entregas/:id/conciliar
```

---

## 12. Seguridad

Requisitos:

- Las credenciales SIESA deben estar cifradas.
- El frontend no debe recibir claves.
- Solo administradores pueden configurar conexiones.
- Todo uso de credenciales debe generar auditoría.
- Debe existir rotación controlada de credenciales.
- Los errores de RPA no deben exponer contraseñas en logs.

---

## 13. Conclusión

La arquitectura correcta es:

```text
Usuarios → Frontend → Backend local → RPA/Integración → SIESA
```

No se debe implementar:

```text
Frontend → Credenciales usuario SIESA → SIESA
```

El backend local es el centro de control operativo, seguridad, auditoría, RPA y consistencia de datos.
