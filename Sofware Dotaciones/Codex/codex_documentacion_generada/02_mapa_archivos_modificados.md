# Mapa de archivos modificados

| Archivo | Tipo de cambio | Motivo | Relacion SDD |
|---|---|---|---|
| `src/utils/estados.js` | Actualizado | Estados SIESA y firma | Estados actualizados |
| `src/data/mockInventario.js` | Actualizado | Codigos SIESA inventario | Inventario snapshot SIESA |
| `src/data/mockColaboradores.js` | Actualizado | Codigos SIESA personal | Personal activo |
| `src/data/mockEntregas.js` | Actualizado | SDI pendiente aprobacion y firma | Flujo entrega |
| `src/data/mockDocumentos.js` | Actualizado | Estado documento/firma | Consultas y documentos |
| `src/data/mockSiesaConfig.js` | Creado | Configuracion SIESA separada | Configuracion SIESA |
| `src/data/mockCatalogosSiesa.js` | Creado | Catalogos SIESA mock | Codigos SIESA |
| `src/components/SiesaAccessFlow.jsx` | Creado | Flujo doble autenticacion | Configuracion SIESA |
| `src/components/SiesaConnectionCard.jsx` | Creado | Tarjetas conexion | Configuracion SIESA |
| `src/components/TimelineTrazabilidad.jsx` | Creado | Eventos y auditoria visual | Trazabilidad |
| `src/components/DocumentSignaturePanel.jsx` | Creado | Acta y firma | Documento/firma |
| `src/components/SiesaCodesDisplay.jsx` | Creado | Codigo + descripcion | Codigos SIESA |
| `src/components/Sidebar.jsx` | Actualizado | Administracion separada | Navegacion MVP |
| `src/layouts/MainLayout.jsx` | Actualizado | Ruta administracion | Navegacion |
| `src/App.jsx` | Actualizado | Ruta Configuracion SIESA | Seccion administrativa |
| `src/pages/DashboardPage.jsx` | Actualizado | KPIs nuevos | Dashboard SDD |
| `src/pages/InventarioPage.jsx` | Actualizado | Tabla/filtros SIESA | Inventario general |
| `src/pages/PersonalActivoPage.jsx` | Actualizado | Codigos personal | Personal activo |
| `src/pages/EntregaDotacionPage.jsx` | Actualizado | Flujo paralelo y firma | Entrega |
| `src/pages/ConsultasDocumentosPage.jsx` | Actualizado | Estado SIESA/documento/firma | Modulo 4 |
| `src/pages/ConfiguracionSiesaPage.jsx` | Creado | Pantalla admin | Configuracion SIESA |
| `vite.config.js` | Corregido | Evitar pantalla blanca por dependencias CJS | Ejecucion frontend |
