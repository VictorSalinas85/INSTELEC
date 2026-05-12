# Proceso: Actualización de Inventario desde SIESA Enterprise

## 🎯 Propósito

Documentar el proceso completo y detallado para sincronizar inventarios (existencias) desde SIESA Enterprise Módulo Comercial hasta la base de datos MySQL de INSTELEC Dotación & EPP.

---

# 📍 PARTE I: FLUJO EN SIESA ENTERPRISE (25 PASOS EXACTOS)

## Proceso Manual en SIESA - Obtención de Grilla de Existencias por Bodega

### Paso 1-4: Autenticación en SIESA

**Paso 1: Ingresar a SIESA desde la pantalla Log on**
- Abrir navegador y acceder a la URL de SIESA Enterprise (ej: https://siesa.instelec.com/)
- Aparece pantalla de Login de SIESA

**Paso 2: Seleccionar modo HTML5**
- En la pantalla Log on, seleccionar opción **"Modo HTML5"** (si disponible)
- Confirmar selección para utilizar interfaz web

**Paso 3: Ingresar usuario y contraseña autorizados**
- Campo **Usuario:** Ingresar credenciales de analista SIESA autorizado
- Campo **Contraseña:** Ingresar contraseña de acceso
- **Ejemplo usuario:** `usuario.siesa@instelec.com`
- **Requiere permisos:** Acceso módulo Comercial, consulta inventarios

**Paso 4: Presionar Log on**
- Clic en botón **[Log on]**
- SIESA valida credenciales
- Si válidas: accede a pantalla principal SIESA

### Paso 5-9: Acceso a Contexto Empresarial

**Paso 5: Esperar aparición de Remote App en ventana lateral izquierda**
- Tras Log on exitoso, aparece panel lateral izquierdo con **Remote App**
- Este panel contiene lista de contextos disponibles
- **Remote App** es selector de empresa/sucursal en SIESA

**Paso 6: En Remote App, seleccionar "Instelec_Real"**
- Buscar y hacer clic en opción **"Instelec_Real"** en listado Remote App
- `Instelec_Real` es contexto empresarial para datos productivos INSTELEC
- **Nota:** No usar `Instelec_Testing` o `Instelec_Demo` (esos son entornos de prueba)

**Paso 7: Al seleccionar "Instelec_Real" se abre ventana de Seguridad interna SIESA**
- Aparece popup/modal titulado **"Seguridad Interna"** o similar
- Este es segundo factor de autenticación dentro de SIESA
- Requiere credenciales adicionales a nivel empresarial

**Paso 8: En Seguridad interna, ingresar usuario y contraseña nuevamente**
- Campo **Usuario:** Credenciales de seguridad empresarial (pueden diferir del login inicial)
- Campo **Contraseña:** Contraseña de nivel empresarial
- **Restricción:** Solo usuarios con rol autorizados para Instelec_Real

**Paso 9: Presionar Aceptar en ventana de Seguridad**
- Clic en botón **[Aceptar]**
- SIESA valida y accede a contexto empresarial Instelec_Real
- Pantalla se actualiza mostrando datos de la empresa

### Paso 10-14: Navegación a Módulo Comercial e Inventarios

**Paso 10: Una vez dentro de SIESA Enterprise, ir al costado superior izquierdo**
- Observar barra de menús superior izquierda de pantalla principal SIESA
- Esta barra contiene módulos: Nómina, Comercial, Compras, Contabilidad, etc.

**Paso 11: Seleccionar el módulo "Comercial"**
- Clic en opción **"Comercial"** en barra de módulos superior izquierdo
- Se expande submenú de opciones del módulo Comercial
- Opciones típicas: Ventas, Inventarios, Clientes, Precios, Devoluciones, etc.

**Paso 12: En la barra superior, ir a opción "Inventarios"**
- Dentro del menú Comercial, hacer clic en **"Inventarios"**
- Se expande submenú de opciones de inventarios
- Opciones: Consultas y reportes, Movimientos, Existencias, Conteos, Ajustes, etc.

**Paso 13: Seleccionar "Consultas y reportes"**
- Dentro de submenú Inventarios, clic en **"Consultas y reportes"**
- Se expande lista de reportes/consultas predefinidas
- Reportes disponibles: Existencias, Movimientos, Rotación, Análisis ABC, etc.

**Paso 14: Seleccionar "Existencias a la fecha por bodega"**
- De la lista de reportes, hacer clic en **"Existencias a la fecha por bodega"**
- **Descripción:** Este reporte muestra inventario actual de items por Centro de Operación y Bodega
- **Datos mostrados:** 12 columnas con información completa de existencias
- **Utilidad:** Sincronizar con BD MySQL de INSTELEC

### Paso 15-22: Selección de Parámetros de Consulta

**Paso 15: Al abrirse ventana de consulta, seleccionar o digitar el campo "C.O." (Centro de Operación)**
- Abre formulario de parámetros para la consulta
- Campo **C.O.:** Está destinado a seleccionar Centro de Operación (sucursal)
- **Ejemplo C.O.:** "BOG" (Bogotá), "MED" (Medellín), "CAL" (Cali), "BUC" (Bucaramanga)
- **Tipo campo:** Selector dropdown o búsqueda digitable

**Paso 16: Al abrir la búsqueda de C.O., SIESA muestra todos los Centros de Operación disponibles**
- Se abre popup de búsqueda con lista de C.O. disponibles en la empresa
- Cada C.O. representa una sucursal/sede operativa
- **Ejemplo lista:**
  ```
  - BOG | Bogotá | Cra. 7 No. 22-45
  - MED | Medellín | Cra. 52 No. 51-10
  - CAL | Cali | Cra. 3 No. 8-90
  - BUC | Bucaramanga | Cra. 22 No. 15-40
  ```

**Paso 17: [IMPORTANTE] Documentar que estos Centros de Operación de SIESA deben poder alimentar la tabla "centros_operacion" en MySQL de INSTELEC**
- **Regla de Integración:** Cada C.O. que existe en SIESA debe existir o crearse en tabla `centros_operacion` de MySQL
- **Mapeo:** La consulta retorna `codigo_centro_operacion` (ej. "BOG") que se almacena en `inventario_siesa_snapshot`
- **Actualización:** Si aparece C.O. nuevo en SIESA, se debe crear en tabla `centros_operacion` antes de sincronizar
- **Tabla MySQL:**
  ```
  centros_operacion
  ├─ id (INT PK)
  ├─ codigo (VARCHAR 20, UNIQUE) → "BOG", "MED", etc.
  ├─ descripcion (VARCHAR 100) → "Bogotá", "Medellín", etc.
  ├─ ciudad (VARCHAR 100)
  └─ activo (BOOLEAN)
  ```

**Paso 18: Seleccionar el C.O. requerido**
- De la lista mostrada en Paso 16, hacer clic en C.O. deseado
- **Ejemplo:** Seleccionar "BOG" para sincronizar inventario de Bogotá
- Campo se completa con código seleccionado

**Paso 19: Seleccionar la bodega correspondiente**
- Campo **Bodega:** Se activa una vez seleccionado C.O.
- Desplegable lista de bodegas para C.O. seleccionado
- **Ejemplo bodegas en Bogotá:**
  ```
  - Bodega Principal (inventario normal)
  - Bodega Auxiliar (stock temporal)
  - Bodega Tránsito (entregas en proceso)
  ```
- Clic en bodega deseada

**Paso 20: En el campo "Tipo inventario", abrir la consulta de tipos de inventario**
- Campo **Tipo inventario:** Permite seleccionar categoría de inventario a sincronizar
- **Importante:** SIESA puede tener múltiples tipos de inventario en la misma bodega
- Clic en selector/búsqueda de tipos

**Paso 21: Seleccionar "INVDOPROTE - INVENTARIO SEGURIDAD Y SALUD EN EL TRABAJO"**
- De la lista de tipos, seleccionar **"INVDOPROTE"**
- **Definición:** Inventario de Equipos de Protección Personal (EPP) y Seguridad y Salud en el Trabajo (SST)
- **Uso en INSTELEC:** Esta es la categoría para entregas de EPP/SST
- **Incluye items como:** Cascos, guantes, arneses, tapabocas, botines, chalecos, arneses, gafas, etc.
- **ALTERNATIVA IMPORTANTE:** Si necesita sincronizar inventario de **Dotación regular** (uniformes, camisetas), usar **"INVDOTYPP - INVENTARIO DOTACION"**
  - **INVDOTYPP:** Para uniformes, camisetas, pantalones, abrigos, corbatas, bufandas, etc.
  - **Diferencia clave:** INVDOPROTE es EPP/SST (protección); INVDOTYP es dotación personal/uniforme
  - **Ambos tipos se pueden sincronizar** en importaciones separadas

**Paso 22: Presionar la tecla Tab para confirmar el tipo de inventario**
- Presionar **[Tab]** en campo Tipo inventario
- SIESA confirma selección y valida que tipo es válido
- Campo se cierra mostrando tipo seleccionado
- **Alternativamente:** Hacer clic fuera del campo o en botón [Aceptar]

### Paso 23-25: Ejecución de Consulta y Exportación

**Paso 23: Dar clic en el botón "Consultar", ubicado en la parte inferior derecha de la ventana**
- Botón **[Consultar]** está ubicado abajo-derecha del formulario de parámetros
- Clic en botón
- SIESA ejecuta query de existencias con parámetros:
  - Centro de Operación: [seleccionado]
  - Bodega: [seleccionada]
  - Tipo inventario: [INVDOPROTE o INVDOTYPP]
  - Estado: Activos (por defecto)

**Paso 24: SIESA muestra la grilla central de resultados**
- Aparece tabla/grilla con resultados de existencias
- Grilla contiene 12 columnas (descritas en sección siguiente)
- Registros típicos: 500-5000+ items según bodega
- Grilla es navegable: scroll, ordenable por columnas, filtrable
- **Estado:** Todos los registros mostrados son considerados existencias activas

**Paso 25: TODO el resultado de la grilla debe alimentar la base de datos local MySQL de la aplicación INSTELEC**
- **Acción:** Usuario debe **exportar la grilla a Excel** desde SIESA
- Botón típico: **[Exportar a Excel]** o **[Descargar Reporte]** en barra superior
- Archivo generado: `Existencias_[YYYYMMDD]_[HHmmss].xlsx`
- Guardar archivo localmente (ejemplo: `C:\Downloads\Existencias_20260427_120530.xlsx`)
- **Siguiente fase:** Este archivo se cargará en INSTELEC para sincronizar inventario

---

# 📋 GRILLA DE RESULTADOS EN SIESA (12 COLUMNAS)

## Estructura de Datos Retornados

La consulta "Existencias a la fecha por bodega" retorna exactamente 12 columnas:

| Columna | Nombre en SIESA | Tipo | Ejemplo | Notas |
|---|---|---|---|---|
| 1 | **Referencia** | Texto | `00234` | Código único item en SIESA, conserva ceros iniciales |
| 2 | **Desc. item** | Texto | `Casco de seguridad amarillo ABS` | Descripción comercial/técnica del producto |
| 3 | **Bodega** | Texto | `Bodega Principal` | Nombre bodega en SIESA |
| 4 | **Ubicación** | Texto (NULL) | `Pasillo A-3` o vacío | Ubicación específica en bodega, puede ser nulo |
| 5 | **Lote** | Texto (NULL) | `LOT-2024-001` o vacío | Número lote del proveedor, puede ser nulo |
| 6 | **U.M.** | Texto | `Pzas`, `Dz`, `Mt` | Unidad de Medida del item |
| 7 | **Existencia** | Número | `150` | Cantidad total física registrada en SIESA |
| 8 | **Cant. disponible** | Número | `145` | Cantidad que puede entregarse (sin reservas) |
| 9 | **Costo prom. uni.** | Dinero | `$ 5.250,00` o `5250.00` | Costo promedio unitario ponderado |
| 10 | **Costo prom. total** | Dinero | `$ 787.500,00` | Costo total (unitario × cantidad) |
| 11 | **Ultimo costo uni.** | Dinero | `$ 5.300,00` | Costo de compra más reciente |
| 12 | **Existencia actual** | Número | `150` | Existencia sincronizada/actualizada |

---

## 📋 Flujo Operativo en SIESA Web

### Pasos en SIESA - Obtención de Grilla de Existencias

**1. Acceso a SIESA Comercial**
```
URL: https://[siesa-url]/siesa/
Módulo: Comercial
Opción: Inventarios
```

**2. Navegación a Existencias**
```
Comercial → Inventarios → Consultas y reportes → Existencias a la fecha por bodega
```

**3. Formulario de Parámetros**
```
Campos a completar:
├─ Centro de Operación (C.O.): Selector dropdown
│  └─ Ejemplos: Bogotá, Medellín, Cali, Bucaramanga
├─ Bodega: Selector dropdown (filtrado por C.O.)
│  └─ Ejemplos: Bodega Principal, Bodega Auxiliar, Bodega Temporal
└─ Tipo Inventario: Selector dropdown
   └─ Ejemplos: Equipos, Herramientas, Dotación, Materiales Consumo
```

**4. Ejecutar Consulta**
```
Botón: [Consultar]
Sistema SIESA: Ejecuta query de existencias para parámetros seleccionados
Resultado: Grilla central con registros
```

**5. Visualizar Grilla**
```
Columnas mostradas (12):
├─ Referencia (ID del item, ej. "00234")
├─ Desc. item (Nombre, ej. "Casco de seguridad")
├─ Bodega (Nombre bodega)
├─ Ubicación (Pasillo/estante, puede ser nulo)
├─ Lote (Número lote proveedor, puede ser nulo)
├─ U.M. (Unidad medida, ej. "Pzas", "Mt")
├─ Existencia (Cantidad total física)
├─ Cant. disponible (Cantidad para entregar)
├─ Costo prom. uni. (Costo promedio unitario)
├─ Costo prom. total (Costo total = unitario × cantidad)
├─ Ultimo costo uni. (Último costo de compra)
└─ Existencia actual (Estado actual, puede diferir de Existencia)

Total de registros: 500-5000 típicamente (varía por bodega)
```

**6. Exportación a Excel**
```
Botón: [Exportar] o [Descargar Reporte]
Formato: Excel (.xlsx)
Nombre archivo generado: Existencias_[YYYYMMDD]_[HHmmss].xlsx
Ubicación descarga: Carpeta Downloads
```

**7. Verificación Manual**
```
Validar que Excel contiene 12 columnas esperadas
Validar que hay datos de existencias
Nota: Referencia puede incluir ceros iniciales (ej. "00234" vs "234")
```

---

## 🔄 Flujo de Sincronización Local en INSTELEC Dotación & EPP

### Fase 1: Preparación y Upload (Usuario Admin)

```
Paso 1: Usuario accede a pantalla "Administración → Actualizar Inventario SIESA"
        └─ Precondición: Usuario debe tener rol ADMIN
        └─ Pantalla: Formulario de carga

Paso 2: Ingresa parámetros de identificación
        ├─ Centro de Operación: Selector (ej. "Bogotá")
        ├─ Bodega: Input text (ej. "Bodega Principal")
        ├─ Tipo Inventario: Selector (ej. "Equipos")
        └─ Observaciones: Textarea (ej. "Importación diaria 2026-04-27")

Paso 3: Selecciona archivo Excel descargado desde SIESA
        └─ Validación: Tipo MIME = application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
        └─ Validación: Tamaño < 50 MB

Paso 4: Hace clic en [Actualizar Inventario]
        └─ Sistema: Inicia proceso backend
```

### Fase 2: Validación de Estructura

```
Paso 5: Sistema valida encabezados del Excel
        └─ Columnas esperadas (12):
           - Referencia
           - Desc. item
           - Bodega
           - Ubicación
           - Lote
           - U.M.
           - Existencia
           - Cant. disponible
           - Costo prom. uni.
           - Costo prom. total
           - Ultimo costo uni.
           - Existencia actual

Paso 6: Si estructura es INVÁLIDA → RECHAZAR
        └─ Error: "Archivo no contiene formato esperado (12 columnas requeridas)"
        └─ Acción: Notificar usuario, registrar en auditoría
        └─ FIN proceso

Paso 7: Si estructura es VÁLIDA → CONTINUAR
```

### Fase 3: Normalización y Carga a Staging

```
Paso 8: Sistema normaliza nombres de columnas
        └─ "Referencia" → "referencia"
        └─ "Desc. item" → "descripcion_item"
        └─ "Bodega" → "bodega"
        └─ "Ubicación" → "ubicacion"
        └─ "Lote" → "lote"
        └─ "U.M." → "unidad_medida"
        └─ "Existencia" → "existencia"
        └─ "Cant. disponible" → "cantidad_disponible"
        └─ "Costo prom. uni." → "costo_promedio_unitario"
        └─ "Costo prom. total" → "costo_promedio_total"
        └─ "Ultimo costo uni." → "ultimo_costo_unitario"
        └─ "Existencia actual" → "existencia_actual"

Paso 9: Sistema normaliza valores monetarios
        ├─ Si "Costo prom. uni." = "$ 5.250,00" (formato colombiano)
        │  └─ Convierte a 5250.00 (DECIMAL)
        ├─ Si "Costo prom. uni." = "$5,250.00" (formato US)
        │  └─ Convierte a 5250.00 (DECIMAL)
        └─ Registra si hay formato inesperado para auditoría

Paso 10: Sistema lee todas las filas del Excel (sin encabezado)
         └─ Itera cada fila

Paso 11: Para CADA FILA:
         ├─ Validar que referencia NO es nula
         ├─ Si referencia tiene ceros iniciales (ej. "00234"), PRESERVAR como texto
         ├─ Inserta registro en tabla `siesa_inventario_staging` (sin validar aún)
         └─ Mantiene fila_numero y timestamp_carga para trazabilidad

Paso 12: Registra en `siesa_importaciones_inventario` (estado = "EN_PROCESO")
         └─ importacion_id: UUID nuevo
         └─ centro_operacion: [parámetro del usuario]
         └─ bodega: [parámetro del usuario]
         └─ tipo_inventario: [parámetro del usuario]
         └─ nombre_archivo: "Existencias_20260427_120530.xlsx"
         └─ usuario_importador: UUID admin
         └─ fecha_importacion: 2026-04-27 12:05:30
         └─ total_registros: 1250 (ej)
         └─ estado_importacion: "ETAPA_STAGING"
```

### Fase 4: Validación de Datos por Registro

```
Paso 13: Para CADA REGISTRO en staging:

         Validación A - Referencia requerida y única:
         └─ Si referencia IS NULL OR TRIM(referencia) = ''
            └─ FALLAR: Registrar en siesa_inventario_errores
            └─ Código error: "VALIDATION_REFERENCIA_MISSING"
            └─ Continuar con siguiente registro

         Validación B - Descripción requerida:
         └─ Si descripcion_item IS NULL OR TRIM(descripcion_item) = ''
            └─ FALLAR: Registrar en siesa_inventario_errores
            └─ Código error: "VALIDATION_DESC_EMPTY"

         Validación C - Cantidades deben ser numéricas y ≥ 0:
         └─ Si existencia NO es número válido OR existencia < 0
            └─ FALLAR: Validación fallida
            └─ Código error: "VALIDATION_EXISTENCIA_FORMAT"
         └─ Si cantidad_disponible NO es número válido OR cantidad_disponible < 0
            └─ FALLAR: Validación fallida
            └─ Código error: "VALIDATION_CANTIDAD_FORMAT"

         Validación D - Cantidad_disponible ≤ Existencia:
         └─ Si cantidad_disponible > existencia
            └─ FALLAR: Inconsistencia lógica
            └─ Código error: "VALIDATION_CANTIDAD_MAYOR_EXISTENCIA"
            └─ Continuar (registrar error)

         Validación E - Costos deben ser DECIMAL válidos:
         └─ Si costo_promedio_unitario NO es número válido OR < 0
            └─ FALLAR: Código error: "VALIDATION_COSTO_FORMAT"
         └─ Similar para costo_promedio_total y ultimo_costo_unitario

         Validación F - Unidad de medida no puede ser nula:
         └─ Si unidad_medida IS NULL OR TRIM(unidad_medida) = ''
            └─ FALLAR: Código error: "VALIDATION_UM_MISSING"

         Validación G - Bodega debe coincidir con parámetro:
         └─ Si bodega_en_excel ≠ bodega_parámetro
            └─ ADVERTENCIA: Registrar inconsistencia
            └─ Código: "MISMATCH_BODEGA"
            └─ Continuar (no rechazar, pero auditar)

Paso 14: Contabiliza resultados
         └─ registros_validados_ok: 1245 (ej)
         └─ registros_error: 5 (ej)
```

### Fase 5: Detección de Referencias Inactivadas

```
Paso 15: Identifica referencias que están en BD local pero NO en nuevo export
         ├─ Query: SELECT id, referencia_siesa FROM inventario_siesa_snapshot
                   WHERE codigo_bodega = [parámetro]
                   AND tipo_inventario_siesa = [parámetro]
                   AND activo = TRUE
         ├─ Para cada resultado: ¿Aparece en staging actual?
         ├─ Si NO aparece en staging:
         │  └─ Marcar como inactivo: UPDATE activo = FALSE
         │  └─ Contador: referencias_inactivadas ++
         │  └─ Registrar evento: ReferenciaBajaEvent
         └─ Si SÍ aparece en staging: continuará al upsert
```

### Fase 6: Upsert a BD Principal

```
Paso 16: Para CADA REGISTRO VALIDADO en staging:

         Busca en `inventario_siesa_snapshot`:
         └─ Query: SELECT id FROM inventario_siesa_snapshot
                   WHERE referencia_siesa = [staging.referencia]
                   AND codigo_bodega = [parámetro]
                   AND tipo_inventario_siesa = [parámetro]
         
         Si EXISTE (referencia ya estaba):
         └─ Tipo: ACTUALIZACIÓN
         └─ UPDATE inventario_siesa_snapshot SET
              descripcion_item = [staging.descripcion],
              ubicacion = [staging.ubicacion (puede ser NULL)],
              lote = [staging.lote (puede ser NULL)],
              unidad_medida = [staging.u.m.],
              existencia = [staging.existencia],
              cantidad_disponible = [staging.cantidad_disponible],
              costo_promedio_unitario = [staging.costo_prom_uni],
              costo_promedio_total = [staging.costo_prom_total],
              ultimo_costo_unitario = [staging.ultimo_costo_uni],
              existencia_actual = [staging.existencia_actual],
              activo = TRUE,
              fecha_sincronizacion = NOW(),
              importacion_id = [actual],
              actualizado_en = NOW()
            WHERE id = [encontrado]
         
         └─ Contador: referencias_actualizadas ++
         └─ Registrar si cantidad_disponible cambió significativamente (auditoría)
         
         Si NO EXISTE (referencia nueva):
         └─ Tipo: INSERCIÓN
         └─ INSERT INTO inventario_siesa_snapshot (
              referencia_siesa, descripcion_item, codigo_bodega, ubicacion,
              lote, unidad_medida, existencia, cantidad_disponible,
              costo_promedio_unitario, costo_promedio_total, ultimo_costo_unitario,
              existencia_actual, codigo_centro_operacion, tipo_inventario_siesa,
              fecha_sincronizacion, importacion_id, activo, creado_en
            ) VALUES (...)
         
         └─ Contador: referencias_nuevas ++
         └─ Registrar evento: ReferenciaNuevaEvent

Paso 17: Todas las operaciones UPSERT dentro de TRANSACCIÓN ÚNICA
         └─ BEGIN TRANSACTION
         └─ Ejecuta todos los UPDATEs e INSERTs
         └─ Si alguno FALLA → ROLLBACK todo
         └─ Si todos OK → COMMIT
```

### Fase 7: Registro de Auditoría y Errores

```
Paso 18: Registra filas con error en `siesa_inventario_errores`:
         └─ Para cada fila en staging que falló validación:
         │  INSERT INTO siesa_inventario_errores (
         │    importacion_id, fila_numero, codigo_error,
         │    descripcion_error, datos_fila_json, timestamp
         │  ) VALUES (...)
         └─ Ejemplo:
            {
              "fila_numero": 15,
              "codigo_error": "VALIDATION_CANTIDAD_MAYOR_EXISTENCIA",
              "descripcion_error": "Cant. disponible (200) > Existencia (150)",
              "datos_fila_json": { 
                "referencia": "00234",
                "descripcion": "Casco seguridad",
                "existencia": 150,
                "cantidad_disponible": 200
              }
            }

Paso 19: Actualiza registro de importación:
         └─ UPDATE siesa_importaciones_inventario SET
              referencias_nuevas = [contador],
              referencias_actualizadas = [contador],
              referencias_inactivadas = [contador],
              referencias_error = [contador],
              estado_importacion = 'COMPLETADA',
              observaciones = [resumen],
              fecha_completacion = NOW()
            WHERE importacion_id = [actual]
```

### Fase 8: Generación de Resumen y Eventos

```
Paso 20: Sistema genera InventorySyncResult:
         └─ total_referencias: 1250
         └─ referencias_nuevas: 50
         └─ referencias_actualizadas: 1195
         └─ referencias_inactivadas: 10
         └─ referencias_error: 5
         └─ estado: "COMPLETADA_CON_ADVERTENCIAS"

Paso 21: Usuario ve en pantalla:
         ✓ Sincronización completada
         ✓ 50 referencias nuevas agregadas
         ✓ 1195 referencias actualizadas
         ✓ 10 referencias marcadas inactivas
         ✗ 5 registros con error (ver detalles)
         
         [Botón] Ver detalles errores
         [Botón] Descargar log sincronización
         [Botón] Finalizar

Paso 22: Sistema emite eventos:
         └─ InventarioSincronizadoEvent {
              sync_id, centro_operacion, bodega,
              total_referencias, referencias_nuevas,
              referencias_actualizadas, referencias_inactivadas,
              estado: "COMPLETADA"
            }
         ├─ Consumido por: EntregaService (actualiza validación stock)
         ├─ Consumido por: ReportesService (actualiza data dashboards)
         └─ Consumido por: AuditoríaService (registra cambio)

         └─ Si referencias_inactivadas > 0:
            └─ ReferenciasInactivadasEvent {
                 referencias: [lista],
                 razon: "Ya no disponible en SIESA"
               }
```

### Fase 9: Post-Sincronización

```
Paso 23: Sistema limpia tabla staging (opcional retención):
         └─ Configurable: Retener 14 días para auditoría
         └─ O eliminar inmediatamente tras COMPLETADA

Paso 24: Registra en auditoría principal (auditoria_eventos):
         └─ evento_tipo: "SINCRONIZACION_INVENTARIO_COMPLETADA"
         └─ entidad: "inventario_siesa_snapshot"
         └─ usuario_id: [admin]
         └─ cambios_json: {
              "centro_operacion": "Bogotá",
              "bodega": "Bodega Principal",
              "nuevas": 50,
              "actualizadas": 1195,
              "inactivadas": 10,
              "errores": 5
            }
         └─ resultado: "EXITOSA"
         └─ timestamp: NOW()
```

---

## ⚡ Manejo de Errores Críticos

| Escenario | Acción |
|---|---|
| **Archivo corrupto/ilegible** | Rechazar, notificar usuario, registrar en auditoría |
| **Estructura no contiene 12 columnas** | Rechazar, usuario debe reexportar desde SIESA |
| **Base de datos no disponible** | Rollback completo, notificar, permitir reintento |
| **Fila con dato inválido** | Registrar en siesa_inventario_errores, continuar con siguientes |
| **Bodega en Excel ≠ Bodega parámetro** | Advertencia y registrar, continuar (usuario responsable) |
| **Cantidad_disponible > Existencia** | Error de consistencia SIESA, registrar y notificar |
| **Referencia duplicada en archivo** | Procesar última ocurrencia, registrar advertencia |

---

## 🔐 Restricciones de Seguridad en Flujo

1. ✅ Solo rol ADMIN puede sincronizar inventario
2. ✅ Archivo Excel en memoria solo durante procesamiento
3. ✅ Archivo descargado eliminado tras importación (opcional retención 14 días)
4. ✅ No se modifica manualmente tabla snapshot (solo via sincronización)
5. ✅ Auditoría registra QUIÉN sincronizó, CUÁNDO, CAMBIOS
6. ✅ Cambios de cantidad_disponible son trazables en auditoría
7. ✅ Entregas validan contra cantidad_disponible sincronizada

---

## 📊 Métricas de Éxito

- Sincronización completada: SÍ/NO
- Tasa de error: < 1% (máximo aceptable)
- Tiempo de procesamiento: < 30 segundos para 5000 referencias
- Cero inconsistencias (cantidad_disponible > existencia)
- 100% auditoría registrada
- Entregas validan correctamente contra stock

---

**Documento:** Flujo Actualización Inventario SIESA  
**Versión:** 1.0  
**Última actualización:** 2026-04-27  
**Estado:** 🟢 Completo
