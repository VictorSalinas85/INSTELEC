# API REST Endpoints: INSTELEC Dotación & EPP

## 🎯 Propósito

Especificación OpenAPI 3.0 de todos los endpoints.

---

## 🔐 Autenticación

```
POST /api/v1/auth/login
Body: { email, password }
Response: { accessToken, refreshToken, usuario: {...} }

POST /api/v1/auth/refresh
Body: { refreshToken }
Response: { accessToken }

POST /api/v1/auth/logout
Response: { mensaje: "OK" }
```

---

## 🎫 Entregas

```
GET /api/v1/entregas
Query: ?estado=COMPLETADA&bodega_id=1&pagina=1&limite=10
Response: { data: [...], total, pagina }

POST /api/v1/entregas
Body: { colaborador_id, bodega_id, elementos: [{...}] }
Response: { entrega_id, numero, estado }

GET /api/v1/entregas/{id}
Response: { entrega_id, colaborador, elementos, ... }

PUT /api/v1/entregas/{id}/completar
Body: { firma_base64 }
Response: { acta_path, numero_acta, estado }
```

---

## 📦 Devoluciones

```
POST /api/v1/devoluciones
Body: { entrega_id, elementos: [{elemento_id, cantidad, condición}] }
Response: { devolución_id, numero }

PUT /api/v1/devoluciones/{id}/reconciliar
Response: { estado, stock_actualizado }
```

---

## 👤 Colaboradores

```
GET /api/v1/colaboradores
Query: ?estado=ACTIVO&area_id=1

POST /api/v1/colaboradores
Body: { cedula, nombre, cargo_id, ... }
Response: { colaborador_id }
```

---

## 📊 Reportes

```
GET /api/v1/reportes/entregas
Query: ?fecha_inicio=2026-04-01&fecha_fin=2026-04-30&bodega_id=1
Response: { data: [...], total }

GET /api/v1/reportes/entregas/export
Query: ?formato=xlsx|csv|pdf
Response: File download
```

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
