# Arquitectura Frontend: INSTELEC Dotación & EPP

## 🎯 Propósito

Estructura React + Vite + Router.

---

## 📂 Estructura

```
src/
├── components/
│   ├── common/
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx
│   │   └── Footer.jsx
│   ├── entregas/
│   │   ├── EntregaWizard.jsx (4 pasos)
│   │   ├── EntregaList.jsx
│   │   └── EntregaDetail.jsx
│   ├── devoluciones/
│   │   ├── DevolucionForm.jsx
│   │   └── DevolucionList.jsx
│   └── reportes/
│       ├── ReporteBuilder.jsx
│       ├── ReporteViewer.jsx
│       └── ExportButtons.jsx
├── pages/
│   ├── LoginPage.jsx
│   ├── DashboardPage.jsx
│   ├── EntregasPage.jsx
│   ├── DevolucionesPage.jsx
│   └── ReportesPage.jsx
├── hooks/
│   ├── useAuth.js
│   ├── useEntrega.js
│   └── useFetch.js
├── services/
│   ├── api.js (Axios instance)
│   └── authService.js
├── store/ (Context o Zustand)
│   ├── authContext.js
│   └── entregasContext.js
├── styles/
│   └── index.css (Tailwind)
└── App.jsx
```

---

## 🔀 Rutas

```javascript
const routes = [
  { path: '/login', element: <LoginPage /> },
  { 
    path: '/dashboard', 
    element: <DashboardPage />,
    children: [
      { path: 'entregas', element: <EntregasPage /> },
      { path: 'entregas/nueva', element: <EntregaWizard /> },
      { path: 'devoluciones', element: <DevolucionesPage /> },
      { path: 'reportes', element: <ReportesPage /> }
    ]
  }
];
```

---

## 🎣 Custom Hooks

```javascript
// useAuth: gestiona autenticación
const { user, login, logout, isAdmin } = useAuth();

// useEntrega: CRUD entregas
const { entregas, crear, actualizar } = useEntrega();

// useFetch: peticiones HTTP genéricas
const { data, loading, error } = useFetch('/api/v1/entregas');
```

---

## 🎨 Componentes Principales

**EntregaWizard:** 4 pasos (colaborador → elementos → firma → confirm)
**ReporteViewer:** Tabla + filtros + exportar
**Dashboard:** Widgets KPI

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
