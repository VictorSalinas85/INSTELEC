# Proceso: Carga de Personal Activo desde SIESA Nómina

## 🎯 Propósito

Documentar el flujo operativo completo, desde SIESA hasta sincronización en MySQL, pasando por validaciones y auditoría.

---

## 📋 Flujo Operativo Manual en SIESA (Fase Inicial MVP)

### Pasos en SIESA Web - Obtención del Excel

**1. Acceso a SIESA**
```
URL: https://[siesa-url]/siesa/
Conexión: "Pruebas" (fase MVP)
Autenticación: Usuario SIESA (ej. admin@siesa.com)
Contraseña: [definida por administrador INSTELEC]
Validación: "No soy un robot" (si aplica) → resolver manualmente
```

**2. Navegación a Contratos**
```
Inicio → Nómina → Maestros → Contratos → Contratos [clic]
```

**3. Visualización de Listado**
```
Pantalla: Listado de contratos activos e inactivos
Filtros (opcional): Estado = Activo (pre-filtrar en SIESA si disponible)
```

**4. Exportación a Excel**
```
Botón: [Exportar Excel] o [Descargar Reporte]
Nombre archivo generado: Contratos_[YYYYMMDD]_[HHmmss].xlsx
Ubicación descarga: Carpeta Downloads default del navegador
```

**5. Verificación Manual**
```
Validar que Excel contiene 22 columnas esperadas
Validar que hay datos de colaboradores activos
Nota: No guardar automáticamente contraseña SIESA
```

---

## 🔄 Flujo de Importación Local en INSTELEC Dotación & EPP

### Fase 1: Preparación (Usuario Admin)

```
Paso 1: Usuario accede a pantalla "Administración → Importar Personal"
        └─ Precondición: Usuario debe tener rol ADMIN
        └─ Pantalla: Formulario de carga

Paso 2: Selecciona archivo Excel descargado desde SIESA
        └─ Validación local: Tipo MIME = application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
        └─ Validación local: Tamaño < 10 MB

Paso 3: Ingresa observaciones (opcional)
        └─ Texto: "Importación semanal del 2026-04-27"

Paso 4: Hace clic en [Importar]
        └─ Sistema: Inicia proceso backend
```

### Fase 2: Validación de Estructura

```
Paso 5: Sistema valida encabezados del Excel
        └─ Columnas esperadas (22):
           - Código interno
           - Empleado
           - Nombre del empleado
           - Ndc
           - Estado
           - Descripcion estado
           - Id cargo
           - Descripcion del cargo
           - Id C.O.
           - Descripcion C.O.
           - Id Ccosto
           - Descripcion ccosto
           - Id proyecto
           - Descripcion proyecto
           - Id UN
           - Descripcion un
           - Id grupo empleados
           - Descripcion grupo empleados
           - Fecha ingreso
           - Descripcion genera etiqueta
           - Notas
           - Fecha sustitución

Paso 6: Si estructura es INVÁLIDA → RECHAZAR
        └─ Error: "Archivo no contiene formato esperado"
        └─ Acción: Notificar usuario, registrar en auditoría
        └─ FIN proceso

Paso 7: Si estructura es VÁLIDA → CONTINUAR
```

### Fase 3: Normalización y Carga a Staging

```
Paso 8: Sistema normaliza nombres de columnas
        └─ "Código interno" → "codigo_interno_siesa"
        └─ "Empleado" → "empleado_siesa"
        └─ "Nombre del empleado" → "nombre_completo"
        └─ Etc. (mapeo 22 campos)

Paso 9: Sistema lee todas las filas del Excel (sin encabezado)
        └─ Itera cada fila

Paso 10: Para CADA FILA:
         └─ Inserta registro en tabla `siesa_personal_staging`
         └─ Campos: codigo_interno, empleado, nombre, ndc, estado, ... (todos 22)
         └─ Sin validaciones en este punto
         └─ Mantiene fila_numero y timestamp_carga para trazabilidad

Paso 11: Registra en `siesa_importaciones` (estado = "EN_PROCESO")
         └─ importation_id: UUID nuevo
         └─ tipo_importacion: "CARGA_PERSONAL_ACTIVO"
         └─ nombre_archivo: "Contratos_20260427_120530.xlsx"
         └─ usuario_importador: UUID admin
         └─ fecha_importacion: 2026-04-27 12:05:30
         └─ total_registros: 500 (ej)
         └─ estado_importacion: "ETAPA_STAGING"
```

### Fase 4: Filtrado de Activos

```
Paso 12: Sistema filtra registros donde Estado = "Activo"
         └─ Query: SELECT * FROM siesa_personal_staging 
                  WHERE LOWER(estado) = 'activo'
                  AND importation_id = [actual]

Paso 13: Registra conteo de activos
         └─ registros_activos: 480 (ej)
         └─ registros_omitidos: 20 (Estado != Activo)
```

### Fase 5: Validación por Registro

```
Paso 14: Para CADA REGISTRO ACTIVO en staging:
         
         Validación A - NDC/Empleado requerido:
         └─ Si (empleado_siesa IS NULL OR empleado_siesa = '') 
            AND (ndc IS NULL OR ndc = '')
            └─ FALLAR: Registrar en siesa_personal_errores
            └─ Código error: "VALIDATION_PERSONAL_ID_MISSING"
            └─ Continuar con siguiente registro

         Validación B - Nombre requerido:
         └─ Si nombre_completo IS NULL OR TRIM(nombre_completo) = ''
            └─ FALLAR: Registrar en siesa_personal_errores
            └─ Código error: "VALIDATION_NOMBRE_EMPTY"
            └─ Continuar

         Validación C - Fecha ingreso válida:
         └─ Si fecha_ingreso NO es fecha válida (YYYY-MM-DD)
            └─ FALLAR: Registrar en siesa_personal_errores
            └─ Código error: "VALIDATION_FECHA_FORMATO"
            └─ Continuar

         Validación D - Códigos SIESA deben ser únicos en Este lote:
         └─ Si codigo_interno_siesa YA existe en siesa_personal_staging 
            para este mismo importation_id
            └─ ADVERTENCIA: Tomar ÚLTIMA ocurrencia (por orden en Excel)
            └─ Registrar: "DUPLICATE_IN_FILE" en observaciones
            └─ Procesar última ocurrencia

Paso 15: Contabiliza resultados
         └─ registros_validados_ok: 475 (ej)
         └─ registros_error: 5 (ej)
```

### Fase 6: Upsert a BD Principal

```
Paso 16: Para CADA REGISTRO VALIDADO:

         Busca en `colaboradores`:
         └─ Query: SELECT id FROM colaboradores 
                  WHERE codigo_interno_siesa = [staging.codigo_interno_siesa]
         
         Si EXISTE (colaborador ya estaba):
         └─ Tipo: ACTUALIZACIÓN
         └─ UPDATE colaboradores SET
            nombre_completo = [staging.nombre],
            ndc = [staging.ndc],
            estado = 'ACTIVO',
            estado_siesa = [staging.Estado],
            descripcion_estado_siesa = [staging.Descripcion estado],
            id_cargo_siesa = [staging.Id cargo],
            cargo = [staging.Descripcion del cargo],
            id_centro_operacion_siesa = [staging.Id C.O.],
            centro_operacion = [staging.Descripcion C.O.],
            id_centro_costo_siesa = [staging.Id Ccosto],
            centro_costo = [staging.Descripcion ccosto],
            id_proyecto_siesa = [staging.Id proyecto],
            proyecto = [staging.Descripcion proyecto],
            id_unidad_negocio_siesa = [staging.Id UN],
            unidad_negocio = [staging.Descripcion un],
            id_grupo_empleados_siesa = [staging.Id grupo empleados],
            grupo_empleados = [staging.Descripcion grupo empleados],
            fecha_ingreso = [staging.Fecha ingreso],
            fecha_sustitucion = [staging.Fecha sustitución],
            descripcion_genera_etiqueta = [staging.Descripcion genera etiqueta],
            notas = [staging.Notas],
            fecha_ultima_sincronizacion = NOW(),
            actualizado_en = NOW()
            WHERE id = [encontrado]
         
         Contador: registros_actualizados ++
         
         Si NO EXISTE (colaborador nuevo):
         └─ Tipo: INSERCIÓN
         └─ INSERT INTO colaboradores (
              codigo_interno_siesa, empleado_siesa, nombre_completo,
              ndc, estado, estado_siesa, descripcion_estado_siesa,
              id_cargo_siesa, cargo, id_centro_operacion_siesa,
              centro_operacion, id_centro_costo_siesa, centro_costo,
              id_proyecto_siesa, proyecto, id_unidad_negocio_siesa,
              unidad_negocio, id_grupo_empleados_siesa, grupo_empleados,
              fecha_ingreso, fecha_sustitucion, descripcion_genera_etiqueta,
              notas, activo, fecha_ultima_sincronizacion, creado_en
            ) VALUES (...)
         
         Contador: registros_insertados ++

Paso 17: Todas las operaciones UPSERT dentro de TRANSACCIÓN ÚNICA
         └─ BEGIN TRANSACTION
         └─ Ejecuta todos los UPDATEs e INSERTs
         └─ Si alguno FALLA → ROLLBACK todo
         └─ Si todos OK → COMMIT
```

### Fase 7: Registro de Auditoría y Errores

```
Paso 18: Registra filas con error en `siesa_personal_errores`:
         └─ Para cada fila en staging que falló validación:
         │  INSERT INTO siesa_personal_errores (
         │    importation_id, fila_numero, codigo_error,
         │    descripcion_error, datos_fila_json, timestamp
         │  ) VALUES (...)
         └─ Ejemplo:
            {
              "fila_numero": 45,
              "codigo_error": "VALIDATION_NDC_MISSING",
              "descripcion_error": "NDC y Empleado SIESA ambos nulos",
              "datos_fila_json": { "nombre": "Juan X", "codigo": "EMP-234" }
            }

Paso 19: Actualiza registro de importación:
         └─ UPDATE siesa_importaciones SET
              registros_insertados = [contador],
              registros_actualizados = [contador],
              registros_omitidos = [contador],
              registros_error = [contador],
              estado_importacion = 'COMPLETADA',
              observaciones = [resumen]
            WHERE importation_id = [actual]
```

### Fase 8: Generación de Resumen y Notificación

```
Paso 20: Sistema genera SummaryImportation:
         └─ total_registros: 500
         └─ registros_activos: 480
         └─ registros_insertados: 250
         └─ registros_actualizados: 220
         └─ registros_omitidos: 20
         └─ registros_error: 5
         └─ estado: "COMPLETADA_CON_ADVERTENCIAS"

Paso 21: Usuario ve en pantalla:
         ✓ Importación completada
         ✓ 250 nuevos colaboradores
         ✓ 220 actualizados
         ✗ 5 errores (ver detalles)
         
         [Botón] Ver detalles errores
         [Botón] Descargar log auditoría
         [Botón] Finalizar

Paso 22: Sistema emite evento:
         └─ PersonalImportedEvent {
              importation_id,
              registros_insertados,
              registros_actualizados,
              estado: "COMPLETADA"
            }
         └─ Consumido por: Gestión de Colaboradores Context
```

### Fase 9: Post-Importación (Limpieza)

```
Paso 23: Sistema limpia tabla staging (opcional retención):
         └─ Configurable: Retener 30 días para auditoría
         └─ O eliminar inmediatamente tras COMPLETADA

Paso 24: Registra en auditoría principal (auditoria_eventos):
         └─ evento_tipo: "IMPORTACION_SIESA_COMPLETADA"
         └─ entidad: "colaboradores"
         └─ usuario_id: [admin]
         └─ cambios_json: {
              "registros_importados": 470,
              "nuevos": 250,
              "actualizados": 220,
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
| **Credenciales SIESA inválidas** | No aplica en MVP manual; Usuario responsable |
| **Base de datos no disponible** | Rollback completo, notificar, reintentar manual |
| **Fila con dato inválido** | Registrar en siesa_personal_errores, continuar con siguientes filas |
| **Duplicado en archivo Excel** | Procesar última ocurrencia, registrar advertencia |
| **Colaborador ya existe con ID diferente** | Update si codigo_interno_siesa coincide, no crear duplicado |

---

## 🔐 Restricciones de Seguridad en Flujo

1. ✅ Usuario SIESA nunca se almacena en código o .env visible
2. ✅ Archivo Excel en memoria solo durante procesamiento
3. ✅ Archivo descargado en servidor eliminado tras importación (opcional retener 7 días)
4. ✅ Datos personales (NDC, nombres) NO aparecer en logs públicos
5. ✅ Auditoría registra QUIÉN importó, CUÁNDO, CUÁNTOS registros
6. ✅ Solo rol ADMIN puede importar

---

## 📊 Métricas de Éxito

- Importación completada: SÍ/NO
- Tasa de error: < 2% (máximo aceptable)
- Tiempo de procesamiento: < 60 segundos para 500+ registros
- Cero duplicados creados
- 100% auditoría registrada

---

**Documento:** Flujo Carga Personal Activo SIESA  
**Versión:** 1.0  
**Última actualización:** 2026-04-27  
**Estado:** 🟢 Completo
