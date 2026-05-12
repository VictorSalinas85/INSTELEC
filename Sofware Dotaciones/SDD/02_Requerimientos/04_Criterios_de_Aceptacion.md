# Criterios de Aceptación: INSTELEC Dotación & EPP

## 🎯 Propósito

Define criterios de aceptación detallados y verificables para features críticas.

---

## ✅ Criterios de Aceptación - Flujo de Entrega

### CA-ENT-Flujo-001: Crear entrega válida

**Given (Dado que)** bodeguero está autenticado y en página "Nueva Entrega"

**When (Cuando):**
1. Selecciona colaborador activo "Juan Pérez"
2. Agrega elemento "Camiseta Azul" (código: CAM-001) talla M, cantidad 1
3. Sistema valida stock: disponible 50 unidades
4. Bodeguero captura firma digital
5. Hace clic en "Completar Entrega"

**Then (Entonces):**
- ✅ Sistema genera número de acta: ACT-2026-00001
- ✅ Stock de "Camiseta Azul" en bodega central: 50 → 49
- ✅ Tabla "movimientos_inventario" registra: tipo SALIDA_ENTREGA, cantidad 1
- ✅ Acta PDF se genera con: colaborador, elemento, firma, QR
- ✅ Tabla "entregas" tiene estado COMPLETADA
- ✅ Usuario ve mensaje "Entrega completada exitosamente"
- ✅ Puede descargar/imprimir acta

**AND (Y):**
- Auditoría registra: usuario, hora, colaborador entregado

---

### CA-ENT-Flujo-002: Rechazar entrega por stock insuficiente

**Given** bodeguero intenta entregar "Guantes" (stock actual: 2, requeridos: 5)

**When** intenta agregar elemento a entrega

**Then:**
- ✅ Sistema valida stock en BD
- ✅ Muestra error: "Stock insuficiente. Disponible: 2, solicitado: 5"
- ✅ NO permite completar entrega
- ✅ Entrada no se registra

---

### CA-ENT-Firma-001: Validar firma digital

**Given** bodeguero está en paso 3 (Capturar Firma)

**When:**
1. NO dibuja nada y hace clic "Siguiente"
2. O: Dibuja firma y hace clic "Siguiente"

**Then:**
- ✅ Caso 1: Botón "Siguiente" está deshabilitado o muestra error
- ✅ Caso 2: Firma se almacena como imagen PNG
- ✅ Firma se anexa a acta PDF
- ✅ Timestamp: 2026-04-27 14:35:42

---

## ✅ Criterios de Aceptación - Devolución

### CA-DEV-Reconciliar-001: Devolver elemento íntegro

**Given** bodeguero registra devolución de "Camiseta Azul" entregada a Juan

**When:**
1. Selecciona condición: "Íntegro"
2. NO requiere foto
3. Hace clic "Reconciliar"

**Then:**
- ✅ Stock bodega: 49 → 50
- ✅ Movimiento registrado: tipo ENTRADA_DEVOLUCIÓN
- ✅ Devolución estado: RECONCILIADA
- ✅ Auditoría registra evento

---

### CA-DEV-Dañado-001: Devolver elemento dañado con foto

**Given** elemento se devuelve en condición DAÑADO

**When:**
1. Bodeguero selecciona "Dañado"
2. Sistema requiere foto
3. Bodeguero adjunta foto (imagen válida)
4. Hace clic "Reconciliar"

**Then:**
- ✅ Stock NO se incrementa
- ✅ Foto se almacena con timestamp
- ✅ Se genera reporte de elemento dañado
- ✅ Supervisor recibe notificación
- ✅ Devolución estado: RECONCILIADA

---

## ✅ Criterios de Aceptación - Paz y Salvo

### CA-PYS-GenerarOK-001: Generar paz y salvo válido

**Given** colaborador "Carlos" se retira y:
- Recibió: 2 camisetas, 1 chaleco
- Devolvió: 2 camisetas, 1 chaleco
- Adeudos: 0

**When** admin genera paz y salvo

**Then:**
- ✅ Sistema valida: Entregas - Devoluciones = 0
- ✅ Documento se genera
- ✅ Admin firma digitalmente
- ✅ Colaborador firma digitalmente
- ✅ Colaborador pasa a estado RETIRADO
- ✅ Sistema NO permite nuevas entregas a colaborador
- ✅ PDF paz y salvo descargable

---

### CA-PYS-Bloquear-001: Bloquear paz y salvo si hay adeudos

**Given** colaborador tiene 1 chaleco sin devolver

**When** admin intenta generar paz y salvo

**Then:**
- ✅ Sistema muestra error: "Colaborador adeuda: Chaleco (1)"
- ✅ NO genera documento
- ✅ Muestra lista de adeudos con detalles

---

## ✅ Criterios de Aceptación - Reportes

### CA-REP-Excel-001: Exportar reporte a Excel

**Given** supervisor genera reporte de entregas (Feb 2026)

**When** hace clic "Exportar a Excel"

**Then:**
- ✅ Descarga archivo: Entregas_Feb2026.xlsx
- ✅ Contiene columnas: Fecha, Colaborador, Cargo, Elemento, Cantidad, Bodega
- ✅ Datos coinciden con tabla mostrada
- ✅ Formato: encabezados en negrita, bordes, alineación
- ✅ Se puede abrir en Excel sin errores

---

### CA-REP-Stock-001: Reporte de stock crítico

**Given** sistema genera reporte de stock

**When** elemento tiene disponible: 5, mínimo: 10

**Then:**
- ✅ Aparece en reporte con alerta (color rojo)
- ✅ Muestra: Código, Nombre, Stock actual, Stock mínimo
- ✅ Calcula diferencia: -5 (bajo mínimo)

---

## ✅ Criterios de Aceptación - Seguridad

### CA-SEC-Auth-001: Login válido

**Given** usuario intenta login

**When:**
- Email: bodeguero@instelec.com
- Password: Segura@123

**Then:**
- ✅ Sistema valida credenciales
- ✅ Genera JWT con exp: 15 min
- ✅ Genera refresh token con exp: 7 días
- ✅ User redirigido a dashboard
- ✅ JWT se envía en Authorization header

---

### CA-SEC-Auth-002: Bloquear tras 3 intentos fallidos

**Given** usuario intenta login 3 veces con password incorrecto

**Then:**
- ✅ Intento 1 (fallo): Muestra error
- ✅ Intento 2 (fallo): Muestra error
- ✅ Intento 3 (fallo): Muestra error
- ✅ Intento 4: "Cuenta bloqueada 30 minutos"
- ✅ Email notificación al usuario

---

### CA-SEC-Permisos-001: Validar rol bodeguero

**Given** usuario con rol "Bodeguero" intenta acceder a "Crear Usuario"

**When** hace clic en administración

**Then:**
- ✅ Opción NO aparece en menú
- ✅ Si intenta acceder directamente vía URL
- ✅ Sistema responde: 403 Forbidden

---

## ✅ Criterios de Aceptación - Auditoría

### CA-AUD-Log-001: Registrar entrega completada

**Given** se completa una entrega

**When** transacción se finaliza

**Then:**
- ✅ Tabla "auditoria_eventos" registra:
  - evento_tipo: "ENTREGA_COMPLETADA"
  - usuario_id: ID del bodeguero
  - entidad: "entregas"
  - entidad_id: ID de entrega
  - cambios_json: {colaborador: "Juan", elementos: [...]}
  - timestamp: 2026-04-27 14:35:42
  - ip_address: 192.168.1.100
- ✅ Registro es READ-ONLY (no puede modificarse)

---

## 📊 Matriz de Cobertura

| Funcionalidad | # CA | MVP v1 | MVP v2 |
|---|---|---|---|
| Entregas | 3 | ✅ | ✅ |
| Devoluciones | 2 | ✅ | ✅ |
| Paz y Salvo | 2 | ❌ | ✅ |
| Reportes | 2 | 🟡 | ✅ |
| Seguridad | 3 | ✅ | ✅ |
| Auditoría | 1 | 🟡 | ✅ |
| **Total** | **13** | - | - |

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0  
**Estado:** 🟡 En Revisión
