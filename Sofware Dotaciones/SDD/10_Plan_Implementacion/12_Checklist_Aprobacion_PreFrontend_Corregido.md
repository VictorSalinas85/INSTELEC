# Checklist de Aprobación Pre-Frontend Corregido — INSTELEC Dotación & EPP

| Atributo | Detalle |
|---|---|
| Estado | Actualizado después de ajuste SIESA, códigos y firma digital |
| Fecha | 2026-04-28 |

## Sección A: Modelo de datos

| Ítem | Estado | Observación |
|---|---:|---|
| Tabla `usuarios` reemplaza cualquier referencia a `users`. | ✅ | Nombre canónico en español. |
| `colaboradores` consolidada. | ✅ | Incluye códigos y estado SIESA. |
| Dimensiones SIESA consolidadas. | ✅ | Cargos, CO, centros de costo, proyectos, unidades, grupos, bodegas. |
| `inventario_siesa_snapshot` definido como snapshot operativo. | ✅ | SIESA es fuente oficial. |
| `siesa_salidas_inventario.entrega_id` define relación con entrega. | ✅ | Sin `entregas_siesa_vinculadas`. |
| Estado `pendiente_aprobacion_siesa` incorporado. | ✅ | Necesario para flujo real SIESA. |
| `documentos_generados` soporta documento, firma y estados de firma. | ✅ | Permite acta como soporte para aprobar SIESA. |
| Prisma alineado con DDL corregido. | ✅ | Incluye estado pendiente aprobación y documento/firma. |

## Sección B: Backend/API Contract

| Ítem | Estado | Observación |
|---|---:|---|
| API Contract pre-frontend existe. | ✅ | Documento `06_Backend/12_API_Contract_PreFrontend.md`. |
| Endpoints Auth/Usuarios/Colaboradores/Inventario/Entregas definidos. | ✅ | Base para frontend. |
| Endpoints Salidas SIESA definidos. | ✅ | Incluyen actualización de estado y conciliación. |
| Endpoints documento/firma definidos. | ✅ | Generar acta, enviar firma, firmar. |
| Se permite generar acta con SDI pendiente de aprobación. | ✅ | Regla crítica actualizada. |
| Configuración SIESA separa Nómina/Personal y Comercial/Inventarios. | ✅ | Base para pantalla administrativa. |
| No se exponen claves reales. | ✅ | Las claves deben manejarse cifradas en backend. |

## Sección C: UI mínima

| Ítem | Estado | Observación |
|---|---:|---|
| Cuatro módulos operativos definidos. | ✅ | Inventario, Personal, Entrega, Consultas y documentos. |
| No existe módulo independiente de equipos de altura. | ✅ | Excluido del MVP. |
| Configuración SIESA queda en Administración. | ✅ | No cuenta como módulo operativo. |
| Inventario muestra código + descripción. | ✅ | CO, tipo inventario, bodega e ítem. |
| Personal muestra códigos SIESA. | ✅ | Empleado, cargo, CO, centro costo, proyecto. |
| Entrega de dotación/EPP muestra proceso paralelo App ↔ SIESA. | ✅ | Incluye ruta SDI. |
| La UI permite continuar a acta/firma con `pendiente_aprobacion_siesa`. | ✅ | No bloquea el proceso documental. |
| Consultas y documentos muestra estado SIESA y estado firma. | ✅ | Trazabilidad documental. |

## Sección D: Integración SIESA

| Ítem | Estado | Observación |
|---|---:|---|
| SIESA es fuente oficial del inventario. | ✅ | MySQL es snapshot operativo. |
| SIESA Nómina/Personal cubre personal y catálogos laborales. | ✅ | Personal, cargos, CO, centro costo, proyectos, grupos. |
| SIESA Comercial/Inventarios cubre inventario, bodegas, ítems y SDI. | ✅ | Flujo documentado. |
| Doble login de SIESA Comercial documentado. | ✅ | Log on inicial + seguridad interna. |
| Ruta SDI documentada. | ✅ | `Inventarios > Documentos > Transferencia en tránsito > Salidas... > Salida...`. |
| La SDI puede quedar pendiente de aprobación. | ✅ | Estado `pendiente_aprobacion_siesa`. |
| Documento firmado soporta aprobación posterior en SIESA. | ✅ | Regla funcional crítica. |

## Veredicto final

**APTO PARA CORRECCIÓN/GENERACIÓN DE FRONTEND MVP CON CODEX**, bajo estas condiciones:

1. Codex debe leer el SDD actualizado.
2. Codex no debe crear backend real.
3. Codex no debe conectarse realmente a SIESA.
4. Codex no debe modificar el SDD.
5. Codex debe usar datos mock con códigos SIESA.
6. Codex debe representar la configuración de SIESA Nómina/Personal y Comercial/Inventarios.
7. Codex debe permitir generar acta/firma cuando la SDI esté pendiente de aprobación.
