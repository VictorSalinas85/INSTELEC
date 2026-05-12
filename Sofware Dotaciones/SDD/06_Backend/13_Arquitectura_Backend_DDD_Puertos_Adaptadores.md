# 13 - Arquitectura Backend DDD + Puertos y Adaptadores

## 1. Objetivo

Definir la arquitectura backend del sistema **INSTELEC Dotaciones y Seguridad** bajo un enfoque **DDD** basado en **Puertos y Adaptadores** o arquitectura hexagonal.

El objetivo es separar estrictamente:

- Dominio de negocio.
- Casos de uso.
- DTOs de entrada y salida.
- Puertos de entrada y salida.
- Adaptadores.
- Acceso a base de datos.
- Exposición HTTP/API.
- Integración futura con RPA y SIESA.

---

## 2. Principios obligatorios

| Principio | Regla |
|---|---|
| DDD | El dominio debe estar separado por subdominios funcionales. |
| Puertos y adaptadores | La lógica de negocio no debe depender de frameworks, base de datos o controladores HTTP. |
| SOLID estricto | Cada clase/servicio debe tener una responsabilidad clara. |
| Servicios de dominio con un solo método | Cada servicio de dominio debe ejecutar una sola operación de negocio. |
| Infraestructura aislada | Base de datos, Prisma/MySQL, controllers, endpoints, RPA, SIESA y jobs deben estar en infraestructura. |
| Aplicación orquestadora | Los casos de uso coordinan operaciones, implementan puertos de entrada y usan puertos de salida. |
| Dominio limpio | El dominio no debe importar Express, Prisma, MySQL, HTTP, DTOs ni frameworks externos. |
| DTOs en aplicación | Los request/response DTO deben vivir en aplicación. |
| Interfaces primero | Todo caso de uso implementa un puerto `in`; todo acceso externo depende de un puerto `out`. |

---

## 3. Estructura base obligatoria

```text
backend/
  src/
    domain/
      models/
      services/
      ports/
        in/
        out/

    application/
      dto/
        request/
        response/
      use-cases/
      adapters/

    infrastructure/
      persistence/
      controllers/
      routes/
      config/
      security/
      rpa/
      siesa/
      jobs/
      logging/

    shared/
      errors/
      result/
      constants/
      utils/
```

---

## 4. Domain

```text
src/domain/
  models/
    seguridad/
    colaboradores/
    inventario/
    entregas/
    documentos/
    siesa/
    auditoria/

  services/
    seguridad/
    colaboradores/
    inventario/
    entregas/
    documentos/
    siesa/
    auditoria/

  ports/
    in/
      seguridad/
      colaboradores/
      inventario/
      entregas/
      documentos/
      siesa/
      auditoria/

    out/
      seguridad/
      colaboradores/
      inventario/
      entregas/
      documentos/
      siesa/
      auditoria/
```

---

## 5. Modelos por subdominio

### Seguridad

```text
Usuario.ts
Rol.ts
Permiso.ts
```

### Colaboradores

```text
Colaborador.ts
Cargo.ts
CentroOperacion.ts
CentroCosto.ts
Proyecto.ts
UnidadNegocio.ts
GrupoEmpleado.ts
```

### Inventario

```text
InventarioSiesaSnapshot.ts
Bodega.ts
TipoInventarioSiesa.ts
ItemInventario.ts
DisponibilidadOperativa.ts
```

### Entregas

```text
Entrega.ts
EntregaDetalle.ts
EstadoEntrega.ts
EstadoSiesa.ts
TrazabilidadEntrega.ts
```

### Documentos

```text
DocumentoGenerado.ts
PazSalvo.ts
EstadoDocumento.ts
EstadoFirma.ts
```

### SIESA / RPA

```text
SiesaConexion.ts
SiesaCredencial.ts
SiesaImportacion.ts
SiesaSalidaInventario.ts
SiesaSalidaInventarioDetalle.ts
RpaEjecucion.ts
RpaPaso.ts
```

### Auditoría

```text
AuditoriaEvento.ts
```

---

## 6. Servicios de dominio

Regla obligatoria:

```text
Un servicio = una operación de negocio = un método público principal.
```

Ejemplos:

```text
CalcularDisponibilidadOperativaService.execute(...)
ValidarCantidadDisponibleEntregaService.execute(...)
DeterminarEstadoSiesaEntregaService.execute(...)
ValidarDocumentoFirmadoParaConciliacionService.execute(...)
ValidarConexionSiesaConfiguradaService.execute(...)
```

---

## 7. Ports

Los puertos viven en `domain/ports`.

```text
src/domain/ports/
  in/
  out/
```

### 7.1 Puertos de entrada

Los puertos `in` son interfaces implementadas por los casos de uso.

Ejemplos:

```text
CrearEntregaDotacionPort
RegistrarSdiEntregaPort
GenerarActaEntregaPort
RegistrarFirmaEntregaPort
ConciliarEntregaSiesaPort
SincronizarPersonalSiesaPort
SincronizarInventarioSiesaPort
ConfigurarConexionSiesaPort
EjecutarRpaSalidaSdiPort
```

Ejemplo conceptual:

```ts
export interface CrearEntregaDotacionPort {
  execute(request: CrearEntregaDotacionRequestDto): Promise<CrearEntregaDotacionResponseDto>;
}
```

### 7.2 Puertos de salida

Los puertos `out` son interfaces usadas para acceder a base de datos, RPA, SIESA, documentos, firma digital o servicios externos.

Ejemplos:

```text
UsuarioRepositoryPort
ColaboradorRepositoryPort
InventarioSnapshotRepositoryPort
EntregaRepositoryPort
DocumentoGeneradoRepositoryPort
SiesaConexionRepositoryPort
RpaSalidaSdiPort
RpaSessionPort
AuditoriaEventoRepositoryPort
```

---

## 8. Application

```text
src/application/
  dto/
    request/
    response/
  use-cases/
  adapters/
```

### 8.1 DTOs

```text
src/application/dto/request/
src/application/dto/response/
```

Reglas:

- Los controladores transforman HTTP request a DTO.
- Los casos de uso reciben DTOs, no objetos HTTP.
- Los DTOs no contienen lógica de negocio.
- Los DTOs deben ser específicos por caso de uso.

### 8.2 Casos de uso

Los casos de uso viven en:

```text
src/application/use-cases/
```

Reglas:

- Implementan puertos `in`.
- Orquestan servicios de dominio y puertos `out`.
- No acceden directamente a Prisma, MySQL, Express o controladores.
- No contienen lógica técnica de infraestructura.

Ejemplo:

```ts
export class CrearEntregaDotacionUseCase implements CrearEntregaDotacionPort {
  constructor(
    private readonly entregaRepository: EntregaRepositoryPort,
    private readonly inventarioRepository: InventarioSnapshotRepositoryPort,
    private readonly validarCantidadDisponible: ValidarCantidadDisponibleEntregaService,
    private readonly auditoriaRepository: AuditoriaEventoRepositoryPort
  ) {}

  async execute(request: CrearEntregaDotacionRequestDto): Promise<CrearEntregaDotacionResponseDto> {
    // Orquestación
  }
}
```

### 8.3 Adaptadores de aplicación

Los adaptadores en `application/adapters` implementan puertos `out` y llaman métodos de infraestructura.

```text
src/application/adapters/
  seguridad/
  colaboradores/
  inventario/
  entregas/
  documentos/
  siesa/
  auditoria/
```

Ejemplo:

```ts
export class InventarioRepositoryAdapter implements InventarioSnapshotRepositoryPort {
  constructor(private readonly inventarioPersistence: InventarioPersistence) {}

  async findSnapshotByFilters(filters: InventarioFilters) {
    return this.inventarioPersistence.findByFilters(filters);
  }
}
```

---

## 9. Infrastructure

```text
src/infrastructure/
  persistence/
  controllers/
  routes/
  config/
  security/
  rpa/
  siesa/
  jobs/
  logging/
```

### 9.1 Persistence

Todo manejo directo con base de datos vive en:

```text
src/infrastructure/persistence/
```

Aquí se permite Prisma/MySQL.

Reglas:

- No contiene reglas de negocio.
- No recibe request HTTP.
- Retorna datos a adaptadores de aplicación.

### 9.2 Controllers y Routes

La exposición de endpoints vive en infraestructura.

```text
src/infrastructure/controllers/
src/infrastructure/routes/
```

Reglas:

- Los controllers reciben HTTP.
- Crean DTO request.
- Llaman puertos de entrada/casos de uso.
- Devuelven DTO response.
- No acceden directamente a persistence.
- No contienen lógica de negocio.

### 9.3 RPA y SIESA

```text
src/infrastructure/rpa/
  RpaSessionManager.ts
  RpaSiesaLoginClient.ts
  RpaSiesaSalidaSdiClient.ts
  RpaSiesaInventarioClient.ts
  RpaSiesaPersonalClient.ts

src/infrastructure/siesa/
  SiesaComercialClient.ts
  SiesaNominaClient.ts
  SiesaExcelParser.ts
  SiesaExportDownloader.ts
```

Reglas:

- RPA ejecuta pasos técnicos.
- RPA no decide reglas de negocio.
- La decisión de continuar, generar acta o conciliar vive en casos de uso/dominio.

### 9.4 Jobs

```text
src/infrastructure/jobs/
  SincronizarPersonalSiesaJob.ts
  SincronizarInventarioSiesaJob.ts
```

Reglas:

- Los jobs cada 24 horas invocan casos de uso.
- Los jobs no procesan negocio directamente.
- Deben registrar ejecución, errores y auditoría.

---

## 10. Subdominios principales

| Subdominio | Responsabilidad |
|---|---|
| Seguridad | Usuarios, roles, permisos, autenticación. |
| Colaboradores | Personal activo, cargos, CO, centros de costo, proyectos. |
| Inventario | Snapshot SIESA, bodegas, referencias, disponibilidad operativa. |
| Entregas | Entrega de dotación/EPP, detalle, estados, conciliación. |
| Documentos | Actas, paz y salvo, firma digital/manual. |
| SIESA/RPA | Conexiones, credenciales, sincronización, salida SDI, logs RPA. |
| Auditoría | Eventos del sistema, trazabilidad y logs funcionales. |

---

## 11. Flujos técnicos

### 11.1 Entrega con arquitectura hexagonal

```text
HTTP Controller
  ↓
CrearEntregaDotacionRequestDto
  ↓
CrearEntregaDotacionPort
  ↓
CrearEntregaDotacionUseCase
  ↓
Servicios de dominio
  ↓
Puertos out
  ↓
Application Adapters
  ↓
Infrastructure Persistence / RPA
  ↓
MySQL / SIESA / RPA
```

### 11.2 Sincronización de inventario 24 horas

```text
SincronizarInventarioSiesaJob
  ↓
SincronizarInventarioSiesaPort
  ↓
SincronizarInventarioSiesaUseCase
  ↓
Puertos out
  ↓
Adapters
  ↓
Infrastructure RPA / Persistence
  ↓
SIESA Comercial / MySQL
```

### 11.3 Sincronización de personal 24 horas

```text
SincronizarPersonalSiesaJob
  ↓
SincronizarPersonalSiesaPort
  ↓
SincronizarPersonalSiesaUseCase
  ↓
Puertos out
  ↓
Adapters
  ↓
Infrastructure RPA / Persistence
  ↓
SIESA Nómina / MySQL
```

---

## 12. Reglas de dependencia

Permitidas:

```text
infrastructure → application → domain
application → domain
```

Prohibidas:

```text
domain → application
domain → infrastructure
application/use-cases → infrastructure/persistence directamente
controllers → persistence directamente
services/domain → Prisma
models/domain → Express o HTTP
```

---

## 13. Criterios de aceptación

| Criterio | Cumple |
|---|---|
| El backend separa domain, application e infrastructure. |  |
| Los modelos están separados por subdominio. |  |
| Los servicios de dominio tienen un solo método público principal. |  |
| Los puertos `in` viven separados de los puertos `out`. |  |
| Los casos de uso implementan puertos `in`. |  |
| Los adaptadores de aplicación implementan puertos `out`. |  |
| Los adaptadores llaman métodos de infraestructura/persistence. |  |
| La infraestructura contiene Prisma/MySQL. |  |
| La infraestructura contiene controllers y routes HTTP. |  |
| Los controllers no acceden directamente a base de datos. |  |
| El dominio no depende de frameworks. |  |
| Los DTO request/response están en aplicación. |  |
| Los jobs cada 24 horas invocan casos de uso. |  |
| RPA y SIESA están aislados en infraestructura. |  |
| Las credenciales SIESA no se exponen al frontend. |  |
---

## 14. Backend local, multiusuario y ejecución SIESA controlada

El backend se desplegará inicialmente en un servidor local y debe operar como API central para múltiples usuarios, ubicaciones y frontends.

### Decisión obligatoria

El frontend no debe manejar credenciales SIESA de usuarios finales.

Todas las operaciones contra SIESA deben ejecutarse desde backend/RPA usando credenciales técnicas controladas, cifradas y auditadas.

Los usuarios de la app pueden tener una referencia a usuario SIESA mediante:

```text
usuario_siesa_codigo
usuario_siesa_nombre
```

Estos campos son únicamente para trazabilidad y no representan autenticación directa contra SIESA.

### Flujo correcto

```text
Usuario App → Frontend → Backend Local → RPA/SIESA → Resultado → Auditoría
```

### Reglas de concurrencia

- Una entrega no puede disparar dos SDI simultáneas.
- El RPA debe usar locks de operación.
- Las sesiones SIESA deben controlarse.
- Los usuarios técnicos SIESA deben administrarse desde backend.

### Tablas relacionadas

```text
siesa_usuarios_tecnicos
rpa_sesiones_siesa
rpa_locks_operacion
usuarios_centros_operacion
usuarios_bodegas
usuarios_proyectos
api_clientes
sesiones_usuario
```

Ver documentos:

- `/SDD/00_General/23_Decision_Backend_Local_SIESA_Credenciales_Tecnicas.md`
- `/SDD/04_Modelo_Datos/14_Tablas_Complementarias_Backend_Local_Multiusuario_SIESA.md`
- `/SDD/06_Backend/14_API_Central_Multiusuario_MultiFrontend.md`
