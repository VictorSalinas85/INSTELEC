# Decisión de Arquitectura: Fuente de Verdad del Stock — SIESA

| Atributo | Detalle |
|---|---|
| Documento | 11_Decision_Fuente_Verdad_Stock_SIESA.md |
| Fecha | 2026-04-28 |
| Estado | **VIGENTE (fuente oficial)** |
| Contextos afectados | Inventario SIESA, Entregas, Salidas SDI, Auditoría |

---

## 1. Decisión (Obligatoria)

**SIESA es la fuente oficial del inventario.**

La aplicación **no** considera un “inventario local” como fuente de verdad. La base de datos MySQL mantiene **un snapshot operativo** sincronizado desde SIESA para:

- consultas frecuentes,
- validación de disponibilidad antes de entregar,
- seguimiento de salidas pendientes hacia SIESA.

---

## 2. Tablas canónicas involucradas

- `inventario_siesa_snapshot` — snapshot operativo sincronizado
- `entregas` / `entrega_detalle` — consumos operativos registrados en la app
- `siesa_salidas_inventario` / `siesa_salidas_inventario_detalle` — estado de conciliación SDI

**Campo canónico de cantidad oficial sincronizada:**
- `inventario_siesa_snapshot.cantidad_disponible_siesa`

---

## 3. Regla de disponibilidad operativa

La disponibilidad que la app usa para validar una entrega es:

$$
\text{disponibilidad\_operativa} = \text{cantidad\_disponible\_siesa} - \text{cantidades\_pendientes\_de\_salida\_siesa}
$$

Donde:

- `cantidad_disponible_siesa` proviene del Excel/export sincronizado desde SIESA.
- `cantidades_pendientes_de_salida_siesa` es la suma de cantidades en `entrega_detalle` que pertenecen a entregas **confirmadas** y cuyo SDI aún no esté **conciliado**.

**Importante:** este cálculo se aplica por clave de inventario (mínimo `bodega_id + referencia_siesa` y, si aplica, atributos como talla/color/lote).

---

## 4. Estados de conciliación (mínimos obligatorios)

El ciclo de vida mínimo para la conciliación con SIESA es:

- `pendiente_siesa` — entrega confirmada en app, aún sin elaboración SDI
- `en_elaboracion_siesa` — SDI en proceso (operación humana o asistida)
- `registrada_siesa` — SDI ya registrado en SIESA (existe `numero_sdi`)
- `conciliada_siesa` — conciliación final (validado contra SIESA o evidencia operativa)
- `error_siesa` — error técnico/operativo (requiere reintento o corrección)
- `anulada` — entrega/anulación o reversión; no debe descontar disponibilidad

Estos estados viven en `siesa_salidas_inventario.estado_conciliacion` y por línea en `siesa_salidas_inventario_detalle.estado_linea` (o equivalente).

---

## 5. Invariantes funcionales

1. **Validación previa a entrega:**
   - La app valida contra `inventario_siesa_snapshot` y disponibilidad operativa.
   - Nunca valida contra una tabla “inventario local” independiente.

2. **Entrega confirmada queda pendiente SIESA:**
   - Una entrega confirmada debe quedar con salida SDI asociada en estado `pendiente_siesa` (encabezado) y sus líneas en `pendiente_siesa`.

3. **Cierre definitivo depende de SIESA:**
   - El cierre definitivo (conciliación) ocurre cuando el SDI está `registrada_siesa` y finalmente `conciliada_siesa`.

4. **Reimportación de snapshot no borra pendientes:**
   - La sincronización de `inventario_siesa_snapshot` no elimina el efecto de “pendientes” porque el cálculo es: `snapshot - pendientes`.

---

## 6. Implicaciones para el modelo de datos (MySQL)

- `inventario_siesa_snapshot` debe incluir:
  - claves para identificar el ítem en SIESA (por ejemplo `referencia_siesa`, `bodega_id`, y atributos relevantes),
  - `cantidad_disponible_siesa DECIMAL(...)` como cantidad oficial,
  - `fecha_ultima_sincronizacion`.

- Las tablas de SDI (`siesa_salidas_inventario*`) deben poder:
  - vincularse a `entregas` (1:1),
  - conservar estado y errores,
  - permitir auditoría por usuario.

---

## 7. Implicaciones para backend / procesos

- **Importación inventario (SIESA → snapshot):** solo actualiza `inventario_siesa_snapshot`.
- **Entrega (app):**
  - calcula disponibilidad operativa,
  - registra entrega y crea “pendiente SDI”.
- **Registro/conciliación SDI:**
  - actualiza `siesa_salidas_inventario.estado_conciliacion` y `numero_sdi`.

---

## 8. Consultas canónicas (referenciales)

> Nota: son consultas conceptuales para alinear SDD; el SQL final queda en el DDL consolidado.

**Pendientes por ítem (ejemplo):**

```sql
SELECT
  d.inventario_siesa_snapshot_id,
  SUM(d.cantidad) AS cantidad_pendiente
FROM entrega_detalle d
JOIN entregas e ON e.id = d.entrega_id
JOIN siesa_salidas_inventario s ON s.entrega_id = e.id
WHERE e.estado = 'COMPLETADA'
  AND s.estado_conciliacion IN ('pendiente_siesa','en_elaboracion_siesa','registrada_siesa','error_siesa')
  AND d.activo = TRUE
GROUP BY d.inventario_siesa_snapshot_id;
```

---

## 9. Referencias SDD

- `04_Modelo_Datos/12_DDL_MySQL_Consolidado_Corregido.md`
- `04_Modelo_Datos/13_Schema_Prisma_Consolidado.md`
- `04_Modelo_Datos/09_Modelo_Inventario_SIESA_MySQL.md`
- `04_Modelo_Datos/10_Modelo_Salidas_SIESA_MySQL.md`
