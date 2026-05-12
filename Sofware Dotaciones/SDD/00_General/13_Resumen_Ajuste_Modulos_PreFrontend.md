# Resumen ajuste módulos MVP Pre-Frontend

| Atributo | Detalle |
|---|---|
| Documento | `13_Resumen_Ajuste_Modulos_PreFrontend.md` |
| Fecha | 2026-04-28 |
| Estado | Ajuste incorporado al SDD |

---

## 1. Motivo del ajuste

Después de corregir el modelo de datos, Prisma, API Contract y decisión de stock SIESA, se identificó que faltaba definir módulos funcionales pequeños para orientar la generación del frontend web.

Adicionalmente, se decidió retirar del MVP el módulo independiente de entrega de elementos críticos para evitar una pantalla o flujo separado que el negocio no desea contemplar en esta etapa.

---

## 2. Módulos definidos

| Módulo | Estado |
|---|---|
| Inventario general | Definido con filtros por CO, tipo inventario y bodega. |
| Personal activo | Definido con consulta de colaboradores sincronizados desde SIESA. |
| Entrega de dotación/EPP | Definido como único flujo de entrega del MVP. |
| Consultas y documentos | Definido para consulta de entregas, actas de entrega y paz y salvo. |

---

## 3. Archivos creados o actualizados

| Archivo | Cambio |
|---|---|
| `02_Requerimientos/06_Modulos_Funcionales_MVP_PreFrontend.md` | Documento canónico de cuatro módulos MVP. |
| `05_UI_UX/08_Modulos_Pantallas_MVP_PreFrontend.md` | Pantallas pequeñas por módulo, sin pantalla separada para elementos críticos. |
| `03_Procesos/01_Flujo_Entrega_Dotacion.md` | Mantiene salida SIESA y no descuenta stock local. |
| `03_Procesos/03_Flujo_Control_Inventario.md` | Mantiene snapshot operativo SIESA. |
| `03_Procesos/11_Flujo_Salida_Inventario_SIESA.md` | Mantiene conciliación SDI y se complementa con ruta funcional SIESA. |
| `04_Modelo_Datos/12_DDL_MySQL_Consolidado_Corregido.md` | Mantiene entregas, documentos y paz y salvo sin separar tipo de entrega. |
| `04_Modelo_Datos/13_Schema_Prisma_Consolidado.md` | Mantiene modelos de entrega, documentos y paz y salvo sin enum de tipo de entrega. |
| `06_Backend/12_API_Contract_PreFrontend.md` | Contrato API sin endpoint especializado fuera de alcance MVP. |
| `10_Plan_Implementacion/12_Checklist_Aprobacion_PreFrontend_Corregido.md` | Validación de cuatro módulos MVP. |

---

## 4. Decisiones incorporadas

- Inventario general debe consultar `inventario_siesa_snapshot`.
- La consulta debe permitir CO, tipo inventario y bodega.
- Personal activo proviene de sincronización SIESA.
- La entrega de dotación/EPP es el único flujo de entrega del MVP.
- La salida oficial de inventario se registra y concilia mediante SDI en SIESA.
- Consultas y documentos centraliza consulta de entregas, actas y paz y salvo mediante `entregas`, `documentos_generados` y `paz_salvos`.
- Paz y salvo se controla en `paz_salvos`.

---

## 5. Ruta funcional SIESA para salidas

Para el registro de la salida SDI, el SDD deja como ruta funcional observada:

```text
Inventarios > Documentos > Transferencia en tránsito > Salidas... > Salida...
```

Esta ruta sirve como guía funcional y debe validarse contra la parametrización real de INSTELEC en SIESA antes de automatizar o cerrar backend.

---

## 6. Veredicto

Con este ajuste, el SDD queda mejor preparado para generación frontend porque ya define módulos, pantallas, filtros, acciones, endpoints y reglas de SIESA para cada flujo principal del MVP.

No se generó frontend ni componentes React durante este saneamiento.
