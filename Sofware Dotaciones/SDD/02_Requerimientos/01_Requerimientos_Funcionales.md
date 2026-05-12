# Requerimientos Funcionales: INSTELEC Dotación & EPP

## 🎯 Propósito

Este documento especifica todas las funciones y capacidades que el sistema DEBE proporcionar, del lado del negocio sin consideraciones técnicas.

---

## 📋 RF por Módulo

### RF-MOD-01: Módulo de Colaboradores

#### RF-COL-001: CRUD de Colaboradores
- El sistema DEBE permitir crear nuevo colaborador con datos básicos
- El sistema DEBE permitir editar datos del colaborador (nombre, email, teléfono, talla)
- El sistema DEBE permitir consultar datos de colaborador por cédula o email
- El sistema DEBE permitir listar todos los colaboradores con filtros
- El sistema DEBE permitir cambiar estado de colaborador (Activo→Inactivo→Activo)
- El sistema NO DEBE permitir eliminar colaboradores (solo inactivar)

**Datos Requeridos:**
```
- Documento (Cédula/Pasaporte) - Obligatorio, único
- Nombre Completo - Obligatorio
- Email Corporativo - Obligatorio, único, válido
- Teléfono - Obligatorio
- Cargo - Obligatorio, referencia
- Área - Obligatorio, referencia
- Centro de Costo - Obligatorio, referencia
- Talla - Condicional (obligatorio si cargo requiere dotación)
- Fecha Ingreso - Obligatorio
- Estado - Obligatorio (Activo/Inactivo)
- Foto de Perfil - Opcional
```

#### RF-COL-002: Gestión de Estados
- El sistema DEBE permitir cambiar colaborador de Activo a Inactivo
- El sistema DEBE permitir cambiar colaborador de Inactivo a Activo
- El sistema DEBE permitir cambiar colaborador a Retirado SOLO si existe Paz y Salvo
- El sistema DEBE mostrar historial de cambios de estado

#### RF-COL-003: Gestión de Tallas
- El sistema DEBE permitir asignar talla inicial al crear colaborador
- El sistema DEBE permitir cambiar talla de colaborador
- El sistema DEBE registrar historial de cambios de talla con fecha
- El sistema DEBE validar que talla es valor de lista permitida (S, M, L, XL, XXL)
- El sistema DEBE alertar si próxima entrega de dotación ya tiene talla asignada

#### RF-COL-004: Búsqueda y Filtrado
- El sistema DEBE permitir búsqueda de colaborador por cédula (exacta)
- El sistema DEBE permitir búsqueda por nombre (parcial, case-insensitive)
- El sistema DEBE permitir búsqueda por email
- El sistema DEBE permitir filtrar por Cargo
- El sistema DEBE permitir filtrar por Área
- El sistema DEBE permitir filtrar por Centro de Costo
- El sistema DEBE permitir filtrar por Estado
- El sistema DEBE permitir ordenar por nombre, fecha ingreso, estado

---

### RF-MOD-02: Módulo de Inventario

#### RF-INV-001: CRUD de Elementos
- El sistema DEBE permitir crear elemento con código SKU único
- El sistema DEBE permitir editar descripción, valor, vida útil
- El sistema NO DEBE permitir cambiar código SKU (inmutable)
- El sistema NO DEBE permitir cambiar tipo de elemento (inmutable)
- El sistema DEBE listar elementos con filtros por categoría, tipo
- El sistema DEBE permitir marcar elemento como descontinuado

**Datos de Elemento:**
```
- Código (SKU) - Único, inmutable
- Nombre - Editable
- Descripción - Editable
- Tipo - Inmutable (Dotación, EPP, Herramienta, Activo)
- Categoría - Editable
- Talla Aplicable - Booleano
- Valor Unitario - Editable
- Vida Útil (días) - Solo si EPP
- Estado - Activo/Descontinuado
```

#### RF-INV-002: CRUD de Bodegas
- El sistema DEBE permitir crear bodega con ubicación y responsable
- El sistema DEBE permitir editar datos de bodega
- El sistema DEBE permitir marcar bodega en mantenimiento
- El sistema DEBE permitir cerrar bodega
- El sistema DEBE listar bodegas activas

#### RF-INV-003: Consulta de Stock
- El sistema DEBE mostrar stock disponible por bodega y elemento
- El sistema DEBE mostrar cantidad en tránsito (entregas no confirmadas)
- El sistema DEBE mostrar cantidad retirada (en poder de colaboradores)
- El sistema DEBE calcular automáticamente cuando cambia estado
- El sistema DEBE mostrar historial de movimientos de inventario

#### RF-INV-004: Alertas de Stock Mínimo
- El sistema DEBE generar alerta cuando stock cae al mínimo
- El sistema DEBE permitir configurar stock mínimo por elemento
- El sistema DEBE notificar vía email al responsable de compras
- El sistema DEBE mostrar alerta en dashboard
- El sistema DEBE permitir configurar nivel de criticidad (warning, alert)

#### RF-INV-005: Movimientos de Inventario
- El sistema DEBE registrar cada movimiento (auditoría append-only)
- El sistema DEBE capturar: tipo, cantidad, usuario, fecha, referencia
- El sistema DEBE permitir consultar historial de movimientos
- El sistema DEBE generar reportes de movimientos por período
- El sistema NO DEBE permitir modificar/eliminar movimientos

---

### RF-MOD-03: Módulo de Entregas

#### RF-ENT-001: Crear Entrega (Flujo Guiado)
- El sistema DEBE presentar wizard de 4 pasos:
  1. Seleccionar colaborador activo
  2. Agregar elementos (validando disponibilidad en tiempo real)
  3. Capturar firma digital
  4. Confirmar y completar
- El sistema DEBE validar disponibilidad de stock ANTES de permitir agregar elemento
- El sistema DEBE rechazar si stock insuficiente con mensaje claro
- El sistema DEBE permitir agregar múltiples elementos en una entrega
- El sistema DEBE permitir especificar talla para cada elemento

#### RF-ENT-002: Validaciones de Entrega
- El sistema DEBE rechazar entrega si colaborador no está ACTIVO
- El sistema DEBE rechazar entrega si bodega no está ACTIVA
- El sistema DEBE rechazar entrega si elemento está DESCONTINUADO
- El sistema DEBE validar talla contra colaborador para dotación
- El sistema DEBE validar que no hay elementos duplicados en misma entrega

#### RF-ENT-003: Captura de Firma Digital
- El sistema DEBE proporcionar canvas interactivo para firma
- El sistema DEBE permitir limpiar firma y reintentar
- El sistema DEBE validar que firma no está vacía ANTES de completar
- El sistema DEBE capturar firma como imagen (PNG)
- El sistema DEBE almacenar firma con timestamp

#### RF-ENT-004: Completar Entrega
- El sistema DEBE generar número de acta secuencial automático
- El sistema DEBE decrementar stock de bodega automáticamente
- El sistema DEBE registrar movimiento de inventario
- El sistema DEBE generar acta PDF automáticamente
- El sistema DEBE emitir evento "EntregaCompletada"
- El sistema DEBE marcar entrega como COMPLETADA (inmutable)

#### RF-ENT-005: Consulta de Entregas
- El sistema DEBE permitir listar entregas con filtros:
  - Por período de fechas
  - Por colaborador
  - Por bodega
  - Por tipo de elemento
  - Por estado
- El sistema DEBE mostrar detalles: colaborador, elementos, cantidad, fecha
- El sistema DEBE mostrar enlace para descargar acta PDF
- El sistema DEBE mostrar firma digital capturada

#### RF-ENT-006: Anulación de Entrega
- El sistema DEBE permitir anular entrega SOLO si no está COMPLETADA
- El sistema DEBE mostrar confirmación antes de anular
- El sistema DEBE registrar razón de anulación
- El sistema DEBE NO modificar stock si ya fue decrementado
- El sistema DEBE generar evento de auditoría

---

### RF-MOD-04: Módulo de Devoluciones

#### RF-DEV-001: Registrar Devolución
- El sistema DEBE presentar formulario de devolución
- El sistema DEBE requerir referencia a entrega original
- El sistema DEBE validar que entrega existe y está completada
- El sistema DEBE permitir registrar condición de elemento:
  - Íntegro (reincorpora a stock)
  - Dañado (generar reporte, no reincorpora)
  - Vencido (solo EPP, descartar)
- El sistema DEBE permitir agregar observaciones
- El sistema DEBE permitir adjuntar fotos si dañado

#### RF-DEV-002: Adjuntar Evidencia Fotográfica
- El sistema DEBE permitir cargar una o más fotos
- El sistema DEBE validar formato (JPG, PNG)
- El sistema DEBE redimensionar foto a tamaño máximo (2MB)
- El sistema DEBE capturar timestamp de cada foto
- El sistema DEBE almacenar fotos con referencia a devolución

#### RF-DEV-003: Reconciliación de Devolución
- El sistema DEBE permitir completar devolución (reconciliar)
- El sistema DEBE:
  - SI condición = ÍNTEGRO → Incrementar stock
  - SI condición = DAÑADO → Generar reporte, no incrementar
  - SI condición = VENCIDO → Marcar como descarte
- El sistema DEBE registrar movimiento de inventario
- El sistema DEBE marcar devolución como RECONCILIADA

#### RF-DEV-004: Rechazo de Devolución
- El sistema DEBE permitir rechazar devolución si no cumple
- El sistema DEBE mostrar confirmación
- El sistema DEBE registrar motivo de rechazo
- El sistema DEBE notificar al bodeguero
- El sistema DEBE marcar como RECHAZADA

#### RF-DEV-005: Consulta de Devoluciones
- El sistema DEBE listar devoluciones con filtros
- El sistema DEBE mostrar: colaborador, elementos, condición, fecha
- El sistema DEBE mostrar fotos adjuntas
- El sistema DEBE mostrar estado (Registrada, Reconciliada, Rechazada)

---

### RF-MOD-05: Módulo de Actas PDF

#### RF-ACT-001: Generación de Acta
- El sistema DEBE generar acta PDF automáticamente al completar entrega
- El sistema DEBE incluir en acta:
  - Encabezado: Logo, empresa, título "ACTA DE ENTREGA"
  - Número de acta secuencial
  - Fecha y hora
  - Bodega de origen
  - Datos del colaborador (nombre, cédula, cargo, área)
  - Tabla: código elemento, descripción, cantidad, talla
  - Firma digital capturada
  - Código QR para validación
  - Pie: "Recibido conforme por el colaborador"
  - Pie: datos de bodeguero responsable

#### RF-ACT-002: Descarga e Impresión
- El sistema DEBE permitir descargar acta PDF
- El sistema DEBE permitir impresión directa
- El sistema DEBE preservar PDF en servidor para auditoría
- El sistema DEBE nombrar archivo: ACT-2026-00001.pdf

#### RF-ACT-003: Validación por QR
- El sistema DEBE generar código QR en acta
- El sistema DEBE permitir escanear QR para validar acta
- El sistema DEBE mostrar: número acta, colaborador, fecha, estado
- El sistema DEBE validar que QR corresponde a acta en BD

---

### RF-MOD-06: Módulo de Paz y Salvo

#### RF-PYS-001: Generar Paz y Salvo
- El sistema DEBE validar que colaborador no tiene entregas sin devolver
- El sistema DEBE mostrar confirmación: cero adeudos validados
- El sistema DEBE generar certificado PDF
- El sistema DEBE solicitar firma digital del administrador
- El sistema DEBE solicitar firma digital del colaborador

#### RF-PYS-002: Contenido de Paz y Salvo
- El sistema DEBE incluir:
  - Datos del colaborador
  - Listado de entregas histórico
  - Listado de devoluciones histórico
  - Confirmación "Colaborador no adeuda elementos"
  - Firmas digitales
  - Fecha y número de paz y salvo
  - Código QR para validación

#### RF-PYS-003: Marcar Colaborador como Retirado
- Al completar paz y salvo, sistema DEBE:
  - Cambiar estado de colaborador a RETIRADO
  - Bloquear futuras entregas
  - Registrar fecha de retiro
  - Generar evento en auditoría

#### RF-PYS-004: Consulta de Paz y Salvo
- El sistema DEBE permitir listar paz y salvo generados
- El sistema DEBE permitir filtrar por período
- El sistema DEBE permitir buscar por colaborador
- El sistema DEBE mostrar estado (Generado, Firmado, Archivado)
- El sistema DEBE permitir descargar PDF

---

### RF-MOD-07: Módulo de Reportes

#### RF-REP-001: Reporte de Entregas
- El sistema DEBE generar reporte por período (fecha inicio/fin)
- El sistema DEBE mostrar:
  - Total entregas
  - Colaborador, cargo, área
  - Elemento, cantidad, talla
  - Bodega
  - Bodeguero responsable
  - Valor total (sum de valores unitarios)
- El sistema DEBE permitir filtrar por: bodega, colaborador, tipo elemento
- El sistema DEBE exportar a Excel

#### RF-REP-002: Reporte de Devoluciones
- El sistema DEBE generar reporte por período
- El sistema DEBE mostrar:
  - Colaborador, elemento, cantidad, condición
  - Motivo de devolución
  - Fotos adjuntas
  - Estado reconciliación
- El sistema DEBE permitir filtrar por condición (Íntegro, Dañado, Vencido)
- El sistema DEBE exportar a Excel

#### RF-REP-003: Reporte de Stock
- El sistema DEBE mostrar stock actual por bodega
- El sistema DEBE mostrar para cada elemento:
  - Código, nombre, categoría
  - Cantidad disponible
  - Cantidad en tránsito
  - Cantidad retirada
  - Total
  - Stock mínimo
  - Alerta (si bajo)
- El sistema DEBE permitir filtrar por bodega
- El sistema DEBE permitir exportar a Excel

#### RF-REP-004: Dashboard con KPIs
- El sistema DEBE mostrar:
  - Total entregas del mes
  - Total devoluciones del mes
  - Elementos con stock crítico
  - Colaboradores sin paz y salvo
  - Devoluciones pendientes de reconciliación
  - Entregas del día (últimas)
- El sistema DEBE actualizar en tiempo real

#### RF-REP-005: Exportación a Excel
- El sistema DEBE permitir exportar cualquier reporte a Excel
- El sistema DEBE preservar formato
- El sistema DEBE incluir nombre reporte, período, fecha generación

---

### RF-MOD-08: Módulo de Seguridad

#### RF-SEC-001: Autenticación
- El sistema DEBE proporcionar login con email y contraseña
- El sistema DEBE validar credenciales contra BD
- El sistema DEBE generar JWT con tiempo de expiraci (15 min)
- El sistema DEBE generar refresh token (7 días)
- El sistema DEBE invalidar token al cerrar sesión
- El sistema DEBE registrar intento de login (exitoso/fallido)

#### RF-SEC-002: Roles y Permisos
- El sistema DEBE soportar 4 roles:
  - Admin: Acceso total
  - Bodeguero: Entregas, devoluciones, inventario
  - Supervisor: Reportes, validaciones
  - Viewer: Solo consulta de datos
- El sistema DEBE validar permisos ANTES de cada acción
- El sistema DEBE mostrar 401 si acceso no permitido

#### RF-SEC-003: Gestión de Usuarios
- El sistema DEBE permitir admin crear usuarios
- El sistema DEBE permitir cambiar contraseña
- El sistema DEBE permitir reset de contraseña
- El sistema DEBE permitir suspender usuario
- El sistema DEBE permitir reactivar usuario
- El sistema DEBE forzar cambio de contraseña si reset

---

### RF-MOD-09: Módulo de Auditoría

#### RF-AUD-001: Registro de Eventos
- El sistema DEBE registrar:
  - Toda creación/modificación de datos
  - Toda acción de negocio (entrega, devolución)
  - Todos los logins
  - Cambios de estado
  - Intentos fallidos de acceso
- El sistema DEBE capturar: usuario, acción, tabla/entidad, cambios, timestamp
- El sistema DEBE ser append-only (nunca borrar)

#### RF-AUD-002: Consulta de Auditoría
- El sistema DEBE permitir generar reporte de auditoría
- El sistema DEBE permitir filtrar por período, usuario, tipo evento
- El sistema DEBE mostrar cambios en detalle
- El sistema DEBE exportar a Excel

---

### RF-MOD-10: Módulo de Configuración

#### RF-CFG-001: Configuración del Sistema
- El sistema DEBE permitir admin configurar:
  - Stock mínimo por elemento
  - Vida útil de EPP
  - Tallas disponibles
  - Categorías de elementos
  - Bodegas
  - Roles y permisos
  - Parámetros de notificación

---

## ✅ Matriz de Cobertura Funcional

| Módulo | # RF | MVP v1 | MVP v2 | Post-MVP |
|---|---|---|---|---|
| Colaboradores | 4 | ✅ | ✅ | ✅ |
| Inventario | 5 | ✅ | ✅ | ✅ |
| Entregas | 6 | ✅ | ✅ | ✅ |
| Devoluciones | 5 | ✅ | ✅ | ✅ |
| Actas PDF | 3 | ❌ | ✅ | ✅ |
| Paz y Salvo | 4 | ❌ | ✅ | ✅ |
| Reportes | 5 | 🟡 | ✅ | ✅ |
| Seguridad | 3 | ✅ | ✅ | ✅ |
| Auditoría | 2 | 🟡 | ✅ | ✅ |
| Configuración | 1 | 🟡 | ✅ | ✅ |
| **Total** | **38** | **✅ 8** | **✅ 10** | **✅ 10** |

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0  
**Estado:** 🟡 En Revisión
