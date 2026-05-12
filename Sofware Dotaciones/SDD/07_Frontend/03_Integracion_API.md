# Integración API Frontend: INSTELEC Dotación & EPP

## 🎯 Propósito

Axios, interceptores, manejo de errores.

---

## 🔌 Axios Instance

```javascript
const api = axios.create({
  baseURL: process.env.VITE_API_URL,
  timeout: 10000
});

// Request interceptor: agregar JWT
api.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: refresh token si expira
api.interceptors.response.use(
  res => res,
  async error => {
    if (error.response?.status === 401) {
      // Token expirado, intentar refresh
      await refreshToken();
      return api.request(error.config);
    }
    return Promise.reject(error);
  }
);
```

---

## 📡 Servicios

```javascript
// entregasAPI.js
export const crearEntrega = (data) => api.post('/entregas', data);
export const obtenerEntrega = (id) => api.get(`/entregas/${id}`);
export const completarEntrega = (id, firma) => 
  api.put(`/entregas/${id}/completar`, { firma });

// reportesAPI.js
export const obtenerReporte = (tipo, filtros) =>
  api.get(`/reportes/${tipo}`, { params: filtros });

export const exportarReporte = (tipo, formato, filtros) =>
  api.get(`/reportes/${tipo}/export`, {
    params: { formato, ...filtros },
    responseType: 'blob'
  });
```

---

## 🚨 Manejo de Errores

```javascript
try {
  const res = await crearEntrega(datos);
} catch (error) {
  if (error.response?.status === 400) {
    // Validación
    mostrarError(error.response.data.mensaje);
  } else if (error.response?.status === 409) {
    // Conflicto (stock insuficiente)
    mostrarError(error.response.data.detalle);
  } else {
    // Error servidor
    mostrarError('Error interno del servidor');
  }
}
```

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
