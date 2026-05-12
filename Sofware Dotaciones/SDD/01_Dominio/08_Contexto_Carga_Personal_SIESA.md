# Contexto Delimitado: Carga de Personal Activo desde SIESA

## 🎯 Propósito

Definir el Bounded Context de integración con SIESA Nómina como fuente oficial del personal activo de INSTELEC.

---

## 📍 Contexto Delimitado: SIESA Integration

### Ubicación en Arquitectura DDD

**Nombre:** `siesa-integration-context`

**Responsabilidades Principales:**
1. Validar estructura de archivos Excel exportados desde SIESA
2. Cargar datos personales temporalmente en staging
3. Procesar y transformar información hacia modelo local
4. Sincronizar colaboradores activos a base de datos MySQL
5. Registrar auditoría completa de importaciones
6. Notificar errores y generar resúmenes

**Agregados dentro del contexto:**
- `SiesaImportation` (raíz): Coordina el ciclo completo de importación
- `PersonalStagingRecord` (valor): Representa fila temporal del Excel
- `ImportationSummary` (valor): Resumen de resultados

---

## 🔄 Relación con Otros Contextos

```
SIESA Nómina (externo)
        ↓
        │ Excel exportación
        ↓
[SIESA Integration Context] ← ← ← Fuente oficial
        ↓
        │ Colaboradores sincronizados
        ↓
[Gestión de Colaboradores Context]
        ↓
        │ Usa para entregas/devoluciones
        ↓
[Gestión de Entregas Context]
[Gestión de Devoluciones Context]
[Gestión de Paz y Salvo Context]
```

### Eventos Publicados
- `PersonalImportedEvent` → Gestión de Colaboradores (nuevo colaborador disponible)
- `PersonalUpdatedEvent` → Gestión de Colaboradores (campos actualizados)
- `PersonalImportationFailedEvent` → Gestión de Auditoría (fallos críticos)

### Eventos Consumidos
- `SiesaExcelArrivedEvent` (desde interfaz UI)

---

## 🎭 Ubiquitous Language - SIESA Context

| Término | Definición | Ejemplo |
|---|---|---|
| **Colaborador** | Persona contratada por INSTELEC, registrada en SIESA Nómina | Juan Pérez |
| **Código interno SIESA** | Identificador único del empleado en SIESA | `EMP-00234` |
| **Empleado SIESA** | Campo NDC o identificador alternativo en SIESA | `123456789` |
| **Estado Activo** | Colaborador con relación laboral vigente | `Activo` |
| **NDC** | Número de Documento de Compromiso o Cédula | `1023456789` |
| **Importación** | Proceso de carga de Excel y sincronización a MySQL | Lote del 2026-04-27 |
| **Staging** | Tabla temporal que almacena registros del Excel sin procesar | `siesa_personal_staging` |
| **Upsert** | Insertar si no existe, actualizar si ya existe | `INSERT ... ON DUPLICATE KEY UPDATE` |
| **Auditoría de Importación** | Registro completo de qué se importó, con errores y éxitos | `siesa_importaciones` |
| **Centro de Operación** | Localidad o sede donde labora el colaborador | Bogotá, Medellín |
| **Centro de Costo** | Área de negocio a la que se asignan costos | Operaciones, Administrativo |
| **Fuente Oficial** | SIESA es la verdad única; la BD local es copia operativa | Reconciliación SIESA vs MySQL |

---

## 📋 Invariantes del Contexto

| Invariante | Descripción | Consecuencia de Violación |
|---|---|---|
| **I-SIESA-001** | Solo se importan colaboradores con Estado = "Activo" | Rechazar registro, registrar en errores |
| **I-SIESA-002** | No se pueden crear duplicados de colaborador por código_interno_siesa | Upsert: actualizar existente, no insertar nuevo |
| **I-SIESA-003** | Toda importación debe registrarse en auditoría | Transacción atómica: fallar si no se registra log |
| **I-SIESA-004** | El archivo debe contener exactamente 22 columnas esperadas | Rechazar importación, reportar error |
| **I-SIESA-005** | Si hay registros con error, deben guardarse en siesa_personal_errores sin bloquear | Tabla de errores separada, resumen notificado |
| **I-SIESA-006** | SIESA es fuente oficial; BD local es copia | En caso de conflicto, SIESA prevalece |
| **I-SIESA-007** | Los datos personales no deben exponerse en logs o reportes públicos | Mascarar NDC, nombres en auditoría si acceso bajo |
| **I-SIESA-008** | Las credenciales de SIESA nunca se almacenan en código o BD | Variables de entorno solamente, descartadas post-sesión |

---

## 👥 Actores Primarios

1. **Administrador SIESA (externo):** Crea exportación Excel en SIESA
2. **Administrador Local (interno):** Descarga Excel y lo carga en INSTELEC Dotación & EPP
3. **Sistema de Importación:** Procesa automáticamente la carga
4. **Auditoría:** Registra y valida cada paso

---

## 🔌 Interfaces del Contexto

### Interface de Entrada
```
POST /api/v1/siesa/import-personal
{
  file: FormData (archivo Excel),
  usuario_id: UUID,
  timestamp: ISO-8601
}
```

### Interface de Salida (Eventos)
```
PersonalImportedEvent {
  importation_id: UUID,
  total_registros: number,
  registros_activos: number,
  registros_insertados: number,
  registros_actualizados: number,
  registros_omitidos: number,
  registros_error: number,
  estado: "COMPLETADA" | "PARCIAL" | "FALLIDA"
}
```

---

## 🗄️ Persistencia

**Tablas Principales:**
- `siesa_importaciones`: Histórico de importaciones
- `siesa_personal_staging`: Datos crudos del Excel (temporal)
- `siesa_personal_errores`: Registros con validación fallida
- `colaboradores`: Tabla destino sincronizada
- `cargos`, `centros_operacion`, `centros_costo`, `proyectos`, `unidades_negocio`, `grupos_empleados`: Dimensiones del dominio

---

## ✅ Criterios de Éxito

- [ ] 100% de colaboradores activos en Excel importados sin omisiones válidas
- [ ] 0 duplicados en BD local
- [ ] Auditoría registra cada importación con trazabilidad completa
- [ ] Errores no bloquean importación (se registran para revisión manual)
- [ ] Datos personales protegidos en tránsito y reposo
- [ ] Proceso manual sin automatización forzada que evada controles SIESA

---

**Documento:** Contexto Delimitado - SIESA Integration  
**Versión:** 1.0  
**Última actualización:** 2026-04-27  
**Estado:** 🟢 Completo
