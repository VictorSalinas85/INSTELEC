# UI/UX: Pantalla de Configuración de Conexiones SIESA

## 🎯 Propósito

Diseñar la interfaz de usuario para gestión administrativa de conexiones a SIESA, permitiendo crear, editar, probar, activar/desactivar y auditar conexiones con énfasis en seguridad y usabilidad.

---

# 📍 NAVEGACIÓN

**Ruta:** `Configuración > Conexiones SIESA`

**Camino de Acceso en la App:**
```
Dashboard 
  → Menu lateral "Administración"
    → "Configuración"
      → "Integraciones SIESA"
        → "Conexiones SIESA"
```

**URL:** `/admin/configuracion/conexiones-siesa`

**Permisos Requeridos:** `ADMIN`, `GESTOR_INTEGRACIONES`

---

# 🎨 LAYOUT GENERAL

```
┌─ ENCABEZADO ─────────────────────────────────────────────────────────┐
│ Configuración de Conexiones SIESA                 [⟳ Refrescar]       │
│ Gestiona conexiones a SIESA Enterprise y Nómina Web                   │
└───────────────────────────────────────────────────────────────────────┘

┌─ BARRA DE HERRAMIENTAS ───────────────────────────────────────────────┐
│ [+ Nueva Conexión] [🔍 Buscar...] [Filtrar: Todos ▼]                  │
└───────────────────────────────────────────────────────────────────────┘

┌─ TABLA DE CONEXIONES ─────────────────────────────────────────────────┐
│ Nombre           │ Tipo        │ Ambiente │ Estado  │ Última Conexión │
│─────────────────────────────────────────────────────────────────────── │
│ ✓ SIESA Enterprise PROD │ Enterprise  │ PROD     │ ACTIVA  │ Hace 2 horas  │
│   [Editar] [Probar] [Ver Historial] [Desactivar]                      │
│                                                                         │
│ ⊘ SIESA Enterprise TEST │ Enterprise  │ TEST     │ Inactiva│ Hace 5 días   │
│   [Editar] [Probar] [Ver Historial] [Activar]                         │
│                                                                         │
│ ✓ SIESA Nómina Web PROD │ Nómina Web  │ PROD     │ ACTIVA  │ Hace 1 hora   │
│   [Editar] [Probar] [Ver Historial] [Desactivar]                      │
└───────────────────────────────────────────────────────────────────────┘
```

---

# 🪟 PANTALLA 1: LISTA DE CONEXIONES

## Layout Detallado

### Sección: Tabla Principal

```
Columnas visibles:
┌────┬───────────────────────────────┬──────────────┬──────────┬────────────────┐
│ ✓  │ Nombre Conexión               │ Tipo         │ Ambiente │ Estado         │
├────┼───────────────────────────────┼──────────────┼──────────┼────────────────┤
│    │                               │              │          │                │
└────┴───────────────────────────────┴──────────────┴──────────┴────────────────┘

Más columnas (scroll horizontal):
┌─────────────────┬────────────────────┬──────────────────────────────┐
│ Última Conexión │ Último Resultado   │ Acciones                     │
├─────────────────┼────────────────────┼──────────────────────────────┤
│ 2026-04-28 14:30│ ÉXITO (5.2s)       │ [Editar] [Probar] [+]       │
└─────────────────┴────────────────────┴──────────────────────────────┘
```

### Estados Visuales de Conexión

```
Estado: ACTIVO
└─ Icono: ✓ (checkmark verde)
   Color: Verde (#22c55e)
   Badge: "ACTIVA"

Estado: INACTIVO
└─ Icono: ⊘ (X gris)
   Color: Gris (#6b7280)
   Badge: "Inactiva"

Estado: PRUEBA_PENDIENTE
└─ Icono: ⏳ (reloj)
   Color: Amarillo (#eab308)
   Badge: "Pendiente prueba"

Estado: ERROR
└─ Icono: ✗ (X rojo)
   Color: Rojo (#ef4444)
   Badge: "Error"
```

### Row Actions (Acciones por Fila)

```
Si estado = ACTIVO:
├─ [Editar]          → Abre formulario para editar URL, ambiente, etc.
├─ [Probar]          → Test de conexión (mostrar resultado en modal)
├─ [Ver Historial]   → Modal con logs de auditoría
└─ [Desactivar]      → Cambia a INACTIVO (confirmar si hay dependencias)

Si estado = INACTIVO:
├─ [Editar]          → Editar configuración
├─ [Probar]          → Test de conexión
├─ [Ver Historial]   → Logs
└─ [Activar]         → Cambiar a ACTIVO (si prueba anterior fue OK)

Si estado = ERROR:
├─ [Editar]          → Revisar configuración
├─ [Probar]          → Reintentar (con detalle de error)
├─ [Ver Historial]   → Logs para diagnosis
└─ [Reintentar]      → Si es reintentable automáticamente

Si estado = PRUEBA_PENDIENTE:
├─ [Probar]          → Completar la prueba
└─ [Editar]          → Modificar antes de probar
```

### Botón "Nueva Conexión"

```
[+ Nueva Conexión]
└─ Click → Abre modal "Crear Nueva Conexión"
           (con selector de tipo: NOMINA_WEB o ENTERPRISE)
```

---

# 🪟 PANTALLA 2: CREAR NUEVA CONEXIÓN (MODAL/FORM)

## Paso 1: Seleccionar Tipo de Conexión

```
┌─ CREAR NUEVA CONEXIÓN ────────────────────────────────────┐
│                                                              │
│ Paso 1 de 3: Seleccionar tipo de conexión                  │
│                                                              │
│ ¿Qué tipo de conexión deseas crear?                        │
│                                                              │
│ ┌─────────────────────────┐  ┌─────────────────────────┐   │
│ │ 📋 SIESA Nómina Web    │  │ 📊 SIESA Enterprise    │   │
│ │                         │  │                         │   │
│ │ Para cargar personal,  │  │ Para inventario,       │   │
│ │ contratos, cargos,     │  │ centros de costo,      │   │
│ │ centros de costo...    │  │ proyectos, salidas...  │   │
│ │                         │  │                         │   │
│ │     [Seleccionar]       │  │     [Seleccionar]       │   │
│ └─────────────────────────┘  └─────────────────────────┘   │
│                                                              │
│                              [Cancelar]                     │
└──────────────────────────────────────────────────────────────┘
```

---

## Paso 2: Formulario para SIESA Nómina Web

```
┌─ CREAR CONEXIÓN: SIESA NÓMINA WEB ────────────────────────┐
│                                                              │
│ Paso 2 de 3: Configurar conexión                           │
│                                                              │
│ INFORMACIÓN GENERAL                                         │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Nombre de la conexión * │ [SIESA Nómina Web PROD ____] │ │
│ │ (descriptivo, ej: "SIESA Nómina Web PROD")             │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
│ DATOS DE CONEXIÓN                                           │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ URL de Nómina Web *     │ [https://siesa.com.co/nomina] │ │
│ │                                                          │ │
│ │ Conexión BD SIESA *     │ [Instelec_Nomina_________] │ │
│ │ (Conexión en SIESA, ej: "Instelec_Nomina")            │ │
│ │                                                          │ │
│ │ Ambiente *              │ [PROD ▼]                    │ │
│ │                         ├─ DEV                         │ │
│ │                         ├─ TEST                        │ │
│ │                         ├─ STAGING                     │ │
│ │                         └─ PROD                        │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
│ CREDENCIALES INICIALES                                      │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Usuario *               │ [siesa_tecnico_nomina_______] │ │
│ │ ⓘ Usuario técnico autorizado en SIESA                  │ │
│ │                                                          │ │
│ │ Contraseña *            │ [••••••••••••••••••••••] 👁️ │ │
│ │                         │ (nueva contraseña)           │ │
│ │                                                          │ │
│ │ Confirmar Contraseña *  │ [••••••••••••••••••••••] 👁️ │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
│ DESCRIPCIÓN DE USO                                          │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ [Cargar personal activo, contratos, cargos, centros..] │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
│ ⚠️ IMPORTANTE: La contraseña será cifrada antes de guardarse │
│    No la olvides. Si cambias de opinión, puedes cambiarla   │
│    después desde la pantalla de edición.                    │
│                                                              │
│ [Cancelar]                                  [Siguiente →]   │
└──────────────────────────────────────────────────────────────┘
```

---

## Paso 2 Alternativo: Formulario para SIESA Enterprise

```
┌─ CREAR CONEXIÓN: SIESA ENTERPRISE ────────────────────────┐
│                                                              │
│ Paso 2 de 3: Configurar conexión                           │
│                                                              │
│ INFORMACIÓN GENERAL                                         │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Nombre de la conexión * │ [SIESA Enterprise PROD____] │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
│ DATOS DE CONEXIÓN ENTERPRISE                                │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ URL de Logon *          │ [https://siesa.com.co/login] │ │
│ │                                                          │ │
│ │ Modo de Acceso *        │ [HTTPS ▼]                   │ │
│ │                         ├─ HTTP                        │ │
│ │                         ├─ HTTPS                       │ │
│ │                         └─ VPN                         │ │
│ │                                                          │ │
│ │ Aplicación Remota *     │ [Instelec_Real____________] │ │
│ │ (ej: Instelec_Real, Instelec_Inventory)               │ │
│ │                                                          │ │
│ │ Empresa (código)        │ [110 ________________]        │ │
│ │ (ej: 110, 120, etc.)                                   │ │
│ │                                                          │ │
│ │ Ambiente *              │ [PROD ▼]                    │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
│ CREDENCIALES - Portal SIESA                                 │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Usuario Portal (opcional)  │ [siesa_usuario_portal___]  │ │
│ │                                                          │ │
│ │ Contraseña Portal (opcional) │ [•••••••••••] 👁️         │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
│ CREDENCIALES - Seguridad Interna SIESA                      │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Usuario Seguridad Interna * │ [tecnico_seguridad____] │ │
│ │                                                          │ │
│ │ Contraseña Seguridad *      │ [••••••••••••••••••] 👁️ │ │
│ │                                                          │ │
│ │ Confirmar Contraseña *      │ [••••••••••••••••••] 👁️ │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
│ DESCRIPCIÓN DE USO                                          │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ [Sincronizar inventario, registrar salidas SDI...]    │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
│ ⚠️ IMPORTANTE: Las contraseñas serán cifradas antes de      │
│    guardarse. No aparecerán en la pantalla de edición.     │
│    Se recomienda usar usuarios técnicos con permisos       │
│    mínimos (solo lectura si es posible).                   │
│                                                              │
│ [Cancelar]                                  [Siguiente →]   │
└──────────────────────────────────────────────────────────────┘
```

---

## Paso 3: Prueba de Conexión (Modal)

```
┌─ PROBAR CONEXIÓN ────────────────────────────────────────┐
│                                                            │
│ Paso 3 de 3: Verificar conexión                          │
│                                                            │
│ Se va a probar la conexión a SIESA con los datos que     │
│ ingresaste. Esta prueba:                                  │
│                                                            │
│ ✓ Valida que la URL sea accesible                        │
│ ✓ Valida que las credenciales sean correctas             │
│ ✓ Verifica que tenga los permisos necesarios             │
│ ✓ NO guarda datos ni realiza cambios                     │
│                                                            │
│ [🔄 Probando...]                                         │
│ (Spinner 3-10s)                                          │
│                                                            │
│ ══════════════════════════════════════════════════════════ │
│                                                            │
│ Resultado: ✓ CONEXIÓN EXITOSA                            │
│                                                            │
│ ✓ Autenticación: OK (usuario "siesa_tecnico" verificado) │
│ ✓ Permisos: OK (acceso a "Instelec_Real")                │
│ ✓ Latencia: 2.3 segundos                                 │
│ ✓ Versión SIESA: Enterprise 9.3.1                        │
│                                                            │
│ [← Atrás]  [Guardar Conexión →]                          │
│                                                            │
│ (Si falla:)                                              │
│ Resultado: ✗ CONEXIÓN FALLIDA                            │
│                                                            │
│ ✗ Autenticación: FALLO                                   │
│   Detalles: Credenciales inválidas. Verifica usuario y   │
│   contraseña. La contraseña se envía cifrada a SIESA.    │
│                                                            │
│ Sugerencias:                                              │
│ • Verifica que el usuario esté activo en SIESA           │
│ • Verifica que la contraseña sea correcta                │
│ • Intenta desde otra red si hay restricción de IP        │
│ • Contacta al soporte de SIESA si persiste              │
│                                                            │
│ [← Atrás]  [Reintentar]  [Guardar de todos modos]       │
└────────────────────────────────────────────────────────────┘
```

---

# 🪟 PANTALLA 3: EDITAR CONEXIÓN

```
┌─ EDITAR CONEXIÓN ─────────────────────────────────────────┐
│                                                              │
│ SIESA Enterprise PROD                                       │
│                                                              │
│ INFORMACIÓN GENERAL                                         │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Nombre de la conexión * │ [SIESA Enterprise PROD____] │ │
│ │                                                          │ │
│ │ Tipo de conexión        │ Enterprise (solo lectura)    │ │
│ │ Creada por              │ admin@instelec.com           │ │
│ │ Creada el               │ 2026-04-15 09:30:00          │ │
│ │ Última actualización    │ 2026-04-28 11:45:00 (Admin)  │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
│ DATOS DE CONEXIÓN                                           │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ URL de Logon *          │ [https://siesa.com.co/login] │ │
│ │ Aplicación Remota *     │ [Instelec_Real____________] │ │
│ │ Ambiente *              │ [PROD ▼]                    │ │
│ │ Empresa                 │ [110 ________________]        │ │
│ │ Estado                  │ ACTIVO  (badge verde)        │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
│ CREDENCIALES - Seguridad Interna                            │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Usuario Seguridad Interna * │ [tecnico_seguridad____] │ │
│ │                                                          │ │
│ │ Contraseña Seguridad Interna                           │ │
│ │ [Campo contraseña VACÍO - nunca muestra anterior]     │ │
│ │ ⚠️ Si deseas cambiar la contraseña, ingresa la nueva  │ │
│ │    Dejar vacío mantiene la contraseña actual.         │ │
│ │ [••••••••••••••••••••••] 👁️                            │ │
│ │                                                          │ │
│ │ Confirmar Contraseña (si cambias)                     │ │
│ │ [••••••••••••••••••••••] 👁️                            │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
│ DESCRIPCIÓN DE USO                                          │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ [Sincronizar inventario, registrar salidas SDI, ...]  │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
│ ÚLTIMA CONEXIÓN                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Última conexión exitosa │ 2026-04-28 14:30:00          │ │
│ │ Último resultado        │ ÉXITO (5.2 segundos)         │ │
│ │ Conexiones exitosas     │ 247 intentos / 249 totales   │ │
│ │ Tasa de éxito           │ 99.2%                        │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
│ [Cancelar] [Probar Conexión] [Guardar Cambios]            │
└──────────────────────────────────────────────────────────────┘
```

---

# 🪟 PANTALLA 4: VER HISTORIAL / AUDITORÍA

```
┌─ HISTORIAL: SIESA Enterprise PROD ────────────────────────┐
│                                                              │
│ [Filtrar por acción ▼] [Desde: 2026-04-15] [Hasta: 2026-04-28] │
│ [Filtrar por resultado ▼] [Buscar...]                        │
│                                                              │
│ HISTÓRICO DE EVENTOS                                        │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Fecha/Hora             │ Acción      │ Usuario   │ Res.   │ │
│ ├──────────────────────────────────────────────────────────┤ │
│ │ 2026-04-28 14:30:12    │ TEST        │ admin     │ ÉXITO  │ │
│ │                        │ [Ver detalles]                   │ │
│ │                                                           │ │
│ │ 2026-04-28 10:45:33    │ UPDATE      │ admin     │ ÉXITO  │ │
│ │                        │ URL actualizada                  │ │
│ │                        │ [Ver detalles]                   │ │
│ │                                                           │ │
│ │ 2026-04-27 09:15:44    │ TEST        │ admin     │ FALLO  │ │
│ │                        │ Timeout: Conexión tardó > 30s   │ │
│ │                        │ [Ver detalles]                   │ │
│ │                                                           │ │
│ │ 2026-04-20 16:20:00    │ ACTIVATE    │ admin     │ ÉXITO  │ │
│ │                        │ Desactivó: SIESA Enterprise TEST │ │
│ │                        │ [Ver detalles]                   │ │
│ │                                                           │ │
│ │ 2026-04-15 09:30:15    │ CREATE      │ admin     │ ÉXITO  │ │
│ │                        │ Nueva conexión creada            │ │
│ │                        │ [Ver detalles]                   │ │
│ └──────────────────────────────────────────────────────────┘ │
│                                                              │
│ [Mostrar más eventos]                                       │
│ [Descargar CSV] [Exportar PDF]                             │
└──────────────────────────────────────────────────────────────┘

MODAL: Detalles de Evento
┌─ DETALLES: TEST CONEXIÓN ────────────────────────────────┐
│                                                            │
│ Acción: TEST (Prueba de Conexión)                        │
│ Usuario: admin@instelec.com                              │
│ Fecha/Hora: 2026-04-28 14:30:12                          │
│ IP Origen: 192.168.1.100                                │
│ Session ID: abc123def456...                             │
│                                                            │
│ Resultado: ✓ ÉXITO                                       │
│                                                            │
│ Detalles:                                                 │
│ • Autenticación: OK                                      │
│ • Permisos: OK                                           │
│ • Latencia: 2.3s                                         │
│ • Versión SIESA: 9.3.1                                  │
│                                                            │
│ [Cerrar]                                                  │
└────────────────────────────────────────────────────────────┘
```

---

# 🎛️ BARRA DE ESTADO (Footer Global)

```
┌─────────────────────────────────────────────────────────────────┐
│ Estado de Conexiones SIESA                                      │
│ ✓ Enterprise PROD: Activa, hace 2h  │  ✓ Nómina Web PROD: OK    │
│ ⊘ Enterprise TEST: Inactiva, sin usar │ ⊘ Nómina Web TEST: OK  │
│                                                                  │
│ [Últimas pruebas] [Estadísticas] [Alertas]                     │
└─────────────────────────────────────────────────────────────────┘
```

---

# 📊 COMPONENTES REUTILIZABLES

## Card: Estado de Conexión

```
┌─────────────────────────────────────────┐
│ ✓ SIESA Enterprise PROD                 │
│                                         │
│ Ambiente: PRODUCCIÓN                    │
│ Estado: ACTIVO (desde 2026-04-20)      │
│ Última conexión: Hace 2 horas           │
│ Tasa de éxito: 99.2%                    │
│                                         │
│ [Editar] [Probar] [Desactivar]         │
└─────────────────────────────────────────┘
```

---

## Modal: Confirmar Desactivación

```
┌─ DESACTIVAR CONEXIÓN ─────────────────────────────────────┐
│                                                              │
│ ⚠️ ADVERTENCIA                                             │
│                                                              │
│ Estás a punto de desactivar:                              │
│ "SIESA Enterprise PROD"                                   │
│                                                              │
│ Esta es la conexión ACTIVA para Enterprise.               │
│ Si la desactivas:                                         │
│ • El sistema no podrá sincronizar inventario              │
│ • Las salidas SDI no se registrarán en SIESA              │
│ • Debes tener otra conexión ACTIVA como fallback          │
│                                                              │
│ ¿Hay otra conexión Enterprise activa disponible?          │
│ ⊘ SIESA Enterprise TEST (Inactiva)                       │
│ Si desactivas PROD, el sistema usará TEST automáticamente │
│                                                              │
│ ¿Deseas continuar?                                        │
│                                                              │
│ [No, cancelar]  [Sí, desactivar]                         │
└──────────────────────────────────────────────────────────────┘
```

---

## Alert: Fallo de Conexión Reciente

```
┌────────────────────────────────────────────────────────────────┐
│ ⚠️ ALERTA: Conexión SIESA con fallos                          │
│                                                                 │
│ "SIESA Enterprise PROD" ha tenido 3 fallos en los últimos      │
│ 30 minutos. Última prueba fallida hace 5 minutos.             │
│                                                                 │
│ Error: Timeout (conexión tardó > 30 segundos)                │
│                                                                 │
│ Acciones sugeridas:                                            │
│ 1. [Probar conexión ahora] para verificar estado              │
│ 2. Revisar la URL y credenciales en [Editar]                │
│ 3. Si persiste, contactar soporte SIESA                       │
│                                                                 │
│ [Ignorar]  [Probar]                                           │
└────────────────────────────────────────────────────────────────┘
```

---

# 🔒 SEGURIDAD EN LA UI

**Reglas de Visualización de Contraseñas:**

```
1. Campo de contraseña NUNCA muestra valor guardado
   └─ GET /api/conexiones/{id} retorna password_cifrado = null
   └─ Input vacío indica "contraseña guardada"
   └─ Label: "Si deseas cambiar, ingresa la nueva contraseña"

2. Botón "Mostrar" (👁️) oculta/muestra caracteres
   └─ Solo funciona mientras escribes (no datos guardados)
   └─ Al enviar, envía valores del input (encriptados en client si aplica)

3. Contraseña NUNCA se muestra en logs de auditoría
   └─ Log: "Credenciales actualizadas para usuario: tecnico_seguridad"
   └─ NO: "Credenciales cambiadas: tecnico_seguridad / newpass123"

4. Confirmación de contraseña debe coincidir
   └─ Validación on-blur o on-submit
   └─ Error: "Las contraseñas no coinciden"
```

---

# ⌨️ ACCESOS DE TECLADO

```
Ctrl + N  → Nueva conexión
Ctrl + S  → Guardar cambios (si está en formulario)
Ctrl + T  → Probar conexión (si está seleccionada)
Tab       → Navegar entre inputs
Enter     → Confirmar (en diálogos)
Escape    → Cancelar / Cerrar modal
```

---

# 📱 RESPONSIVE

```
Desktop (1920px):
└─ Tabla completa con 6+ columnas visibles
   Scroll horizontal si es necesario

Tablet (768px):
└─ Tabla comprimida: Nombre | Tipo | Estado
   Botones de acción en dropdown "⋯"

Mobile (375px):
└─ Lista de tarjetas (cards), 1 por fila
   Botones de acción en drawer o modal
```

---

# ♿ ACCESIBILIDAD

```
• Etiquetas <label> asociadas a inputs
• ARIA: role="button", aria-label, aria-pressed
• Contraste: Mínimo 4.5:1 para texto
• Tamaño mínimo de click: 44x44px
• Navegación con teclado completa
• Lectores de pantalla: Atajos descritos
```

---

**Documento:** Pantalla Configuración Conexiones SIESA (UI/UX)
**Versión:** 1.0
**Última actualización:** 2026-04-28
**Estado:** 🟢 Completo
**Enfoque:** Seguridad + Usabilidad Administrativa
