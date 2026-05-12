# Flujo: Devolución de Elementos: INSTELEC Dotación & EPP

## 🎯 Propósito

Documento detallado del proceso de devolución y reconciliación.

---

## 📊 Diagrama de Flujo

```
INICIO: BODEGUERO REGISTRA DEVOLUCIÓN
  │
  ├─ Acceder a "Devoluciones"
  │
  ├─ PASO 1: SELECCIONAR COLABORADOR
  │  │
  │  ├─ Buscar por cédula
  │  │
  │  └─ Cargar entregas completadas del colaborador
  │
  ├─ PASO 2: SELECCIONAR ENTREGA ORIGINAL
  │  │
  │  ├─ Mostrar lista: entregas no devueltas completamente
  │  │
  │  └─ Seleccionar una
  │
  ├─ PASO 3: REGISTRAR ELEMENTOS DEVUELTOS
  │  │
  │  ├─ Para cada elemento de la entrega:
  │  │  │
  │  │  ├─ Especificar cantidad devuelta
  │  │  │  Validar: <= cantidad original
  │  │  │
  │  │  ├─ Seleccionar CONDICIÓN:
  │  │  │  • ÍNTEGRO (reincorpora a stock)
  │  │  │  • DAÑADO (genera reporte)
  │  │  │  • VENCIDO (descarta - solo EPP)
  │  │  │
  │  │  └─ Si DAÑADO: Adjuntar foto(s)
  │  │     • Validar: formato JPG/PNG
  │  │     • Validar: tamaño < 2MB
  │  │     • Capturar timestamp
  │  │
  │  └─ Repetir para cada elemento
  │
  ├─ PASO 4: REGISTRAR MOTIVO
  │  │
  │  ├─ Seleccionar motivo devolución:
  │  │  • Talla incorrecta
  │  │  • Cambio de cargo
  │  │  • Fin de proyecto
  │  │  • Elemento dañado
  │  │  • Otro
  │  │
  │  └─ Campo de observaciones (opcional)
  │
  ├─ PASO 5: GUARDAR DEVOLUCIÓN REGISTRADA
  │  │
  │  ├─ INSERT devoluciones (estado: REGISTRADA)
  │  │
  │  ├─ INSERT devolucion_detalle (elementos)
  │  │
  │  ├─ ALMACENAR fotos de elementos dañados
  │  │
  │  └─ Generar número devolución: DEV-2026-0001
  │
  ├─ PASO 6: RECONCILIAR DEVOLUCIÓN
  │  │
  │  ├─ Bodeguero o sistema inicia reconciliación
  │  │
  │  ├─ PARA CADA elemento devuelto:
  │  │  │
  │  │  └─ IF condición = ÍNTEGRO:
  │  │     │
  │  │     ├─ LOCK inventario
  │  │     ├─ Incrementar stock bodega
  │  │     ├─ Registrar movimiento: ENTRADA_DEVOLUCIÓN
  │  │     ├─ UNLOCK inventario
  │  │     └─ AUDIT: movimiento registrado
  │  │
  │  └─ ELSE IF condición = DAÑADO:
  │     │
  │     ├─ NO incrementar stock
  │     ├─ Generar reporte elemento dañado
  │     ├─ Notificar supervisor/compras
  │     └─ AUDIT: elemento dañado registrado
  │
  ├─ PASO 7: MARCAR DEVOLUCIÓN RECONCILIADA
  │  │
  │  ├─ UPDATE devoluciones SET estado = 'RECONCILIADA'
  │  │
  │  └─ EMIT evento: "DevolucionReconciliada"
  │     Suscriptores:
  │     • Auditoría
  │     • Reportes
  │     • Paz y Salvo (valida adeudos)
  │
  ├─ RESULTADO: DEVOLUCIÓN COMPLETADA
  │  │
  │  ├─ Mostrar confirmación
  │  │  • Elementos reincorporados
  │  │  • Número devolución
  │  │  • Status
  │  │
  │  └─ AUDITORÍA: evento registrado
  │
  └─ FIN

EXCEPCIONES:

├─ SI elemento RECHAZADO:
│  │
│  ├─ Motivo: No cumple especificación
│  │
│  ├─ UPDATE devoluciones SET estado = 'RECHAZADA'
│  │
│  ├─ Elemento VUELVE a poder de colaborador
│  │
│  └─ Notificar bodeguero
│
└─ SI foto INSUFICIENTE (dañado sin foto):
   │
   ├─ ERROR: "Elemento dañado requiere foto"
   │
   └─ Requerir foto antes de reconciliar
```

---

## 📋 Validaciones

| Paso | Validación | Qué | Error |
|---|---|---|---|
| 1 | Colaborador Existe | ID en BD | "No existe" |
| 2 | Entrega Original | Existe y COMPLETADA | "Entrega inválida" |
| 3 | Cantidad Devuelta | <= Original | "Cantidad inválida" |
| 3 | Condición Válida | In [ÍNTEGRO,DAÑADO,VENCIDO] | "Condición inválida" |
| 3 | Foto si Dañado | Formato JPG/PNG, <2MB | "Foto requerida/formato" |
| 4 | Motivo Válido | Uno de predefinidos | "Motivo inválido" |

---

## 📊 Flujo Alternativo: Rechazo de Devolución

**Cuándo:** Devolución no cumple especificaciones

**Proceso:**
1. Bodeguero inspecciona elementos
2. NO cumplen condición especificada
3. Bodeguero hace clic "Rechazar"
4. Sistema solicita motivo
5. UPDATE devolución: estado = RECHAZADA
6. Notificación al bodeguero responsable
7. Elementos vuelven al colaborador (adeudo)

---

## 🔄 Estados de Devolución

```
REGISTRADA → RECONCILIADA → ARCHIVADA
     │
     └─→ RECHAZADA → NOTIFICACIÓN
```

---

## 🎯 Métricas

- Devoluciones/día: 20-50
- Tiempo registro: 5-10 minutos
- Tasa rechazo: <5%

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
