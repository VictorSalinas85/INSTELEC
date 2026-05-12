# Auditoría Técnica SDD — Pre-Frontend
## INSTELEC Dotación & EPP

---

| Atributo | Detalle |
|---|---|
| **Documento** | 07_Auditoria_Tecnica_SDD_PreFrontend.md |
| **Versión** | 1.0 |
| **Fecha** | 2026-04-28 |
| **Auditor** | Arquitecto de Software Senior / Auditor Técnico SDD |
| **Modelo revisado** | Claude Haiku (generación inicial) |
| **Revisado por** | Claude Sonnet (revisión senior) |
| **Estado** | ⚠️ APTO CON AJUSTES OBLIGATORIOS |

---

## 1. RESUMEN EJECUTIVO

El SDD del proyecto "INSTELEC Dotación & EPP" fue generado inicialmente con Claude Haiku y comprende **90+ documentos** distribuidos en 11 secciones. La revisión exhaustiva realizada cubre los ámbitos de dominio DDD, modelo de datos MySQL, flujos de negocio, integración SIESA, seguridad, arquitectura backend y preparación para generación de frontend.

**Conclusión general:** El SDD demuestra un esfuerzo sólido, con documentación conceptual de alto nivel bien estructurada. Sin embargo, contiene **7 hallazgos críticos bloqueantes** que deben resolverse antes de iniciar la generación del frontend. La mayoría de los problemas son contradicciones internas entre documentos generados en fases distintas, que reflejan la naturaleza incremental de la generación con IA.

El documento es **APTO CON AJUSTES** para generar frontend solo después de resolver todos los hallazgos críticos y los hallazgos medios prioritarios documentados en este informe.

---

## 2. NIVEL DE MADUREZ DEL SDD

| Dimensión | Nivel | Observación |
|---|---|---|
| **Contexto y visión** | 🟢 Alto | Bien documentado, stakeholders, RACI, criterios de éxito |
| **Dominio DDD** | 🟢 Alto | Bounded contexts claros, lenguaje ubicuo, agregados bien definidos |
| **Reglas de negocio** | 🟡 Medio | Buenas reglas en 01_Dominio, pero con brechas en flujos de integración SIESA |
| **Requerimientos funcionales** | 🟢 Alto | 38 RF documentados, cobertura MVP bien definida |
| **Requerimientos no funcionales** | 🟡 Medio | Existen pero dispersos; falta consolidar en un solo documento claro |
| **Modelo de datos** | 🔴 Crítico | Múltiples tablas con doble definición incompatible. Bloquea Prisma schema |
| **Flujos de proceso** | 🟡 Medio | Los flujos core están bien. Flujos de integración SIESA tienen brechas |
| **Arquitectura backend** | 🔴 Crítico | Solo 3 endpoints documentados; estructura incompleta |
| **Seguridad** | 🟢 Alto | Documentación de seguridad SIESA excelente. RBAC bien definido |
| **UI/UX** | 🟡 Medio | Pantallas definidas a nivel conceptual, pero faltan wireframes o especificaciones de campos detalladas |
| **Plan de implementación** | 🟡 Medio | Roadmap existe, checklist incompleto |

**Madurez global estimada: 62/100 — "Apto con ajustes obligatorios"**

---

## 3. HALLAZGOS CRÍTICOS (BLOQUEANTES PARA FRONTEND)

> Los siguientes hallazgos deben resolverse ANTES de generar cualquier componente de frontend. Son bloqueos arquitectónicos.

---

### HC-001 — CONFLICTO FATAL: Tabla `colaboradores` definida dos veces de forma incompatible

**Documentos afectados:** `04_Modelo_Datos/03_Modelo_Fisico_MySQL.md` vs `04_Modelo_Datos/08_Modelo_Personal_SIESA_MySQL.md`

**Descripción del conflicto:**

| Aspecto | Modelo Físico Base | Modelo SIESA Personal |
|---|---|---|
| **Clave primaria** | `colaborador_id INT AUTO_INCREMENT` | `id INT AUTO_INCREMENT` |
| **Campo documento** | `cedula VARCHAR(50) NOT NULL UNIQUE` | `ndc VARCHAR(20)` (nullable) |
| **Identificador SIESA** | No existe | `codigo_interno_siesa VARCHAR(50) UNIQUE` |
| **Nombre** | `nombre VARCHAR(255)` | `nombre_completo VARCHAR(150)` |
| **FK en `entregas`** | `REFERENCES colaboradores(colaborador_id)` | Incompatible |

**Impacto:** Las tablas `entregas`, `devoluciones`, `paz_y_salvo`, `movimientos_inventario` referencian `colaboradores(colaborador_id)`, pero el modelo SIESA define la PK como `id`. El schema Prisma no puede generarse con esta ambigüedad. Las migraciones fallarían.

**Acción requerida:** Definir UNA sola tabla `colaboradores` canónica que integre ambos modelos. Se recomienda usar el modelo SIESA como base (más completo) y ajustar todos los FK para usar la PK unificada.

---

### HC-002 — CONFLICTO FATAL: 5 tablas de dimensión definidas de forma incompatible

**Documentos afectados:** `03_Modelo_Fisico_MySQL.md` vs `08_Modelo_Personal_SIESA_MySQL.md` y `09_Modelo_Inventario_SIESA_MySQL.md`

Las siguientes tablas tienen definiciones contradictorias:

| Tabla | Modelo Base | Modelo SIESA | Conflicto |
|---|---|---|---|
| `bodegas` | PK: `bodega_id`, campo `responsable` | PK: `id`, campo `codigo`, FK `id_centro_operacion` | PKs distintos, estructuras incompatibles |
| `cargos` | PK: `cargo_id`, `nombre VARCHAR(150)` | PK: `id`, `id_siesa`, `descripcion VARCHAR(150)` | PKs y campos distintos |
| `centros_costo` | PK: `centro_costo_id`, `codigo + descripcion` | PK: `id`, `id_siesa + descripcion` | PKs distintos |
| `proyectos` | PK: `proyecto_id`, `estado ENUM` | PK: `id`, `id_siesa`, `estado VARCHAR` | PKs y tipos distintos |
| `centros_operacion` | No definida en modelo base | PK: `id`, `codigo + descripcion + ciudad` | Solo en modelo SIESA |

**Acción requerida:** Unificar todas las definiciones de tablas de dimensión en un único DDL maestro consistente. Decidir si usar `id` o el nombre descriptivo como PK (recomendado: `id`), y agregar `id_siesa VARCHAR` como campo adicional en todas.

---

### HC-003 — ERROR DE SINTAXIS SQL CRÍTICO EN MÚLTIPLES TABLAS

**Documentos afectados:** `08_Modelo_Personal_SIESA_MySQL.md`, `09_Modelo_Inventario_SIESA_MySQL.md`

**Error encontrado (múltiples ocurrencias):**
```sql
-- SINTAXIS INVÁLIDA (error en MySQL):
FOREIGN KEY fk_importacion FOREIGN KEY (importation_id)
    REFERENCES siesa_importaciones(id) ON DELETE CASCADE,

FOREIGN KEY fk_usuario FOREIGN KEY (usuario_importador)
    REFERENCES usuarios(id) ON DELETE SET NULL,
```

**Sintaxis correcta:**
```sql
CONSTRAINT fk_importacion FOREIGN KEY (importation_id)
    REFERENCES siesa_importaciones(id) ON DELETE CASCADE,
```

**Tablas con este error:** `siesa_personal_staging`, `siesa_personal_errores`, `siesa_importaciones`, `siesa_inventario_staging`, `siesa_inventario_errores`, `siesa_importaciones_inventario`.

**Impacto:** Todas estas tablas fallarían al ejecutar el DDL en MySQL. Las migraciones Prisma no pueden generarse a partir de un DDL inválido.

---

### HC-004 — REFERENCIA FK ROTA: `entregas_siesa_vinculadas` → `entregas_detalle`

**Documento afectado:** `04_Modelo_Datos/10_Modelo_Salidas_SIESA_MySQL.md`

**Error:**
```sql
-- En entregas_siesa_vinculadas:
FOREIGN KEY (entrega_interna_id) REFERENCES entregas_detalle(id),
```

**Problema:** La tabla `entrega_detalle` (singular, sin 's') en `03_Modelo_Fisico_MySQL.md` tiene **clave primaria compuesta** `PRIMARY KEY (entrega_id, linea)` — no tiene campo `id`. La FK referencia un campo que no existe.

**Adicionalmente:** El nombre de la tabla en el FK dice `entregas_detalle` (plural) pero la tabla se llama `entrega_detalle` (singular). Doble error.

**Acción requerida:** Agregar campo `id CHAR(36) PRIMARY KEY` a `entrega_detalle`, o redefinir la FK usando la clave compuesta `(entrega_id, linea)`.

---

### HC-005 — AMBIGÜEDAD CRÍTICA: Fuente de verdad del stock no definida

**Documentos en conflicto:** `03_Modelo_Fisico_MySQL.md` vs `09_Modelo_Inventario_SIESA_MySQL.md`

El SDD define **dos tablas paralelas para el stock de inventario**:

1. `inventario` (Modelo Físico Base): `stock_disponible INT`, actualizada con cada entrega/devolución.
2. `inventario_siesa_snapshot` (Modelo SIESA): `cantidad_disponible DECIMAL`, sincronizada por import Excel SIESA.

**Inconsistencias detectadas:**

- El documento `09_Modelo_Inventario_SIESA_MySQL.md` establece: _"EntregaService.validarStockDisponible() usa `inventario_siesa_snapshot` ÚNICAMENTE"_.
- Sin embargo, el flujo de entrega (`03_Procesos/01_Flujo_Entrega_Dotacion.md`) usa la tabla `inventario` local para decrementar stock.
- **Nunca se define cómo se sincroniza** `inventario_siesa_snapshot.cantidad_disponible` con `inventario.stock_disponible` tras cada entrega.
- Una importación SIESA podría sobrescribir un stock que ya fue decrementado por entregas no reflejadas en SIESA todavía.

**Acción requerida:** Definir explícitamente la estrategia dual: qué tabla valida el stock antes de una entrega, qué tabla se decrementa, y cómo se reconcilian ambas tablas después de una sincronización SIESA.

---

### HC-006 — REFERENCIAS OBSOLETAS: tabla de usuarios en inglés

**Documentos afectados:** `04_Modelo_Datos/11_Modelo_Conexiones_SIESA_MySQL.md`, `10_Modelo_Salidas_SIESA_MySQL.md`

Los modelos de conexiones SIESA y salidas SDI contenían referencias a una tabla de usuarios en inglés; el nombre canónico del SDD es `usuarios`.
```sql
FOREIGN KEY (creado_por_usuario_id) REFERENCES usuarios(id)
FOREIGN KEY (usuario_app_id) REFERENCES usuarios(id)
```

Pero en toda la arquitectura el nombre de la tabla es `usuarios` (con `usuario_id` como PK). Las FKs fallarían al ejecutarse.

**Acción requerida:** Mantener todas las referencias del SDD a `usuarios(id)`.

---

### HC-007 — SCHEMA PRISMA INEXISTENTE

**Documentos afectados:** `06_Backend/01_Arquitectura_Backend.md` (referencia a `prisma/schema.prisma`)

El SDD menciona Prisma ORM como herramienta principal y referencia el archivo `prisma/schema.prisma` en la estructura de carpetas del proyecto, pero **dicho schema nunca se documenta** en ningún archivo del SDD.

**Impacto crítico para el frontend:**
- El schema Prisma es la fuente de tipos TypeScript/JavaScript que el backend expone.
- El frontend generado con React necesita conocer exactamente los tipos de datos para construir formularios, tablas y llamadas API correctas.
- Con los conflictos HC-001 a HC-006 sin resolver, es imposible escribir un schema Prisma correcto.

**Acción requerida:** Una vez resueltos los conflictos de modelo de datos (HC-001 a HC-006), generar el schema Prisma completo y documentarlo en el SDD. Este archivo es un prerrequisito hard para el frontend.

---

## 4. HALLAZGOS MEDIOS

> Deben resolverse antes o durante el sprint 1. No bloquean el inicio del frontend, pero generarán deuda técnica o fallas en producción si no se atienden.

---

### HM-001 — API REST Incompleta: Solo 3 endpoints documentados de ~50+ necesarios

**Documento afectado:** `06_Backend/01_Arquitectura_Backend.md`

El documento documenta únicamente:
- `POST /api/v1/entregas`
- `GET /api/v1/entregas/{id}`
- `PUT /api/v1/entregas/{id}/completar`

El sistema requiere endpoints para: colaboradores, inventario, bodegas, devoluciones, actas, paz y salvo, reportes, auditoría, importación SIESA (personal e inventario), conexiones SIESA, salidas SDI, configuración, usuarios, roles.

**Impacto:** El frontend no puede ser generado sin conocer el contrato completo de la API. Los componentes React necesitan saber exactamente qué endpoints llamar, qué parámetros enviar y qué respuestas esperar.

**Acción requerida:** Completar `06_Backend/04_API_REST_Endpoints.md` con todos los endpoints, métodos HTTP, bodies, responses y códigos de error. Verificar que existe este archivo y completarlo si falta.

---

### HM-002 — `colaboradores.email`: Sin UNIQUE constraint en DDL vs regla de negocio

**Conflicto:** R-COL-002 establece `Email es ÚNICO` y el documento de Requerimientos lo exige como obligatorio. Sin embargo, en el DDL de `03_Modelo_Fisico_MySQL.md`, el campo `email VARCHAR(255)` no tiene constraint `UNIQUE` ni `NOT NULL`.

**Acción requerida:** Agregar `email VARCHAR(255) NOT NULL UNIQUE` en la definición canónica de `colaboradores`.

---

### HM-003 — `paz_y_salvo.colaborador_id UNIQUE`: Impide recontrataciones

**Documento afectado:** `03_Modelo_Fisico_MySQL.md`

El DDL define: `colaborador_id INT NOT NULL UNIQUE`. Esto significa que cada colaborador puede tener exactamente **un** paz y salvo en toda la historia del sistema.

Si un colaborador se retira, luego es recontratado y se vuelve a retirar, el sistema no podría generar un segundo paz y salvo.

**Acción requerida:** Eliminar el `UNIQUE` constraint de `paz_y_salvo.colaborador_id`. En su lugar, permitir múltiples paz y salvo por colaborador y controlar el activo más reciente mediante `estado` o `activo BOOLEAN`.

---

### HM-004 — Nombres de tabla/columna con caracteres especiales (acentos)

**Documento afectado:** `03_Modelo_Fisico_MySQL.md`

Las tablas `devoluciones` y `devolución_detalle` (con acento) y la columna `devolución_id` con acento generarán problemas:
- En Prisma, los nombres de modelo con acentos requieren escapes especiales
- En scripts bash, git, y algunas herramientas de CLI, los nombres con acentos causan problemas de encoding
- Inconsistencia: `entrega_detalle` (sin acento) pero `devolución_detalle` (con acento)

**Acción requerida:** Renombrar todas las ocurrencias a `devolucion_detalle` y `devolucion_id` (sin acento). Aplicar consistentemente en todo el SDD.

---

### HM-005 — Estado de entrega inconsistente entre DDL y reglas de negocio

**Conflicto:** La tabla `entregas` define `estado ENUM('PENDIENTE_FIRMA', 'COMPLETADA', 'CANCELADA')`, pero la regla R-ENT-005 menciona los estados `NUEVA`, `PENDIENTE_FIRMA`, `SIN_FIRMAR`. El flujo de entrega en `03_Procesos/01_Flujo_Entrega_Dotacion.md` también referencia estados no presentes en el ENUM.

**Acción requerida:** Definir un único ciclo de vida oficial para el estado de entrega y asegurarse de que el ENUM del DDL lo refleje completamente.

Propuesta de ciclo de vida:
```
NUEVA → PENDIENTE_FIRMA → COMPLETADA
           └→ CANCELADA (si se anula antes de firmar)
```

---

### HM-006 — No se define qué pasa con colaboradores ausentes en Excel de SIESA

**Documento afectado:** `03_Procesos/09_Flujo_Carga_Personal_Activo_SIESA.md`

El flujo documenta qué hacer con colaboradores nuevos (INSERT) y existentes (UPDATE). Pero nunca define qué pasa con un colaborador que **estaba en BD local pero NO aparece en el nuevo Excel**:
- ¿Se marca automáticamente como INACTIVO?
- ¿Se genera una alerta para revisión manual?
- ¿Se ignora la ausencia?

**Acción requerida:** Documentar explícitamente el comportamiento cuando `codigo_interno_siesa` existe en BD local pero no aparece en el Excel de importación actual.

---

### HM-007 — `stock_retirado` en tabla `inventario` sin mecanismo de actualización definido

**Documento afectado:** `03_Modelo_Fisico_MySQL.md`

La tabla `inventario` tiene el campo `stock_retirado INT NOT NULL DEFAULT 0`. No existe en ningún flujo documentado la lógica que incrementa/decrementa este campo. No hay trigger, no hay servicio, no hay regla de negocio que lo mencione.

**Acción requerida:** Definir cuándo y cómo se actualiza `stock_retirado`, o eliminarlo si es redundante (ya que los movimientos en `movimientos_inventario` permiten calcularlo dinámicamente).

---

### HM-008 — `auditoria_eventos.entidad_id INT` incompatible con PKs UUID

**Documento afectado:** `03_Modelo_Fisico_MySQL.md`

El campo `entidad_id INT` en la tabla de auditoría no puede referenciar entidades que tienen PK de tipo `CHAR(36)` (UUID), como `movimientos_inventario`, `salida_inventario_encabezado`, `siesa_conexiones`, etc.

**Acción requerida:** Cambiar `entidad_id` a `entidad_id VARCHAR(100)` para soportar tanto IDs enteros como UUIDs, o cambiar a estrategia uniforme de PKs (todo INT o todo UUID).

---

### HM-009 — Estrategia de PKs inconsistente en todo el modelo

A lo largo del SDD se mezclan tres estrategias de clave primaria sin justificación documentada:
- `INT AUTO_INCREMENT` (colaboradores, elementos, usuarios)
- `CHAR(36) UUID` (movimientos_inventario, auditoria_eventos, siesa_conexiones, salida_inventario_encabezado)
- `VARCHAR(50)` compuesto en algunas tablas SIESA

Esta inconsistencia impacta: joins entre tablas, generación del schema Prisma, indexación, y rendimiento.

**Acción requerida:** Documentar en `05_Supuestos_y_Decisiones.md` la estrategia de PKs adoptada y aplicarla consistentemente. Recomendación: `CHAR(36) UUID` para entidades de negocio principales, `BIGINT AUTO_INCREMENT` para tablas de alta frecuencia de escritura (logs, movimientos).

---

### HM-010 — Estructura de permisos JSON no documentada

**Documento afectado:** `03_Modelo_Fisico_MySQL.md`, `08_Seguridad/03_RBAC_Permisos.md`

La tabla `perfiles` tiene un campo `permisos JSON`. Ningún documento especifica la estructura esperada de este JSON. El frontend necesita saber exactamente qué forma tiene este objeto para construir el control de acceso en los componentes React.

**Acción requerida:** Documentar el schema del JSON de permisos. Ejemplo mínimo esperado:
```json
{
  "colaboradores": ["read", "create", "update"],
  "entregas": ["read", "create"],
  "inventario": ["read"],
  "reportes": ["read", "export"]
}
```

---

## 5. HALLAZGOS MENORES

> Mejoras de calidad que no bloquean el desarrollo pero impactan mantenibilidad y consistencia.

---

### Hm-001 — Archivo con espacio en el nombre

`05_UI_UX/01_Pantallas_Principal es.md` — tiene un espacio en el nombre (antes de "es"). Puede causar problemas en scripts, importaciones y herramientas de línea de comandos.

**Acción:** Renombrar a `01_Pantallas_Principales.md`.

---

### Hm-002 — Referencia a GDPR en contexto colombiano

`01_Contexto_del_Proyecto.md` menciona "GDPR compliant". GDPR es normativa europea. Colombia tiene la **Ley 1581 de 2012 (Habeas Data)** y el **Decreto 1377 de 2013**. La terminología correcta para el contexto es "cumplimiento con Ley 1581" o "Habeas Data".

---

### Hm-003 — Moneda no especificada en estimaciones de costo

Las tablas de inversión usan `$X,XXX` y menciones de `$100,000 - $150,000` sin especificar si son USD o COP. En Colombia, esto es una diferencia de 4,000x. Especificar la moneda.

---

### Hm-004 — `07_Frontend/02_Rutas_y_Paginas.md` referenciado pero no existe

El README del SDD referencia este archivo como lectura sugerida para desarrolladores frontend, pero no existe en la carpeta `07_Frontend/`.

---

### Hm-005 — `areas` tabla referencia `colaboradores` antes de ser creada

En el DDL de `03_Modelo_Fisico_MySQL.md`, la tabla `areas` intenta crear un FK a `colaboradores(colaborador_id)` pero `colaboradores` se define después. El DDL tiene una mitigación con `ALTER TABLE`, pero el orden de creación es incorrecto y causaría problemas en ejecuciones directas del DDL sin el parche.

---

### Hm-006 — Formato de número de acta inconsistente

La regla R-ENT-006 define el formato `ACT-AAAA-NNNNN`, mientras que RF-ACT-002 especifica el nombre de archivo `ACT-2026-00001.pdf`. Ambos son consistentes, pero la regla de negocio debería usar el formato explícito.

---

### Hm-007 — Alcance Futuro contradice el MVP

`04_Alcance_Futuro.md` lista "Integración con ERP (SAP, Siesa, Odoo)" como trabajo de v3.0 (6 meses post-go-live), mientras que el MVP actual ya incluye integración profunda con SIESA. El documento de alcance futuro necesita actualizarse para reflejar que SIESA ya está en MVP.

---

### Hm-008 — `inventario.stock_disponible` CHECK constraint duplicado

En `03_Modelo_Fisico_MySQL.md` el CHECK constraint sobre stock no negativo se define en la tabla Y luego se vuelve a definir como `ALTER TABLE`. Generará error de constraint duplicado.

---

## 6. INCONSISTENCIAS DETECTADAS

| ID | Inconsistencia | Documentos | Impacto |
|---|---|---|---|
| INC-001 | Dos definiciones de `colaboradores` con PKs y campos distintos | 03 vs 08_Modelo_Datos | Crítico — bloquea schema Prisma |
| INC-002 | Cinco tablas de dimensión con definiciones contradictorias | 03 vs 08/09_Modelo_Datos | Crítico — bloquea migraciones |
| INC-003 | Referencias obsoletas a tabla de usuarios en inglés | 10/11_Modelo_Datos | Crítico — FKs rotas |
| INC-004 | Stock local (`inventario`) vs stock SIESA (`inventario_siesa_snapshot`) sin reconciliación definida | 03 vs 09_Modelo_Datos, 03_Procesos | Crítico — lógica de negocio ambigua |
| INC-005 | Integración SIESA: "Futuro" en Contexto vs "MVP" en arquitectura | 01_Contexto vs 01_Dominio/08-10 | Medio — documento obsoleto |
| INC-006 | Estados de entrega: 3 en DDL vs 5 en reglas de negocio | 03_Modelo_Fisico vs 01_Dominio/06 | Medio — lógica incompleta |
| INC-007 | Tabla `entrega_detalle` sin campo `id` pero FK referencia `entregas_detalle.id` | 03 vs 10_Modelo_Datos | Crítico — FK rota |
| INC-008 | `paz_y_salvo.colaborador_id UNIQUE` impide múltiples paz y salvo por colaborador | 03_Modelo_Fisico vs 01_Dominio/06 R-PYS | Medio — bloquea casos reales |
| INC-009 | Validación de `email` en colaboradores: UNIQUE en reglas pero no en DDL | 01_Dominio/06 vs 03_Modelo_Fisico | Medio — integridad de datos |
| INC-010 | PKs mixtas (INT, UUID, VARCHAR) sin estrategia documentada | Múltiples archivos | Medio — complejidad Prisma |

---

## 7. TABLAS O CAMPOS FALTANTES

### 7.1 Tablas Ausentes del DDL Principal (`03_Modelo_Fisico_MySQL.md`)

Las siguientes tablas están definidas en otros documentos SIESA pero **no están incluidas en el DDL maestro**:

| Tabla | Definida en | Estado |
|---|---|---|
| `siesa_importaciones` | 08_Modelo_Personal_SIESA | Falta en DDL maestro |
| `siesa_personal_staging` | 08_Modelo_Personal_SIESA | Falta en DDL maestro |
| `siesa_personal_errores` | 08_Modelo_Personal_SIESA | Falta en DDL maestro |
| `inventario_siesa_snapshot` | 09_Modelo_Inventario_SIESA | Falta en DDL maestro |
| `siesa_inventario_staging` | 09_Modelo_Inventario_SIESA | Falta en DDL maestro |
| `siesa_importaciones_inventario` | 09_Modelo_Inventario_SIESA | Falta en DDL maestro |
| `siesa_inventario_errores` | 09_Modelo_Inventario_SIESA | Falta en DDL maestro |
| `salida_inventario_encabezado` | 10_Modelo_Salidas_SIESA | Falta en DDL maestro |
| `salida_inventario_movimiento` | 10_Modelo_Salidas_SIESA | Falta en DDL maestro |
| `entregas_siesa_vinculadas` | 10_Modelo_Salidas_SIESA | Falta en DDL maestro |
| `siesa_conexiones` | 11_Modelo_Conexiones_SIESA | Falta en DDL maestro |
| `siesa_credenciales` | 11_Modelo_Conexiones_SIESA | Falta en DDL maestro |
| `siesa_conexiones_logs` | 11_Modelo_Conexiones_SIESA | Falta en DDL maestro |
| `centros_operacion` | 09_Modelo_Inventario_SIESA | Falta en DDL maestro |
| `tipos_inventario_siesa` | 09_Modelo_Inventario_SIESA | Falta en DDL maestro |
| `unidades_negocio` | 08_Modelo_Personal_SIESA | Falta en DDL maestro |
| `grupos_empleados` | 08_Modelo_Personal_SIESA | Falta en DDL maestro |

### 7.2 Campos Faltantes en Tablas Existentes

| Tabla | Campo Faltante | Razón |
|---|---|---|
| `colaboradores` (DDL Base) | `codigo_interno_siesa`, `estado_siesa`, `fecha_ultima_sincronizacion` | Requeridos para integración SIESA |
| `entrega_detalle` | `id CHAR(36) PRIMARY KEY` | Requerido para FK desde `entregas_siesa_vinculadas` |
| `entrega_detalle` | `sdi_numero`, `sdi_numero_movimiento`, `estado_integracion_siesa` | Requeridos por `10_Modelo_Salidas_SIESA` (ALTER TABLE definido pero no en CREATE TABLE) |
| `colaboradores` (DDL Base) | `activo BOOLEAN` | Soft-delete mencionado en contexto SIESA pero ausente en DDL base |
| `elementos` | `tipo ENUM('DOTACION','EPP','HERRAMIENTA','ACTIVO')` | Los RFs lo exigen como campo inmutable pero el DDL no lo incluye |
| `elementos` | `vida_util_dias INT` | Requerido por R-INV-007 para EPP |

---

## 8. FLUJOS INCOMPLETOS

### FI-001 — Flujo de Sincronización SIESA → Inventario Local (no resuelto)

El SDD define dos flujos que se contradicen mutuamente y no explica cómo se coordinan:
1. La app hace entregas y decrementa `inventario.stock_disponible`
2. La importación SIESA reemplaza `inventario_siesa_snapshot.cantidad_disponible`

**Brecha:** Si SIESA dice que hay 100 unidades (snapshot actualizado esta mañana) pero la app ya entregó 30 unidades desde entonces (no reflejadas en SIESA), y alguien importa el snapshot nuevamente, el stock validado quedaría incorrecto (100 en vez de 70).

**No se documenta:** Mecanismo de reconciliación entre `inventario_siesa_snapshot` y `inventario` local. ¿Se suma el delta de entregas al snapshot? ¿Se usa siempre solo el snapshot de SIESA? ¿Se notifica al operador sobre inconsistencias?

### FI-002 — Flujo de Devolución vs SIESA: Sin movimiento de entrada en SIESA

El flujo de salida SDI en SIESA está documentado (23 pasos). Sin embargo, cuando un colaborador devuelve elementos en la app, **no se documenta si esto genera algún movimiento de entrada en SIESA**. ¿Las devoluciones quedan solo en la app o también se ingresan en SIESA?

### FI-003 — Flujo de Rollback en Importación Parcialmente Exitosa

El flujo de importación SIESA dice: _"Todas las operaciones UPSERT dentro de TRANSACCIÓN ÚNICA"_. Pero también dice que los errores de filas individuales se registran y el proceso continúa. Estas dos afirmaciones son contradictorias: si todo es una sola transacción, un error en fila 487 de 500 haría rollback de las 486 anteriores. Si los errores se ignoran fila a fila, no puede ser una sola transacción.

**Acción requerida:** Definir si la importación usa:
- Una transacción por registro (errores aislados, con rollback individual)
- Una transacción total (todo o nada)
- Transacciones por lote (chunks de N registros)

### FI-004 — Flujo de Autenticación Técnica en SIESA: Mecanismo Real sin Documentar

Los documentos de conexiones SIESA definen qué credenciales usar y cómo cifrarlas. Sin embargo, **en ningún lugar se documenta el mecanismo técnico real** de cómo la app se autentica en SIESA Enterprise para ejecutar operaciones (crear SDI, leer inventario).

No existe evidencia de una API REST de SIESA. La arquitectura parece asumir acceso web scraping o acceso directo a BD, pero ninguna opción está documentada con suficiente detalle técnico. Esto es el riesgo de integración más grande del proyecto.

---

## 9. REGLAS DE NEGOCIO FALTANTES

| ID | Regla Faltante | Contexto |
|---|---|---|
| RN-F-001 | ¿Qué pasa si colaborador en SIESA pierde "estado activo" entre sincronizaciones? ¿Sus entregas pendientes se cancelan? | Sincronización personal |
| RN-F-002 | ¿Puede haber múltiples entregas activas para el mismo colaborador y elemento? | Flujo entrega |
| RN-F-003 | ¿Se puede entregar a colaborador con devoluciones en estado REGISTRADA (sin reconciliar)? | Flujo entrega |
| RN-F-004 | ¿Cuánto tiempo después de una entrega se permite la devolución? ¿Hay plazo máximo? | Devoluciones |
| RN-F-005 | ¿Qué ocurre con el SDI en SIESA si la entrega en la app se anula después de que el SDI ya fue creado en SIESA? | Integración SDI |
| RN-F-006 | ¿Cuántos elementos puede contener una sola entrega? ¿Hay límite? | Entrega |
| RN-F-007 | Para dotación con talla: ¿se valida que la talla del elemento exista en `inventario_siesa_snapshot`? | Entrega + SIESA |
| RN-F-008 | ¿Qué pasa si el acta PDF no puede generarse (fallo Puppeteer/pdf-lib)? ¿La entrega se completa igualmente o se revierte? | Entrega |

---

## 10. RIESGOS TÉCNICOS

| ID | Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|---|
| RT-001 | **DDL inconsistente imposibilita generar schema Prisma** | Alta | Crítico | Resolver HC-001 a HC-006 antes de cualquier código |
| RT-002 | **Concurrencia en decremento de stock**: Si dos usuarios entregan el mismo elemento simultáneamente, ambos validarían contra el mismo stock y ambos decrementarían | Media | Alto | Usar `SELECT ... FOR UPDATE` y transacciones con lock por `(bodega_id, elemento_id)` — ya insinuado en R-ENT-001 pero no formalizado en el backend |
| RT-003 | **Archivos PDF almacenados como LONGBLOB en BD**: Afectará gravemente el rendimiento de MySQL en producción con miles de actas | Alta | Alto | Migrar a almacenamiento en filesystem (ya planeado) o Azure Blob desde el inicio. No guardar PDFs en BD |
| RT-004 | **Firma digital almacenada como LONGBLOB**: Mismo problema que RT-003 multiplicado por volumen | Alta | Medio | Usar almacenamiento externo para imágenes de firma desde MVP |
| RT-005 | **Backend incompleto bloquea iteraciones frontend-backend** | Alta | Alto | Completar HM-001 (API REST completa) antes de generar primer componente |
| RT-006 | **Schema Prisma incompatible con MySQL**: Prisma no soporta bien algunos patrones MySQL como `ON UPDATE CURRENT_TIMESTAMP` con lógica compleja | Media | Medio | Revisar constraints avanzados antes de migraciones |

---

## 11. RIESGOS DE SEGURIDAD

| ID | Riesgo | Severidad | Mitigación documentada |
|---|---|---|---|
| RS-001 | **Rotación de clave maestra AES-256-GCM**: Si se pierde la `SIESA_MASTER_KEY`, todas las credenciales cifradas son irrecuperables | Crítico | Backup en HSM o bóveda. Documentado pero no tiene plan de recuperación de desastres |
| RS-002 | **JWT sin lista de revocación**: Un token comprometido sigue válido hasta expirar (15 min). Si un usuario admin es despedido, tiene 15 min de acceso post-revocación | Medio | Implementar blacklist de tokens en Redis/BD para revocación inmediata de sesiones críticas |
| RS-003 | **Firma digital en Canvas: no vinculante legalmente** | Medio | Documentado como limitación aceptada para MVP. Escalar a firma certificada en v2.1 |
| RS-004 | **`colaboradores.ndc` (cédula) almacenada en staging sin cifrado**: `siesa_personal_staging` guarda NDC en texto plano temporalmente | Bajo | Definir tiempo de retención corto (< 24h post-importación) y limpieza automática |
| RS-005 | **CORS no configurado en documentación backend**: El documento de arquitectura backend no especifica la política CORS | Medio | Definir lista blanca de orígenes permitidos antes de deployment |
| RS-006 | **Fotos de devoluciones en LONGBLOB sin cifrado**: Imágenes de elementos dañados podrían exponer información de activos corporativos | Bajo | Cifrar o mover a almacenamiento seguro externo |

---

## 12. RIESGOS DE INTEGRACIÓN CON SIESA

| ID | Riesgo | Probabilidad | Impacto | Detalle |
|---|---|---|---|---|
| RI-001 | **No existe API REST de SIESA Enterprise documentada** | Alta | Crítico | Todo el flujo de SDI parece requerir operación manual en la interfaz web de SIESA. Si es así, la "integración" es en realidad un proceso manual asistido por la app, no una integración automática |
| RI-002 | **SIESA puede cambiar estructura del Excel de exportación** | Media | Alto | Los 22 campos exactos del Excel de personal deben ser validados en campo y documentados con capturas reales de SIESA |
| RI-003 | **Captcha en SIESA Web bloquearía autenticación técnica** | Media | Alto | Si SIESA implementa captchas, la autenticación técnica automatizada sería imposible. El SDD lo reconoce (Invariante 7) pero no tiene plan B documentado |
| RI-004 | **Credencial técnica SIESA con permisos SDI no confirmada** | Media | Alto | El SDD asume que se puede crear un usuario técnico en SIESA con permisos de creación de SDI, pero esto no ha sido validado con SIESA |
| RI-005 | **Sincronización de inventario SIESA vs. entregas en app** | Alta | Alto | Riesgo de doble decremento (FI-001): app descuenta stock local, SIESA SDI lo descuenta en SIESA, siguiente import podría restaurar el inventario como si no se hubieran hecho entregas |
| RI-006 | **Formato de fechas en Excel SIESA puede variar por versión** | Baja | Medio | Las fechas en Excel exportado de SIESA pueden venir en formato `DD/MM/YYYY`, `YYYY-MM-DD` o como número serial Excel dependiendo de la versión y configuración regional |
| RI-007 | **Centro de costo hardcodeado `400101`** | Media | Medio | El modelo SDI asume que el centro de costo es siempre `400101 - VARIOS OBRA`. Si INSTELEC tiene múltiples centros de costo para dotación, la lógica necesitará parametrización |

---

## 13. RECOMENDACIONES ANTES DE GENERAR FRONTEND

Las siguientes acciones deben completarse en orden prioritario:

### Prioridad 1 — Resolver ANTES de escribir una línea de código (Semana 0):

1. **Consolidar DDL maestro único**: Fusionar los modelos de `03_Modelo_Fisico_MySQL.md` con los modelos SIESA (08, 09, 10, 11) en un único DDL canónico sin conflictos. Este DDL será la base del schema Prisma.

2. **Resolver ambigüedad de tabla `colaboradores`**: Crear definición unificada con todos los campos de ambos modelos y un solo PK consistente.

3. **Corregir todos los errores de sintaxis SQL** (HC-003): Reemplazar `FOREIGN KEY xxx FOREIGN KEY` por `CONSTRAINT xxx FOREIGN KEY`.

4. **Definir estrategia de stock dual**: Documentar explícitamente cómo coexisten `inventario` local e `inventario_siesa_snapshot`. ¿Cuál es la fuente de verdad para validar entregas? ¿Cómo se reconcilian?

5. **Generar schema Prisma completo y documentarlo**: Una vez el DDL esté limpio, generar `schema.prisma` y agregarlo al SDD como documento de referencia.

### Prioridad 2 — Completar antes del Sprint 1:

6. **Completar contrato API REST** (`06_Backend/04_API_REST_Endpoints.md`): Todos los endpoints con método, ruta, body, response y error codes.

7. **Clarificar mecanismo real de integración SIESA**: Definir explícitamente si la integración SDI es:
   - **Opción A**: Proceso 100% manual (usuario va a SIESA y registra manualmente el SDI; app solo genera los datos pre-formateados para copiar)
   - **Opción B**: Semi-automatizado (app interactúa con SIESA web via scraping o browser automation)
   - **Opción C**: Automatizado vía API SIESA (si existe)
   La elección de opción determina la complejidad técnica real del proyecto.

8. **Documentar JSON schema de permisos** para el módulo RBAC.

9. **Crear `07_Frontend/02_Rutas_y_Paginas.md`**: Definir todas las rutas React, sus componentes asociados y los permisos de acceso requeridos.

### Prioridad 3 — Mejoras para calidad del código:

10. **Mover almacenamiento de PDFs y firmas a filesystem desde el inicio**: No guardar `LONGBLOB` en MySQL en producción. Definir path estándar en servidor.

11. **Corregir `07_Frontend/02_Rutas_y_Paginas.md`** (crear archivo faltante) y renombrar `01_Pantallas_Principal es.md`.

12. **Unificar estrategia de PKs**: Decidir entre INT AUTO_INCREMENT o UUID CHAR(36) y aplicar consistentemente en todo el modelo.

---

## 14. CHECKLIST DE APROBACIÓN

### Sección A: Modelo de Datos

- [ ] **A1** — Tabla `colaboradores` tiene definición única y canónica sin conflictos
- [ ] **A2** — Todas las tablas de dimensión (bodegas, cargos, centros_costo, proyectos, centros_operacion) tienen definición única
- [ ] **A3** — Todos los errores de sintaxis SQL corregidos (HC-003)
- [ ] **A4** — FK `entregas_siesa_vinculadas → entrega_detalle` es funcional (HC-004)
- [ ] **A5** — Referencias obsoletas a tabla de usuarios normalizadas a `usuarios` (HC-006)
- [ ] **A6** — DDL maestro incluye TODAS las tablas (las 17 tablas SIESA + las 12 tablas base)
- [ ] **A7** — Estrategia de PKs unificada y documentada
- [ ] **A8** — `colaboradores.email` tiene UNIQUE + NOT NULL en DDL
- [ ] **A9** — `paz_y_salvo.colaborador_id` sin constraint UNIQUE
- [ ] **A10** — `devoluciones` y `devolucion_detalle` sin caracteres especiales en nombres

### Sección B: Schema Prisma

- [ ] **B1** — Schema Prisma completo generado y documentado en `/SDD` o en el repositorio
- [ ] **B2** — Relaciones Prisma reflejan correctamente todos los FKs del DDL
- [ ] **B3** — Enums Prisma coinciden con ENUMs MySQL
- [ ] **B4** — Schema Prisma no usa campos con acentos ni caracteres especiales

### Sección C: Reglas de Negocio y Flujos

- [ ] **C1** — Ciclo de vida de estado de entrega unificado entre DDL y reglas
- [ ] **C2** — Flujo de reconciliación stock SIESA vs. stock local documentado (FI-001)
- [ ] **C3** — Comportamiento al importar Excel y encontrar colaboradores ausentes documentado (HM-006)
- [ ] **C4** — Estrategia de transacciones en importación SIESA definida (FI-003)
- [ ] **C5** — Mecanismo real de integración SDI con SIESA definido (RI-001, FI-004)
- [ ] **C6** — Reglas de negocio faltantes RN-F-001 a RN-F-008 documentadas

### Sección D: Backend

- [ ] **D1** — Todos los endpoints REST documentados (~50+) con contratos completos
- [ ] **D2** — Estructura de carpetas backend actualizada para incluir módulos SIESA
- [ ] **D3** — Schema JSON de permisos RBAC documentado

### Sección E: Seguridad

- [ ] **E1** — Plan de backup/recovery para clave maestra AES-256-GCM documentado
- [ ] **E2** — Política CORS definida en configuración de backend
- [ ] **E3** — Estrategia de almacenamiento seguro para PDFs y firmas definida (no LONGBLOB)

### Sección F: Frontend (Pre-inicio)

- [ ] **F1** — `07_Frontend/02_Rutas_y_Paginas.md` creado con todas las rutas y componentes
- [ ] **F2** — Todas las pantallas de SIESA incluidas en especificación UI/UX
- [ ] **F3** — Archivo `01_Pantallas_Principales.md` correctamente nombrado (sin espacio)
- [ ] **F4** — Campos obligatorios de cada formulario documentados en UI/UX

---

## 15. VEREDICTO FINAL

```
╔══════════════════════════════════════════════════════════════════╗
║                                                                  ║
║         ⚠️  APTO CON AJUSTES OBLIGATORIOS                        ║
║                                                                  ║
║  El SDD NO está listo para iniciar generación de frontend.       ║
║                                                                  ║
║  MOTIVOS BLOQUEANTES:                                            ║
║  • HC-001: Conflicto fatal en tabla `colaboradores`              ║
║  • HC-002: Conflicto fatal en 5 tablas de dimensión              ║
║  • HC-003: Errores de sintaxis SQL en múltiples DDLs             ║
║  • HC-004: FK rota en `entregas_siesa_vinculadas`                ║
║  • HC-005: Ambigüedad no resuelta en fuente de verdad del stock  ║
║  • HC-006: Referencias obsoletas a tabla de usuarios             ║
║  • HC-007: Schema Prisma inexistente                             ║
║                                                                  ║
║  CONDICIÓN PARA APROBAR:                                         ║
║  Resolver los 7 hallazgos críticos Y completar los ítems de      ║
║  la Sección A, B y D del Checklist de Aprobación.                ║
║                                                                  ║
║  TIEMPO ESTIMADO PARA RESOLVER: 2-3 días de trabajo técnico      ║
║  (Consolidación DDL + Schema Prisma + API Contract)              ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝
```

### Reconocimiento

A pesar de los hallazgos, el SDD demuestra un trabajo extraordinario en las siguientes áreas:

- **Documentación de seguridad SIESA**: Los 12 principios de seguridad en `08_Seguridad/09_Seguridad_Credenciales_Conexiones_SIESA.md` son de nivel profesional senior.
- **Modelado del proceso SDI**: Los 21 pasos del flujo de cierre de salida en SIESA están documentados con precisión operativa real.
- **DDD y Bounded Contexts**: Los contextos delimitados para SIESA Personal, SIESA Inventario y Configuración de Conexiones son correctos y completos.
- **Reglas de negocio core**: El conjunto de invariantes para entregas, devoluciones y paz y salvo está bien definido y cubre los casos principales.
- **Invariantes de seguridad de conexiones SIESA**: Las 12 invariantes del bounded context de conexiones son correctas y detalladas.

Los problemas detectados son principalmente **inconsistencias entre documentos** generados en fases distintas (el modelo base fue escrito antes de la integración SIESA), no errores conceptuales de diseño.

---

**Auditor técnico:** Arquitecto de Software Senior  
**Fecha de auditoría:** 2026-04-28  
**Próxima revisión:** Tras resolver hallazgos críticos  
**Clasificación:** Documento interno — Uso restringido al equipo de desarrollo
