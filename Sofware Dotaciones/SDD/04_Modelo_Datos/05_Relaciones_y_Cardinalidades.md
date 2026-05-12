# Relaciones y Cardinalidades: INSTELEC Dotación & EPP

## 🎯 Propósito

Mapeo completo de todas las relaciones entre entidades con cardinalidades.

---

## 📊 Matriz de Relaciones

### Relación 1: USUARIO → PERFIL

**Cardinalidad:** N:M (muchos a muchos)

**Descripción:** Un usuario puede tener múltiples perfiles, un perfil puede asignarse a múltiples usuarios.

**Tabla Puente:** usuario_perfil

```
usuario (1) ──N─→ usuario_perfil ←─N─── perfil (1)
```

**Restricciones:**
- Usuario debe existir
- Perfil debe existir
- ON DELETE CASCADE desde usuario
- ON DELETE CASCADE desde perfil

**Ejemplos:**
- Juan (usuario) → Admin, Bodeguero (perfiles)
- María (usuario) → Supervisor (perfil)

---

### Relación 2: USUARIO → AUDITORÍA_EVENTOS

**Cardinalidad:** 1:N (uno a muchos)

**Descripción:** Un usuario realiza múltiples eventos de auditoría.

```
usuario (1) ──N─→ auditoria_eventos
```

**Restricciones:**
- Usuario puede ser NULL (acción automatizada)
- ON DELETE SET NULL

**Ejemplos:**
- Usuario "bodeguero@instelec.com" → 500+ eventos
- Evento: CREAR_ENTREGA a las 14:35

---

### Relación 3: COLABORADOR → CARGO

**Cardinalidad:** N:1 (muchos a uno)

**Descripción:** Múltiples colaboradores comparten cargo (Operario, Supervisor, etc.)

```
cargo (1) ←─N── colaborador
```

**Restricciones:**
- Obligatorio (cada colaborador tiene cargo)
- ON DELETE RESTRICT (no eliminar cargo con colaboradores)

**Ejemplos:**
- 50 colaboradores → Cargo "Operario"
- 5 colaboradores → Cargo "Supervisor"

---

### Relación 4: COLABORADOR → ÁREA

**Cardinalidad:** N:1 (muchos a uno)

**Descripción:** Múltiples colaboradores en una área.

```
area (1) ←─N── colaborador
```

**Restricciones:**
- Opcional (nullable)
- ON DELETE SET NULL

**Ejemplos:**
- 20 colaboradores → Área "Producción"
- 15 colaboradores → Área "Administrativo"

---

### Relación 5: COLABORADOR → PROYECTO

**Cardinalidad:** N:1 (muchos a uno)

**Descripción:** Múltiples colaboradores asignados a proyecto.

```
proyecto (1) ←─N── colaborador
```

**Restricciones:**
- Opcional
- ON DELETE SET NULL

**Ejemplos:**
- 30 colaboradores → Proyecto "Miami"
- 10 colaboradores → Proyecto "Bogotá"

---

### Relación 6: COLABORADOR → CENTRO_COSTO

**Cardinalidad:** N:1 (muchos a uno)

**Descripción:** Múltiples colaboradores por centro de costo (facturación).

```
centro_costo (1) ←─N── colaborador
```

**Restricciones:**
- Opcional
- ON DELETE SET NULL

---

### Relación 7: ELEMENTO → CATEGORÍA

**Cardinalidad:** N:1 (muchos a uno)

**Descripción:** Múltiples elementos en categoría (Ropa, Calzado, EPP).

```
categoria (1) ←─N── elemento
```

**Restricciones:**
- Obligatorio
- ON DELETE RESTRICT

**Ejemplos:**
- 50 elementos → Categoría "Ropa Protección"
- 10 elementos → Categoría "Calzado"

---

### Relación 8: BODEGA ↔ ELEMENTO (vía INVENTARIO)

**Cardinalidad:** N:M (muchos a muchos)

**Descripción:** Cada bodega puede tener múltiples elementos, cada elemento en múltiples bodegas.

**Tabla Puente:** inventario

```
bodega (1) ──N─→ inventario ←─N─── elemento (1)
```

**Estructura Inventario:**
- bodega_id + elemento_id = PK compuesta
- stock_disponible, stock_retirado, stock_mínimo

**Restricciones:**
- ON DELETE CASCADE desde bodega
- ON DELETE CASCADE desde elemento

**Ejemplos:**
- Bodega Central: 200+ elementos en stock
- Elemento "Camiseta Azul": en Bodega Central, Bodega Obra

---

### Relación 9: ENTREGA → COLABORADOR

**Cardinalidad:** N:1 (muchos a uno)

**Descripción:** Un colaborador recibe múltiples entregas.

```
colaborador (1) ←─N── entrega
```

**Restricciones:**
- Obligatorio
- ON DELETE RESTRICT (no borrar colaborador con entregas)

**Ejemplos:**
- Juan (colaborador) → 5 entregas en su carrera
- Cada entrega: ACT-2026-00001, ACT-2026-00002

---

### Relación 10: ENTREGA → BODEGA

**Cardinalidad:** N:1 (muchos a uno)

**Descripción:** Una bodega realiza múltiples entregas.

```
bodega (1) ←─N── entrega
```

**Restricciones:**
- Obligatorio
- ON DELETE RESTRICT

---

### Relación 11: ENTREGA → USUARIO

**Cardinalidad:** N:1 (muchos a uno)

**Descripción:** Un usuario (bodeguero) realiza múltiples entregas.

```
usuario (1) ←─N── entrega
```

**Restricciones:**
- Obligatorio (quién hizo la entrega)
- ON DELETE RESTRICT

---

### Relación 12: ENTREGA → ENTREGA_DETALLE

**Cardinalidad:** 1:N (uno a muchos, composición)

**Descripción:** Una entrega contiene múltiples líneas (elementos).

```
entrega (1) ──N─→ entrega_detalle
```

**Restricciones:**
- ON DELETE CASCADE (si entrega se elimina, detalles también)

**Ejemplo:**
- Entrega ACT-2026-00001:
  - Línea 1: Camiseta Azul × 2
  - Línea 2: Chaleco × 1
  - Línea 3: Guantes × 1

---

### Relación 13: ENTREGA_DETALLE → ELEMENTO

**Cardinalidad:** N:1 (muchos a uno)

**Descripción:** Un elemento puede aparecer en múltiples entregas.

```
elemento (1) ←─N── entrega_detalle
```

**Restricciones:**
- Obligatorio
- ON DELETE RESTRICT (no eliminar elemento usado)

---

### Relación 14: ENTREGA ↔ ENTREGA_FIRMA

**Cardinalidad:** 1:1 (uno a uno, composición)

**Descripción:** Cada entrega tiene exactamente una firma.

```
entrega (1) ──1─→ entrega_firma
```

**Restricciones:**
- UNIQUE en entrega_id
- ON DELETE CASCADE

---

### Relación 15: ENTREGA ↔ ENTREGA_ACTA

**Cardinalidad:** 1:1 (uno a uno, composición)

**Descripción:** Cada entrega genera exactamente un acta PDF.

```
entrega (1) ──1─→ entrega_acta
```

**Restricciones:**
- UNIQUE en entrega_id
- ON DELETE CASCADE
- Número acta UNIQUE global

---

### Relación 16: DEVOLUCIÓN → ENTREGA

**Cardinalidad:** N:1 (muchos a uno)

**Descripción:** Una entrega puede tener múltiples devoluciones (parciales en tiempos diferentes).

```
entrega (1) ←─N── devolución
```

**Restricciones:**
- Obligatorio
- ON DELETE RESTRICT

**Ejemplos:**
- Entrega ACT-2026-00001:
  - Devolución DEV-2026-0001 (Semana 2): 2 camisetas
  - Devolución DEV-2026-0005 (Semana 4): 1 chaleco

---

### Relación 17: DEVOLUCIÓN → COLABORADOR

**Cardinalidad:** N:1 (muchos a uno)

**Descripción:** Un colaborador hace múltiples devoluciones.

```
colaborador (1) ←─N── devolución
```

**Restricciones:**
- Obligatorio
- ON DELETE RESTRICT

---

### Relación 18: DEVOLUCIÓN → USUARIO

**Cardinalidad:** N:1 (muchos a uno)

**Descripción:** Un bodeguero recibe múltiples devoluciones.

```
usuario (1) ←─N── devolución
```

**Restricciones:**
- Obligatorio
- ON DELETE RESTRICT

---

### Relación 19: DEVOLUCIÓN → DEVOLUCIÓN_DETALLE

**Cardinalidad:** 1:N (uno a muchos, composición)

**Descripción:** Una devolución contiene múltiples líneas.

```
devolución (1) ──N─→ devolución_detalle
```

**Restricciones:**
- ON DELETE CASCADE

---

### Relación 20: DEVOLUCIÓN_DETALLE → ELEMENTO

**Cardinalidad:** N:1 (muchos a uno)

**Descripción:** Un elemento puede aparecer en múltiples devoluciones.

```
elemento (1) ←─N── devolución_detalle
```

**Restricciones:**
- Obligatorio
- ON DELETE RESTRICT

---

### Relación 21: PAZ_Y_SALVO ↔ COLABORADOR

**Cardinalidad:** 1:1 (uno a uno)

**Descripción:** Un colaborador tiene máximo un paz y salvo (desvinculación).

```
colaborador (1) ──1─→ paz_y_salvo
```

**Restricciones:**
- UNIQUE en colaborador_id
- ON DELETE RESTRICT (no borrar paz y salvo)

**Invariante:** Colaborador estado = RETIRADO solo si paz_y_salvo.estado = FINALIZADO

---

### Relación 22: PAZ_Y_SALVO → USUARIO

**Cardinalidad:** N:1 (muchos a uno)

**Descripción:** Un admin genera múltiples paces y salvos.

```
usuario (1) ←─N── paz_y_salvo
```

**Restricciones:**
- Obligatorio
- ON DELETE RESTRICT

---

### Relación 23: PAZ_Y_SALVO → PAZ_Y_SALVO_FIRMA

**Cardinalidad:** 1:N (uno a muchos, composición)

**Descripción:** Un paz y salvo tiene múltiples firmas (admin + colaborador).

```
paz_y_salvo (1) ──N─→ paz_y_salvo_firma
```

**Restricciones:**
- ON DELETE CASCADE
- Máximo 2 firmas (ADMIN, COLABORADOR)

---

### Relación 24: MOVIMIENTOS_INVENTARIO (N puntos de referencia)

**Cardinalidad:** N:1 a múltiples entidades

**Descripción:** Cada movimiento referencia a:
- ELEMENTO (qué se movió)
- BODEGA (de/hacia dónde)
- USUARIO (quién hizo)
- Referencia genérica: entrega_id, devolución_id, compra_id

```
elemento (1) ←─N── movimientos_inventario
bodega (1) ←─N── movimientos_inventario
usuario (1) ←─N── movimientos_inventario
```

**Restricciones:**
- Todos obligatorios excepto referencia_id
- NO DELETE en movimientos (inmutable)
- NO UPDATE en movimientos (inmutable)

---

## 📊 Matriz de Cardinalidades

| Entidad A | Relación | Entidad B | Tipo | Obligatoria A | Obligatoria B |
|---|---|---|---|---|---|
| usuario | tiene → | perfil | N:M | Sí | Sí |
| usuario | registra → | auditoria | 1:N | Sí | No |
| colaborador | tiene → | cargo | N:1 | Sí | Sí |
| colaborador | recibe → | entrega | 1:N | Sí | No |
| colaborador | tiene → | paz_y_salvo | 1:1 | Sí | No |
| entrega | contiene → | elemento | N:M (vía detalle) | Sí | Sí |
| entrega | genera → | acta | 1:1 | Sí | No |
| devolución | reconcilia → | entrega | N:1 | Sí | Sí |
| inventario | referencia → | elemento | N:M | Sí | Sí |

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
