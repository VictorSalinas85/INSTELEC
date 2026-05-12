# Alcance MVP (Minimum Viable Product): INSTELEC Dotación & EPP

## 📌 Definición del MVP

El **MVP v1 + MVP v2** constituyen la versión inicial productiva del sistema, enfocada en validar la viabilidad tecnológica y comercial, resolver el problema central (control de entregas) y generar valor inmediato.

**Duración estimada:** 7 semanas  
**Go-Live objetivo:** Fin de semana 2 del proyecto

---

## ✅ Funcionalidades Incluidas en MVP

### Fase 1: MVP v1 (Semanas 1-4) - Core Operativo

#### 1. Gestión de Colaboradores (Básica)

- ✅ Crear/Editar/Consultar colaboradores
- ✅ Campos: Nombre, Email, Teléfono, Cargo, Área, Centro de Costo
- ✅ Asignación de tallas (S, M, L, XL, XXL)
- ✅ Estado activo/inactivo
- ✅ Búsqueda y filtros básicos

**No incluye:**
- ❌ Integración con RRHH
- ❌ Importación masiva
- ❌ Validación contra nómina

---

#### 2. Gestión de Inventario Básica

- ✅ Crear/Editar elementos de dotación y EPP
- ✅ Campos: Código, Nombre, Categoría, Descripción, Talla
- ✅ Cantidad disponible por bodega
- ✅ Precio unitario (para reportes)
- ✅ Visualización de stock actual
- ✅ Búsqueda y filtros

**Limitaciones:**
- ⚠️ Stock mínimo manual (sin alertas)
- ⚠️ Una bodega inicialmente
- ⚠️ Sin manejo de lotes o vencimientos

---

#### 3. Entregas Simples

- ✅ Flujo guiado de entrega paso a paso
- ✅ Seleccionar colaborador
- ✅ Seleccionar elemento(s)
- ✅ Registrar cantidad
- ✅ Guardar entrega
- ✅ Descuento automático de stock

**Limitaciones:**
- ⚠️ Sin firma digital aún
- ⚠️ Sin acta PDF aún
- ⚠️ Sin evidencias fotográficas
- ⚠️ Sin firma en tableta

---

#### 4. Visualización de Entregas

- ✅ Listado de entregas registradas
- ✅ Detalles de cada entrega
- ✅ Búsqueda por colaborador
- ✅ Búsqueda por fecha
- ✅ Historial de entregas por empleado

**No incluye:**
- ❌ Reportes avanzados
- ❌ Exportación a Excel
- ❌ Gráficos analíticos

---

#### 5. Devoluciones Simples

- ✅ Registrar devoluciones de elementos
- ✅ Seleccionar elemento a devolver
- ✅ Cantidad devuelta
- ✅ Motivo de devolución (básico)
- ✅ Reincorporación automática a stock

**Limitaciones:**
- ⚠️ Sin inspección de condición
- ⚠️ Sin validación de elementos dañados

---

#### 6. Dashboard Básico

- ✅ Resumen visual de KPIs principales
- ✅ Total de elementos entregados (mes actual)
- ✅ Total de devoluciones
- ✅ Stock de elementos críticos
- ✅ Colaboradores sin dotación

**Métricas iniciales:**
- Total entregas del mes
- Total devoluciones del mes
- Elementos con stock bajo
- Últimas 5 entregas

---

#### 7. Autenticación Básica

- ✅ Registro de usuario (admin)
- ✅ Login con usuario/contraseña
- ✅ Roles básicos: Admin, Bodeguero, Visualizador
- ✅ Sesiones con timeout
- ✅ Control de acceso por rol

**No incluye:**
- ❌ Azure AD / SSO
- ❌ 2FA
- ❌ SAML

---

#### 8. Bodegas Múltiples (Infraestructura)

- ✅ Crear/Editar bodegas
- ✅ Campos: Nombre, Ubicación, Responsable
- ✅ Visualización de stock por bodega
- ✅ Entregas desde bodega específica

**Limitaciones:**
- ⚠️ No hay transferencias entre bodegas aún

---

### Fase 2: MVP v2 (Semanas 5-7) - Completitud Legal

#### 9. Actas PDF

- ✅ Generación automática de acta tras entrega
- ✅ Contenido: Colaborador, Elementos, Fecha, Cantidad
- ✅ Descarga de PDF
- ✅ Impresión directa
- ✅ Archivo adjunto a registro de entrega

**Tecnología:** Puppeteer o pdf-lib

---

#### 10. Firma Digital (Canvas)

- ✅ Captura de firma digital en navegador
- ✅ Canvas interactivo
- ✅ Almacenamiento de firma como imagen
- ✅ Firma en acta PDF
- ✅ Validación de firma no vacía

**Limitaciones:**
- ⚠️ Sin certificado digital (v1)
- ⚠️ Firma no repudiable legalmente aún

---

#### 11. Reportes Básicos

- ✅ Reporte de Entregas por Período
  - Fecha inicio/fin
  - Exportación a Excel
  - Detalles: Colaborador, Elementos, Cantidad, Fecha

- ✅ Reporte de Devoluciones
  - Por período
  - Exportación a Excel

- ✅ Reporte de Stock
  - Estado actual de inventario
  - Por bodega
  - Alertas de stock bajo

**Tecnología:** ExcelJS

---

#### 12. Paz y Salvo Básico

- ✅ Generar paz y salvo de colaborador
- ✅ Validar que no hay elementos pendientes
- ✅ Generar documento (PDF)
- ✅ Marca retiro del sistema

**Limitaciones:**
- ⚠️ Sin devoluciones forzadas
- ⚠️ Manual todavía (no automático en retiro)

---

#### 13. Auditoría Básica

- ✅ Log de movimientos de inventario
- ✅ Tabla de eventos: Quién, Qué, Cuándo
- ✅ Consulta de historial
- ✅ No se pueden eliminar registros

**Campos de auditoría:**
- Usuario que realizó acción
- Tipo de acción (Crear, Modificar, Entregar, Devolver)
- Tabla afectada
- Cambios realizados
- Timestamp

---

## ❌ Funcionalidades Excluidas del MVP

### Fase Post-MVP (v2.1 - v3.0)

| Funcionalidad | Razón de Exclusión | Prioridad Futura |
|---|---|---|
| Firma Digital Certificada | Complejidad legal/técnica | Alta |
| Integración Azure AD | No urgente para v1 | Media |
| Gestión de Activos Compleja | Requerimientos no claros | Media |
| Power BI / Analytics Avanzado | Requiere estabilidad primero | Media |
| Mantenimiento Preventivo | Out of scope inicial | Baja |
| Seguridad Vial | Out of scope inicial | Baja |
| Integración ERP | Requiere definición previa | Media |
| Importación Masiva de Datos | Post-pilot | Baja |
| App Móvil Nativa | Desktop primero | Media |
| Transferencias entre Bodegas | No crítico para MVP | Baja |
| Gestión de Kits Avanzada | Entregas individuales primero | Baja |
| Control de Vencimientos | No aplica a dotación | Baja |

---

## 📊 Matriz Funcional MVP

| Módulo | MVP v1 | MVP v2 | Descripción |
|---|---|---|---|
| **Colaboradores** | ✅ | ✅ | Gestión básica |
| **Inventario** | ✅ | ✅ | Dotación + EPP |
| **Entregas** | ✅ | ✅ | Flujo manual + actas |
| **Devoluciones** | ✅ | ✅ | Registrar devoluciones |
| **Actas PDF** | ❌ | ✅ | Generación automática |
| **Firma Digital** | ❌ | ✅ | Canvas HTML5 |
| **Reportes** | 🟡 | ✅ | Básicos → Completos |
| **Paz y Salvo** | ❌ | ✅ | Generación manual |
| **Auditoría** | 🟡 | ✅ | Logs básicos → Completos |
| **Bodegas** | 🟡 | ✅ | Una → Múltiples |
| **Dashboard** | ✅ | ✅ | KPIs básicos |
| **Seguridad** | 🟡 | ✅ | Roles básicos → Completos |

---

## 📈 Métricas de Éxito MVP

### MVP v1

- ✅ Sistema deployable en producción
- ✅ 0 datos perdidos en operación
- ✅ Transacciones de entrega en <2 segundos
- ✅ 3 usuarios piloto sin incidentes críticos
- ✅ >80% cobertura en tests automatizados

### MVP v2

- ✅ 100% de entregas con acta y firma
- ✅ Reportes confiables al 100%
- ✅ Paz y salvo generado en <1 minuto
- ✅ Disponibilidad >99% por 7 días
- ✅ Adopción de 5+ usuarios simultáneos sin problemas

---

## 🎯 Flujos Principales en MVP

### Flujo 1: Entrega de Elementos

```
1. Bodeguero accede a sistema
2. Selecciona "Nueva Entrega"
3. Busca/selecciona colaborador
4. Selecciona elemento(s) a entregar
5. Sistema valida disponibilidad
6. Ingresa cantidad
7. Guarda entrega
8. Sistema decrementa stock
9. (MVP v2) Genera acta PDF
10. (MVP v2) Captura firma digital
11. (MVP v2) Descarga/imprime acta
```

### Flujo 2: Devolución de Elementos

```
1. Bodeguero accede a sistema
2. Selecciona "Nueva Devolución"
3. Busca/selecciona colaborador
4. Selecciona elemento(s) a devolver
5. Ingresa cantidad devuelta
6. Selecciona motivo
7. Guarda devolución
8. Sistema incrementa stock
```

### Flujo 3: Generar Paz y Salvo

```
1. Administrador selecciona colaborador
2. Sistema valida que no hay entregas pendientes
3. Sistema valida que no hay devoluciones pendientes
4. Genera documento paz y salvo
5. Descarga/imprime
6. Marca colaborador como retirado
```

---

## 🛠️ Requisitos Técnicos MVP

### Backend

- Node.js LTS
- Express
- Prisma ORM
- MySQL 8.0
- JWT para autenticación
- CORS configurado

### Frontend

- React 18+
- Vite
- Tailwind CSS
- React Router v6
- Axios para HTTP
- Formik para formularios
- TanStack Table para tablas

### DevOps

- Docker para contenerización
- GitHub para versionamiento
- CI/CD básico (opcional MVP v1)
- Servidor de staging para MVP v2

---

## 📅 Timeline MVP

| Actividad | Semana | Duración | Hito |
|---|---|---|---|
| Setup inicial | 1 | 1-2 días | Repos creados |
| BD y modelos | 1 | 3-4 días | Schema definido |
| API Colaboradores | 1-2 | 3 días | CRUD funcional |
| API Inventario | 2 | 3 días | CRUD funcional |
| API Entregas | 2-3 | 4 días | Lógica de decremento |
| Frontend base | 2 | 2 días | Layout y navegación |
| Pantalla entregas | 3 | 3 días | UI funcional |
| Testing | 3-4 | 3 días | Tests > 80% |
| **MVP v1 Go** | **4** | - | **Piloto 3 usuarios** |
| Actas PDF | 5 | 2 días | Generación OK |
| Firma Digital | 5 | 2 días | Canvas OK |
| Reportes | 6 | 3 días | Exports OK |
| Paz y Salvo | 6 | 2 días | Generación OK |
| Testing v2 | 6 | 2 días | Tests adicionales |
| Capacitación | 7 | 1-2 días | Usuarios entrenados |
| **MVP v2 Go** | **7** | - | **Producción** |

---

## 💰 Inversión MVP

| Concepto | Costo |
|---|---|
| Desarrollo Backend | $X,XXX |
| Desarrollo Frontend | $X,XXX |
| Testing & QA | $X,XXX |
| DevOps & Deployment | $X,XXX |
| Capacitación | $X,XXX |
| Infraestructura Cloud | $X,XXX |
| **Total MVP** | **$XX,XXX** |

---

## 🚀 Transición a Productivo

### Criterios Go/No-Go

- ✅ Cero defectos críticos
- ✅ Cero datos perdidos en tests
- ✅ >99% disponibilidad por 7 días
- ✅ Usuarios piloto satisfechos (>3.5/5)
- ✅ Capacitación completada
- ✅ Runbooks documentados
- ✅ Plan de rollback preparado

### Rollout Strategy

**Fase 1:** Bodega Central (1 semana)  
**Fase 2:** Bodega Secundaria (1 semana)  
**Fase 3:** Todas las bodegas + usuarios (2-3 semanas)

---

## 📋 Referencias

- [Contexto del Proyecto](01_Contexto_del_Proyecto.md)
- [Objetivos del Sistema](02_Objetivos_del_Sistema.md)
- [Alcance Futuro](04_Alcance_Futuro.md)
- [Requerimientos Funcionales](../02_Requerimientos/01_Requerimientos_Funcionales.md)

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0  
**Estado:** 🟡 En Revisión
