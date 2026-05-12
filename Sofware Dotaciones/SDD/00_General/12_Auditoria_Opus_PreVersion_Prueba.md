# 12 - Auditoría Opus Pre Versión de Prueba

| Atributo | Detalle |
|---|---|
| Documento | 12_Auditoria_Opus_PreVersion_Prueba.md |
| Versión | 1.0 |
| Fecha | 2026-04-28 |
| Auditor | Arquitecto de Software Principal / Auditor Técnico Senior (Claude Opus) |
| Modelo previo revisado | Claude Haiku (generación inicial) + correcciones Claude Sonnet (auditoría 07) |
| Alcance | Determinar si el SDD habilita iniciar frontend de **prueba** (React + Vite + JS + Tailwind) con mock data, sin tocar backend ni base de datos |
| Resultado | ⚠️ **APTO CON AJUSTES MENORES** |

---

## 1. Resumen ejecutivo

El SDD de "INSTELEC Dotación & EPP" experimentó una corrección significativa entre la auditoría 07 (Claude Sonnet) y esta revisión Opus. Los siete hallazgos críticos previos (HC-001 a HC-007) están **resueltos en su totalidad o casi en su totalidad**, sustentados por dos artefactos canónicos nuevos:

- `04_Modelo_Datos/12_DDL_MySQL_Consolidado_Corregido.md` — DDL único, ordenado por dependencias, sintaxis MySQL 8 válida.
- `04_Modelo_Datos/13_Schema_Prisma_Consolidado.md` — Schema Prisma alineado al DDL.
- `01_Dominio/11_Decision_Fuente_Verdad_Stock_SIESA.md` — Decisión arquitectónica formal sobre fuente de verdad.
- `06_Backend/12_API_Contract_PreFrontend.md` — Contrato de API mínimo viable para el frontend.

El proyecto tiene la **base técnica suficiente para iniciar un frontend de prueba** (versión preview con mock data) sin riesgo de retrabajo masivo. Los problemas detectados en esta revisión son menores y no bloquean la primera generación de pantallas, siempre que el agente de frontend respete las reglas de uso del SDD definidas en la sección 12.

Sin embargo, la versión de prueba **no se debe promover a backend real** sin antes resolver los hallazgos medios listados en la sección 4. En particular, la duplicación interna del schema Prisma y la inconsistencia en el flujo de importación de personal son riesgos que crecerán si no se atienden temprano.

---

## 2. Veredicto general

### ⚠️ APTO CON AJUSTES MENORES

> El SDD permite iniciar **frontend de prueba con mock data**.
> Los ajustes pueden hacerse en paralelo a la generación del frontend, siempre que el agente respete los nombres canónicos del DDL/Prisma consolidados (no los DDLs históricos 03/08/09/10/11).
> **NO** se considera apto todavía para conectar a un backend real ni para generar Prisma migrations sin antes corregir los hallazgos medios.

---

## 3. Hallazgos críticos pendientes

> Bloqueantes reales para iniciar el frontend de prueba: **NINGUNO**.

Tras una revisión exhaustiva, no existen hallazgos críticos que impidan empezar la versión preview. Los siete hallazgos HC-001 a HC-007 se consideran resueltos a nivel suficiente para frontend mock (ver sección 6 para detalle por hallazgo).

---

## 4. Hallazgos medios

> No bloquean el frontend de prueba, pero deben corregirse antes de:
> (a) generar Prisma migrations,
> (b) conectar frontend a backend real,
> (c) iniciar Sprint 1 productivo.

### HM-A — Schema Prisma duplicado dentro del mismo archivo

**Documento afectado:** `04_Modelo_Datos/13_Schema_Prisma_Consolidado.md`

**Hallazgo:** El archivo contiene **dos definiciones completas y diferentes** del schema Prisma concatenadas:
- Líneas 1–767: schema con campos en `snake_case` directo (ej. `password_hash`, `creado_en`, `cantidad_disponible_siesa`).
- Líneas 776–1493: schema con campos en `camelCase` y `@map("snake_case")` (ej. `passwordHash @map("password_hash")`, `creadoEn @map("creado_en")`, `cantidadDisponibleSiesa @map("cantidad_disponible_siesa")`).

Ambos schemas usan nombres de modelo y enums **diferentes** (ej. `EntregaEstado` vs `EstadoEntrega`, `SiesaTipoConexion` vs `TipoConexionSiesa`).

**Impacto:**
- Un agente de IA que lea este archivo puede tomar cualquiera de los dos schemas, generando inconsistencia entre componentes.
- Si se ejecuta `prisma generate` con este archivo, fallará por modelos duplicados.
- Riesgo de que el frontend invente un tercer estilo de naming.

**Acción requerida:** Decidir un único estilo de naming Prisma (recomendado: el segundo bloque, con `camelCase` + `@map`, porque es el idiomático de Prisma) y eliminar el otro bloque. Mantener un solo set de enums.

---

### HM-B — Inconsistencia entre flujo de importación de personal y DDL canónico

**Documentos en conflicto:** `03_Procesos/09_Flujo_Carga_Personal_Activo_SIESA.md` vs `04_Modelo_Datos/12_DDL_MySQL_Consolidado_Corregido.md`

**Hallazgo:** El flujo de importación de personal (paso 16) describe un UPSERT a `colaboradores` con campos planos:
```
id_cargo_siesa, cargo, id_centro_operacion_siesa, centro_operacion,
id_centro_costo_siesa, centro_costo, id_proyecto_siesa, proyecto,
id_unidad_negocio_siesa, unidad_negocio,
id_grupo_empleados_siesa, grupo_empleados
```

Pero el DDL canónico de `colaboradores` define en su lugar **claves foráneas** a tablas de dimensión:
```
cargo_id INT REFERENCES cargos(id),
centro_operacion_id INT REFERENCES centros_operacion(id),
centro_costo_id INT REFERENCES centros_costo(id),
proyecto_id INT REFERENCES proyectos(id),
unidad_negocio_id INT REFERENCES unidades_negocio(id),
grupo_empleado_id INT REFERENCES grupos_empleados(id)
```

**Impacto:**
- El proceso de importación necesita un paso intermedio "resolver/crear dimensión" no documentado: del `codigo_siesa` del Excel al `id` interno de cada tabla maestra.
- Si un Centro de Operación nuevo aparece en el Excel y no existe en `centros_operacion`, el UPSERT romperá el FK.

**Acción requerida:** Documentar en el flujo 09 el sub-paso "Resolución de dimensiones": antes de UPSERT en `colaboradores`, garantizar que cada `codigo_siesa` referenciado existe en su tabla maestra; si no existe, decidir entre (a) crear la dimensión automáticamente con `descripcion = codigo_siesa`, (b) marcar la fila como error, o (c) requerir importación previa de catálogos. Recomendación: opción (a) con bandera `creado_automaticamente = TRUE` para revisión posterior.

---

### HM-C — Wireframes incompletos para varias pantallas MVP

**Documento afectado:** `05_UI_UX/01_Pantallas_Principal es.md`

**Hallazgo:** El documento describe únicamente: Login, Dashboard, Wizard de nueva entrega y Reportes. No incluye wireframes ni especificaciones de campos para:

- Lista de Colaboradores con filtros.
- Detalle de Colaborador (vista de fichero individual).
- Lista de Inventario (snapshot SIESA con disponibilidad operativa).
- Salida SIESA (vista de SDI vinculado a entrega).
- Acta de entrega (vista PDF dentro de la app).
- Importación de personal (formulario, drag-and-drop, listado de errores).
- Importación de inventario.
- Auditoría (visor de eventos).

Solo `07_Pantalla_Configuracion_Conexiones_SIESA.md` está bien especificada.

**Impacto en frontend de prueba:** Bajo — un agente puede inferir layouts a partir de la guía de estilos (`05_UI_UX/05_Guia_Estilos.md`) y de los responses del API Contract. El riesgo es que invente campos que no existen en el DDL.

**Acción requerida:** El agente de frontend **debe basarse exclusivamente en los campos del DDL canónico y el API Contract** para los formularios y tablas. No inventar campos. Si una columna no existe, omitirla.

---

### HM-D — `colaboradores` en DDL canónico no incluye email ni teléfono

**Documentos en conflicto:** `02_Requerimientos/01_Requerimientos_Funcionales.md` (RF-COL-001) vs `04_Modelo_Datos/12_DDL_MySQL_Consolidado_Corregido.md`

**Hallazgo:** RF-COL-001 lista como **obligatorios** los campos `Email Corporativo` y `Teléfono` para colaboradores. El DDL canónico de `colaboradores` no incluye ninguno de los dos. Tampoco se contemplan en el Excel de SIESA Nómina (22 columnas) ni en `siesa_personal_staging`.

**Impacto:** El frontend que se base en el DDL no tendrá campos de email/teléfono, lo que entra en contradicción con los RF documentados.

**Acción requerida:** Decidir formalmente y documentar:
- Opción A: agregar `email VARCHAR(255) NULL UNIQUE` y `telefono VARCHAR(50) NULL` a `colaboradores` como campos editables manualmente desde la app (no provienen de SIESA).
- Opción B: derogar la obligatoriedad en RF-COL-001 (registrar excepción).

Recomendación: opción A, manteniendo nullable porque SIESA no los provee.

---

### HM-E — Comportamiento ante colaboradores ausentes en Excel SIESA no documentado

**Documento afectado:** `03_Procesos/09_Flujo_Carga_Personal_Activo_SIESA.md`

**Hallazgo:** El flujo documenta INSERT (nuevos) y UPDATE (existentes), pero no qué hacer con un colaborador que estaba en MySQL y ya no aparece en el Excel actual. Persiste como hallazgo no resuelto desde la auditoría 07 (HM-006).

**Acción requerida:** Definir la regla: marcar `activo = FALSE` y `estado_siesa = 'AUSENTE_EN_IMPORTACION'`, o emitir alerta para revisión manual.

---

### HM-F — Captura de firma y acta PDF fuera del DDL canónico

**Documento afectado:** `06_Backend/12_API_Contract_PreFrontend.md` sección 7

**Hallazgo:** El API Contract indica explícitamente: _"La captura de firma/acta (si aplica) se mantiene fuera del alcance del DDL canónico actual"_. Sin embargo, el wizard de nueva entrega tiene paso 3 "Capturar Firma" y los requerimientos exigen acta PDF.

**Impacto:** El frontend de prueba puede simular el canvas y la generación de PDF localmente con mock data. Para producción, el DDL canónico debe agregar tablas para `firmas` y `actas` (o columnas blob en `entregas`).

**Acción requerida:** Antes de Sprint 1, definir tablas/columnas para firma y acta (almacenamiento recomendado: filesystem + ruta en BD, no LONGBLOB).

---

### HM-G — Ausencia de archivo `07_Frontend/02_Rutas_y_Paginas.md`

**Hallazgo:** Persiste el Hm-004 de la auditoría 07. El README del SDD recomienda este archivo como lectura para desarrolladores frontend, pero no existe. La estructura de rutas vive solo en `01_Arquitectura_Frontend.md` de forma reducida.

**Acción requerida:** Crear `07_Frontend/02_Rutas_y_Paginas.md` con todas las rutas, sus permisos por rol, y los componentes/páginas asociados. Mientras tanto, el agente puede usar el set de rutas embebido en `01_Arquitectura_Frontend.md` como referencia mínima.

---

## 5. Hallazgos menores

### Hm-A — Archivo con espacio en el nombre persiste

`05_UI_UX/01_Pantallas_Principal es.md` aún contiene el espacio. Persiste el Hm-001 de la auditoría 07. Riesgo bajo, pero romperá imports automáticos por path. Renombrar a `01_Pantallas_Principales.md`.

### Hm-B — Mockup de "Confirmar entrega" muestra costo total

El paso 4 del wizard (`05_UI_UX/01_Pantallas_Principal es.md`) muestra `Total: $120,000`. El DDL canónico de `entregas` y `entrega_detalle` no almacena costo unitario en la entrega; `inventario_siesa_snapshot.costo_unitario` existe, pero es opcional. Decidir si se calcula en cliente o si se omite del MVP de prueba.

### Hm-C — Estados de la entrega en mockups vs DDL

Los mockups no muestran transiciones explícitas. El DDL define `NUEVA, PENDIENTE_FIRMA, COMPLETADA, CANCELADA`. El frontend de prueba debe usar este ENUM exacto.

### Hm-D — Modelo de permisos JSON sigue sin schema explícito

Persiste el HM-010 de la auditoría 07. El frontend de prueba puede usar un mock simple `{ "modulo": ["read","create"] }` por ahora.

### Hm-E — Documentos históricos coexisten con consolidados

Los archivos `03_Modelo_Fisico_MySQL.md`, `08_Modelo_Personal_SIESA_MySQL.md`, `09_Modelo_Inventario_SIESA_MySQL.md`, `10_Modelo_Salidas_SIESA_MySQL.md` y `11_Modelo_Conexiones_SIESA_MySQL.md` siguen presentes con definiciones que ya no son canónicas. El doc 12 deja claro que son referencia histórica, pero existe riesgo de que el agente lea uno de ellos por error. Se recomienda mover los históricos a `/SDD/04_Modelo_Datos/_legacy/` o agregar un encabezado `> ⚠️ NO USAR — REEMPLAZADO POR 12_DDL_MySQL_Consolidado_Corregido.md`.

### Hm-F — Mockup del wizard usa elementos genéricos (Camiseta, Chaleco)

El paso 2 del wizard muestra elementos sin referencia SIESA, color, talla, bodega. El agente debe usar los campos canónicos: `referencia_siesa`, `descripcion_item`, `color`, `talla`, `bodega_id`, `cantidad`.

---

## 6. Validación de hallazgos HC-001 a HC-007

| ID | Estado | Evidencia encontrada | Acción recomendada |
|---|---|---|---|
| **HC-001** Conflicto fatal en `colaboradores` | ✅ **Resuelto** | `12_DDL_MySQL_Consolidado_Corregido.md` §3 define una única tabla `colaboradores` con `id INT AUTO_INCREMENT PRIMARY KEY`, integra `codigo_interno_siesa`, `empleado_siesa`, `documento`, `nombre_completo`, `ndc` y todos los FKs a tablas maestras. Los documentos 03 y 08 quedan como referencia histórica. | Ninguna. Validar que el frontend solo consume el modelo canónico. |
| **HC-002** Conflicto en 5 tablas de dimensión | ✅ **Resuelto** | Todas las dimensiones en `12_DDL_MySQL_Consolidado_Corregido.md` (cargos, centros_operacion, centros_costo, proyectos, unidades_negocio, grupos_empleados, bodegas, tipos_inventario_siesa) usan el mismo patrón: `id INT AUTO_INCREMENT PK`, `codigo_siesa VARCHAR(50) UNIQUE`, `descripcion VARCHAR(255)`. | Mover los documentos 08–11 históricos a `_legacy/` o anotarlos como obsoletos. |
| **HC-003** Errores de sintaxis SQL en FKs | ✅ **Resuelto** | Toda FK del DDL nuevo usa la sintaxis correcta `CONSTRAINT fk_xxx FOREIGN KEY (col) REFERENCES tabla(col)`. Verificado en líneas 84–86, 106–107, 186–186, 256–261, 293–294, 319–320, 342–343, 375–377, 401–402, etc. | Ninguna. |
| **HC-004** FK rota `entregas_siesa_vinculadas → entrega_detalle` | ✅ **Resuelto** | En el DDL canónico, `entrega_detalle` ahora tiene `id INT AUTO_INCREMENT PRIMARY KEY` (línea 406). La tabla `siesa_salidas_inventario_detalle` referencia correctamente `entrega_detalle_id` con FK a `entrega_detalle(id)` (línea 519). La tabla "entregas_siesa_vinculadas" ya no existe en el modelo canónico, fue subsumida por `siesa_salidas_inventario`. | Ninguna. |
| **HC-005** Fuente de verdad del stock | ✅ **Resuelto** | `01_Dominio/11_Decision_Fuente_Verdad_Stock_SIESA.md` declara: SIESA es fuente oficial; MySQL es snapshot operativo; `inventario_siesa_snapshot.cantidad_disponible_siesa` es el campo canónico; disponibilidad operativa = `cantidad_disponible_siesa - pendientes_no_conciliadas`; estados de conciliación enumerados (pendiente_siesa, en_elaboracion_siesa, registrada_siesa, conciliada_siesa, error_siesa, anulada). El API Contract refleja la regla en `/inventario/snapshot`. | Ninguna. Asegurar que el frontend de prueba muestra ambos valores: `cantidad_disponible_siesa` y `cantidad_disponible_operativa`. |
| **HC-006** Referencias a tabla `users` en inglés | ✅ **Resuelto** | El DDL canónico solo usa `usuarios(id)`. No se detecta ninguna referencia a `users` en `12_DDL_MySQL_Consolidado_Corregido.md` ni en `13_Schema_Prisma_Consolidado.md`. Las FKs de salidas y conexiones apuntan a `usuarios`. | Ninguna. |
| **HC-007** Schema Prisma inexistente | ⚠️ **Resuelto parcial** | `13_Schema_Prisma_Consolidado.md` **existe** y cubre todas las tablas canónicas, pero contiene **dos schemas concatenados** con estilos de naming distintos (snake_case vs camelCase + @map). Ver hallazgo HM-A. | Eliminar uno de los dos bloques. Recomendado: conservar el bloque camelCase + @map (idiomático Prisma), eliminar el bloque snake_case. |

---

## 7. Evaluación del modelo de datos

### 7.1 Tablas canónicas

El DDL consolidado (`12_DDL_MySQL_Consolidado_Corregido.md`) cubre las tablas requeridas:

- **Seguridad:** `usuarios`, `roles`, `permisos`, `usuarios_roles`, `roles_permisos`.
- **Dimensiones:** `cargos`, `centros_operacion`, `centros_costo`, `proyectos`, `unidades_negocio`, `grupos_empleados`, `bodegas`, `tipos_inventario_siesa`.
- **Negocio:** `colaboradores`, `entregas`, `entrega_detalle`, `inventario_siesa_snapshot`.
- **Conexiones SIESA:** `siesa_conexiones`, `siesa_credenciales`, `siesa_conexiones_logs`.
- **Salidas SDI:** `siesa_salidas_inventario`, `siesa_salidas_inventario_detalle`.
- **Importaciones:** `siesa_importaciones`, `siesa_personal_staging`, `siesa_personal_errores`, `siesa_inventario_staging`, `siesa_inventario_errores`.
- **Auditoría:** `auditoria_eventos`.

### 7.2 Relaciones y FKs

Todos los FKs del DDL están correctamente declarados con `CONSTRAINT`. Los `ON DELETE CASCADE` se usan en relaciones débiles (staging → importaciones, detalles → encabezados de salida, credenciales → conexiones), lo cual es correcto.

### 7.3 Campos clave para la interfaz

Validados como suficientes:

- Encabezado salida SIESA: `numero_sdi`, `fecha_documento`, `centro_operacion_id`, `tercero_documento`, `nota_encabezado`, `estado_conciliacion`. ✅
- Detalle de movimiento: `referencia_siesa`, `descripcion_item`, `color`, `talla`, `bodega_id`, `cantidad_despachada`, `unidad_medida`. ✅
- Colaborador: identidad SIESA, dimensiones, tallas, fecha_ingreso, estado. ✅
- Inventario: referencia, descripción, color, talla, bodega, cantidad_disponible_siesa, costo_unitario. ✅
- Configuración SIESA: tipo_conexion, ambiente, url, url_logon, remote_app, empresa, estado, credenciales por tipo. ✅

### 7.4 Consistencia con Prisma

El schema Prisma (en cualquiera de sus dos versiones internas, ver HM-A) refleja correctamente los modelos del DDL. Enums Prisma coinciden con los `ENUM` MySQL. Las relaciones bidireccionales están declaradas.

### 7.5 Consistencia con frontend

El API Contract (`12_API_Contract_PreFrontend.md`) consume los nombres de columna del DDL en sus responses (snake_case, ej. `cantidad_disponible_siesa`, `referencia_siesa`, `colaborador_id`). Esto es coherente con un schema Prisma snake_case (primer bloque del documento 13). Si se elige el bloque camelCase, el API Contract debería ajustarse o usar transformaciones DTO.

**Decisión recomendada para frontend de prueba:** consumir el API Contract tal como está (snake_case), porque el DTO/JSON que llega al cliente no necesita coincidir uno-a-uno con el schema Prisma interno del backend.

---

## 8. Evaluación de flujos SIESA

### 8.1 Personal (`03_Procesos/09_...`)

✅ Ruta a SIESA Web Nómina documentada (URL, login, captcha, navegación a Contratos, exportación Excel).
✅ 22 columnas del Excel listadas.
✅ Filtro `Estado = 'Activo'` aplicado.
✅ Etapas: staging → validación → upsert → auditoría.
⚠️ Discrepancia con DDL canónico (HM-B): UPSERT escribe en columnas planas en vez de FKs.
⚠️ Falta política para colaboradores ausentes (HM-E).

### 8.2 Inventario (`03_Procesos/10_...`)

✅ Flujo en SIESA Enterprise documentado paso a paso (25 pasos): Log on → Modo HTML5 → Remote App Instelec_Real → Seguridad Interna → módulo Comercial → Inventarios → Consultas y reportes → Existencias a la fecha por bodega → C.O. → Bodega → Tipo inventario (INVDOPROTE / INVDOTYPP) → Tab → Consultar → Grilla → Exportar Excel.
✅ Grilla de 12 columnas descrita.
✅ Importación a `inventario_siesa_snapshot` documentada.
✅ Distinción entre INVDOPROTE (EPP/SST) y INVDOTYPP (dotación) clara.

### 8.3 Salida SDI (`03_Procesos/11_...`)

✅ 21 condiciones secuenciales para cierre de SDI documentadas.
✅ Encabezado: C.O., Tipo docto SDI, Número generado por SIESA, Fecha, Tercero, Docto alterno, Nota "ENTREGA DE DOTACION".
✅ Detalle: Item, Color, Talla, Bodega, Motivo "05 - SALIDA DIRECTA POR CONSUMO INTERNO", Ubicación, Cantidad, U.M., C.Costo "400101", Proyecto, Nota "DESPACHO DE DOTACION", botón Adicionar.
⚠️ Riesgo de integración: ningún paso sustenta cómo se ejecutará automatizado (sigue como proceso manual asistido — confirma RI-001 de auditoría 07).

### 8.4 Configuración de conexiones (`08_Seguridad/09_...` + `04_Modelo_Datos/11_...`)

✅ 12 principios de seguridad obligatorios.
✅ AES-256-GCM, IV aleatorio, tag GCM, salt opcional.
✅ Clave maestra `SIESA_MASTER_KEY` en variable de entorno.
✅ API Contract no devuelve passwords nunca.
✅ Auditoría completa por acción (CREATE, UPDATE, DELETE, TEST, ACTIVATE, DEACTIVATE, ENCRYPT_KEY_ROTATION).
⚠️ Plan de recovery de la clave maestra no documentado (RS-001 de auditoría 07 sigue abierto).

---

## 9. Evaluación de UI/UX para frontend

### 9.1 Pantallas suficientemente especificadas

- Login (mockup ASCII básico).
- Dashboard (mockup ASCII básico con widgets KPI).
- Wizard de nueva entrega (4 pasos: colaborador → elementos → firma → confirmar).
- Reportes (filtros + tabla + exportar).
- Configuración de Conexiones SIESA (mockup detallado, layout, estados visuales, modales).

### 9.2 Pantallas insuficientemente especificadas

Solo a nivel de mención conceptual:
- Lista de Colaboradores.
- Detalle de Colaborador.
- Lista de Inventario.
- Salida SIESA (vista del SDI).
- Acta de entrega (visor PDF).
- Importación de personal (formulario completo).
- Importación de inventario.
- Auditoría (visor de eventos).

### 9.3 Soporte transversal

- Guía de estilos: existe pero es muy reducida (`05_Guia_Estilos.md`). Define paleta primaria (azul), patrón de botón, alerta y card. Suficiente para frontend de prueba si el agente respeta Tailwind.
- Responsive y mobile: documento existe pero no se evaluó en profundidad.
- Accesibilidad: documento existe.

### 9.4 Verdicto UI/UX

Para una **versión de prueba**, las pantallas listadas en 9.1 son suficientes para construir un primer recorrido funcional. Las pantallas de 9.2 pueden generarse con plantillas estándar (tabla con filtros, formulario de detalle, drag-and-drop de archivo) siempre que el agente use exclusivamente los campos del DDL canónico y del API Contract.

---

## 10. Pantallas aprobadas para generar

> El agente puede generar estas pantallas en la versión de prueba con mock data. Todas usan únicamente campos del DDL canónico y rutas del API Contract.

1. **Login** — `/login` — formulario email/password contra `POST /auth/login`.
2. **Layout principal** — sidebar + topbar + área de contenido.
3. **Dashboard** — widgets KPI (entregas hoy, stock crítico, paz y salvo pendientes) con datos mockeados.
4. **Lista de Colaboradores** — tabla paginada con filtros (`q`, `activo`, `centro_operacion_id`) consumiendo `GET /colaboradores`.
5. **Detalle Colaborador** — vista de un colaborador con sus tallas, dimensiones SIESA, historial de entregas.
6. **Lista de Inventario** — tabla del snapshot SIESA con filtros (`bodega_id`, `referencia_siesa`, `color`, `talla`, `q`); muestra `cantidad_disponible_siesa` y `cantidad_disponible_operativa` lado a lado.
7. **Wizard Nueva Entrega** — 4 pasos: seleccionar colaborador → agregar items (referencia + color + talla + bodega + cantidad) → firma en canvas → confirmar.
8. **Detalle de Entrega** — incluye `detalle[]` y bloque `siesa_salida` cuando exista.
9. **Salida SIESA (vista)** — visor del SDI vinculado a la entrega: número_sdi, fecha, tercero, estado_conciliacion, líneas con `referencia_siesa / color / talla / cantidad_despachada / estado_linea`.
10. **Acta de Entrega (preview PDF)** — vista en pantalla del PDF generado (mock con plantilla HTML imprimible para la versión preview).
11. **Importación de Personal** — drag-and-drop Excel + barra de progreso + tabla de errores tras el procesamiento.
12. **Importación de Inventario** — análoga a la anterior.
13. **Configuración de Conexiones SIESA** — basada en `05_UI_UX/07_Pantalla_Configuracion_Conexiones_SIESA.md`. Lista, edición, prueba, activar/desactivar, ver historial. **Nunca mostrar passwords.**
14. **Auditoría** — visor con filtros (`entidad`, `entidad_id`, `desde`, `hasta`).
15. **Reportes** — generador de filtros + tabla + descarga Excel.

---

## 11. Pantallas que requieren ajuste antes de generar

Ninguna pantalla está bloqueada para versión de prueba. Las pantallas de 10 que no tienen wireframe explícito (lista colaboradores, detalle, inventario, importaciones, auditoría) se generan con plantillas estándar respetando los campos del DDL.

Antes de pasar a producción, conviene aprobar wireframes formales de estas mismas pantallas y ajustar:

- Acta de entrega: definir tablas para firmas/actas en DDL.
- Detalle Colaborador: definir si email/teléfono se incluyen (HM-D).

---

## 12. Reglas obligatorias para el agente que generará el frontend

> Estas reglas son **vinculantes**. El agente que genere el frontend de prueba debe respetarlas estrictamente. Cualquier desviación se considerará un defecto.

### 12.1 Reglas sobre el SDD

1. **No modificar ningún archivo bajo `/SDD`.** El SDD es la fuente de verdad. Cualquier ajuste debe pedirse al usuario.
2. **No crear código de backend.** Esta versión es solo frontend con mock data.
3. **No crear migraciones, scripts SQL ni Prisma migrations.**
4. **No instalar Prisma ni ninguna dependencia de servidor en el proyecto del frontend.**

### 12.2 Reglas sobre fuentes canónicas

5. **DDL canónico:** usar exclusivamente `04_Modelo_Datos/12_DDL_MySQL_Consolidado_Corregido.md`. Ignorar los archivos 03, 08, 09, 10, 11 de la misma carpeta — son referencia histórica.
6. **Schema de tipos:** usar nombres de columna en `snake_case` tal como aparecen en el DDL canónico (ej. `cantidad_disponible_siesa`, `referencia_siesa`, `colaborador_id`).
7. **API Contract:** usar exclusivamente los endpoints de `06_Backend/12_API_Contract_PreFrontend.md`. No inventar rutas. Cuando el contract no cubra un caso, usar mock local.
8. **Decisión de stock:** consumir y mostrar `cantidad_disponible_siesa` (oficial SIESA) y calcular/mostrar `cantidad_disponible_operativa` (operativa). Nunca mostrar un "stock local" como fuente de verdad.

### 12.3 Reglas sobre datos

9. **Mock data:** generar fixtures en `/src/mocks/` con datos realistas que respeten exactamente la forma JSON descrita en el API Contract. No inventar campos.
10. **Estados canónicos de entrega:** `NUEVA | PENDIENTE_FIRMA | COMPLETADA | CANCELADA` (en mayúsculas, exactamente).
11. **Estados de conciliación SIESA:** `pendiente_siesa | en_elaboracion_siesa | registrada_siesa | conciliada_siesa | error_siesa | anulada` (en minúsculas, exactamente).
12. **Roles canónicos:** `ADMIN | BODEGUERO | SUPERVISOR | VIEWER`. No inventar otros roles.

### 12.4 Reglas sobre interfaz

13. **Estilo empresarial.** Usar Tailwind CSS. Layout limpio, colores corporativos (paleta azul como primario), iconos `lucide-react`. Evitar gradientes excesivos, sombras dramáticas o elementos decorativos.
14. **Tablas con filtros y paginación.** Toda lista debe soportar `pagina`, `limite`, `q` y los filtros documentados en cada endpoint.
15. **Formularios:** mostrar y validar exclusivamente los campos definidos en el DDL canónico para la entidad correspondiente. Campos obligatorios marcados con asterisco. Errores en español.
16. **Pantallas SIESA deben mostrar campos que el ERP exige:** centro_operacion (C.O.), bodega, referencia, color, talla, cantidad, motivo, centro_costo, proyecto, nota.
17. **Configuración de conexiones SIESA:** la UI **nunca** debe mostrar el password ni en estado decifrado ni en placeholders. Solo metadatos (usuario, tipo_credencial, ambiente, fecha_ultima_actualizacion).
18. **Firma digital:** canvas HTML5 con botones [Limpiar] y [Confirmar]. Para versión de prueba, capturar como dataURL en estado local.

### 12.5 Reglas sobre estructura del proyecto

19. **Stack obligatorio:** React 18 + Vite + JavaScript (no TypeScript en esta versión preview) + Tailwind + React Router DOM + Lucide React + Recharts.
20. **Estructura de carpetas:** seguir la propuesta en `07_Frontend/01_Arquitectura_Frontend.md` (`src/components`, `src/pages`, `src/hooks`, `src/services`, `src/store`, `src/styles`).
21. **Servicios API:** una capa `services/api.js` que centralice fetch/axios; los componentes nunca llaman fetch directo.
22. **Sin localStorage/sessionStorage** en componentes; usar Context o estado memoria. (Para persistir token de auth en mock, usar Context inmemoria.)

### 12.6 Reglas sobre seguridad

23. **No incluir credenciales reales en código ni en mocks.**
24. **No exponer datos personales en logs públicos del navegador** (NDC, documento, email).
25. **Captcha y validaciones de SIESA:** el frontend nunca intenta evadirlos. Si la integración real lo requiere en el futuro, se delega al backend.

---

## 13. Checklist final de aprobación

| ID | Item | Estado |
|---|---|---|
| C-01 | Modelo de datos canónico único disponible | ✅ Sí (`12_DDL_MySQL_Consolidado_Corregido.md`) |
| C-02 | Schema Prisma disponible | ⚠️ Sí, pero duplicado dentro del archivo (HM-A) |
| C-03 | Decisión de fuente de verdad de stock formalizada | ✅ Sí |
| C-04 | Estados de entrega definidos | ✅ Sí (4 estados) |
| C-05 | Estados de conciliación SIESA definidos | ✅ Sí (6 estados) |
| C-06 | Flujo de personal SIESA documentado | ✅ Sí (con discrepancia HM-B) |
| C-07 | Flujo de inventario SIESA documentado | ✅ Sí (25 pasos) |
| C-08 | Flujo de salida SDI documentado | ✅ Sí (21 condiciones) |
| C-09 | Configuración de conexiones SIESA documentada | ✅ Sí (DDL + UI + seguridad) |
| C-10 | API Contract pre-frontend disponible | ✅ Sí |
| C-11 | Pantallas MVP enumeradas | ✅ Sí (al menos a nivel de inventario) |
| C-12 | Wireframes de todas las pantallas MVP | ⚠️ Parcial (solo 5 con detalle, otras inferibles) |
| C-13 | Mock data posible sin backend real | ✅ Sí |
| C-14 | Roles RBAC definidos | ✅ Sí (4 roles) |
| C-15 | Seguridad de credenciales SIESA documentada | ✅ Sí (12 principios) |
| C-16 | Auditoría definida | ✅ Sí (`auditoria_eventos`) |
| C-17 | Reglas para el agente de frontend definidas | ✅ Sí (sección 12 de este documento) |
| C-18 | Modelo Prisma único y limpio | ❌ No (HM-A pendiente) |
| C-19 | Resolución de dimensiones en importación documentada | ❌ No (HM-B pendiente) |
| C-20 | Política de colaboradores ausentes definida | ❌ No (HM-E pendiente) |
| C-21 | Email/teléfono en colaboradores resuelto | ❌ No (HM-D pendiente) |
| C-22 | Tablas de firma y acta en DDL | ❌ No (HM-F pendiente) |
| C-23 | `07_Frontend/02_Rutas_y_Paginas.md` creado | ❌ No (HM-G pendiente) |

**Tasa de aprobación:** 16/23 ítems en verde, 1 amarillo, 6 rojos.
**Para frontend de prueba:** suficiente. Para producción: insuficiente.

---

## 14. Decisión final

### ¿Puede iniciar frontend de prueba?

**SÍ.**

### Condiciones para iniciar

1. El agente que genere el frontend debe leer y respetar **literalmente** las reglas de la sección 12 de este documento.
2. El agente debe consumir **exclusivamente** las fuentes canónicas: `12_DDL_MySQL_Consolidado_Corregido.md`, `13_Schema_Prisma_Consolidado.md`, `12_API_Contract_PreFrontend.md`, `11_Decision_Fuente_Verdad_Stock_SIESA.md`.
3. El frontend de prueba se construirá con **mock data** local; ningún componente intentará conectar a un backend real ni a una base de datos.
4. La pantalla de configuración de conexiones SIESA **no expondrá passwords** bajo ninguna circunstancia.
5. Los mockups conceptuales (Login, Dashboard, Wizard, Reportes) sirven como referencia visual; las pantallas faltantes (Listados, Detalles, Importaciones, Auditoría) se generan con plantillas estándar empresariales respetando los campos del DDL.

### Riesgos restantes (no bloqueantes para preview, sí para producción)

- **Schema Prisma duplicado** (HM-A): corregir antes de Sprint 1.
- **Inconsistencia en flujo de importación de personal vs DDL** (HM-B): corregir antes de implementar el servicio de importación.
- **Email/teléfono de colaboradores** (HM-D): decidir antes de Sprint 1.
- **Tablas de firma/acta** (HM-F): definir antes de implementar generación de PDF.
- **Política de colaboradores ausentes** (HM-E): decidir antes de poner la importación en producción.
- **Plan de recovery de la clave maestra SIESA** (RS-001 de auditoría 07): definir antes del go-live.
- **Mecanismo real de integración SDI con SIESA** (RI-001 de auditoría 07): definir antes del go-live; sigue siendo el riesgo más grande del proyecto.

### Recomendación del siguiente paso

Iniciar la generación del frontend de prueba con el agente, pasándole como contexto: este documento (12), el DDL canónico (12 de Modelo de Datos), el API Contract (12 de Backend), y la decisión de stock (11 de Dominio).

En paralelo, abordar los hallazgos medios HM-A a HM-G en el SDD para preparar la transición de prueba a backend real.

---

**Auditor:** Arquitecto de Software Principal (Claude Opus)
**Fecha:** 2026-04-28
**Próxima revisión:** Tras corregir HM-A a HM-G, antes de conectar el frontend a un backend real.
**Clasificación:** Documento interno — Uso restringido al equipo de desarrollo.
