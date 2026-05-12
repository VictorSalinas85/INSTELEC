# Paginación & Performance: INSTELEC Dotación & EPP

## 🎯 Propósito

Optimización consultas, caching, paginación.

---

## 📄 Paginación

```javascript
GET /api/v1/entregas?pagina=1&limite=20

Response: {
  data: [...],
  pagina: 1,
  limite: 20,
  total: 1500,
  totalPaginas: 75
}
```

**Límite máximo:** 100 (prevenir DOS)

---

## ⚡ Caching

**Redis:**
- Stock por bodega: 1 hora
- Entregas usuario: 5 minutos
- Reportes: 1 hora (cache key = usuario_id + filtros)

**Invalidación:** Cuando cambia inventario

---

## 📊 Índices BD

Ver `/04_Modelo_Datos/06_Restricciones_e_Indices.md`

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
