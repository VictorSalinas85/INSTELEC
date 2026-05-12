# INSTELEC Dotación & EPP - SDD (Spec Driven Design)

## 📋 Introducción

Este documento es el punto de entrada a la documentación del proyecto **INSTELEC Dotación & EPP**, una solución web empresarial desarrollada bajo metodología **SDD (Spec Driven Design)** con principios de **Domain Driven Design (DDD)**.

El propósito de esta carpeta `/SDD` es proporcionar especificaciones completas, claras y profesionales que sirvan como **brújula arquitectónica** para los desarrolladores, garantizando que el código resultante sea:

- ✅ Escalable
- ✅ Mantenible
- ✅ Seguro
- ✅ Auditado
- ✅ Trazable
- ✅ Modular

---

## 📁 Estructura de Carpetas SDD

```
SDD/
├── 00_General/                      # Contexto y visión del proyecto
├── 01_Dominio/                      # DDD: Entidades, agregados, contextos
├── 02_Requerimientos/               # Funcionales, no-funcionales, historias de usuario
├── 03_Procesos/                     # Flujos de negocio y casos de uso
├── 04_Modelo_Datos/                 # Esquema de base de datos MySQL
├── 05_UI_UX/                        # Interfaces, componentes, navegación
├── 06_Backend/                      # Arquitectura REST, servicios, validaciones
├── 07_Frontend/                     # Arquitectura React, rutas, componentes
├── 08_Seguridad/                    # Autenticación, autorización, auditoría
├── 09_Reportes/                     # Reportes operativos y gerenciales
└── 10_Plan_Implementacion/          # Roadmap, MVP, backlog, checklist
```

---

## 🎯 Objetivo General

Desarrollar un **sistema integrado de gestión de dotación y EPP** que permita a INSTELEC S.A.S. controlar de manera eficiente:

- Inventarios de dotación, EPP, herramientas y activos
- Entregas a colaboradores con trazabilidad completa
- Devoluciones y reconciliaciones
- Actas digitales con firma electrónica
- Reportes por empleado, proyecto y bodega
- Paz y salvo de colaboradores

---

## 🔍 Stack Tecnológico

| Componente | Tecnología | Justificación |
|---|---|---|
| **Frontend** | React + Vite | Desarrollo rápido, HMR, optimización moderna |
| **Estilos** | Tailwind CSS | Utilidades, responsive, escalable |
| **Backend** | Node.js + Express | JavaScript full-stack, no-bloqueante |
| **ORM** | Prisma | Type-safe, migraciones, developer-friendly |
| **Base de datos** | MySQL | Relacional, confiable, escalable |
| **PDF** | Puppeteer/pdf-lib | Generación dinámica de actas |
| **Firma digital** | Canvas HTML5 | Captura de firma cliente-side |
| **Reportes** | ExcelJS | Exportación de datos avanzada |
| **Dev Tools** | VS Code | Editor profesional |

---

## 📚 Cómo Usar Esta Documentación

### Lectura Sugerida por Rol

**Para Arquitectos y Líderes Técnicos:**
1. Este README
2. [01_Contexto_del_Proyecto.md](01_Contexto_del_Proyecto.md)
3. [01_Dominio/04_Contextos_Delimitados.md](../01_Dominio/04_Contextos_Delimitados.md)
4. [04_Modelo_Datos/01_Modelo_Conceptual.md](../04_Modelo_Datos/01_Modelo_Conceptual.md)

**Para Desarrolladores Backend:**
1. [06_Backend/01_Arquitectura_Backend.md](../06_Backend/01_Arquitectura_Backend.md)
2. [04_Modelo_Datos/03_Modelo_Fisico_MySQL.md](../04_Modelo_Datos/03_Modelo_Fisico_MySQL.md)
3. [02_Requerimientos/05_Casos_de_Uso.md](../02_Requerimientos/05_Casos_de_Uso.md)
4. [03_Procesos/](../03_Procesos/)

**Para Desarrolladores Frontend:**
1. [07_Frontend/01_Arquitectura_Frontend.md](../07_Frontend/01_Arquitectura_Frontend.md)
2. [05_UI_UX/03_Pantallas_Principales.md](../05_UI_UX/03_Pantallas_Principales.md)
3. [07_Frontend/02_Rutas_y_Paginas.md](../07_Frontend/02_Rutas_y_Paginas.md)

**Para Analistas de Negocio:**
1. [01_Contexto_del_Proyecto.md](01_Contexto_del_Proyecto.md)
2. [02_Requerimientos/03_Historias_de_Usuario.md](../02_Requerimientos/03_Historias_de_Usuario.md)
3. [03_Procesos/](../03_Procesos/)

---

## ⚙️ Principios Arquitectónicos

Este proyecto se fundamenta en:

### 1. **Domain Driven Design (DDD)**
- Lenguaje ubicuo compartido
- Contextos delimitados claramente
- Entidades con identidad
- Value Objects inmutables
- Agregados cohesivos

### 2. **Arquitectura Limpia**
- Separación clara de capas
- Independencia de frameworks
- Testabilidad alta
- Bajo acoplamiento

### 3. **SOLID Principles**
- Single Responsibility
- Open/Closed
- Liskov Substitution
- Interface Segregation
- Dependency Inversion

### 4. **Event Sourcing & CQRS** (considerado para futuro)
- Auditoría completa de eventos
- Trazabilidad histórica
- Escalabilidad horizontal

---

## 📊 Diagrama de Contextos Delimitados

```
┌─────────────────────────────────────────────────────────┐
│         INSTELEC Dotación & EPP - Sistema Central       │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Colaboradores│  │  Inventario  │  │  Dotación    │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  Entregas    │  │ Devoluciones │  │  Actas PDF   │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  Reportes    │  │  Seguridad   │  │  Auditoría   │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## ✅ Criterios de Aceptación de esta Documentación

- [ ] Todos los documentos SDD están completos
- [ ] Cada documento es independiente pero referencia otros
- [ ] No hay ambigüedad en términos o conceptos
- [ ] El modelo de datos está normalizado y documentado
- [ ] Los flujos de negocio están claros y detallados
- [ ] Las decisiones técnicas están justificadas
- [ ] El checklist de inicio está completado
- [ ] Se aprobó por Liderazgo Técnico
- [ ] Se aprobó por Analista de Negocio

---

## 📌 Próximos Pasos

Una vez completada y validada esta documentación SDD:

1. **Creación de Repositorio** → Git + estructura de carpetas
2. **Setup Backend** → Node, Express, Prisma
3. **Setup Frontend** → React, Vite, Tailwind
4. **Generación de Modelos** → Basados en Modelo Físico
5. **Desarrollo Iterativo** → Según MVP y backlog
6. **Testing** → Unit, Integration, E2E

---

## 📞 Contacto y Mantenimiento

Esta documentación debe mantenerse actualizada durante todo el ciclo de vida del proyecto.

**Responsables de Actualización:**
- Arquitecto de Software (cambios arquitectónicos)
- Analista Funcional (cambios en requerimientos)
- Tech Lead (decisiones técnicas)

---

## 📄 Versionado

| Versión | Fecha | Autor | Cambios |
|---|---|---|---|
| 1.0 | 2026-04-27 | Equipo Arquitectura | Creación inicial SDD |

---

**Última actualización:** 2026-04-27  
**Estado:** 🟢 Bajo Desarrollo  
**Aprobación:** ⏳ Pendiente
