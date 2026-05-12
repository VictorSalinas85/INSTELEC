# Arquitectura Backend: INSTELEC Dotación & EPP

## 🎯 Propósito

Especificación del servidor Node.js + Express.

---

## 📂 Estructura del Proyecto

```
backend/
├── src/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── colaboradorController.js
│   │   ├── entregaController.js
│   │   ├── devolucionController.js
│   │   └── reporteController.js
│   ├── services/
│   │   ├── entregaService.js
│   │   ├── inventarioService.js
│   │   └── pdfService.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorHandler.js
│   │   └── logger.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── entregas.routes.js
│   │   └── reportes.routes.js
│   ├── prisma/
│   │   └── schema.prisma
│   ├── utils/
│   │   ├── validators.js
│   │   └── helpers.js
│   ├── config/
│   │   └── database.js
│   └── app.js
├── .env
├── .env.example
├── package.json
└── docker-compose.yml
```

---

## 🔌 Endpoints REST (OpenAPI)

### Entregas

```
POST /api/v1/entregas
  Body: { colaborador_id, bodega_id, elementos: [...] }
  Response: { entrega_id, numero, estado }

GET /api/v1/entregas/{id}
  Response: { entrega_id, colaborador, elementos, ... }

PUT /api/v1/entregas/{id}/completar
  Body: { firma_base64 }
  Response: { acta_path, numero_acta }
```

---

## 🛡️ Middleware Stack

```
request
  ↓
logger middleware (Winston)
  ↓
auth middleware (JWT validate)
  ↓
RBAC middleware (rol check)
  ↓
validator middleware (schema)
  ↓
controller
  ↓
error handler
  ↓
response
```

---

## 💾 Base de Datos

**ORM:** Prisma

**Conexión:** MySQL 8.0

**Migraciones:** `prisma migrate`

---

## 🚀 Deployment

**Docker:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
