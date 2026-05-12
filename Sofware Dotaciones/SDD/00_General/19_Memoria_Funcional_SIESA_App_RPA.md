# 19 - Memoria funcional SIESA + App + RPA

## 1. Objetivo

Definir y consolidar los flujos funcionales necesarios para que la aplicación **INSTELEC Dotaciones y Seguridad** trabaje correctamente con SIESA y con el futuro RPA, respetando la forma real de operación del ERP.

Este documento sirve como base para:

- Ajustar el frontend.
- Diseñar backend.
- Diseñar RPA.
- Validar operación real con usuarios.
- Evitar que los agentes de IA interpreten la app como un sistema aislado.

---

## 2. Principio general

La aplicación no reemplaza a SIESA. SIESA sigue siendo la fuente oficial.

```text
Personal e inventario:
SIESA → sincronización cada 24 horas → snapshot local → app consulta último dato válido.

Entrega dotación/EPP:
App registra entrega → RPA en línea ejecuta salida SDI en SIESA → SDI puede quedar pendiente de aprobación → app genera acta y firma → documento firmado soporta aprobación en SIESA → app concilia.
```

---

## 3. Configuraciones SIESA requeridas

La app debe contemplar dos configuraciones separadas:

| Conexión | Uso principal | Periodicidad / operación |
|---|---|---|
| SIESA Nómina / Personal | Actualizar personal activo, cargos, CO, centros de costo, proyectos, unidades de negocio y grupos de empleados | Sincronización cada 24 horas |
| SIESA Comercial / Inventarios | Actualizar inventario, bodegas, tipos de inventario, referencias/items y ejecutar salidas SDI | Inventario cada 24 horas / entregas en línea |

### 3.1 Datos mínimos de configuración

| Campo | Nómina | Comercial |
|---|---:|---:|
| Nombre de conexión | Sí | Sí |
| Tipo de conexión | Sí | Sí |
| URL configurable | Sí | Sí |
| Ambiente | Sí | Sí |
| Usuario Log On inicial | No | Sí |
| Clave Log On inicial | No | Sí |
| Usuario interno SIESA | Sí | Sí |
| Clave interna SIESA | Sí | Sí |
| Estado conexión | Sí | Sí |
| Última sincronización | Sí | Sí |

### 3.2 URLs iniciales

SIESA Nómina / Personal:

```text
https://instelecnw.siesacloud.com:8008/siesa/jsp/index.jsp?c=09294bec3d
```

SIESA Comercial / Inventarios:

```text
https://siesaerp02.siesacloud.com/
```

Estas URLs deben ser configurables desde la aplicación y deben poder cambiarse sin modificar código.

---

## 4. Flujo de acceso a SIESA Comercial / Inventarios

Este flujo debe respetarse para inventario y salidas SDI.

| Orden | Paso | Descripción |
|---:|---|---|
| 1 | Abrir SIESA / Remote App | Iniciar acceso al sistema SIESA |
| 2 | Pantalla Log on inicial | Primera pantalla de autenticación |
| 3 | Ingresar usuario inicial | Usuario Log On |
| 4 | Seleccionar HTML5 o RemoteApp | Según configuración |
| 5 | Seleccionar ambiente | `Instelec_Real` |
| 6 | Abrir seguridad interna SIESA | Autenticación propia del ERP |
| 7 | Ingresar usuario SIESA | Usuario interno |
| 8 | Ingresar clave SIESA | Clave interna |
| 9 | Confirmar con Aceptar | Acceso al ERP |
| 10 | Entrar a Comercial / Inventarios | Módulo requerido |

### Regla crítica

Una vez configuradas las conexiones:

- La app no debe pedir credenciales nuevamente al usuario operativo.
- El backend/RPA debe reutilizar configuración segura.
- Cuando técnicamente sea posible, debe reutilizar sesión activa controlada.
- Esto aplica a sincronización de inventario y ejecución de salidas SDI.

---

## 5. Actualización de personal activo desde SIESA Nómina / Personal

Periodicidad: cada 24 horas.

Ruta funcional propuesta:

```text
Inicio > Nómina > Maestros > Contratos > Contratos
```

Paso a paso:

| Orden | Paso |
|---:|---|
| 1 | Ingresar a SIESA Nómina / Personal |
| 2 | Autenticarse con credenciales configuradas |
| 3 | Ir a contratos |
| 4 | Abrir listado de contratos |
| 5 | Filtrar activos si SIESA lo permite |
| 6 | Exportar a Excel |
| 7 | Validar estructura |
| 8 | Cargar a staging |
| 9 | Procesar registros |
| 10 | Actualizar colaboradores y catálogos |
| 11 | Registrar errores |
| 12 | Registrar auditoría |
| 13 | Mostrar resumen |

Datos mínimos:

- Código interno SIESA.
- Empleado SIESA.
- Documento / NDC.
- Nombre completo.
- Estado.
- Descripción estado.
- Cargo.
- Centro de operación / CO.
- Centro de costo.
- Proyecto.
- Unidad de negocio.
- Grupo empleado.
- Fecha ingreso.
- Fecha sustitución.
- Descripción genera etiqueta.
- Notas.

---

## 6. Actualización de inventario desde SIESA Comercial / Inventarios

Periodicidad: cada 24 horas.

La app no debe consultar SIESA en tiempo real por cada búsqueda. Debe trabajar con el último snapshot válido.

Ruta funcional propuesta:

```text
Comercial > Inventarios > Consultas y reportes > Existencias a la fecha por bodega
```

Paso a paso:

| Orden | Paso |
|---:|---|
| 1 | Abrir SIESA desde Log On / Remote App |
| 2 | Ingresar usuario inicial |
| 3 | Seleccionar HTML5 o RemoteApp |
| 4 | Seleccionar ambiente `Instelec_Real` |
| 5 | Ingresar seguridad interna |
| 6 | Entrar a Comercial |
| 7 | Abrir Inventarios |
| 8 | Abrir Consultas y reportes |
| 9 | Seleccionar Existencias a la fecha por bodega |
| 10 | Seleccionar C.O. |
| 11 | Seleccionar Bodega |
| 12 | Seleccionar Tipo de inventario |
| 13 | Confirmar con Tab si aplica |
| 14 | Presionar Consultar |
| 15 | Leer grilla de existencias |
| 16 | Exportar a Excel |
| 17 | Cargar archivo a staging |
| 18 | Validar estructura |
| 19 | Actualizar `inventario_siesa_snapshot` |
| 20 | Registrar errores/auditoría |
| 21 | Mostrar resumen |

Tipos de inventario importantes:

| Código / nombre SIESA | Descripción |
|---|---|
| INVDOPROTE | INVENTARIO SEGURIDAD Y SALUD EN EL TRABAJO |
| INVDOTYPP | INVENTARIO DOTACIÓN |

---

## 7. Reglas de inventario

```text
SIESA es la fuente oficial del inventario.

La app guarda una copia operativa en:
inventario_siesa_snapshot

La cantidad oficial sincronizada es:
cantidad_disponible_siesa

La disponibilidad operativa se calcula así:
disponibilidad_operativa = cantidad_disponible_siesa - cantidades_pendientes_de_salida_siesa
```

Los códigos SIESA deben manejarse como texto para conservar ceros iniciales.

---

## 8. Entrega de dotación/EPP con salida SDI en SIESA

La entrega debe funcionar en línea con SIESA mediante RPA.

Flujo correcto:

```text
1. La app registra la entrega.
2. La app valida colaborador, CO, bodega, referencias y disponibilidad operativa.
3. La app crea la entrega en estado pendiente_siesa.
4. La app inicia RPA para generar salida SDI en SIESA.
5. El RPA entra a SIESA Comercial.
6. El RPA sigue la ruta exacta de salida de inventario.
7. SIESA puede dejar la SDI pendiente de aprobación.
8. Aunque quede pendiente de aprobación, la app continúa.
9. La app genera el acta/documento de entrega.
10. La app envía a firma digital o registra firma manual.
11. El documento firmado sirve como soporte para aprobar la SDI en SIESA.
12. Luego se aprueba/registra la SDI en SIESA.
13. La app concilia finalmente la entrega.
```

Ruta exacta:

```text
Inventarios > Documentos > Transferencia en tránsito > Salidas... > Salida...
```

---

## 9. Paso a paso RPA para salida SDI

| Orden | Paso | Estado sugerido |
|---:|---|---|
| 1 | Abrir portal SIESA / Remote App | rpa_iniciado |
| 2 | Diligenciar Log On | logon_completado |
| 3 | Seleccionar HTML5 o RemoteApp | modo_seleccionado |
| 4 | Seleccionar ambiente `Instelec_Real` | ambiente_seleccionado |
| 5 | Abrir Seguridad Interna | seguridad_abierta |
| 6 | Ingresar usuario SIESA | usuario_siesa_ingresado |
| 7 | Ingresar clave SIESA | clave_siesa_ingresada |
| 8 | Confirmar con Aceptar | autenticado_siesa |
| 9 | Entrar a Comercial / Inventarios | modulo_inventarios_abierto |
| 10 | Abrir Inventarios | inventarios_abierto |
| 11 | Abrir Documentos | documentos_abierto |
| 12 | Seleccionar Transferencia en tránsito | transferencia_transito_abierta |
| 13 | Seleccionar Salidas... | salidas_abiertas |
| 14 | Seleccionar Salida... | salida_abierta |
| 15 | Diligenciar encabezado SDI | encabezado_diligenciado |
| 16 | Diligenciar ítems SDI | items_diligenciados |
| 17 | Guardar/adicionar líneas | lineas_guardadas |
| 18 | Capturar número SDI | sdi_capturada |
| 19 | Detectar estado SIESA | estado_detectado |
| 20 | Retornar resultado a la app | resultado_retornado |

---

## 10. Encabezado y detalle SDI

### Encabezado SDI

| Campo | Obligatorio |
|---|---:|
| C.O. con código SIESA | Sí |
| Tipo de documento SDI | Sí |
| Fecha de entrega | Sí |
| Tercero/documento o empleado | Por validar |
| Referencia interna entrega | Sí |
| Nota encabezado: ENTREGA DE DOTACION | Sí |

### Detalle SDI

| Campo | Obligatorio |
|---|---:|
| Referencia/item SIESA | Sí |
| Descripción | Sí |
| Talla/color | Por validar |
| Bodega salida | Sí |
| Motivo de salida | Por validar |
| Ubicación | Por validar |
| Cantidad | Sí |
| Unidad de negocio | Por validar |
| Centro de costo | Sí |
| Proyecto | Por validar |
| Nota movimiento: DESPACHO DE DOTACION | Sí |
| Guardar/adicionar línea | Sí |

---

## 11. Regla crítica: SDI pendiente de aprobación

Cuando la salida SDI queda pendiente de aprobación en SIESA:

```text
La app NO se bloquea.
La app genera el acta.
La app permite firma digital/manual.
El documento firmado se usa como soporte para aprobar SIESA.
La conciliación final queda pendiente.
```

Mensaje obligatorio:

```text
La salida SDI está pendiente de aprobación en SIESA.
La aplicación continuará con la generación del documento de entrega para firma digital.
El documento firmado será el soporte para aprobar la salida en SIESA.
```

---

## 12. Estados

### Estados SIESA

- pendiente_siesa
- en_elaboracion_siesa
- pendiente_aprobacion_siesa
- registrada_siesa
- conciliada_siesa
- error_siesa
- anulada

### Estados de documento/firma

- documento_pendiente
- documento_generado
- pendiente_firma
- firmado_digitalmente
- firmado_manual
- rechazado_firma
- anulado
- error

---

## 13. Trazabilidad obligatoria

La app debe registrar:

1. Entrega creada en app.
2. Validación de datos SIESA.
3. RPA iniciado.
4. Log On inicial completado.
5. Ambiente Instelec_Real seleccionado.
6. Seguridad interna completada.
7. Ruta de inventarios abierta.
8. Encabezado SDI diligenciado.
9. Ítems SDI diligenciados.
10. Número SDI capturado.
11. Estado SIESA detectado.
12. Acta generada.
13. Documento enviado a firma.
14. Documento firmado.
15. SDI aprobada en SIESA.
16. Conciliación final en app.

---

## 14. Visualización obligatoria de códigos SIESA

Toda la interfaz debe mostrar código + descripción.

| Dato maestro | Visualización requerida |
|---|---|
| Centro de operación | Código CO + descripción |
| Centro de costo | Código centro de costo + descripción |
| Cargo | Código cargo + descripción |
| Proyecto | Código proyecto + descripción |
| Unidad de negocio | Código unidad + descripción |
| Grupo empleado | Código grupo + descripción |
| Bodega | Código bodega + descripción |
| Tipo inventario | Código tipo inventario + descripción |
| Referencia/item | Código referencia/item + descripción |
| Empleado | Código interno SIESA + documento + nombre |

---

## 15. Pendientes abiertos

| Tema | Pendiente | Prioridad |
|---|---|---|
| SIESA Nómina | Confirmar URL definitiva productiva. | Alta |
| SIESA Comercial | Confirmar si URL comercial es productiva o prueba. | Alta |
| Credenciales | Definir usuario RPA o usuario de servicio. | Alta |
| Sesión activa | Definir sesión activa, reutilizable o login por ejecución. | Alta |
| SDI | Confirmar código exacto del documento SDI. | Alta |
| SDI | Confirmar campos obligatorios reales. | Alta |
| Inventario | Confirmar CO, bodegas y tipos de inventario definitivos. | Alta |
| Firma | Definir proveedor o mecanismo de firma. | Media |
| Auditoría | Definir si RPA guardará capturas de error. | Media |
