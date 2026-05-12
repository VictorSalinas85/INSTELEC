# Pantallas UI: INSTELEC Dotación & EPP

## 🎯 Propósito

Descripción de pantallas principales (wireframes).

---

## 📱 Pantallas

### 1. Login

```
┌─────────────────────────────┐
│                             │
│      INSTELEC DOTACIÓN      │
│                             │
│   ┌───────────────────────┐ │
│   │ Email: [_________]    │ │
│   │ Contraseña: [_____]   │ │
│   │                       │ │
│   │     [INGRESAR]        │ │
│   │                       │ │
│   │   ¿Olvidó contraseña? │ │
│   └───────────────────────┘ │
│                             │
└─────────────────────────────┘
```

---

### 2. Dashboard

```
┌────────────────────────────────────────────┐
│  ≡  INSTELEC  │  Bodeguero  │  ⚙  👤 ✕   │
├────────────────┬─────────────────────────┤
│ • Dashboard    │  DASHBOARD                │
│ • Entregas     │                           │
│ • Devoluciones │  Entregas Hoy: 12         │
│ • Reportes     │  Stock Crítico: 3         │
│ • Admin        │  Paz y Salvo Pendientes: 1│
│              │                           │
│              │  [NUEVA ENTREGA] [REPORTES]│
└────────────────┴─────────────────────────┘
```

---

### 3. Nueva Entrega (Wizard 4 pasos)

**Paso 1: Seleccionar Colaborador**
```
┌─────────────────────┐
│ PASO 1 DE 4         │
├─────────────────────┤
│ Buscar: [_______]   │
│ • Juan Pérez       │
│ • María García     │
│                    │
│     [SIGUIENTE >>]  │
└─────────────────────┘
```

**Paso 2: Agregar Elementos**
```
Elemento: [v búsqueda] Cantidad: [__] Talla: [v]
[+ AGREGAR]

Agregados:
├─ Camiseta Azul    × 2  M
├─ Chaleco          × 1  L
└─ [+ AGREGAR OTRO]

     [<< ANTERIOR] [SIGUIENTE >>]
```

**Paso 3: Capturar Firma**
```
[Canvas firma aquí                      ]

[LIMPIAR]            [SIGUIENTE >>]
```

**Paso 4: Confirmar**
```
Resumen:
- Juan Pérez
- Camiseta Azul (2×M)
- Chaleco (1×L)
- Total: $120,000

[COMPLETAR ENTREGA]
```

---

### 4. Reportes

```
Tipo Reporte: [v Entregas]
Período: [dd/mm] a [dd/mm]
Bodega: [v Todas]
Elemento: [v Todos]

[GENERAR] [Limpiar filtros]

Tabla:
Fecha    Colaborador  Cargo      Elemento    Cantidad
27/04    Juan Pérez   Operario   Camiseta    2
         María García Jefe       Chaleco     1

[DESCARGAR EXCEL] [IMPRIMIR]
```

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
