# 14 - Reglas Backend API Central Multiusuario y Multi-Frontend

## 1. Decisión

El backend debe funcionar como una **API central local**, desacoplada del frontend, capaz de atender múltiples interfaces cliente.

Posibles clientes:

- Frontend web administrativo.
- Frontend operativo para entregas.
- Frontend móvil futuro.
- Panel documental.
- Integraciones externas autorizadas.

---

## 2. Reglas

- Todo frontend consume la misma API backend.
- El frontend no tiene lógica crítica de negocio.
- La API valida permisos, roles, C.O., bodegas y proyectos.
- Los endpoints deben estar versionados.
- La API debe ser stateless para usuarios app.
- La API debe controlar concurrencia para RPA y SDI.
- La API debe auditar todas las acciones críticas.

---

## 3. Versionamiento de API

Rutas base:

```text
/api/v1/auth
/api/v1/usuarios
/api/v1/colaboradores
/api/v1/inventario
/api/v1/entregas
/api/v1/documentos
/api/v1/siesa
/api/v1/rpa
/api/v1/auditoria
```

---

## 4. Control por ubicación

El backend debe validar:

- C.O. permitido.
- Bodega permitida.
- Proyecto permitido.
- Rol del usuario.
- Permiso de acción.

Ejemplo:

```text
Un usuario de una bodega no debe generar entregas desde otra bodega no autorizada.
```

---

## 5. Alta demanda

Para consultas masivas:

- Paginación obligatoria.
- Filtros por C.O., bodega, referencia, estado y fechas.
- Índices en columnas SIESA.
- Respuestas con DTOs livianos.
- Cache opcional para catálogos.

---

## 6. Concurrencia RPA

Reglas:

- Una entrega no puede tener dos procesos SDI simultáneos.
- Una sesión técnica SIESA no debe ser usada por dos RPAs incompatibles a la vez.
- El backend debe crear locks de operación.
- Todo lock debe tener expiración.
- Si RPA falla, debe liberar o marcar lock como error.

---

## 7. Seguridad

- JWT o token equivalente para usuarios app.
- Roles y permisos.
- Sesiones auditables.
- Credenciales SIESA cifradas.
- Logs sin contraseñas.
- Acceso a Configuración SIESA solo para administradores.

---

## 8. Veredicto

El backend no se diseña para un único frontend.  
Se diseña como API central local multiusuario, multiubicación y preparada para varios clientes.
