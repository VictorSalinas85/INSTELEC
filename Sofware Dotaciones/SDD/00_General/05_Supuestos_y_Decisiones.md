# Supuestos y Decisiones Arquitectónicas: INSTELEC Dotación & EPP

## 🎯 Propósito

Este documento documenta las **decisiones arquitectónicas clave** tomadas durante el diseño del sistema, junto con sus **supuestos subyacentes** y **justificaciones técnicas**. Esto asegura que futuras decisiones sean consistentes con la visión original.

---

## 📋 Matriz de Decisiones Arquitectónicas

### D1: Stack Tecnológico Base

#### Decisión
Usar **Node.js + Express + React + MySQL + Prisma** como stack primario.

#### Supuestos
- Equipo disponible con experiencia JavaScript/TypeScript
- MySQL está disponible en infraestructura corporativa
- JavaScript full-stack reduce fragmentación de skills

#### Alternativas Consideradas
| Alternativa | Ventajas | Desventajas | Razón Rechazo |
|---|---|---|---|
| Python (Django) + PostgreSQL | ORM robusto, mejor análisis | Equipo no familiarizado | Curva aprendizaje mayor |
| C# (.NET) + SQL Server | Performance, empresarial | Licencias costosas | Presupuesto limitado |
| Go + gRPC | Ultra performante | Menor comunidad | Over-engineering MVP |
| Java Spring Boot | Enterprise maduro | Infraestructura pesada | Overkill inicial |

#### Justificación Elegida
- **Tiempo de mercado:** Node.js permite desarrollo rápido
- **Escalabilidad:** Manejo eficiente de I/O no-bloqueante
- **Costo:** Stack open-source completamente
- **Talento:** Comunidad grande de devs disponibles
- **Ecosistema:** Librerías maduras y bien soportadas

#### Riesgo Mitigado
- Training en MySQL y Prisma if needed
- Evaluación técnica de candidatos en JavaScript

---

### D2: Base de Datos Relacional (MySQL vs. NoSQL)

#### Decisión
Usar **MySQL 8.0** con relaciones ACID fuertes vs. NoSQL.

#### Supuestos
- Los datos son altamente estructurados
- Integridad referencial es crítica (auditoría)
- Transacciones ACID requeridas para entregas

#### Alternativas Consideradas
| Opción | Caso Ideal |
|---|---|
| MongoDB | Datos no estructurados, escalabilidad horizontal pura |
| DynamoDB | Aplicación serverless con escalabilidad extrema |
| Firebase | MVP rápido con pocas entidades |

#### Justificación
- **Integridad:** Entregas debe ser atómicas (se decrementa stock O falla todo)
- **Auditoría:** Relaciones 1:N complejas entre movimientos
- **Reportes:** Queries complejas con JOINs múltiples
- **Integración Futura:** ERP esperado también usa relacional

#### Riesgo Mitigado
- Evaluación periódica si escalabilidad se convierte en problema
- Réplicas read-only para reportes heavy si necesario

---

### D3: ORM - Prisma vs. Sequelize vs. TypeORM

#### Decisión
Usar **Prisma ORM** como abstracción de base de datos.

#### Supuestos
- Type safety es importante para auditoría
- Migraciones automáticas ahorran tiempo
- Schema-first development es más claro

#### Comparativa
| Aspecto | Prisma | Sequelize | TypeORM |
|---|---|---|---|
| Type Safety | 🟢 Excelente | 🟡 Bueno | 🟢 Excelente |
| Migraciones | 🟢 Automáticas | 🟡 Manual | 🟡 Manual |
| Developer Experience | 🟢 Excelente | 🟡 Bueno | 🟡 Bueno |
| Performance | 🟡 Bueno | 🟢 Excelente | 🟢 Excelente |
| Comunidad | 🟢 Creciendo | 🟢 Grande | 🟢 Grande |

#### Justificación
- **Schema Clarity:** Definición clara en schema.prisma
- **Type Generation:** Tipos auto-generados de BD
- **Migraciones:** Menos errores con migraciones automáticas
- **Dev Speed:** Scaffolding más rápido

---

### D4: Frontend - React + Vite vs. Next.js

#### Decisión
Usar **React 18 + Vite** en lugar de Next.js para el MVP.

#### Supuestos
- MVP es principalmente dashboard/CRUD
- SSR no es requerido inicialmente
- SPA es suficiente para requisitos

#### Alternativas
| Framework | Cuándo Usar |
|---|---|
| **Next.js** | Necesitas SSR, APIs integradas, SEO |
| **React + Vite** | SPA puro, máxima flexibilidad |
| **Vue + Nuxt** | Equipo familiarizado con Vue |
| **Svelte** | Performance ultra-optimizado |

#### Justificación
- **Flexibilidad:** Máximo control sobre arquitectura
- **Vite:** Bundler súper rápido (HMR < 100ms)
- **Simplicity:** No necesitamos features de Next.js aún
- **Tailwind:** Stack perfecto con Tailwind CSS
- **Futuro:** Migratable a Next.js si se necesita

#### Riesgo Mitigado
- Arquitectura preparada para SSR en futuro si necesario

---

### D5: Estilos - Tailwind CSS vs. CSS-in-JS

#### Decisión
Usar **Tailwind CSS** con archivo CSS global vs. CSS-in-JS.

#### Supuestos
- Equipo prefiere clases utilitarias
- DX (Developer Experience) es crítica
- Performance en browser no es cuello de botella

#### Alternativas
| Opción | Ventajas | Desventajas |
|---|---|---|
| **Tailwind** | Rápido, consistente, bajo bundle | Archivos HTML largos |
| **Styled Components** | JS-powered, dynamic | Runtime overhead |
| **Emotion** | CSS-in-JS ligero | Curva aprendizaje |
| **SASS** | Powerful, familiar | Requiere build step |

#### Justificación
- **Velocidad de desarrollo:** Clases predefinidas aceleran UI
- **Consistencia:** Design tokens centralizados
- **Bundle:** CSS puro vs. JS runtime
- **Responsive:** Utilities para mobile-first

---

### D6: Autenticación - JWT vs. Sessions

#### Decisión
Usar **JWT (JSON Web Tokens)** con refresh tokens para estatelessness.

#### Supuestos
- Sistema puede ser stateless (mejor escalabilidad)
- No hay requisitos de revocación inmediata aún
- Futura integración con Azure AD requerirá tokens

#### Justificación
- **Statelessness:** Backend sin sesiones en servidor
- **Escalabilidad:** Sin sincronización entre servidores
- **Mobile-Ready:** Mejor para future mobile app
- **SSO Ready:** Compatible con Azure AD/OIDC

#### Token Strategy
```
Access Token:  JWT corta vida (15 min)
Refresh Token: JWT larga vida (7 días)
```

#### Seguridad
- HTTPS obligatorio
- HttpOnly cookies para refresh token
- Rotación de secrets

---

### D7: API REST vs. GraphQL

#### Decisión
Usar **API REST** siguiendo especificación OpenAPI 3.0.

#### Supuestos
- Requerimientos no son de "federated queries" complejas
- REST es standard en empresa
- GraphQL agrega complejidad prematura

#### Caso GraphQL
- Múltiples clientes con requerimientos diversos
- Necesidad de optimización de queries
- Datos altamente relacionales

#### Justificación MVP
- **Simplicidad:** Endpoint claro por recurso
- **Cacheabilidad:** HTTP caching estándar
- **Debugging:** Fácil con postman/curl
- **Estándar:** OpenAPI genera documentación automática

#### Futuro
- GraphQL podría considerarse en v3.0 si escala lo justifica

---

### D8: Generación de PDF - Puppeteer vs. pdf-lib

#### Decisión
Usar **pdf-lib** para MVP (más ligero), **Puppeteer** si se necesita HTML complejo.

#### Supuestos
- Actas son relativamente simples inicialmente
- Presupuesto de servidor es limitado
- Performance de generación <1 segundo es requerida

| Herramienta | Peso | Complejidad | Velocidad | Ideal Para |
|---|---|---|---|---|
| **pdf-lib** | 🟢 Ligero | 🟡 Media | 🟢 Muy rápido | Documentos simples |
| **Puppeteer** | 🔴 Pesado | 🟢 Fácil | 🟡 Lento | HTML complejo |

#### Justificación
- **Performance:** pdf-lib genera en <200ms
- **Recursos:** Puppeteer requiere Chrome (500MB+)
- **Simplicidad:** pdf-lib es library puro

#### Migración
- Si se complejiza acta → Puppeteer
- Infrastructure preparada para ambas

---

### D9: Firma Digital - Canvas vs. Certificado

#### Decisión
**MVP v2:** Canvas HTML5 (no repudiable)  
**v2.1:** Certificado digital (legalmente vinculante)

#### Supuestos
- MVP v2 prioriza time-to-market
- Firma certificada requiere PKI y auditoría
- Canvas es suficiente como inicio

#### Seguridad Canvas
```
┌─ Canvas Captura
├─ Firma como PNG/SVG
├─ Almacenada en BD
├─ Anexada a PDF
└─ Histórico preservado
```

#### Certificado Digital (v2.1)
```
┌─ Solicitud certificado
├─ Firma con clave privada
├─ Validación CONPES 3701
├─ Timestamp Server
└─ Repudiación imposible
```

#### Justificación Staged
- **Rápido:** Canvas es trivial implementar
- **Legal:** Canvas + Auditoría trail es suficiente para MVP
- **Upgrade:** Certificado es adición, no reemplazo

---

### D10: Arquitectura - Monolito vs. Microservicios

#### Decisión
**MVP:** Monolito modular  
**v3.0+:** Evaluar microservicios

#### Supuestos
- MVP necesita velocidad, no complejidad
- Microservicios agregan overhead operacional
- Equipo es <10 personas

#### Monolito Modular (No Bola de Lodo)
```
src/
├── modules/
│   ├── collaborators/
│   ├── inventory/
│   ├── deliveries/
│   ├── returns/
│   ├── reports/
│   └── security/
├── shared/
│   ├── middleware/
│   ├── utils/
│   ├── types/
│   └── database/
└── config/
```

#### Justificación
- **Complejidad:** Microservicios <10 devs es overhead
- **Deployment:** 1 contenedor es simple
- **DDD:** Bounded contexts sin IPC
- **Evolución:** Migratable a microservicios luego

#### Cuando Migrar a Microservicios
- >20 developers
- Escalabilidad diferenciada por módulo
- Múltiples equipos independientes

---

### D11: Almacenamiento de Archivos - Local vs. Cloud

#### Decisión
**MVP:** Almacenamiento local (filesystem)  
**v2.1+:** Azure Blob Storage

#### Supuestos
- MVP en servidor único
- PDFs son relativamente pocos
- Infraestructura local disponible

#### Transición
```
MVP (Filesystem)
    ↓
v2.1 (Azure Blob)
    ↓
v3.0 (CDN + Blob)
```

#### Justificación Staged
- **MVP:** Cero complejidad, configuración mínima
- **v2.1:** Backups automáticos, replicación
- **v3.0:** Performance global, caching

---

### D12: Testing - Niveles y Estrategia

#### Decisión
Pirámide de testing: 70% Unit, 20% Integration, 10% E2E

#### Supuestos
- Calidad crítica por auditoría
- Deuda técnica es enemiga
- Coverage >80% es mandatorio

#### Herramientas
- **Backend:** Jest, Supertest
- **Frontend:** Vitest, React Testing Library
- **E2E:** Playwright

#### Justificación
```
          E2E (10%)
         /         \
    Integration     \
      (20%)          \
     /      \         \
  Unit Tests (70%)     \
  (Fast, Cheap)    (Slow, Real)
```

#### Métricas
- Líneas: >80% cobertura
- Funciones: >90% cobertura
- Branches: >80% cobertura

---

### D13: Logging y Observabilidad

#### Decisión
Usar **Winston** para logs + **ELK Stack** (futuro)

#### Supuestos
- Auditoría requiere logging exhaustivo
- Performance logging crítica
- Debugging remoto sin SSH

#### Niveles de Log
```
ERROR   → Errores que requieren intervención
WARN    → Situaciones anómalas
INFO    → Eventos operacionales (entregas, devoluciones)
DEBUG   → Información para debugging
TRACE   → Detalles granulares de ejecución
```

#### Justificación
- **Winston:** Logger de facto en Node.js
- **Structured logs:** JSON para parsing
- **Centralized:** ELK Stack en futuro

---

### D14: Versionamiento de API

#### Decisión
**No versionamiento en URL** → Versionamiento semántico

#### Supuestos
- Cambios breaking evitables
- Compatibility backwards importante
- API única versión

#### Principios
- GET y POST son seguros (sin Breaking)
- DELETE campos → Son opcionales/deprecated
- Nuevos campos → Al final de entidad
- Nuevo endpoint → /v2/resource (solo si necesario)

#### Justificación
- **Simplicidad:** Una versión es fácil de mantener
- **Compatibilidad:** Los clientes no rompen
- **Evolución:** Cambios son aditivos

---

### D15: Seguridad - OWASP Top 10

#### Decisión
Implementar todos los controles OWASP desde MVP.

#### Supuestos
- Datos de empleados son sensibles
- Cumplimiento normativo requerido
- Security debt es costoso luego

#### Controles MVP
1. SQL Injection → Prisma parametrizado
2. Autenticación débil → JWT + bcrypt
3. XSS → React escaping + CSP headers
4. CSRF → SameSite cookies
5. Componentes desactualizados → Dependabot
6. Validación → Zod + Backend validation
7. Falta de HTTPS → HTTPS obligatorio
8. Insegura deserlización → JSON.parse seguro
9. Broken access control → RBAC desde inicio
10. Logging insuficiente → Winston exhaustivo

---

## 🎯 Principios de Diseño

### P1: DDD (Domain Driven Design)
- Lenguaje ubicuo consistente
- Contextos delimitados claros
- Entities y Value Objects
- Aggregate Roots

### P2: Clean Architecture
- Independencia de frameworks
- Business logic agnóstico
- Testeable sin mocka
- Claridad de dependencias

### P3: SOLID Principles
- Responsabilidad única
- Abierto-cerrado
- Substitución Liskov
- Segregación interfaz
- Inversión dependencias

### P4: Unix Philosophy
- Do one thing well
- Composable
- Fail fast
- Explicit over implicit

---

## 📊 Matriz de Decisiones

| ID | Decisión | Stack | Alternativa | Razón | Riesgo | Mitigation |
|---|---|---|---|---|---|---|
| D1 | Stack Base | Node+React+MySQL | Python+Django | Equipo skill | Deuda técnica | Training |
| D2 | BD | MySQL | MongoDB | Integridad ACID | Escalabilidad | Replicas + Cache |
| D3 | ORM | Prisma | Sequelize | Type safety | Adopción | Ejemplos |
| D4 | Frontend | React+Vite | Next.js | MVP simplicidad | SSR futura | Migratable |
| D5 | Estilos | Tailwind | CSS-in-JS | Velocidad | Bundle | Purge CSS |
| D6 | Auth | JWT | Sessions | Scalability | No revocación | Whitelist |
| D7 | API | REST | GraphQL | Simplicity | Clients diversos | v3.0 eval |
| D8 | PDF | pdf-lib | Puppeteer | Performance | Complejidad acta | Puppeteer fallback |
| D9 | Firma | Canvas | Certificado | Time-to-market | No legal binding | v2.1 upgrade |
| D10 | Arch | Monolito | Microservicios | Equipo pequeño | Escalabilidad | Modularidad |
| D11 | Archivos | Local | Azure Blob | Simplicidad | Backups | v2.1 migrate |
| D12 | Testing | Pirámide | Manual | Auditoría | False positives | Review process |
| D13 | Logging | Winston | Custom | Standards | Performance | Sampling logs |
| D14 | API Version | Semántico | URL version | Compatibilidad | Confusion | OpenAPI docs |
| D15 | Security | OWASP | Minimal | Compliance | Performance | WAF rules |

---

## ⚙️ Revisión de Decisiones

Las decisiones arquitectónicas deben revisarse en:

- ✅ Fin de MVP v1 (¿Funciona?)
- ✅ Fin de MVP v2 (¿Escala?)
- ✅ 3 meses post-go-live (¿Problemas reales?)
- ✅ Anualmente (¿Stack aún vigente?)

---

## 📚 Referencias

- [OWASP Top 10](https://owasp.org/Top10/)
- [DDD Eric Evans](https://www.domainlanguage.com/ddd/)
- [Clean Architecture Robert Martin](https://blog.cleancoder.com/)
- [SOLID Principles](https://en.wikipedia.org/wiki/SOLID)

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0  
**Estado:** 🟡 En Revisión
