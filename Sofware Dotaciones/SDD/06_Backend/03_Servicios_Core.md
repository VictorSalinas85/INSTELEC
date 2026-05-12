# Servicios Core Backend: INSTELEC Dotación & EPP

## 🎯 Propósito

Lógica de negocio principal (services layer).

---

## 📦 EntregaService

**Métodos principales:**

```javascript
// Crear entrega (sin completar)
async crearEntrega(colaboradorId, bodegaId, elementos) {
  // Validar colaborador activo
  // Validar stock para cada elemento
  // Crear registro entrega
  // Crear líneas de detalle
  // Return: entrega_id, numero
}

// Completar entrega (transacción)
async completarEntrega(entregaId, firmaPNG) {
  // LOCK: inventario
  // Re-validar stock
  // Decrementar stock
  // Registrar movimiento
  // Generar acta PDF
  // Guardar firma
  // UNLOCK: inventario
  // EMIT: evento
}

// Obtener entregas usuario
async obtenerEntregasUsuario(usuarioId, filtros) {
  // Query con permisos
  // Paginación
  // Return: array entregas
}
```

---

## 💾 InventarioService

```javascript
// Consultar stock en tiempo real
async obtenerStock(bodegaId, elementoId) {
  // Query inventario
  // Validar alertas
  // Return: {disponible, retirado, mínimo}
}

// Validar stock antes de entrega
async validarStockDisponible(elementoId, bodegaId, cantidad) {
  // Consultar stock
  // IF stock >= cantidad: true
  // ELSE: false + error
}

// Decrementar stock (llamado por entrega)
async decrementarStock(bodegaId, elementoId, cantidad) {
  // UPDATE inventario
  // Registrar movimiento
  // Check alertas
}

// Incrementar stock (llamado por devolución)
async incrementarStock(bodegaId, elementoId, cantidad, condicion) {
  // IF condicion = ÍNTEGRO: UPDATE inventario
  // Registrar movimiento
  // Limpiar alertas
}
```

---

## 📄 PdfService

```javascript
// Generar acta entrega
async generarActaEntrega(entrega, firma, qrContent) {
  // Template PDF
  // Insert datos colaborador
  // Insert tabla elementos
  // Insert firma PNG
  // Insert QR
  // Return: buffer PDF
}

// Generar paz y salvo
async generarPazYSalvo(colaborador, firmaAdmin, firmaCola) {
  // Template
  // Insert datos
  // Insert ambas firmas
  // Return: buffer PDF
}

// Guardar PDF
async guardarPDF(buffer, nombreArchivo) {
  // Guardar en /documentos/
  // Calcular SHA256
  // Return: path, hash
}
```

---

## 🔐 AuthService

```javascript
// Login
async login(email, password) {
  // Buscar usuario
  // Validar contraseña (bcrypt)
  // Generar JWT (15min)
  // Generar refreshToken (7 días)
  // Return: {accessToken, refreshToken}
}

// Refresh token
async refreshToken(refreshToken) {
  // Validar refresh token
  // Generar nuevo JWT
  // Return: {accessToken}
}

// Registrar intento fallido
async registrarIntentoFallido(email) {
  // Incrementar contador
  // SI contador >= 3: bloquear 30min
  // EMIT: evento seguridad
}
```

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
