# Flujo: Generación de Acta PDF: INSTELEC Dotación & EPP

## 🎯 Propósito

Proceso de generación, almacenamiento e impresión de actas de entrega.

---

## 📊 Flujo de Generación de Acta

```
ENTREGA COMPLETADA (UC-003 Final)
  │
  ├─ PASO 1: PREPARAR DATOS
  │  │
  │  ├─ Recolectar:
  │  │  ├─ Número acta: ACT-2026-00001 (secuencial)
  │  │  ├─ Datos colaborador: nombre, cédula, cargo
  │  │  ├─ Datos bodega: nombre, responsable
  │  │  ├─ Elementos entregados:
  │  │  │  • Código
  │  │  │  • Descripción
  │  │  │  • Cantidad
  │  │  │  • Talla
  │  │  │  • Precio unitario
  │  │  ├─ Valor total
  │  │  └─ Timestamp: 2026-04-27 14:35:42
  │  │
  │  └─ Generar QR: contiene #acta + colaborador_id + hash
  │
  ├─ PASO 2: GENERAR PDF CON PDF-LIB
  │  │
  │  ├─ Template PDF (blanco):
  │  │  └─ Dimensiones: 216x279mm (carta)
  │  │
  │  ├─ Agregar contenido:
  │  │  │
  │  │  ├─ 1. ENCABEZADO
  │  │  │  ├─ Logo empresa (PNG): 2cm altura
  │  │  │  ├─ Título: "ACTA DE ENTREGA DE DOTACIÓN"
  │  │  │  ├─ Número: ACT-2026-00001
  │  │  │  └─ Fecha: 27/04/2026
  │  │  │
  │  │  ├─ 2. DATOS COLABORADOR
  │  │  │  ├─ Nombre: Juan Pérez García
  │  │  │  ├─ Cédula: 1.234.567-8
  │  │  │  ├─ Cargo: Operario
  │  │  │  └─ Centro de Costo: Proyecto Miami
  │  │  │
  │  │  ├─ 3. TABLA ELEMENTOS
  │  │  │  ├─ Encabezados: Código | Descripción | Cantidad | Talla | Valor Unit | Total
  │  │  │  │
  │  │  │  └─ Filas dinámicas:
  │  │  │     ├─ CAM-001 | Camiseta Azul | 2 | M | $15,000 | $30,000
  │  │  │     ├─ CHE-001 | Chaleco | 1 | M | $45,000 | $45,000
  │  │  │     └─ ...
  │  │  │
  │  │  ├─ 4. TOTALES
  │  │  │  ├─ Subtotal: $75,000
  │  │  │  ├─ IVA (19%): $14,250
  │  │  │  └─ Total: $89,250
  │  │  │
  │  │  ├─ 5. FIRMAS
  │  │  │  ├─ "Firma Entregante:" (línea punteada)
  │  │  │  └─ "Firma Recibidor:" (línea punteada)
  │  │  │     + Firma digital PNG incrustada aquí
  │  │  │
  │  │  ├─ 6. CÓDIGO QR
  │  │  │  └─ QR PNG incrustado (2cm x 2cm)
  │  │  │     Contiene: ACT-2026-00001|JUAN_PEREZ|HASH
  │  │  │
  │  │  └─ 7. PIE DE PÁGINA
  │  │     ├─ Empresa: INSTELEC S.A.S
  │  │     ├─ Teléfono: +57-1-XXXXXXX
  │  │     └─ Email: dotaciones@instelec.com
  │  │
  │  ├─ Renderizar todo a bytes (PDF)
  │  │
  │  └─ PDF generado en memoria: ~250KB
  │
  ├─ PASO 3: INSERTAR FIRMA DIGITAL
  │  │
  │  ├─ Firma almacenada como PNG (paso anterior en entrega)
  │  │
  │  ├─ Insertar firma PNG en PDF
  │  │  └─ Coordenadas: Rectángulo "Firma Recibidor"
  │  │
  │  └─ Re-generar PDF con firma integrada
  │
  ├─ PASO 4: ALMACENAR EN SERVIDOR
  │  │
  │  ├─ Ruta: /documentos/actas/{año}/{mes}/
  │  │
  │  ├─ Nombre archivo: ACT-2026-00001_JUAN_PEREZ.pdf
  │  │
  │  ├─ Guardar en filesystem o Azure Blob:
  │  │  • MVP v1: filesystem local
  │  │  • v2.1+: Azure Blob Storage
  │  │
  │  ├─ Permissions: read-only (no modificable)
  │  │
  │  └─ Backup: incluir en backup diario BD
  │
  ├─ PASO 5: REGISTRAR EN BD
  │  │
  │  ├─ INSERT entrega_actas:
  │  │  ├─ entrega_id: FK
  │  │  ├─ numero_acta: ACT-2026-00001
  │  │  ├─ pdf_path: /documentos/actas/2026/04/ACT-2026-00001.pdf
  │  │  ├─ pdf_hash: SHA256 del PDF (integridad)
  │  │  ├─ fecha_generacion: NOW()
  │  │  └─ estado: GENERADA
  │  │
  │  └─ UPDATE entregas SET estado_acta = 'GENERADA'
  │
  ├─ PASO 6: EMIT EVENTO
  │  │
  │  ├─ Evento: "ActaGenerada"
  │  │
  │  ├─ Suscriptores:
  │  │  ├─ Dashboard (mostrar acta lista)
  │  │  ├─ Email (enviar a bodeguero)
  │  │  └─ Auditoría (registrar evento)
  │  │
  │  └─ AUDIT: acta generada
  │
  ├─ RESULTADO: ACTA LISTA
  │  │
  │  ├─ Bodeguero ve:
  │  │  ├─ "✓ Acta generada: ACT-2026-00001"
  │  │  ├─ Botón "Descargar PDF"
  │  │  ├─ Botón "Imprimir"
  │  │  └─ Botón "Enviar por email"
  │  │
  │  ├─ Acciones disponibles:
  │  │  ├─ Descargar → /download/actas/ACT-2026-00001
  │  │  ├─ Imprimir → Print dialog navegador
  │  │  └─ Email → bodeguero@instelec.com
  │  │
  │  └─ PDF almacenado permanentemente
  │
  └─ FIN
```

---

## 📋 Componentes del PDF

### 1. Encabezado
- Logo empresa: 2cm
- Título: 14pt bold
- Número acta: 12pt
- Fecha: 10pt

### 2. Tabla Elementos
- Font: 9pt (Helvetica)
- Ancho: 19cm
- Bordes: 0.5pt
- Altura filas: 8mm

### 3. Firma Digital
- Imagen PNG: 3cm x 1.5cm
- Ubicada en rectángulo etiquetado
- Timestamp integrado en metadata

### 4. QR
- Tamaño: 2cm x 2cm
- Esquina inferior derecha
- Contiene: {acta_id},{colaborador_id},{hash_integridad}

---

## 🔄 Flujo Alternativo: Regenerar Acta

**Si acta se corrompe o se necesita reimpresión:**

1. Admin accede a "Gestión de Actas"
2. Busca por número: ACT-2026-00001
3. Click: "Regenerar Acta"
4. Sistema valida que entrega siga igual
5. Regenera PDF (sin nueva firma)
6. Marca anterior como REEMPLAZADA
7. Nueva acta como GENERADA
8. AUDIT: regeneración registrada

---

## 📊 Rendimiento

| Operación | Tiempo |
|---|---|
| Generar datos | 10ms |
| Generar PDF | 1-2s |
| Insertar firma | 500ms |
| Guardar archivo | 500ms |
| **Total** | **~3-4s** |

---

## 🎯 Métricas

- Actas generadas/día: 50-100
- Errores generación: <0.1%
- Storage usado/año: ~10GB (100k actas × 100KB)

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
