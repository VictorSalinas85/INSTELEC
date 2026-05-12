# Validaciones & Errores Backend: INSTELEC Dotación & EPP

## 🎯 Propósito

Esquemas de validación y manejo de errores.

---

## ✅ Esquemas Joi

### Validación Entrega

```javascript
const schemaEntrega = joi.object({
  colaborador_id: joi.number().positive().required(),
  bodega_id: joi.number().positive().required(),
  elementos: joi.array().items(
    joi.object({
      elemento_id: joi.number().positive().required(),
      cantidad: joi.number().min(1).max(1000).required(),
      talla: joi.string().valid('S', 'M', 'L', 'XL', 'XXL').required()
    })
  ).min(1).required()
});
```

### Validación Devolución

```javascript
const schemaDevolución = joi.object({
  entrega_id: joi.number().positive().required(),
  elementos: joi.array().items(
    joi.object({
      elemento_id: joi.number().required(),
      cantidad: joi.number().min(1).required(),
      condición: joi.string().valid('ÍNTEGRO', 'DAÑADO', 'VENCIDO').required(),
      foto: joi.binary().optional() // Solo si DAÑADO
    })
  )
});
```

---

## 🚨 Códigos de Error

| Código | HTTP | Descripción |
|---|---|---|
| AUTH_001 | 401 | Credenciales inválidas |
| AUTH_002 | 401 | Token expirado |
| AUTH_003 | 403 | Permisos insuficientes |
| ENT_001 | 400 | Colaborador no existe |
| ENT_002 | 400 | Stock insuficiente |
| ENT_003 | 409 | Entrega ya completada |
| DEV_001 | 400 | Devolución no válida |
| BD_001 | 500 | Error base de datos |

---

## 📋 Error Handler Global

```javascript
app.use((err, req, res, next) => {
  winston.error('Error no capturado:', err);
  
  res.status(err.status || 500).json({
    error: {
      code: err.code || 'INTERNAL_ERROR',
      mensaje: err.message,
      timestamp: new Date().toISOString(),
      requestId: req.id
    }
  });
});
```

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
