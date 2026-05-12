# Plan de Corrección de Hallazgos Críticos — SDD INSTELEC Dotación & EPP

| Atributo | Detalle |
|---|---|
| Documento | 09_Plan_Correccion_Hallazgos_Criticos.md |
| Fecha | 2026-04-28 |
| Proyecto | INSTELEC Dotación & EPP |
| Fase | Saneamiento SDD pre-frontend |
| Estado | Ejecutado |

---

## 1. Objetivo

Corregir los hallazgos críticos identificados en la auditoría técnica pre-frontend para dejar el SDD en una condición utilizable por agentes de backend, Prisma y frontend sin ambigüedades estructurales.

Este plan no autoriza generación de frontend, componentes React ni código de aplicación. Su alcance es exclusivamente documental y de consolidación técnica del SDD.

---

## 2. Hallazgos corregidos

| Código | Hallazgo | Decisión aplicada | Documento fuente |
|---|---|---|---|
| HC-001 | Conflicto fatal en `colaboradores` | Se define una única tabla canónica `colaboradores` con campos SIESA, datos personales, dimensiones, tallas y auditoría. | `04_Modelo_Datos/12_DDL_MySQL_Consolidado_Corregido.md` |
| HC-002 | Conflicto fatal en 5 tablas de dimensión | Se consolidan dimensiones con `codigo_siesa`, `descripcion`, `activo`, `creado_en`, `actualizado_en` e índice único. | `04_Modelo_Datos/12_DDL_MySQL_Consolidado_Corregido.md` |
| HC-003 | Errores de sintaxis SQL en DDLs | Se reemplaza la implementación por un DDL MySQL 8 ordenado por dependencias, con FKs válidas y convenciones homogéneas. | `04_Modelo_Datos/12_DDL_MySQL_Consolidado_Corregido.md` |
| HC-004 | FK rota en tabla antigua de vinculación entrega/SIESA | Se elimina la tabla antigua de vinculación del modelo canónico. La relación oficial queda en `siesa_salidas_inventario.entrega_id`. | `04_Modelo_Datos/12_DDL_MySQL_Consolidado_Corregido.md` |
| HC-005 | Ambigüedad en fuente de verdad del stock | Se documenta que SIESA es fuente oficial y MySQL mantiene snapshot operativo. | `01_Dominio/11_Decision_Fuente_Verdad_Stock_SIESA.md` |
| HC-006 | Referencia a tabla heredada en inglés inexistente | Se normaliza la tabla canónica a `usuarios` y se reemplazan referencias operativas. | SDD completo |
| HC-007 | Schema Prisma inexistente/incompleto | Se crea schema Prisma alineado al DDL canónico, sin modelos huérfanos ni relaciones rotas. | `04_Modelo_Datos/13_Schema_Prisma_Consolidado.md` |

---

## 3. Reglas obligatorias adoptadas

1. La tabla canónica de identidad es `usuarios`.
2. La tabla canónica para salidas SDI es `siesa_salidas_inventario`.
3. La relación correcta entre entrega y salida SIESA es:

```text
entregas.id 1 ─── 0..1 siesa_salidas_inventario.entrega_id
```

4. SIESA es la fuente oficial del inventario.
5. MySQL solo conserva una copia local operativa mediante `inventario_siesa_snapshot`.
6. El campo oficial sincronizado es `cantidad_disponible_siesa`.
7. La disponibilidad operativa se calcula, no se trata como inventario oficial:

```text
disponibilidad_operativa = cantidad_disponible_siesa - cantidades_pendientes_de_salida_siesa
```

8. Una entrega confirmada en la app queda pendiente de salida SIESA hasta que se registre y/o concilie la SDI.
9. Todos los códigos SIESA se guardan como `VARCHAR` para no perder ceros iniciales.
10. Las cantidades y costos se guardan como `DECIMAL(18,4)`.

---

## 4. Archivos creados o actualizados

| Archivo | Acción |
|---|---|
| `00_General/09_Plan_Correccion_Hallazgos_Criticos.md` | Creado |
| `00_General/10_Resumen_Correcciones_SDD.md` | Creado |
| `01_Dominio/11_Decision_Fuente_Verdad_Stock_SIESA.md` | Actualizado |
| `04_Modelo_Datos/12_DDL_MySQL_Consolidado_Corregido.md` | Reescrito como DDL canónico |
| `04_Modelo_Datos/13_Schema_Prisma_Consolidado.md` | Reescrito como schema Prisma canónico |
| `06_Backend/12_API_Contract_PreFrontend.md` | Actualizado como contrato mínimo frontend/backend |
| `10_Plan_Implementacion/12_Checklist_Aprobacion_PreFrontend_Corregido.md` | Creado |

---

## 5. Criterio de cierre del saneamiento

El SDD queda apto para iniciar generación de frontend únicamente si el agente que continúe el trabajo usa como fuentes obligatorias:

1. `04_Modelo_Datos/12_DDL_MySQL_Consolidado_Corregido.md`
2. `04_Modelo_Datos/13_Schema_Prisma_Consolidado.md`
3. `06_Backend/12_API_Contract_PreFrontend.md`
4. `01_Dominio/11_Decision_Fuente_Verdad_Stock_SIESA.md`
5. `10_Plan_Implementacion/12_Checklist_Aprobacion_PreFrontend_Corregido.md`

Cualquier DDL anterior queda como referencia histórica y no debe usarse para implementación.
