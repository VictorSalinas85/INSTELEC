# UI/UX — Módulos y Pantallas MVP Pre-Frontend

| Atributo | Detalle |
|---|---|
| Estado | Canónico actualizado para Codex/frontend |
| Fecha | 2026-04-28 |
| Alcance | Pantallas MVP, configuración SIESA, códigos SIESA, documento y firma digital |

## 1. Principios de interfaz

- La aplicación debe sentirse como software empresarial interno.
- El usuario debe ver siempre códigos SIESA junto a las descripciones.
- El inventario debe ser de solo lectura.
- La app debe dejar claro que SIESA es la fuente oficial del inventario.
- La app debe continuar hacia documento/firma cuando la SDI esté pendiente de aprobación.

## 2. Navegación principal

Sidebar operativo:

```text
Dashboard
Inventario general
Personal activo
Entrega de dotación/EPP
Consultas y documentos
```

Sección secundaria para administrador:

```text
Administración
└── Configuración SIESA
```

No generar módulo independiente de equipos de altura.

## 3. Pantalla: Dashboard

KPIs mínimos:

- Referencias sincronizadas desde SIESA.
- Personal activo.
- Entregas pendientes SIESA.
- SDI pendientes de aprobación.
- Actas pendientes de firma.
- Entregas conciliadas.
- Documentos generados.

Tabla breve: últimas entregas con número entrega, colaborador, CO, estado SIESA, estado documento/firma y acciones.

## 4. Pantalla: Inventario general

Mensaje fijo:

```text
SIESA es la fuente oficial del inventario. Esta pantalla muestra un snapshot operativo sincronizado.
```

Filtros:

- CO: código + descripción.
- Tipo inventario: código + descripción.
- Bodega: código + descripción.
- Referencia/ítem: código + descripción.
- Talla.
- Color.
- Estado disponibilidad.

Columnas: código CO, descripción CO, código tipo inventario, tipo inventario, código bodega, bodega, referencia/ítem, descripción ítem, talla, color, unidad, cantidad disponible SIESA, cantidad pendiente salida SIESA, disponibilidad operativa, fecha última sincronización y estado.

Acciones permitidas: ver detalle y exportar consulta. Acciones prohibidas: editar stock, ajustar inventario manualmente o marcar inventario local como oficial.

## 5. Pantalla: Personal activo

Filtros: código empleado SIESA, código interno SIESA, documento, nombre, CO código + descripción, cargo código + descripción, centro costo código + descripción, proyecto código + descripción y estado SIESA.

Columnas: código interno SIESA, empleado SIESA, documento, nombre completo, código cargo, cargo, código CO, centro operación, código centro costo, centro costo, código proyecto, proyecto, estado SIESA, fecha ingreso y última sincronización.

Detalle colaborador: datos personales, datos SIESA, tallas, historial de entregas y documentos generados.

## 6. Pantalla: Entrega de dotación/EPP

Usar asistente por pasos:

1. Seleccionar colaborador.
2. Seleccionar ítems.
3. Revisar disponibilidad.
4. Confirmar entrega.
5. Proceso paralelo SIESA.
6. Generar acta.
7. Firma digital.
8. Conciliación.

### Paso 1 — Colaborador

Mostrar código interno SIESA, empleado SIESA, documento, nombre, cargo código + descripción, CO código + descripción, centro costo código + descripción, proyecto código + descripción y tallas.

### Paso 2 — Ítems

Buscador con CO, tipo inventario, bodega, referencia/ítem, descripción, talla/color. Validar que cantidad solicitada no supere disponibilidad operativa.

### Paso 5 — Proceso paralelo SIESA

Mostrar ruta:

```text
Inventarios > Documentos > Transferencia en tránsito > Salidas... > Salida...
```

Mostrar pasos:

1. Ingresar a SIESA Comercial.
2. Abrir módulo Inventarios.
3. Ir a Documentos.
4. Seleccionar Transferencia en tránsito.
5. Seleccionar Salidas...
6. Seleccionar Salida...
7. Diligenciar SDI con códigos SIESA.
8. Registrar ítems entregados.
9. Guardar/adicionar líneas.
10. Si queda pendiente de aprobación, registrar estado en app.
11. Continuar a generar acta.

Campos visuales: número SDI, fecha SDI, usuario SIESA que registró, estado conciliación, observación SIESA, fecha pendiente aprobación, fecha aprobación SIESA y fecha conciliación.

Estados SIESA disponibles: `pendiente_siesa`, `en_elaboracion_siesa`, `pendiente_aprobacion_siesa`, `registrada_siesa`, `conciliada_siesa`, `error_siesa`, `anulada`.

### Paso 6 — Generar acta

Debe poder ejecutarse cuando estado SIESA sea: `pendiente_siesa`, `en_elaboracion_siesa`, `pendiente_aprobacion_siesa` o `registrada_siesa`.

Mensaje obligatorio si estado es `pendiente_aprobacion_siesa`:

```text
La salida SDI está pendiente de aprobación en SIESA. La aplicación continuará con la generación del documento de entrega para firma digital. El documento firmado será el soporte para aprobar la salida en SIESA.
```

Botones: generar acta de entrega, ver borrador e ir a firma digital.

### Paso 7 — Firma digital

Estados documento/firma: `documento_pendiente`, `documento_generado`, `pendiente_firma`, `firmado_digitalmente`, `rechazado_firma`, `anulado`, `error`.

Botones: enviar a firma digital, registrar firma manual autorizada, ver documento firmado y reintentar firma.

### Paso 8 — Conciliación

No permitir marcar como conciliada si no existe SDI aprobada/registrada, si el documento requerido no está firmado o si las cantidades, referencias, CO o bodega no coinciden.

## 7. Pantalla: Consultas y documentos

Filtros: documento colaborador, código empleado SIESA, nombre colaborador, número entrega, número SDI, estado SIESA, estado documento/firma, rango de fechas, tipo documento y CO código + descripción.

Tabla: número entrega, documento colaborador, código empleado SIESA, colaborador, código CO, CO, fecha entrega, estado entrega, estado SIESA, número SDI, fecha SDI, estado documento/firma, acta entrega, paz y salvo y acciones.

Acciones: ver detalle, descargar acta PDF, descargar paz y salvo PDF, generar acta, enviar a firma digital, registrar firma manual autorizada y ver trazabilidad.

Detalle documental: datos colaborador, datos entrega, datos SIESA, ruta SIESA usada, artículos entregados, documento generado, estado firma e historial de eventos.

## 8. Pantalla: Configuración SIESA

Esta pantalla está en Administración y no cuenta como módulo operativo.

### 8.1 SIESA Nómina / Personal

Uso: personal activo, cargos, centros de operación, centros de costo, proyectos, unidades de negocio, grupos de empleados y estados de empleados.

Botón simulado: sincronizar personal desde SIESA. Resultado simulado: registros procesados, actualizados, con error, fecha/hora.

### 8.2 SIESA Comercial / Inventarios

Uso: inventario, bodegas, tipos de inventario, referencias/ítems, salidas SDI y conciliación.

Flujo visual de acceso:

```text
1. Log on inicial.
2. Usuario inicial.
3. Modo HTML5 o RemoteApp.
4. Selección ambiente Instelec_Real.
5. Seguridad interna.
6. Usuario SIESA.
7. Clave SIESA.
8. Acceso Comercial/Inventarios.
```

Campos visuales: nombre conexión, tipo conexión, ambiente `Instelec_Real`, usuario SIESA, estado conexión simulado, última sincronización, probar conexión y ver pasos de acceso.

No mostrar claves reales.

## 9. Criterios de aceptación UI

1. Sidebar con solo 4 módulos operativos.
2. Configuración SIESA en Administración.
3. Configuración SIESA diferencia Nómina/Personal y Comercial/Inventarios.
4. Se representa doble login de SIESA Comercial.
5. Inventario muestra códigos SIESA.
6. Personal muestra códigos SIESA.
7. Entrega muestra proceso paralelo App ↔ SIESA.
8. Entrega permite generar acta cuando SDI está `pendiente_aprobacion_siesa`.
9. Firma digital se ve como paso posterior al acta.
10. Consultas y documentos muestra estado SIESA y estado documento/firma.
11. No hay módulo de equipos de altura.
12. No hay conexión real con SIESA en frontend MVP.
