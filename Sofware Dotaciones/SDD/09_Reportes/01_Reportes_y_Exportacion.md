# Reportes: INSTELEC Dotación & EPP

## 🎯 Propósito

Especificación de reportes, exportación de datos y KPIs.

---

## 📊 Reportes Implementados

### Reporte 1: Entregas Período

**Datos:**
- Fecha inicio, fecha fin
- Bodega (opcional)
- Colaborador (opcional)

**Salida:**
- Tabla: Fecha, Colaborador, Cargo, Elemento, Cantidad, Bodega, Acta
- Excel exportable
- Suma total elementos

**SQL:**
```sql
SELECT e.fecha_creacion, c.nombre, cg.nombre as cargo, 
       el.descripcion, ed.cantidad, b.nombre as bodega, ea.numero_acta
FROM entregas e
  JOIN colaboradores c ON e.colaborador_id = c.colaborador_id
  JOIN cargos cg ON c.cargo_id = cg.cargo_id
  JOIN entrega_detalle ed ON e.entrega_id = ed.entrega_id
  JOIN elementos el ON ed.elemento_id = el.elemento_id
  JOIN bodegas b ON e.bodega_id = b.bodega_id
  JOIN entrega_actas ea ON e.entrega_id = ea.entrega_id
WHERE e.fecha_creacion BETWEEN ? AND ?
ORDER BY e.fecha_creacion DESC
```

---

### Reporte 2: Devoluciones Período

**Datos:** Similar entregas

**Salida:**
- Tabla: Fecha, Colaborador, Elemento, Cantidad, Condición, Motivo
- Agrupación por condición (Íntegro, Dañado, Vencido)
- Count dañados por elemento

---

### Reporte 3: Stock Actual

**Datos:**
- Bodega
- Elemento (opcional)

**Salida:**
- Tabla: Elemento, Stock Disponible, Stock Retirado, Stock Mínimo, Estado
- Color: Rojo < mínimo, Amarillo entre 50%-100%, Verde OK
- Exportable

---

### Reporte 4: Auditoría

**Datos:**
- Usuario (opcional)
- Período
- Tipo evento (opcional)

**Salida:**
- Tabla: Usuario, Acción, Entidad, Fecha, Resultado, Cambios
- JSON viewer para cambios_json
- No editable (read-only)

---

## 📈 KPIs en Dashboard

| KPI | Fórmula | Target |
|---|---|---|
| Entregas/día | COUNT(entregas) / días | 50+ |
| Devoluciones/día | COUNT(devoluciones) / días | 20+ |
| Stock crítico | COUNT(stock < mínimo) | < 5 |
| Tasa error | COUNT(error) / entregas | < 1% |
| Paz y Salvo | COUNT(paz_y_salvo FINALIZADO) | 100% |

---

## 📥 Exportación Datos

**Formatos:**
- Excel (XLSX) con formato
- CSV (raw)
- PDF (reportes con logo)

**Excel con formato:**
- Encabezados: negrita, fondo azul
- Bordes
- Autofit columnas
- Congeladas filas encabezado

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
