# API Contract Pre-Frontend — INSTELEC Dotación & EPP

| Atributo | Detalle |
|---|---|
| Documento | 12_API_Contract_PreFrontend.md |
| Fecha | 2026-04-28 |
| Versión | 1.0 |
| Base URL | `/api/v1` |
| Auth | JWT (access) + refresh token |
| Fuente de modelo | `04_Modelo_Datos/12_DDL_MySQL_Consolidado_Corregido.md` + `04_Modelo_Datos/13_Schema_Prisma_Consolidado.md` |

---

## 1. Convenciones

### 1.1 Autenticación

- Header: `Authorization: Bearer <accessToken>`.
- `refreshToken` preferente vía cookie `httpOnly` (si se usa body, se acepta por compatibilidad).

### 1.2 Formato de respuesta

- Respuesta exitosa (lista):
```json
{ "data": [], "pagina": 1, "limite": 20, "total": 0, "totalPaginas": 0 }
```

- Respuesta exitosa (objeto):
```json
{ "data": { } }
```

- Error (consistente con `06_Backend/02_Validaciones_y_Errores.md`):
```json
{
  "error": {
    "code": "AUTH_001",
    "mensaje": "Credenciales inválidas",
    "timestamp": "2026-04-28T12:00:00.000Z",
    "requestId": "req_..."
  }
}
```

### 1.3 Paginación

- Parámetros: `pagina` (1..n), `limite` (1..100).
- Ordenamiento opcional: `orden=campo` y `direccion=asc|desc`.

---

## 2. Roles (RBAC)

Roles canónicos: `ADMIN`, `BODEGUERO`, `SUPERVISOR`, `VIEWER`.

Regla general:
- `VIEWER`: solo lectura.
- `BODEGUERO`: lectura + crear/gestionar entregas.
- `SUPERVISOR`: lectura + gestión operativa (incluye importaciones).
- `ADMIN`: todo + gestión usuarios/roles.

---

## 3. Auth

### POST `/auth/login`

Request:
```json
{ "email": "user@empresa.com", "password": "..." }
```

Response:
```json
{
  "data": {
    "accessToken": "...",
    "refreshToken": "...",
    "usuario": { "id": 1, "email": "user@empresa.com", "nombre": "...", "roles": ["BODEGUERO"] }
  }
}
```

### POST `/auth/refresh`

Request:
```json
{ "refreshToken": "..." }
```

Response:
```json
{ "data": { "accessToken": "..." } }
```

### POST `/auth/logout`

Response:
```json
{ "data": { "mensaje": "OK" } }
```

### GET `/auth/me`

Response:
```json
{ "data": { "id": 1, "email": "...", "nombre": "...", "roles": ["..."], "activo": true } }
```

---

## 4. Catálogos (Dimensiones)

> Consumidos por filtros y formularios.

### GET `/catalogos/bodegas` (VIEWER+)

Query opcional: `centro_operacion_id`.

### GET `/catalogos/centros-operacion` (VIEWER+)

### GET `/catalogos/cargos` (VIEWER+)

### GET `/catalogos/centros-costo` (VIEWER+)

### GET `/catalogos/proyectos` (VIEWER+)

### GET `/catalogos/unidades-negocio` (VIEWER+)

### GET `/catalogos/grupos-empleados` (VIEWER+)

---

## 5. Colaboradores

### GET `/colaboradores` (VIEWER+)

Query (opcionales):
- `q` (busca por `documento`, `nombre_completo`, `empleado_siesa`, `codigo_interno_siesa`)
- `activo=true|false`
- `centro_operacion_id`

### GET `/colaboradores/{id}` (VIEWER+)

### POST `/colaboradores` (ADMIN, SUPERVISOR)

> Uso excepcional (la carga preferente es por importación SIESA).

---

## 6. Inventario (snapshot SIESA)

**Fuente oficial:** `inventario_siesa_snapshot.cantidad_disponible_siesa` (ver decisión de stock).

### GET `/inventario/snapshot` (VIEWER+)

Query (opcionales):
- `bodega_id`
- `referencia_siesa`
- `color`
- `talla`
- `q` (texto libre)

Response (ejemplo):
```json
{
  "data": [
    {
      "id": 10,
      "bodega_id": 1,
      "centro_operacion_id": 2,
      "referencia_siesa": "ABC-001",
      "descripcion_item": "GUANTE NITRILO",
      "color": "NEGRO",
      "talla": "M",
      "cantidad_disponible_siesa": "120.0000",
      "cantidad_pendiente": "5.0000",
      "cantidad_disponible_operativa": "115.0000",
      "fecha_ultima_sincronizacion": "2026-04-28T00:00:00.000Z"
    }
  ],
  "pagina": 1,
  "limite": 20,
  "total": 1,
  "totalPaginas": 1
}
```

> `cantidad_disponible_operativa = cantidad_disponible_siesa - pendientes_no_conciliadas`.

### GET `/inventario/snapshot/{id}` (VIEWER+)

---

## 7. Entregas

### GET `/entregas` (VIEWER+)

Query (opcionales): `estado`, `colaborador_id`, `creado_por_usuario_id`, `desde`, `hasta`, `pagina`, `limite`.

### POST `/entregas` (BODEGUERO, SUPERVISOR, ADMIN)

Request (canónico):
```json
{
  "colaborador_id": 123,
  "fecha_entrega": "2026-04-28T10:30:00.000Z",
  "observaciones": "Entrega EPP",
  "items": [
    {
      "inventario_siesa_snapshot_id": 10,
      "bodega_id": 1,
      "cantidad": "2.0000"
    }
  ]
}
```

Validaciones mínimas:
- Colaborador existe y está activo.
- Cada item referencia un snapshot vigente.
- Stock disponible (operativo) suficiente.

Response:
```json
{ "data": { "id": 9001, "estado": "NUEVA" } }
```

### GET `/entregas/{id}` (VIEWER+)

Incluye `detalle[]` y, si existe, `siesa_salida`.

### PUT `/entregas/{id}/cancelar` (BODEGUERO, SUPERVISOR, ADMIN)

### PUT `/entregas/{id}/completar` (BODEGUERO, SUPERVISOR, ADMIN)

> La captura de firma/acta (si aplica) se mantiene fuera del alcance del DDL canónico actual.

---

## 8. SIESA — Conexiones

### GET `/siesa/conexiones` (SUPERVISOR, ADMIN)

### POST `/siesa/conexiones` (ADMIN)

### PUT `/siesa/conexiones/{id}` (ADMIN)

### POST `/siesa/conexiones/{id}/test` (SUPERVISOR, ADMIN)

### PUT `/siesa/conexiones/{id}/activar` (ADMIN)

### PUT `/siesa/conexiones/{id}/desactivar` (ADMIN)

### GET `/siesa/conexiones/{id}/logs` (SUPERVISOR, ADMIN)

Query: `accion`, `resultado`, `desde`, `hasta`, `pagina`, `limite`.

### PUT `/siesa/conexiones/{id}/credenciales/{tipo}` (ADMIN)

- `{tipo}`: `PORTAL | SEGURIDAD_INTERNA | NOMINA | OTRO`.
- El API **nunca** retorna el password (solo metadatos).

---

## 9. SIESA — Salidas SDI

Relación canónica:
- `entregas.id` ↔ `siesa_salidas_inventario.entrega_id` (1:1).

### POST `/siesa/salidas` (SUPERVISOR, ADMIN)

Request:
```json
{ "entrega_id": 9001, "conexion_siesa_id": 1 }
```

### GET `/siesa/salidas/{id}` (VIEWER+)

### POST `/siesa/salidas/{id}/reintentar` (SUPERVISOR, ADMIN)

---

## 10. Importaciones SIESA

### POST `/siesa/importaciones/personal` (SUPERVISOR, ADMIN)

Body: `multipart/form-data` (`file`).

### POST `/siesa/importaciones/inventario` (SUPERVISOR, ADMIN)

Body: `multipart/form-data` (`file`).

### GET `/siesa/importaciones` (SUPERVISOR, ADMIN)

### GET `/siesa/importaciones/{id}` (SUPERVISOR, ADMIN)

### GET `/siesa/importaciones/{id}/errores` (SUPERVISOR, ADMIN)

---

## 11. Usuarios / Roles (admin)

### GET `/usuarios` (ADMIN)

### POST `/usuarios` (ADMIN)

### PUT `/usuarios/{id}` (ADMIN)

### GET `/roles` (ADMIN)

### GET `/permisos` (ADMIN)

---

## 12. Auditoría

### GET `/auditoria` (ADMIN)

Query: `entidad`, `entidad_id`, `desde`, `hasta`, `pagina`, `limite`.
