# Resumen de Ajuste SDD — SIESA, Códigos, SDI Pendiente de Aprobación y Firma Digital

| Atributo | Detalle |
|---|---|
| Estado | Consolidado para entrega a Codex |
| Fecha | 2026-04-28 |

## 1. Cambios realizados

Se actualizó el SDD para reflejar el funcionamiento real esperado:

- La app trabaja en paralelo con SIESA.
- SIESA Nómina/Personal y SIESA Comercial/Inventarios se configuran por separado.
- SIESA Comercial requiere Log on inicial, selección `Instelec_Real` y seguridad interna.
- Los catálogos se muestran como código + descripción.
- La salida SDI puede quedar pendiente de aprobación.
- La app debe continuar y generar el acta de entrega para firma digital.
- El documento firmado sirve como soporte para aprobar posteriormente la SDI en SIESA.
- La entrega solo queda cerrada definitivamente al quedar conciliada.

## 2. Archivos actualizados

- `00_General/15_Ajuste_SIESA_Codigos_Firma_PreCodex.md`
- `02_Requerimientos/06_Modulos_Funcionales_MVP_PreFrontend.md`
- `03_Procesos/01_Flujo_Entrega_Dotacion.md`
- `03_Procesos/11_Flujo_Salida_Inventario_SIESA.md`
- `04_Modelo_Datos/12_DDL_MySQL_Consolidado_Corregido.md`
- `04_Modelo_Datos/13_Schema_Prisma_Consolidado.md`
- `05_UI_UX/07_Pantalla_Configuracion_Conexiones_SIESA.md`
- `05_UI_UX/08_Modulos_Pantallas_MVP_PreFrontend.md`
- `06_Backend/12_API_Contract_PreFrontend.md`
- `10_Plan_Implementacion/12_Checklist_Aprobacion_PreFrontend_Corregido.md`

## 3. Estados agregados o reforzados

### SIESA

- `pendiente_aprobacion_siesa`

### Documento/firma

- `documento_pendiente`
- `documento_generado`
- `pendiente_firma`
- `firmado_digitalmente`
- `rechazado_firma`

## 4. Regla crítica para Codex

```text
Si SDI = pendiente_aprobacion_siesa:
  La app NO se bloquea.
  Debe permitir generar acta.
  Debe permitir enviar/registrar firma.
  El documento firmado se muestra como soporte para aprobación SIESA.
```

## 5. Veredicto

El SDD queda más alineado con la operación real de INSTELEC y listo para que Codex corrija el frontend MVP desde documentación actualizada.
