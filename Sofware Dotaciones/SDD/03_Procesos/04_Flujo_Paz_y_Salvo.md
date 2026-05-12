# Flujo: Paz y Salvo: INSTELEC Dotación & EPP

## 🎯 Propósito

Proceso de generación de paz y salvo (certificado de desvinculación).

---

## 📊 Diagrama de Flujo Completo

```
COLABORADOR NOTIFICA RETIRO
  │
  ├─ RRHH registra fecha de desvinculación
  │
  ├─ Admin accede a "Paz y Salvo"
  │
  ├─ PASO 1: SELECCIONAR COLABORADOR
  │  │
  │  ├─ Buscar por cédula
  │  │
  │  └─ Validar:
  │     • Existe en BD ✓
  │     • Estado = ACTIVO ✓
  │     • NO está RETIRADO ✓
  │
  ├─ PASO 2: VALIDAR ADEUDOS
  │  │
  │  ├─ QUERY: SUM(entregas) - SUM(devoluciones_reconciliadas)
  │  │
  │  ├─ Si ADEUDOS > 0:
  │  │  │
  │  │  ├─ Mostrar error:
  │  │  │  "Colaborador adeuda elementos"
  │  │  │
  │  │  ├─ Listar elementos adeudados:
  │  │  │  • Camiseta Azul: 2
  │  │  │  • Chaleco: 1
  │  │  │
  │  │  ├─ Botón: "Registrar Devolución"
  │  │  │  Abre UC-004 (Registrar Devolución)
  │  │  │
  │  │  └─ Detener flujo → RETORNAR SIN GENERAR PAZ Y SALVO
  │  │
  │  ├─ Si ADEUDOS = 0:
  │  │  │
  │  │  ├─ ✓ Validación exitosa
  │  │  │
  │  │  └─ Continuar al PASO 3
  │  │
  │  └─ AUDIT: validación de adeudos realizada
  │
  ├─ PASO 3: GENERAR DOCUMENTO PDF
  │  │
  │  ├─ Recolectar datos:
  │  │  • Nombre completo
  │  │  • Cédula
  │  │  • Cargo
  │  │  • Área/Proyecto
  │  │  • Fecha de ingreso
  │  │  • Fecha de salida
  │  │  • Resumen entregas/devoluciones
  │  │
  │  ├─ Generar usando pdf-lib:
  │  │  • Template paz y salvo
  │  │  • Logo empresa
  │  │  • Datos colaborador
  │  │  • Declaración de conformidad
  │  │  • Firmas (dobles líneas para ambos)
  │  │
  │  ├─ PDF en memoria
  │  │
  │  └─ TIMESTAMP: 2026-04-27 15:30:00
  │
  ├─ PASO 4: FIRMAR COMO ADMINISTRADOR
  │  │
  │  ├─ Mostrar canvas para Admin
  │  │
  │  ├─ Admin dibuja firma
  │  │
  │  ├─ Validar firma NO vacía
  │  │
  │  ├─ Capturar firma como PNG
  │  │
  │  ├─ Inserta en PDF donde dice "Firma Admin"
  │  │
  │  └─ TIMESTAMP: 2026-04-27 15:32:00
  │
  ├─ PASO 5: FIRMAR COMO COLABORADOR
  │  │
  │  ├─ Mostrar instrucción:
  │  │  "Colaborador debe firmar para completar"
  │  │
  │  ├─ Canvas para Colaborador
  │  │
  │  ├─ Colaborador dibuja firma
  │  │
  │  ├─ Validar firma NO vacía
  │  │
  │  ├─ Capturar firma como PNG
  │  │
  │  ├─ Inserta en PDF donde dice "Firma Colaborador"
  │  │
  │  └─ TIMESTAMP: 2026-04-27 15:35:00
  │
  ├─ PASO 6: FINALIZAR GENERACIÓN
  │  │
  │  ├─ TRANSACCIÓN ATÓMICA:
  │  │  │
  │  │  ├─ 1. GUARDAR PDF en servidor
  │  │  │     • Path: /documentos/pazy_salvo/{año}/{colaborador_id}.pdf
  │  │  │     • Nombre: PAZ_SALVO_JUAN_PEREZ_2026.pdf
  │  │  │     • Permissions: read-only
  │  │  │
  │  │  ├─ 2. CREATE registro paz_y_salvo
  │  │  │     INSERT paz_y_salvo:
  │  │  │     • colaborador_id
  │  │  │     • fecha_generacion
  │  │  │     • pdf_path
  │  │  │     • firmado_admin: true
  │  │  │     • firmado_colaborador: true
  │  │  │     • estado: FINALIZADO
  │  │  │
  │  │  ├─ 3. ALMACENAR firmas
  │  │  │     INSERT paz_y_salvo_firmas
  │  │  │     • firma_admin_png
  │  │  │     • firma_colaborador_png
  │  │  │
  │  │  ├─ 4. MARCAR COLABORADOR RETIRADO
  │  │  │     UPDATE colaboradores SET estado = 'RETIRADO'
  │  │  │
  │  │  ├─ 5. EMIT EVENTO
  │  │  │     "PazYSalvoGenerado" + metadatos
  │  │  │
  │  │  └─ COMMIT
  │  │      Si error → ROLLBACK completo
  │  │
  │  └─ AUDIT: paz y salvo generado + firmas
  │
  ├─ RESULTADO: PAZ Y SALVO COMPLETADO
  │  │
  │  ├─ Mostrar confirmación:
  │  │  • ✓ Paz y Salvo generado
  │  │  • Ambas firmas capturadas
  │  │  • Colaborador marcado como RETIRADO
  │  │
  │  ├─ Opciones:
  │  │  • Descargar PDF
  │  │  • Imprimir
  │  │  • Enviar a email RRHH
  │  │
  │  └─ AUDITORÍA: evento registrado con detalles
  │
  └─ FIN

EXCEPCIONES:

├─ IF adeudos detectados:
│  └─ ERROR: Detiene flujo hasta reconciliar devoluciones
│
├─ IF admin rechaza (no firma):
│  └─ Documento NO se genera, espera reintento
│
└─ IF colaborador rechaza (no firma):
   └─ Documento incompleto, requiere reintento
```

---

## 📋 Validaciones

| Punto de Control | Validación | Si Falla |
|---|---|---|
| Selección colaborador | Existe y ACTIVO | Error + seleccionar otro |
| Adeudos | Suma = 0 | Error + listar adeudos |
| Firma Admin | NO vacía | Canvas sigue abierto |
| Firma Colaborador | NO vacía | Canvas sigue abierto |
| PDF generación | PDF > 0 bytes | Error + reintentar |
| Almacenamiento | Escritura en servidor | Error + transacción fallida |

---

## 🔄 Estados Paz y Salvo

```
EN_PROCESO → FINALIZADO → ARCHIVADO
     │
     └─→ RECHAZADO (si algún firmante rechaza)
```

---

## 📊 Impacto en BD

**ANTES (Colaborador activo con adeudos):**
```
Colaborador: "Juan"
  ├─ estado: ACTIVO ✗
  ├─ entregas_totales: 5
  └─ devoluciones: 3 (adeuda 2)

Resultado: NO puede generar paz y salvo
```

**DESPUÉS (Paz y salvo generado, sin adeudos):**
```
Colaborador: "Juan"
  ├─ estado: RETIRADO ✓
  ├─ fecha_retiro: 2026-04-27
  ├─ entregas_totales: 5
  └─ devoluciones: 5 (adeuda 0)

Paz_y_Salvo: registro
  ├─ estado: FINALIZADO
  ├─ fecha_generacion: 2026-04-27 15:35
  └─ pdf_path: /docs/paz_salvo_juan.pdf

Futuro: No permite nuevas entregas a JUAN
```

---

## 🎯 Métricas

- Paces generadas/mes: 5-20 (según rotación)
- Tasa éxito: >95%
- Adeudos detectados: <5%

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
