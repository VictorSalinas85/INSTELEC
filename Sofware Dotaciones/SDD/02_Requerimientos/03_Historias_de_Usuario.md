# Historias de Usuario: INSTELEC Dotación & EPP

## 🎯 Propósito

Define el trabajo desde la perspectiva del usuario usando formato estándar de historias de usuario.

---

## 👥 Personajes (Personas)

### 1. Juan - Bodeguero Operativo
- Edad: 35 años
- Experiencia: 5 años como bodeguero
- Objetivo: Entregar dotación rápido, sin errores
- Frustraciones: Procesos lentos, documentación manual
- Tecnología: Básica, prefiere interface simple

### 2. María - Supervisora de Entregas
- Edad: 42 años
- Experiencia: 8 años en supervisión
- Objetivo: Validar calidad, generar reportes
- Frustraciones: No ve datos consolidados
- Tecnología: Media, usa Excel diariamente

### 3. Carlos - Administrador del Sistema
- Edad: 28 años
- Experiencia: 3 años en admin IT
- Objetivo: Sistema confiable, seguro, mantenible
- Frustraciones: Cambios constantes, requests sin especificación
- Tecnología: Alta, full-stack

### 4. Ana - Empleada Operativa
- Edad: 32 años
- Experiencia: 4 años en obra
- Objetivo: Recibir elementos rápido, sin papeleos
- Frustraciones: Procesos lentos, colas
- Tecnología: Básica, usa smartphone

---

## 📖 Historias de Usuario por Módulo

### US-COL-001: Como bodeguero, quiero crear un colaborador nuevo

**Descripción:**
Como bodeguero, quiero poder registrar un nuevo empleado en el sistema para que empiece a recibir entregas.

**Criterios de Aceptación:**
- Dado que accedo a módulo Colaboradores
- Cuando hago clic en "Nuevo Colaborador"
- Entonces veo formulario con campos obligatorios

- Dado que lleno formulario con datos válidos
- Cuando hago clic en "Guardar"
- Entonces colaborador se crea y veo confirmación

- Dado que intento crear colaborador con cédula duplicada
- Cuando hago clic en "Guardar"
- Entonces veo error "Cédula ya existe"

**Notas:**
- Validar email único
- Validar formato email
- Requerir talla si cargo necesita dotación

---

### US-ENT-001: Como bodeguero, quiero hacer una entrega step-by-step

**Descripción:**
Como bodeguero, quiero un wizard que me guíe paso a paso en la entrega para no olvidar nada.

**Criterios de Aceptación:**
1. Paso 1: Seleccionar colaborador
   - Dado que estoy en entregas
   - Cuando hago clic en "Nueva Entrega"
   - Entonces veo campo de búsqueda de colaborador
   
   - Dado que escribo nombre/cédula
   - Cuando el sistema busca
   - Entonces veo lista de coincidencias
   
   - Dado que selecciono colaborador
   - Cuando avanzo al paso 2
   - Entonces veo su info (nombre, cargo, talla)

2. Paso 2: Agregar elementos
   - Dado que estoy en paso 2
   - Cuando hago clic en "Agregar Elemento"
   - Entonces veo modal de búsqueda de elementos
   
   - Dado que selecciono elemento
   - Cuando el sistema valida stock
   - Entonces SI hay stock → permite agregar
   
   - Dado que SI no hay stock suficiente
   - Entonces veo error "Stock insuficiente"
   
   - Dado que agrego elemento
   - Cuando selecciono talla
   - Entonces puedo especificar S, M, L, XL, XXL

3. Paso 3: Capturar firma
   - Dado que estoy en paso 3
   - Cuando veo canvas para firma
   - Entonces puedo dibujar/firmar
   
   - Dado que termino de firmar
   - Cuando hago clic en "Limpiar"
   - Entonces se borra y puedo reintentar
   
   - Dado que veo botón "Siguiente"
   - Cuando NO hay firma
   - Entonces el botón está deshabilitado

4. Paso 4: Confirmar
   - Dado que estoy en paso 4
   - Cuando veo resumen de entrega
   - Entonces veo: colaborador, elementos, cantidad
   
   - Dado que hago clic en "Completar Entrega"
   - Cuando el sistema procesa
   - Entonces veo: acta PDF generada, número de acta

**Notas:**
- Transacción atómica
- Crear entrega, decrementar stock, generar acta en mismo request
- Si algo falla, rollback completo

---

### US-DEV-001: Como bodeguero, quiero registrar una devolución

**Descripción:**
Como bodeguero, quiero registrar cuando un empleado devuelve elementos.

**Criterios de Aceptación:**
- Dado que accedo a "Devoluciones"
- Cuando hago clic en "Nueva Devolución"
- Entonces busco por cédula del colaborador

- Dado que selecciono colaborador
- Cuando el sistema carga sus entregas
- Entonces veo listado de entregas pendientes

- Dado que selecciono una entrega
- Cuando cargo elementos devueltos
- Entonces puedo seleccionar qué elementos devuelve

- Dado que selecciono un elemento
- Cuando debo indicar condición
- Entonces veo radio buttons: Íntegro, Dañado, Vencido

- Dado que selecciono "Dañado"
- Cuando intento guardar
- Entonces el sistema requiere foto

- Dado que adjunto foto
- Cuando hago clic en "Guardar Devolución"
- Entonces veo confirmación

---

### US-PYS-001: Como admin, quiero generar paz y salvo

**Descripción:**
Como administrador, quiero generar certificado de paz y salvo para empleado que se retira.

**Criterios de Aceptación:**
- Dado que accedo a "Paz y Salvo"
- Cuando busco colaborador a retirar
- Entonces veo opción "Generar Paz y Salvo"

- Dado que hago clic en generar
- Cuando el sistema valida
- Entonces SI no hay adeudos → genera documento
  SI hay adeudos → muestra error con detalles

- Dado que documento se genera
- Cuando veo modal de firma
- Entonces puedo firmar como administrador

- Dado que administrador firma
- Cuando el sistema solicita firma del empleado
- Entonces aparece canvas para que empleado firme

- Dado que ambos firman
- Cuando hago clic en "Finalizar"
- Entonces: colaborador se marca RETIRADO, PDF se guarda

---

### US-REP-001: Como supervisor, quiero ver reportes de entregas

**Descripción:**
Como supervisor, quiero ver reportes consolidados de entregas en un período.

**Criterios de Aceptación:**
- Dado que accedo a "Reportes"
- Cuando selecciono "Reporte de Entregas"
- Entonces veo selector de período (fecha inicio/fin)

- Dado que selecciono período
- Cuando hago clic en "Generar"
- Entonces veo tabla con: colaborador, cargo, elemento, cantidad, bodega, fecha

- Dado que veo tabla
- Cuando hago clic en "Exportar a Excel"
- Entonces descargo archivo .xlsx formateado

- Dado que quiero filtrar
- Cuando hago clic en "Filtros"
- Entonces veo: Bodega, Elemento, Colaborador
  Puedo seleccionar múltiples

---

### US-DAS-001: Como bodeguero, quiero ver dashboard al abrir sistema

**Descripción:**
Como bodeguero, quiero ver un dashboard con KPIs importantes para saber cómo va el día.

**Criterios de Aceptación:**
- Dado que abro el sistema
- Cuando cargo home
- Entonces veo dashboard con:
  - Total entregas del mes
  - Total devoluciones del mes
  - Elementos con stock crítico
  - Entregas pendientes de firma (si aplica)
  - Últimas 5 entregas (tabla)

- Dado que veo elemento con stock crítico
- Cuando paso mouse sobre
- Entonces veo tooltip: "Stock bajo: 5 unidades, mínimo: 10"

- Dado que hago clic en elemento
- Cuando el sistema navega
- Entonces veo detalle de inventario de ese elemento

---

### US-SEG-001: Como admin, quiero crear usuarios del sistema

**Descripción:**
Como admin, quiero crear cuentas de usuario con diferentes roles.

**Criterios de Aceptación:**
- Dado que accedo a "Administración > Usuarios"
- Cuando hago clic en "Nuevo Usuario"
- Entonces veo formulario con campos: Email, Nombre, Rol

- Dado que ingreso email
- Cuando el sistema valida
- Entonces si email existe → error "Email ya existe"

- Dado que selecciono rol
- Cuando veo opciones: Admin, Bodeguero, Supervisor, Viewer
- Entonces puedo seleccionar uno

- Dado que hago clic en "Crear"
- Cuando el sistema crea usuario
- Entonces veo confirmación y opción de enviar invitación

- Dado que hago clic en "Enviar Invitación"
- Cuando usuario recibe email
- Entonces email contiene link para set contraseña

---

## 📊 Matriz de Historias x Rol

| Historia | Bodeguero | Supervisor | Admin | Empleado |
|---|---|---|---|---|
| US-COL-001 | ✅ | - | ✅ | - |
| US-ENT-001 | ✅ | - | ✅ | - |
| US-DEV-001 | ✅ | - | ✅ | - |
| US-PYS-001 | - | - | ✅ | - |
| US-REP-001 | 🟡 | ✅ | ✅ | - |
| US-DAS-001 | ✅ | ✅ | ✅ | - |
| US-SEG-001 | - | - | ✅ | - |

Total Historias: 7 (más por crear en futuro)

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0  
**Estado:** 🟡 En Revisión
