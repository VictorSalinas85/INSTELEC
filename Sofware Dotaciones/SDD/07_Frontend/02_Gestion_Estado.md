# Gestión de Estado Frontend: INSTELEC Dotación & EPP

## 🎯 Propósito

Context API / Zustand para estado global.

---

## 🔄 Auth Context

```javascript
// Estado
{
  usuario: { id, nombre, email, rol },
  accessToken: "jwt...",
  isAuthenticated: true,
  loading: false
}

// Actions
- login(email, password)
- logout()
- refreshToken()
- setUser(usuario)
```

---

## 📋 Entregas Store

```javascript
{
  entregas: [...],
  entregaActual: {...},
  loading: false,
  error: null,
  filtros: { estado, bodega_id }
}

// Actions
- fetchEntregas(filtros)
- crearEntrega(datos)
- completarEntrega(id, firma)
- setFiltros(filtros)
```

---

## 📱 UI State

```javascript
// Modales abiertos
{
  modalNuevaEntrega: false,
  modalDevolución: false,
  notificación: { tipo, mensaje }
}
```

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
