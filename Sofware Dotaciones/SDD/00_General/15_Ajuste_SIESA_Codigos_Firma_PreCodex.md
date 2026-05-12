# Ajuste SDD Pre-Codex — SIESA, Códigos, SDI Pendiente de Aprobación y Firma Digital

| Atributo | Detalle |
|---|---|
| Estado | Obligatorio para corrección del frontend con Codex |
| Fecha | 2026-04-28 |

## 1. Motivo del ajuste

Durante la revisión de la interfaz generada se detectaron riesgos funcionales:

1. La UI no representaba correctamente la configuración de SIESA Nómina/Personal y SIESA Comercial/Inventarios.
2. La UI no mostraba el flujo real de acceso a SIESA Comercial: Log on inicial, selección `Instelec_Real` y seguridad interna.
3. La UI no mostraba códigos SIESA junto con descripciones.
4. La UI podía interpretarse como bloqueada mientras la SDI estuviera pendiente de aprobación, cuando realmente debe continuar con documento y firma digital.

## 2. Decisión canónica

```text
Entrega app
→ Salida SDI en SIESA
→ SDI pendiente de aprobación
→ App genera acta
→ Colaborador firma digitalmente
→ Acta firmada soporta aprobación en SIESA
→ SIESA aprueba/registra SDI
→ App concilia
```

## 3. Estado nuevo obligatorio

`pendiente_aprobacion_siesa`

Este estado indica que la SDI fue elaborada en SIESA, pero todavía requiere aprobación.

## 4. Estados SIESA permitidos

- `pendiente_siesa`
- `en_elaboracion_siesa`
- `pendiente_aprobacion_siesa`
- `registrada_siesa`
- `conciliada_siesa`
- `error_siesa`
- `anulada`

## 5. Estados de documento/firma permitidos

- `documento_pendiente`
- `documento_generado`
- `pendiente_firma`
- `firmado_digitalmente`
- `rechazado_firma`
- `anulado`
- `error`

## 6. Pantalla Configuración SIESA

Debe existir en Administración y diferenciar:

### SIESA Nómina / Personal

Personal activo, cargos, centros de operación, centros de costo, proyectos, unidades de negocio, grupos de empleados y estados de empleados.

### SIESA Comercial / Inventarios

Inventario, bodegas, tipos de inventario, referencias/ítems, salidas SDI y conciliación.

Flujo visual obligatorio:

```text
1. Log on inicial.
2. Usuario inicial.
3. Seleccionar HTML5 o RemoteApp.
4. Seleccionar Instelec_Real.
5. Seguridad interna SIESA.
6. Usuario SIESA.
7. Clave SIESA.
8. Aceptar.
9. Módulo Comercial/Inventarios.
```

## 7. Código + descripción obligatorio

La UI debe mostrar:

- CO: `001 - MEDELLÍN`.
- Centro de costo: `110101 - ADMINISTRACIÓN`.
- Cargo: `C001 - AUXILIAR ELÉCTRICO`.
- Bodega: `BD01 - BODEGA DOTACIÓN`.
- Tipo inventario: `DOT - DOTACIÓN`.
- Ítem: `DOT-00087 - CAMISA DRIL MANGA LARGA`.
- Empleado: `000123 - 1037654321 - JUAN CARLOS PÉREZ`.

## 8. Criterio para Codex

Codex debe corregir frontend desde este SDD y cumplir:

1. Mantener solo 4 módulos operativos.
2. Agregar Configuración SIESA solo como Administración.
3. Diferenciar SIESA Nómina/Personal y Comercial/Inventarios.
4. Mostrar doble login de SIESA Comercial.
5. Mostrar códigos SIESA en toda la UI.
6. Permitir generar acta cuando SDI esté pendiente de aprobación.
7. Llevar documento a firma digital.
8. No marcar conciliada hasta que SIESA apruebe/registre y la app valide coincidencias.
9. No crear backend ni conexión real con SIESA.
10. No guardar claves reales.
