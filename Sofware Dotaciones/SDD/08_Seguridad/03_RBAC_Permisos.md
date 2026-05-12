# RBAC & Permisos: INSTELEC Dotación & EPP

## 🎯 Propósito

Matriz de control de acceso por rol.

---

## 👥 Roles Definidos

| Rol | Descripción |
|---|---|
| ADMIN | Control total del sistema |
| BODEGUERO | Entregas, devoluciones |
| SUPERVISOR | Reportes, validación |
| VIEWER | Solo lectura |

---

## 📊 Matriz de Permisos

| Funcionalidad | Admin | Bodeguero | Supervisor | Viewer |
|---|---|---|---|---|
| Crear Entrega | ✅ | ✅ | - | - |
| Ver Entregas | ✅ | ✅ | ✅ | ✅ |
| Completar Entrega | ✅ | ✅ | - | - |
| Registrar Devolución | ✅ | ✅ | - | - |
| Generar Paz y Salvo | ✅ | - | - | - |
| Ver Reportes | ✅ | 🟡 | ✅ | ✅ |
| Gestionar Usuarios | ✅ | - | - | - |
| Ver Auditoría | ✅ | - | - | - |
| Editar Elemento | ✅ | - | - | - |

---

## 🔐 Enforcement

**Backend (Express middleware):**
```javascript
const requireRole = (roles) => (req, res, next) => {
  if (!roles.includes(req.user.rol)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
};

router.post('/entregas', requireRole(['ADMIN', 'BODEGUERO']), ...)
```

**Frontend (React):**
```javascript
function ProtectedComponent() {
  const { usuario } = useAuth();
  
  if (usuario.rol !== 'ADMIN') {
    return <AccessDenied />;
  }
  
  return <AdminPanel />;
}
```

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
