# Módulos funcionales MVP Pre-Frontend — INSTELEC Dotación & EPP

| Atributo | Detalle |
|---|---|
| Estado | Canónico actualizado para frontend/Codex |
| Fecha | 2026-04-28 |
| Alcance | 4 módulos operativos, configuración SIESA, códigos SIESA, SDI pendiente de aprobación, acta y firma digital |

## 1. Alcance MVP

El sistema debe conservar solo estos cuatro módulos operativos:

1. **Inventario general**
2. **Personal activo**
3. **Entrega de dotación/EPP**
4. **Consultas y documentos**

No se debe generar un módulo independiente de **Entrega de equipos de altura**. Si una referencia como arnés, eslinga u otro elemento aparece en inventario, se trata como ítem de inventario/EPP dentro del flujo general.

La pantalla **Configuración SIESA** queda como sección administrativa, no como quinto módulo operativo.

## 2. Regla crítica App ↔ SIESA

La aplicación debe funcionar en paralelo con SIESA, respetando el orden real de operación. Sin embargo, cuando la salida SDI quede pendiente de aprobación en SIESA, la aplicación **debe continuar** con la generación del documento de entrega y la firma digital.

```text
Entrega operativa en app
→ Salida SDI en SIESA
→ SDI pendiente de aprobación
→ App genera acta/documento de entrega
→ Colaborador/responsable firma digitalmente
→ Documento firmado soporta aprobación de SDI en SIESA
→ SIESA aprueba/registra SDI
→ App concilia entrega contra SIESA
```

Regla obligatoria:

> La app no debe bloquear la generación del acta ni la firma digital por estar la SDI en `pendiente_aprobacion_siesa`.

## 3. Estados SIESA permitidos

| Estado | Uso |
|---|---|
| `pendiente_siesa` | Entrega confirmada en app; SDI aún no elaborada/asociada. |
| `en_elaboracion_siesa` | Usuario está diligenciando la SDI en SIESA. |
| `pendiente_aprobacion_siesa` | SDI elaborada en SIESA, pendiente por aprobación. La app continúa con acta/firma. |
| `registrada_siesa` | SDI aprobada/registrada en SIESA. |
| `conciliada_siesa` | App y SIESA coinciden en colaborador, CO, bodega, ítems y cantidades. |
| `error_siesa` | Error de registro, aprobación o conciliación. |
| `anulada` | Salida o entrega anulada. |

## 4. Estados de documento/firma

| Estado | Uso |
|---|---|
| `documento_pendiente` | El documento aún no se genera. |
| `documento_generado` | El acta/PDF fue generado. |
| `pendiente_firma` | Documento enviado o listo para firma. |
| `firmado_digitalmente` | Documento firmado y disponible como soporte de aprobación SIESA. |
| `rechazado_firma` | Firma rechazada o no aceptada. |
| `anulado` | Documento anulado lógicamente. |
| `error` | Error de generación o procesamiento. |

## 5. Visualización obligatoria: código + descripción

La interfaz no debe mostrar solo nombres amigables. Todo dato maestro sincronizado desde SIESA debe verse como código + descripción.

| Dato | Ejemplo |
|---|---|
| CO | `001 - MEDELLÍN` |
| Centro de costo | `110101 - ADMINISTRACIÓN` |
| Cargo | `C001 - AUXILIAR ELÉCTRICO` |
| Bodega | `BD01 - BODEGA DOTACIÓN` |
| Tipo inventario | `DOT - DOTACIÓN` |
| Ítem/referencia | `DOT-00087 - CAMISA DRIL MANGA LARGA` |
| Empleado | `000123 - 1037654321 - JUAN CARLOS PÉREZ` |

## 6. MOD-01 — Inventario general

Propósito: consultar el snapshot operativo del inventario sincronizado desde SIESA.

Mensaje obligatorio:

```text
SIESA es la fuente oficial del inventario. Esta pantalla muestra un snapshot operativo sincronizado.
```

Filtros mínimos: CO, tipo inventario, bodega, referencia/ítem, descripción, talla, color y estado de disponibilidad. Todos los catálogos deben mostrarse con código + descripción.

Columnas mínimas: código CO, descripción CO, código tipo inventario, tipo inventario, código bodega, bodega, referencia/ítem, descripción ítem, talla, color, unidad, cantidad disponible SIESA, cantidad pendiente salida SIESA, disponibilidad operativa, fecha última sincronización y estado.

Reglas: no editar stock desde frontend, SIESA es fuente oficial y la disponibilidad operativa es `cantidad_disponible_siesa - cantidades_pendientes_de_salida_siesa`.

## 7. MOD-02 — Personal activo

Propósito: consultar colaboradores activos sincronizados desde SIESA.

Filtros mínimos: código empleado SIESA, código interno SIESA, documento, nombre, CO, cargo, centro de costo, proyecto y estado SIESA.

Columnas mínimas: código interno SIESA, empleado SIESA, documento, nombre completo, código cargo, cargo, código CO, centro operación, código centro costo, centro costo, código proyecto, proyecto, estado SIESA, fecha ingreso y última sincronización.

Reglas: solo colaboradores activos pueden recibir entregas; las tallas son datos operativos locales y no reemplazan maestros SIESA.

## 8. MOD-03 — Entrega de dotación/EPP

Propósito: registrar la entrega, validar disponibilidad, preparar salida SDI, generar acta y controlar firma/conciliación.

Flujo mínimo:

1. Seleccionar colaborador activo.
2. Mostrar datos SIESA del colaborador: código interno, empleado SIESA, documento, cargo, CO, centro costo y proyecto.
3. Buscar ítems desde `inventario_siesa_snapshot`.
4. Agregar líneas de entrega.
5. Validar disponibilidad operativa.
6. Confirmar entrega operativa en la app.
7. Crear o preparar salida SIESA en `pendiente_siesa`.
8. Elaborar salida SDI en SIESA.
9. Si SIESA queda pendiente de aprobación, marcar `pendiente_aprobacion_siesa`.
10. Continuar en app con generación de acta.
11. Enviar o registrar firma digital/manual autorizada.
12. Usar documento firmado como soporte para aprobación SIESA.
13. Registrar/aprobar SDI.
14. Conciliar app contra SIESA.

Ruta SIESA:

```text
Inventarios > Documentos > Transferencia en tránsito > Salidas... > Salida...
```

Mensaje obligatorio cuando la SDI esté pendiente de aprobación:

```text
La salida SDI está pendiente de aprobación en SIESA. La aplicación continuará con la generación del documento de entrega para firma digital. El documento firmado será el soporte para aprobar la salida en SIESA.
```

Botones mínimos: generar acta de entrega, enviar a firma digital, registrar firma manual autorizada, ver trazabilidad e ir a Consultas y documentos.

## 9. MOD-04 — Consultas y documentos

Propósito: consultar entregas, SDI, actas, firma digital, paz y salvo y trazabilidad documental.

Filtros mínimos: documento colaborador, código empleado SIESA, nombre colaborador, número entrega, número SDI, estado SIESA, estado documento/firma, rango de fechas, tipo documento y CO.

Columnas mínimas: número entrega, documento colaborador, código empleado SIESA, colaborador, código CO, CO, fecha entrega, estado entrega, estado SIESA, número SDI, fecha SDI, estado documento/firma, acta entrega, paz y salvo y acciones.

Acciones: ver detalle, descargar acta PDF, descargar paz y salvo PDF, generar acta, enviar a firma digital, registrar firma manual autorizada y ver trazabilidad.

## 10. Configuración SIESA

Debe estar en Administración y diferenciar dos conexiones:

| Conexión | Uso |
|---|---|
| SIESA Nómina / Personal | Personal activo, cargos, CO, centros de costo, proyectos, unidades de negocio, grupos de empleados y estados de empleados. |
| SIESA Comercial / Inventarios | Inventario, bodegas, tipos de inventario, referencias/ítems, salidas SDI y conciliación. |

Flujo visual obligatorio de SIESA Comercial:

```text
1. Log on inicial.
2. Usuario inicial.
3. Seleccionar HTML5 o RemoteApp.
4. Seleccionar ambiente Instelec_Real.
5. Seguridad interna SIESA.
6. Usuario SIESA.
7. Clave SIESA.
8. Aceptar.
9. Acceso al módulo Comercial / Inventarios.
```

No mostrar ni guardar claves reales en frontend.

## 11. Menú MVP

```text
INSTELEC Dotaciones y Seguridad
├── Dashboard
├── Inventario general
├── Personal activo
├── Entrega de dotación/EPP
├── Consultas y documentos
└── Administración
    └── Configuración SIESA
```

## 12. Veredicto

Este documento es obligatorio para Codex/frontend. La interfaz debe respetar los cuatro módulos, los códigos SIESA, la configuración SIESA separada y la continuidad hacia acta/firma cuando la SDI esté pendiente de aprobación.
