# Schema Prisma Consolidado (Propuesta) — Alineado a DDL Canónico

| Atributo | Detalle |
|---|---|
| Documento | 13_Schema_Prisma_Consolidado.md |
| Fecha | 2026-04-28 |
| Alineación | `04_Modelo_Datos/12_DDL_MySQL_Consolidado_Corregido.md` |
| Provider | MySQL |

---

## 1. Objetivo

Este documento define una propuesta completa de `schema.prisma` coherente con el DDL canónico consolidado.

- No hay modelos huérfanos.
- Las relaciones reflejan los FKs.
- Los enums Prisma reflejan los `ENUM` del DDL.
- Se mantiene nomenclatura canónica en español.

---

## 2. `schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

// =========================
// Enums (MySQL ENUM)
// =========================

enum EntregaEstado {
  NUEVA
  PENDIENTE_FIRMA
  COMPLETADA
  CANCELADA
}

enum SiesaTipoConexion {
  NOMINA_WEB
  ENTERPRISE
}

enum SiesaAmbiente {
  DEV
  TEST
  STAGING
  PROD
}

enum SiesaEstadoConexion {
  ACTIVO
  INACTIVO
  PRUEBA_PENDIENTE
  ERROR
}

enum SiesaTipoCredencial {
  PORTAL
  SEGURIDAD_INTERNA
  NOMINA
  OTRO
}

enum SiesaAccionLog {
  CREATE
  UPDATE
  DELETE
  TEST
  ACTIVATE
  DEACTIVATE
  ENCRYPT_KEY_ROTATION
}

enum SiesaResultadoLog {
  EXITO
  FALLO
  PARCIAL
}

enum SiesaImportacionTipo {
  PERSONAL
  INVENTARIO
}

enum SiesaImportacionEstado {
  INICIADA
  EN_PROCESO
  FINALIZADA
  FINALIZADA_CON_ERRORES
  FALLIDA
}

enum EstadoConciliacionSiesa {
  pendiente_siesa
  en_elaboracion_siesa
  registrada_siesa
  conciliada_siesa
  error_siesa
  anulada
}

enum EstadoLineaSiesa {
  pendiente_siesa
  en_elaboracion_siesa
  registrada_siesa
  conciliada_siesa
  error_siesa
  anulada
}

// =========================
// Seguridad
// =========================

model Usuario {
  id             Int       @id @default(autoincrement())
  email          String    @unique @db.VarChar(255)
  nombre         String    @db.VarChar(150)
  password_hash  String    @db.VarChar(255)
  activo         Boolean   @default(true)
  ultimo_login_en DateTime? @db.DateTime(3)
  creado_en      DateTime  @default(now()) @db.DateTime(3)
  actualizado_en DateTime  @updatedAt @db.DateTime(3)

  usuarios_roles UsuarioRol[]

  entregas_creadas Entrega[] @relation("entregas_creadas")

  siesa_conexiones_creadas    SiesaConexion[] @relation("siesa_conexiones_creadas")
  siesa_conexiones_actualizadas SiesaConexion[] @relation("siesa_conexiones_actualizadas")
  siesa_credenciales_actualizadas SiesaCredencial[]
  siesa_conexiones_logs SiesaConexionLog[]

  siesa_salidas_creadas SiesaSalidaInventario[] @relation("siesa_salidas_creadas")
  siesa_salidas_actualizadas SiesaSalidaInventario[] @relation("siesa_salidas_actualizadas")

  auditoria_eventos AuditoriaEvento[]
  siesa_importaciones SiesaImportacion[]

  @@map("usuarios")
}

model Rol {
  id             Int      @id @default(autoincrement())
  codigo         String   @unique @db.VarChar(50)
  descripcion    String?  @db.VarChar(255)
  activo         Boolean  @default(true)
  creado_en      DateTime @default(now()) @db.DateTime(3)
  actualizado_en DateTime @updatedAt @db.DateTime(3)

  usuarios_roles UsuarioRol[]
  roles_permisos RolPermiso[]

  @@map("roles")
}

model Permiso {
  id             Int      @id @default(autoincrement())
  codigo         String   @unique @db.VarChar(100)
  descripcion    String?  @db.VarChar(255)
  activo         Boolean  @default(true)
  creado_en      DateTime @default(now()) @db.DateTime(3)
  actualizado_en DateTime @updatedAt @db.DateTime(3)

  roles_permisos RolPermiso[]

  @@map("permisos")
}

model UsuarioRol {
  id         Int      @id @default(autoincrement())
  usuario_id Int
  rol_id     Int
  creado_en  DateTime @default(now()) @db.DateTime(3)

  usuario Usuario @relation(fields: [usuario_id], references: [id])
  rol     Rol     @relation(fields: [rol_id], references: [id])

  @@unique([usuario_id, rol_id], map: "uk_usuarios_roles")
  @@map("usuarios_roles")
}

model RolPermiso {
  id         Int      @id @default(autoincrement())
  rol_id     Int
  permiso_id Int
  creado_en  DateTime @default(now()) @db.DateTime(3)

  rol     Rol     @relation(fields: [rol_id], references: [id])
  permiso Permiso @relation(fields: [permiso_id], references: [id])

  @@unique([rol_id, permiso_id], map: "uk_roles_permisos")
  @@map("roles_permisos")
}

// =========================
// Dimensiones / catálogos SIESA
// =========================

model Cargo {
  id             Int      @id @default(autoincrement())
  codigo_siesa   String   @unique @db.VarChar(50)
  descripcion    String   @db.VarChar(255)
  activo         Boolean  @default(true)
  creado_en      DateTime @default(now()) @db.DateTime(3)
  actualizado_en DateTime @updatedAt @db.DateTime(3)

  colaboradores Colaborador[]

  @@map("cargos")
}

model CentroOperacion {
  id             Int      @id @default(autoincrement())
  codigo_siesa   String   @unique @db.VarChar(50)
  descripcion    String   @db.VarChar(255)
  activo         Boolean  @default(true)
  creado_en      DateTime @default(now()) @db.DateTime(3)
  actualizado_en DateTime @updatedAt @db.DateTime(3)

  colaboradores Colaborador[]
  bodegas       Bodega[]
  inventario_snapshot InventarioSiesaSnapshot[]
  siesa_salidas  SiesaSalidaInventario[]

  @@map("centros_operacion")
}

model CentroCosto {
  id               Int      @id @default(autoincrement())
  codigo_siesa     String   @unique @db.VarChar(50)
  descripcion      String   @db.VarChar(255)
  mayor            String?  @db.VarChar(50)
  descripcion_mayor String? @db.VarChar(255)
  activo           Boolean  @default(true)
  creado_en        DateTime @default(now()) @db.DateTime(3)
  actualizado_en   DateTime @updatedAt @db.DateTime(3)

  colaboradores Colaborador[]

  @@map("centros_costo")
}

model Proyecto {
  id             Int      @id @default(autoincrement())
  codigo_siesa   String   @unique @db.VarChar(50)
  descripcion    String   @db.VarChar(255)
  activo         Boolean  @default(true)
  creado_en      DateTime @default(now()) @db.DateTime(3)
  actualizado_en DateTime @updatedAt @db.DateTime(3)

  colaboradores Colaborador[]

  @@map("proyectos")
}

model UnidadNegocio {
  id             Int      @id @default(autoincrement())
  codigo_siesa   String   @unique @db.VarChar(50)
  descripcion    String   @db.VarChar(255)
  activo         Boolean  @default(true)
  creado_en      DateTime @default(now()) @db.DateTime(3)
  actualizado_en DateTime @updatedAt @db.DateTime(3)

  colaboradores Colaborador[]

  @@map("unidades_negocio")
}

model GrupoEmpleado {
  id             Int      @id @default(autoincrement())
  codigo_siesa   String   @unique @db.VarChar(50)
  descripcion    String   @db.VarChar(255)
  activo         Boolean  @default(true)
  creado_en      DateTime @default(now()) @db.DateTime(3)
  actualizado_en DateTime @updatedAt @db.DateTime(3)

  colaboradores Colaborador[]

  @@map("grupos_empleados")
}

model Bodega {
  id               Int      @id @default(autoincrement())
  codigo_siesa     String   @unique @db.VarChar(50)
  descripcion      String   @db.VarChar(255)
  centro_operacion_id Int?
  activo           Boolean  @default(true)
  creado_en        DateTime @default(now()) @db.DateTime(3)
  actualizado_en   DateTime @updatedAt @db.DateTime(3)

  centro_operacion CentroOperacion? @relation(fields: [centro_operacion_id], references: [id])

  inventario_snapshot InventarioSiesaSnapshot[]
  entrega_detalle EntregaDetalle[]
  siesa_salidas_detalle SiesaSalidaInventarioDetalle[]

  @@map("bodegas")
}

model TipoInventarioSiesa {
  id             Int      @id @default(autoincrement())
  codigo_siesa   String   @unique @db.VarChar(50)
  descripcion    String   @db.VarChar(255)
  activo         Boolean  @default(true)
  creado_en      DateTime @default(now()) @db.DateTime(3)
  actualizado_en DateTime @updatedAt @db.DateTime(3)

  inventario_snapshot InventarioSiesaSnapshot[]

  @@map("tipos_inventario_siesa")
}

// =========================
// Dominio: Colaboradores
// =========================

model Colaborador {
  id                        Int       @id @default(autoincrement())
  codigo_interno_siesa       String?   @unique @db.VarChar(50)
  empleado_siesa             String?   @unique @db.VarChar(50)
  documento                  String?   @unique @db.VarChar(50)
  nombre_completo            String    @db.VarChar(150)
  ndc                        String?   @db.VarChar(20)

  estado                     String?   @db.VarChar(50)
  estado_siesa               String?   @db.VarChar(50)
  descripcion_estado_siesa    String?   @db.VarChar(255)

  cargo_id                   Int?
  centro_operacion_id        Int?
  centro_costo_id            Int?
  proyecto_id                Int?
  unidad_negocio_id          Int?
  grupo_empleado_id          Int?

  fecha_ingreso              DateTime? @db.Date
  fecha_sustitucion          DateTime? @db.Date

  descripcion_genera_etiqueta String?  @db.VarChar(255)
  notas                      String?   @db.Text

  talla_camisa               String?   @db.VarChar(50)
  talla_pantalon             String?   @db.VarChar(50)
  talla_botas                String?   @db.VarChar(50)
  talla_guantes              String?   @db.VarChar(50)
  talla_chaqueta             String?   @db.VarChar(50)

  activo                      Boolean  @default(true)
  ambiente_origen             String?  @db.VarChar(50)
  fecha_ultima_sincronizacion DateTime? @db.DateTime(3)

  creado_en                  DateTime  @default(now()) @db.DateTime(3)
  actualizado_en             DateTime  @updatedAt @db.DateTime(3)

  cargo            Cargo?          @relation(fields: [cargo_id], references: [id])
  centro_operacion CentroOperacion? @relation(fields: [centro_operacion_id], references: [id])
  centro_costo     CentroCosto?    @relation(fields: [centro_costo_id], references: [id])
  proyecto         Proyecto?       @relation(fields: [proyecto_id], references: [id])
  unidad_negocio   UnidadNegocio?  @relation(fields: [unidad_negocio_id], references: [id])
  grupo_empleado   GrupoEmpleado?  @relation(fields: [grupo_empleado_id], references: [id])

  entregas Entrega[]

  @@index([activo], map: "idx_colaboradores_activo")
  @@map("colaboradores")
}

// =========================
// Inventario SIESA Snapshot
// =========================

model InventarioSiesaSnapshot {
  id                     Int      @id @default(autoincrement())
  centro_operacion_id     Int
  bodega_id               Int
  tipo_inventario_siesa_id Int?

  referencia_siesa        String   @db.VarChar(50)
  descripcion_item        String   @db.VarChar(500)
  color                   String   @default("") @db.VarChar(100)
  talla                   String   @default("") @db.VarChar(50)
  unidad_medida           String?  @db.VarChar(20)

  cantidad_disponible_siesa Decimal @default(0) @db.Decimal(18, 4)
  costo_unitario            Decimal? @db.Decimal(18, 4)

  fecha_ultima_sincronizacion DateTime @default(now()) @db.DateTime(3)
  activo                    Boolean  @default(true)
  creado_en                 DateTime @default(now()) @db.DateTime(3)
  actualizado_en            DateTime @updatedAt @db.DateTime(3)

  centro_operacion CentroOperacion @relation(fields: [centro_operacion_id], references: [id])
  bodega          Bodega          @relation(fields: [bodega_id], references: [id])
  tipo_inventario TipoInventarioSiesa? @relation(fields: [tipo_inventario_siesa_id], references: [id])

  entrega_detalle EntregaDetalle[]
  siesa_salidas_detalle SiesaSalidaInventarioDetalle[]

  @@unique([bodega_id, referencia_siesa, color, talla], map: "uk_inventario_snapshot")
  @@index([referencia_siesa], map: "idx_inventario_snapshot_referencia")
  @@map("inventario_siesa_snapshot")
}

// =========================
// Entregas
// =========================

model Entrega {
  id                 Int         @id @default(autoincrement())
  colaborador_id      Int
  creado_por_usuario_id Int
  fecha_entrega       DateTime    @default(now()) @db.DateTime(3)
  estado              EntregaEstado @default(NUEVA)
  observaciones       String?     @db.VarChar(1000)
  creado_en           DateTime    @default(now()) @db.DateTime(3)
  actualizado_en      DateTime    @updatedAt @db.DateTime(3)
  activo              Boolean     @default(true)

  colaborador Colaborador @relation(fields: [colaborador_id], references: [id])
  creado_por  Usuario     @relation("entregas_creadas", fields: [creado_por_usuario_id], references: [id])

  detalle EntregaDetalle[]
  siesa_salida SiesaSalidaInventario?

  @@index([colaborador_id], map: "idx_entregas_colaborador")
  @@index([estado], map: "idx_entregas_estado")
  @@map("entregas")
}

model EntregaDetalle {
  id                      Int      @id @default(autoincrement())
  entrega_id              Int
  inventario_siesa_snapshot_id Int

  referencia_siesa         String   @db.VarChar(50)
  descripcion_item         String   @db.VarChar(500)
  cantidad                 Decimal  @db.Decimal(18, 4)
  unidad_medida            String?  @db.VarChar(20)
  bodega_id                Int

  estado_siesa             EstadoLineaSiesa @default(pendiente_siesa)

  creado_en               DateTime @default(now()) @db.DateTime(3)
  actualizado_en          DateTime @updatedAt @db.DateTime(3)
  activo                  Boolean  @default(true)

  entrega   Entrega @relation(fields: [entrega_id], references: [id], onDelete: Cascade)
  inventario_snapshot InventarioSiesaSnapshot @relation(fields: [inventario_siesa_snapshot_id], references: [id])
  bodega    Bodega  @relation(fields: [bodega_id], references: [id])

  siesa_salida_detalle SiesaSalidaInventarioDetalle?

  @@index([entrega_id], map: "idx_entrega_detalle_entrega")
  @@index([estado_siesa], map: "idx_entrega_detalle_estado_siesa")
  @@map("entrega_detalle")
}

// =========================
// Salidas SDI (SIESA)
// =========================

model SiesaSalidaInventario {
  id                   Int      @id @default(autoincrement())
  entrega_id           Int      @unique
  conexion_siesa_id    Int

  numero_sdi           String?  @unique @db.VarChar(20)
  fecha_documento      DateTime @db.Date
  centro_operacion_id  Int
  tercero_documento    String   @db.VarChar(50)
  nota_encabezado      String   @default("ENTREGA DE DOTACION") @db.VarChar(255)

  estado_conciliacion  EstadoConciliacionSiesa @default(pendiente_siesa)
  cantidad_lineas_solicitadas Int @default(0)
  cantidad_lineas_registradas Int @default(0)

  registrado_en_siesa_en DateTime? @db.DateTime(3)
  conciliado_en          DateTime? @db.DateTime(3)
  error_mensaje          String?   @db.Text

  creado_por_usuario_id Int
  actualizado_por_usuario_id Int?
  creado_en             DateTime @default(now()) @db.DateTime(3)
  actualizado_en        DateTime @updatedAt @db.DateTime(3)
  activo                Boolean  @default(true)

  entrega          Entrega        @relation(fields: [entrega_id], references: [id])
  conexion         SiesaConexion  @relation(fields: [conexion_siesa_id], references: [id])
  centro_operacion CentroOperacion @relation(fields: [centro_operacion_id], references: [id])

  creado_por      Usuario @relation("siesa_salidas_creadas", fields: [creado_por_usuario_id], references: [id])
  actualizado_por Usuario? @relation("siesa_salidas_actualizadas", fields: [actualizado_por_usuario_id], references: [id])

  detalle SiesaSalidaInventarioDetalle[]

  @@index([estado_conciliacion], map: "idx_siesa_salidas_estado")
  @@map("siesa_salidas_inventario")
}

model SiesaSalidaInventarioDetalle {
  id                      Int      @id @default(autoincrement())
  siesa_salida_id          Int
  entrega_detalle_id       Int
  inventario_siesa_snapshot_id Int

  numero_linea_sdi         Int?
  referencia_siesa         String   @db.VarChar(50)
  descripcion_item         String   @db.VarChar(500)
  cantidad_despachada      Decimal  @db.Decimal(18, 4)
  unidad_medida            String?  @db.VarChar(20)
  bodega_id                Int

  estado_linea             EstadoLineaSiesa @default(pendiente_siesa)
  registrado_en_siesa_en   DateTime? @db.DateTime(3)
  error_mensaje            String?   @db.Text

  creado_en               DateTime @default(now()) @db.DateTime(3)
  actualizado_en          DateTime @updatedAt @db.DateTime(3)
  activo                  Boolean  @default(true)

  siesa_salida SiesaSalidaInventario @relation(fields: [siesa_salida_id], references: [id], onDelete: Cascade)
  entrega_detalle EntregaDetalle @relation(fields: [entrega_detalle_id], references: [id])
  inventario_snapshot InventarioSiesaSnapshot @relation(fields: [inventario_siesa_snapshot_id], references: [id])
  bodega Bodega @relation(fields: [bodega_id], references: [id])

  @@unique([siesa_salida_id, entrega_detalle_id], map: "uk_siesa_salida_linea")
  @@index([estado_linea], map: "idx_siesa_salida_det_estado")
  @@map("siesa_salidas_inventario_detalle")
}

// =========================
// Conexiones SIESA
// =========================

model SiesaConexion {
  id               Int      @id @default(autoincrement())
  nombre_conexion  String   @db.VarChar(100)
  tipo_conexion    SiesaTipoConexion
  ambiente         SiesaAmbiente

  url              String?  @db.VarChar(500)
  url_logon        String?  @db.VarChar(500)
  remote_app       String?  @db.VarChar(255)
  empresa          String?  @db.VarChar(50)

  estado           SiesaEstadoConexion @default(INACTIVO)
  ultima_conexion  DateTime? @db.DateTime(3)
  ultimo_resultado String?  @db.VarChar(255)

  creado_por_usuario_id     Int
  actualizado_por_usuario_id Int?
  creado_en         DateTime @default(now()) @db.DateTime(3)
  actualizado_en    DateTime @updatedAt @db.DateTime(3)
  activo            Boolean  @default(true)

  creado_por        Usuario @relation("siesa_conexiones_creadas", fields: [creado_por_usuario_id], references: [id])
  actualizado_por   Usuario? @relation("siesa_conexiones_actualizadas", fields: [actualizado_por_usuario_id], references: [id])

  credenciales SiesaCredencial[]
  logs         SiesaConexionLog[]
  salidas      SiesaSalidaInventario[]

  @@unique([nombre_conexion, ambiente], map: "uk_siesa_conexiones_nombre_ambiente")
  @@index([tipo_conexion], map: "idx_siesa_conexiones_tipo")
  @@index([estado], map: "idx_siesa_conexiones_estado")
  @@map("siesa_conexiones")
}

model SiesaCredencial {
  id                      Int      @id @default(autoincrement())
  conexion_id              Int
  tipo_credencial          SiesaTipoCredencial

  usuario                  String   @db.VarChar(255)
  password_cifrado         Bytes    @db.Blob
  algoritmo_cifrado        String   @default("AES-256-GCM") @db.VarChar(50)
  iv                       Bytes    @db.Blob
  tag                      Bytes?   @db.Blob
  salt                     Bytes?   @db.Blob

  actualizado_por_usuario_id Int
  fecha_ultima_actualizacion DateTime @default(now()) @db.DateTime(3)
  activo                    Boolean  @default(true)

  creado_en                DateTime @default(now()) @db.DateTime(3)
  actualizado_en           DateTime @updatedAt @db.DateTime(3)

  conexion       SiesaConexion @relation(fields: [conexion_id], references: [id], onDelete: Cascade)
  actualizado_por Usuario @relation(fields: [actualizado_por_usuario_id], references: [id])

  @@unique([conexion_id, tipo_credencial, activo], map: "uk_siesa_credenciales")
  @@index([conexion_id], map: "idx_siesa_credenciales_conexion")
  @@map("siesa_credenciales")
}

model SiesaConexionLog {
  id               BigInt          @id @default(autoincrement())
  conexion_id      Int
  accion           SiesaAccionLog
  resultado        SiesaResultadoLog
  mensaje_resultado String?        @db.VarChar(1000)
  usuario_app_id   Int
  fecha_hora       DateTime        @default(now()) @db.DateTime(3)
  ip_origen        String?         @db.VarChar(45)
  user_agent       String?         @db.VarChar(500)
  sesion_id        String?         @db.VarChar(100)
  motivo_fallo     String?         @db.Text
  detalle_adicional Json?
  campos_modificados Json?

  conexion   SiesaConexion @relation(fields: [conexion_id], references: [id], onDelete: Cascade)
  usuario_app Usuario      @relation(fields: [usuario_app_id], references: [id])

  @@index([conexion_id], map: "idx_siesa_logs_conexion")
  @@index([usuario_app_id], map: "idx_siesa_logs_usuario")
  @@index([fecha_hora], map: "idx_siesa_logs_fecha")
  @@map("siesa_conexiones_logs")
}

// =========================
// Importaciones SIESA
// =========================

model SiesaImportacion {
  id             Int                @id @default(autoincrement())
  tipo_importacion SiesaImportacionTipo
  archivo_nombre String?           @db.VarChar(255)
  hash_archivo   String?           @db.VarChar(128)
  estado         SiesaImportacionEstado @default(INICIADA)
  total_registros Int              @default(0)
  total_ok       Int               @default(0)
  total_error    Int               @default(0)
  iniciado_en    DateTime          @default(now()) @db.DateTime(3)
  finalizado_en  DateTime?         @db.DateTime(3)
  usuario_id     Int
  mensaje        String?           @db.Text

  usuario Usuario @relation(fields: [usuario_id], references: [id])

  personal_staging SiesaPersonalStaging[]
  personal_errores SiesaPersonalError[]
  inventario_staging SiesaInventarioStaging[]
  inventario_errores SiesaInventarioError[]

  @@index([tipo_importacion], map: "idx_importaciones_tipo")
  @@index([estado], map: "idx_importaciones_estado")
  @@index([iniciado_en], map: "idx_importaciones_iniciado")
  @@map("siesa_importaciones")
}

model SiesaPersonalStaging {
  id             BigInt   @id @default(autoincrement())
  importacion_id Int

  codigo_interno_siesa String? @db.VarChar(50)
  empleado_siesa       String? @db.VarChar(50)
  documento            String? @db.VarChar(50)
  nombre_completo      String? @db.VarChar(150)
  ndc                  String? @db.VarChar(20)

  cargo_codigo_siesa           String? @db.VarChar(50)
  centro_operacion_codigo_siesa String? @db.VarChar(50)
  centro_costo_codigo_siesa    String? @db.VarChar(50)
  proyecto_codigo_siesa        String? @db.VarChar(50)
  unidad_negocio_codigo_siesa  String? @db.VarChar(50)
  grupo_empleado_codigo_siesa  String? @db.VarChar(50)

  estado_siesa            String? @db.VarChar(50)
  descripcion_estado_siesa String? @db.VarChar(255)
  fecha_ingreso           DateTime? @db.Date

  fila_numero   Int?
  creado_en     DateTime @default(now()) @db.DateTime(3)

  importacion SiesaImportacion @relation(fields: [importacion_id], references: [id], onDelete: Cascade)

  @@index([importacion_id], map: "idx_personal_staging_importacion")
  @@map("siesa_personal_staging")
}

model SiesaPersonalError {
  id             BigInt   @id @default(autoincrement())
  importacion_id Int
  fila_numero    Int?
  campo          String?  @db.VarChar(100)
  valor          String?  @db.VarChar(500)
  error_mensaje  String   @db.Text
  creado_en      DateTime @default(now()) @db.DateTime(3)

  importacion SiesaImportacion @relation(fields: [importacion_id], references: [id], onDelete: Cascade)

  @@index([importacion_id], map: "idx_personal_errores_importacion")
  @@map("siesa_personal_errores")
}

model SiesaInventarioStaging {
  id             BigInt   @id @default(autoincrement())
  importacion_id Int

  centro_operacion_codigo_siesa String? @db.VarChar(50)
  bodega_codigo_siesa          String? @db.VarChar(50)
  tipo_inventario_codigo_siesa String? @db.VarChar(50)

  referencia_siesa   String?  @db.VarChar(50)
  descripcion_item   String?  @db.VarChar(500)
  color              String?  @db.VarChar(100)
  talla              String?  @db.VarChar(50)
  unidad_medida      String?  @db.VarChar(20)

  cantidad_disponible_siesa Decimal? @db.Decimal(18, 4)
  costo_unitario            Decimal? @db.Decimal(18, 4)

  fila_numero   Int?
  creado_en     DateTime @default(now()) @db.DateTime(3)

  importacion SiesaImportacion @relation(fields: [importacion_id], references: [id], onDelete: Cascade)

  @@index([importacion_id], map: "idx_inventario_staging_importacion")
  @@map("siesa_inventario_staging")
}

model SiesaInventarioError {
  id             BigInt   @id @default(autoincrement())
  importacion_id Int
  fila_numero    Int?
  campo          String?  @db.VarChar(100)
  valor          String?  @db.VarChar(500)
  error_mensaje  String   @db.Text
  creado_en      DateTime @default(now()) @db.DateTime(3)

  importacion SiesaImportacion @relation(fields: [importacion_id], references: [id], onDelete: Cascade)

  @@index([importacion_id], map: "idx_inventario_errores_importacion")
  @@map("siesa_inventario_errores")
}

// =========================
// Auditoría (append-only)
// =========================

model AuditoriaEvento {
  id         BigInt   @id @default(autoincrement())
  entidad    String   @db.VarChar(100)
  entidad_id String   @db.VarChar(100)
  accion     String   @db.VarChar(50)
  usuario_id Int?
  fecha_hora DateTime @default(now()) @db.DateTime(3)
  metadata   Json?
  payload    Json?

  usuario Usuario? @relation(fields: [usuario_id], references: [id])

  @@index([entidad, entidad_id], map: "idx_auditoria_entidad")
  @@index([fecha_hora], map: "idx_auditoria_fecha")
  @@index([usuario_id], map: "idx_auditoria_usuario")
  @@map("auditoria_eventos")
}
```

---

## 3. Nota sobre frontend

Este schema Prisma es la **fuente de tipos** para servicios y DTOs del backend. El frontend debe basarse en estos contratos y en el API Contract pre-frontend:

- `06_Backend/12_API_Contract_PreFrontend.md`
# Schema Prisma Consolidado — INSTELEC Dotación & EPP

| Atributo | Detalle |
|---|---|
| Documento | 13_Schema_Prisma_Consolidado.md |
| Fecha | 2026-04-28 |
| Alineado a DDL | `04_Modelo_Datos/12_DDL_MySQL_Consolidado_Corregido.md` |
| Objetivo | Fuente única de tipos/relaciones para backend (pre-frontend) |

---

## 1. Notas

- Este schema es **propuesto** para Prisma ORM y está alineado con el DDL canónico.
- Los nombres físicos de tablas se mantienen en español mediante `@@map("...")`.
- `creado_en`/`actualizado_en` se modelan como `DateTime` con `@db.DateTime(3)`.
- `DECIMAL(18,4)` se modela como `Decimal`.

---

## 2. `schema.prisma` (canónico)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

enum TipoConexionSiesa {
  NOMINA_WEB
  ENTERPRISE
}

enum AmbienteSiesa {
  DEV
  TEST
  STAGING
  PROD
}

enum EstadoConexionSiesa {
  ACTIVO
  INACTIVO
  PRUEBA_PENDIENTE
  ERROR
}

enum TipoCredencialSiesa {
  PORTAL
  SEGURIDAD_INTERNA
  NOMINA
  OTRO
}

enum AccionConexionSiesa {
  CREATE
  UPDATE
  DELETE
  TEST
  ACTIVATE
  DEACTIVATE
  ENCRYPT_KEY_ROTATION
}

enum ResultadoConexionSiesa {
  EXITO
  FALLO
  PARCIAL
}

enum TipoImportacionSiesa {
  PERSONAL
  INVENTARIO
}

enum EstadoImportacionSiesa {
  INICIADA
  EN_PROCESO
  FINALIZADA
  FINALIZADA_CON_ERRORES
  FALLIDA
}

enum EstadoEntrega {
  NUEVA
  PENDIENTE_FIRMA
  COMPLETADA
  CANCELADA
}

enum EstadoSiesaConciliacion {
  pendiente_siesa
  en_elaboracion_siesa
  registrada_siesa
  conciliada_siesa
  error_siesa
  anulada
}

model Usuario {
  id            Int       @id @default(autoincrement())
  email         String    @unique @db.VarChar(255)
  nombre        String    @db.VarChar(150)
  passwordHash  String    @map("password_hash") @db.VarChar(255)
  activo        Boolean   @default(true)
  ultimoLoginEn DateTime? @map("ultimo_login_en") @db.DateTime(3)
  creadoEn      DateTime  @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn DateTime  @map("actualizado_en") @updatedAt @db.DateTime(3)

  usuariosRoles           UsuarioRol[]
  entregasCreadas         Entrega[]            @relation("entregas_creadas")
  siesaConexionesCreadas  SiesaConexion[]      @relation("siesa_conexiones_creadas")
  siesaConexionesEditadas SiesaConexion[]      @relation("siesa_conexiones_editadas")
  siesaCredencialesEdit   SiesaCredencial[]
  siesaLogs               SiesaConexionLog[]
  siesaSalidasCreadas     SiesaSalidaInventario[] @relation("siesa_salidas_creadas")
  siesaSalidasEditadas    SiesaSalidaInventario[] @relation("siesa_salidas_editadas")
  importacionesSiesa      SiesaImportacion[]
  auditoriaEventos        AuditoriaEvento[]

  @@map("usuarios")
}

model Rol {
  id            Int      @id @default(autoincrement())
  codigo        String   @unique @db.VarChar(50)
  descripcion   String?  @db.VarChar(255)
  activo        Boolean  @default(true)
  creadoEn      DateTime @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn DateTime @map("actualizado_en") @updatedAt @db.DateTime(3)

  usuariosRoles UsuarioRol[]
  rolesPermisos RolPermiso[]

  @@map("roles")
}

model Permiso {
  id            Int      @id @default(autoincrement())
  codigo        String   @unique @db.VarChar(100)
  descripcion   String?  @db.VarChar(255)
  activo        Boolean  @default(true)
  creadoEn      DateTime @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn DateTime @map("actualizado_en") @updatedAt @db.DateTime(3)

  rolesPermisos RolPermiso[]

  @@map("permisos")
}

model UsuarioRol {
  id        Int      @id @default(autoincrement())
  usuarioId Int      @map("usuario_id")
  rolId     Int      @map("rol_id")
  creadoEn  DateTime @map("creado_en") @default(now()) @db.DateTime(3)

  usuario Usuario @relation(fields: [usuarioId], references: [id])
  rol     Rol     @relation(fields: [rolId], references: [id])

  @@unique([usuarioId, rolId], map: "uk_usuarios_roles")
  @@map("usuarios_roles")
}

model RolPermiso {
  id        Int      @id @default(autoincrement())
  rolId     Int      @map("rol_id")
  permisoId Int      @map("permiso_id")
  creadoEn  DateTime @map("creado_en") @default(now()) @db.DateTime(3)

  rol     Rol     @relation(fields: [rolId], references: [id])
  permiso Permiso @relation(fields: [permisoId], references: [id])

  @@unique([rolId, permisoId], map: "uk_roles_permisos")
  @@map("roles_permisos")
}

model Cargo {
  id            Int      @id @default(autoincrement())
  codigoSiesa   String   @map("codigo_siesa") @unique @db.VarChar(50)
  descripcion   String   @db.VarChar(255)
  activo        Boolean  @default(true)
  creadoEn      DateTime @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn DateTime @map("actualizado_en") @updatedAt @db.DateTime(3)

  colaboradores Colaborador[]

  @@map("cargos")
}

model CentroOperacion {
  id            Int      @id @default(autoincrement())
  codigoSiesa   String   @map("codigo_siesa") @unique @db.VarChar(50)
  descripcion   String   @db.VarChar(255)
  activo        Boolean  @default(true)
  creadoEn      DateTime @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn DateTime @map("actualizado_en") @updatedAt @db.DateTime(3)

  bodegas            Bodega[]
  colaboradores      Colaborador[]
  inventarioSnapshot InventarioSiesaSnapshot[]
  siesaSalidas       SiesaSalidaInventario[]

  @@map("centros_operacion")
}

model CentroCosto {
  id              Int      @id @default(autoincrement())
  codigoSiesa     String   @map("codigo_siesa") @unique @db.VarChar(50)
  descripcion     String   @db.VarChar(255)
  mayor           String?  @db.VarChar(50)
  descripcionMayor String? @map("descripcion_mayor") @db.VarChar(255)
  activo          Boolean  @default(true)
  creadoEn        DateTime @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn   DateTime @map("actualizado_en") @updatedAt @db.DateTime(3)

  colaboradores Colaborador[]

  @@map("centros_costo")
}

model Proyecto {
  id            Int      @id @default(autoincrement())
  codigoSiesa   String   @map("codigo_siesa") @unique @db.VarChar(50)
  descripcion   String   @db.VarChar(255)
  activo        Boolean  @default(true)
  creadoEn      DateTime @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn DateTime @map("actualizado_en") @updatedAt @db.DateTime(3)

  colaboradores Colaborador[]

  @@map("proyectos")
}

model UnidadNegocio {
  id            Int      @id @default(autoincrement())
  codigoSiesa   String   @map("codigo_siesa") @unique @db.VarChar(50)
  descripcion   String   @db.VarChar(255)
  activo        Boolean  @default(true)
  creadoEn      DateTime @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn DateTime @map("actualizado_en") @updatedAt @db.DateTime(3)

  colaboradores Colaborador[]

  @@map("unidades_negocio")
}

model GrupoEmpleado {
  id            Int      @id @default(autoincrement())
  codigoSiesa   String   @map("codigo_siesa") @unique @db.VarChar(50)
  descripcion   String   @db.VarChar(255)
  activo        Boolean  @default(true)
  creadoEn      DateTime @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn DateTime @map("actualizado_en") @updatedAt @db.DateTime(3)

  colaboradores Colaborador[]

  @@map("grupos_empleados")
}

model Bodega {
  id                Int      @id @default(autoincrement())
  codigoSiesa       String   @map("codigo_siesa") @unique @db.VarChar(50)
  descripcion       String   @db.VarChar(255)
  centroOperacionId Int?     @map("centro_operacion_id")
  activo            Boolean  @default(true)
  creadoEn          DateTime @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn     DateTime @map("actualizado_en") @updatedAt @db.DateTime(3)

  centroOperacion CentroOperacion? @relation(fields: [centroOperacionId], references: [id])
  inventario      InventarioSiesaSnapshot[]
  entregaDetalles EntregaDetalle[]
  siesaSalidasDet SiesaSalidaInventarioDetalle[]

  @@index([centroOperacionId], map: "idx_bodegas_centro_operacion")
  @@map("bodegas")
}

model TipoInventarioSiesa {
  id            Int      @id @default(autoincrement())
  codigoSiesa   String   @map("codigo_siesa") @unique @db.VarChar(50)
  descripcion   String   @db.VarChar(255)
  activo        Boolean  @default(true)
  creadoEn      DateTime @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn DateTime @map("actualizado_en") @updatedAt @db.DateTime(3)

  inventario InventarioSiesaSnapshot[]

  @@map("tipos_inventario_siesa")
}

model Colaborador {
  id                       Int       @id @default(autoincrement())
  codigoInternoSiesa       String?   @map("codigo_interno_siesa") @unique @db.VarChar(50)
  empleadoSiesa            String?   @map("empleado_siesa") @unique @db.VarChar(50)
  documento                String?   @unique @db.VarChar(50)
  nombreCompleto           String    @map("nombre_completo") @db.VarChar(150)
  ndc                      String?   @db.VarChar(20)
  estado                   String?   @db.VarChar(50)
  estadoSiesa              String?   @map("estado_siesa") @db.VarChar(50)
  descripcionEstadoSiesa   String?   @map("descripcion_estado_siesa") @db.VarChar(255)

  cargoId          Int? @map("cargo_id")
  centroOperacionId Int? @map("centro_operacion_id")
  centroCostoId     Int? @map("centro_costo_id")
  proyectoId        Int? @map("proyecto_id")
  unidadNegocioId   Int? @map("unidad_negocio_id")
  grupoEmpleadoId   Int? @map("grupo_empleado_id")

  fechaIngreso      DateTime? @map("fecha_ingreso") @db.Date
  fechaSustitucion  DateTime? @map("fecha_sustitucion") @db.Date

  descripcionGeneraEtiqueta String? @map("descripcion_genera_etiqueta") @db.VarChar(255)
  notas                    String?  @db.Text

  tallaCamisa   String? @map("talla_camisa") @db.VarChar(50)
  tallaPantalon String? @map("talla_pantalon") @db.VarChar(50)
  tallaBotas    String? @map("talla_botas") @db.VarChar(50)
  tallaGuantes  String? @map("talla_guantes") @db.VarChar(50)
  tallaChaqueta String? @map("talla_chaqueta") @db.VarChar(50)

  activo                 Boolean   @default(true)
  ambienteOrigen         String?   @map("ambiente_origen") @db.VarChar(50)
  fechaUltimaSincronizacion DateTime? @map("fecha_ultima_sincronizacion") @db.DateTime(3)

  creadoEn      DateTime @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn DateTime @map("actualizado_en") @updatedAt @db.DateTime(3)

  cargo           Cargo?           @relation(fields: [cargoId], references: [id])
  centroOperacion CentroOperacion? @relation(fields: [centroOperacionId], references: [id])
  centroCosto     CentroCosto?     @relation(fields: [centroCostoId], references: [id])
  proyecto        Proyecto?        @relation(fields: [proyectoId], references: [id])
  unidadNegocio   UnidadNegocio?   @relation(fields: [unidadNegocioId], references: [id])
  grupoEmpleado   GrupoEmpleado?   @relation(fields: [grupoEmpleadoId], references: [id])

  entregas Entrega[]

  @@index([activo], map: "idx_colaboradores_activo")
  @@index([centroOperacionId], map: "idx_colaboradores_centro_operacion")
  @@map("colaboradores")
}

model InventarioSiesaSnapshot {
  id                 Int      @id @default(autoincrement())
  centroOperacionId  Int      @map("centro_operacion_id")
  bodegaId           Int      @map("bodega_id")
  tipoInventarioSiesaId Int?  @map("tipo_inventario_siesa_id")

  referenciaSiesa    String   @map("referencia_siesa") @db.VarChar(50)
  descripcionItem    String   @map("descripcion_item") @db.VarChar(500)
  color              String   @db.VarChar(100)
  talla              String   @db.VarChar(50)
  unidadMedida       String?  @map("unidad_medida") @db.VarChar(20)

  cantidadDisponibleSiesa Decimal @map("cantidad_disponible_siesa") @db.Decimal(18, 4)
  costoUnitario          Decimal? @map("costo_unitario") @db.Decimal(18, 4)

  fechaUltimaSincronizacion DateTime @map("fecha_ultima_sincronizacion") @db.DateTime(3)
  activo        Boolean  @default(true)
  creadoEn      DateTime @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn DateTime @map("actualizado_en") @updatedAt @db.DateTime(3)

  centroOperacion CentroOperacion @relation(fields: [centroOperacionId], references: [id])
  bodega         Bodega          @relation(fields: [bodegaId], references: [id])
  tipoInventario TipoInventarioSiesa? @relation(fields: [tipoInventarioSiesaId], references: [id])

  entregaDetalles EntregaDetalle[]
  siesaSalidasDet SiesaSalidaInventarioDetalle[]

  @@unique([bodegaId, referenciaSiesa, color, talla], map: "uk_inventario_snapshot")
  @@index([referenciaSiesa], map: "idx_inventario_snapshot_referencia")
  @@index([bodegaId], map: "idx_inventario_snapshot_bodega")
  @@map("inventario_siesa_snapshot")
}

model Entrega {
  id              Int        @id @default(autoincrement())
  colaboradorId   Int        @map("colaborador_id")
  creadoPorUsuarioId Int     @map("creado_por_usuario_id")

  fechaEntrega    DateTime   @map("fecha_entrega") @db.DateTime(3)
  estado          EstadoEntrega @default(NUEVA)
  observaciones   String?    @db.VarChar(1000)

  creadoEn        DateTime   @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn   DateTime   @map("actualizado_en") @updatedAt @db.DateTime(3)
  activo          Boolean    @default(true)

  colaborador     Colaborador @relation(fields: [colaboradorId], references: [id])
  creadoPor       Usuario     @relation("entregas_creadas", fields: [creadoPorUsuarioId], references: [id])

  detalles        EntregaDetalle[]
  siesaSalida     SiesaSalidaInventario?

  @@index([colaboradorId], map: "idx_entregas_colaborador")
  @@index([estado], map: "idx_entregas_estado")
  @@map("entregas")
}

model EntregaDetalle {
  id        Int      @id @default(autoincrement())
  entregaId Int      @map("entrega_id")

  inventarioSiesaSnapshotId Int @map("inventario_siesa_snapshot_id")
  referenciaSiesa   String  @map("referencia_siesa") @db.VarChar(50)
  descripcionItem   String  @map("descripcion_item") @db.VarChar(500)
  cantidad          Decimal @db.Decimal(18, 4)
  unidadMedida      String? @map("unidad_medida") @db.VarChar(20)
  bodegaId          Int     @map("bodega_id")

  estadoSiesa EstadoSiesaConciliacion @map("estado_siesa") @default(pendiente_siesa)

  creadoEn      DateTime @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn DateTime @map("actualizado_en") @updatedAt @db.DateTime(3)
  activo        Boolean  @default(true)

  entrega   Entrega   @relation(fields: [entregaId], references: [id], onDelete: Cascade)
  inventario InventarioSiesaSnapshot @relation(fields: [inventarioSiesaSnapshotId], references: [id])
  bodega    Bodega    @relation(fields: [bodegaId], references: [id])

  siesaSalidaDetalle SiesaSalidaInventarioDetalle?

  @@index([entregaId], map: "idx_entrega_detalle_entrega")
  @@index([estadoSiesa], map: "idx_entrega_detalle_estado_siesa")
  @@map("entrega_detalle")
}

model SiesaConexion {
  id        Int      @id @default(autoincrement())
  nombreConexion String @map("nombre_conexion") @db.VarChar(100)
  tipoConexion   TipoConexionSiesa @map("tipo_conexion")
  ambiente       AmbienteSiesa

  url       String? @db.VarChar(500)
  urlLogon  String? @map("url_logon") @db.VarChar(500)
  remoteApp String? @map("remote_app") @db.VarChar(255)
  empresa   String? @db.VarChar(50)

  estado    EstadoConexionSiesa @default(INACTIVO)
  ultimaConexion DateTime? @map("ultima_conexion") @db.DateTime(3)
  ultimoResultado String? @map("ultimo_resultado") @db.VarChar(255)

  creadoPorUsuarioId     Int  @map("creado_por_usuario_id")
  actualizadoPorUsuarioId Int? @map("actualizado_por_usuario_id")
  creadoEn      DateTime @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn DateTime @map("actualizado_en") @updatedAt @db.DateTime(3)
  activo        Boolean  @default(true)

  creadoPor     Usuario @relation("siesa_conexiones_creadas", fields: [creadoPorUsuarioId], references: [id])
  actualizadoPor Usuario? @relation("siesa_conexiones_editadas", fields: [actualizadoPorUsuarioId], references: [id])

  credenciales SiesaCredencial[]
  logs         SiesaConexionLog[]
  salidas      SiesaSalidaInventario[]

  @@unique([nombreConexion, ambiente], map: "uk_siesa_conexiones_nombre_ambiente")
  @@index([tipoConexion], map: "idx_siesa_conexiones_tipo")
  @@index([estado], map: "idx_siesa_conexiones_estado")
  @@map("siesa_conexiones")
}

model SiesaCredencial {
  id         Int      @id @default(autoincrement())
  conexionId Int      @map("conexion_id")
  tipoCredencial TipoCredencialSiesa @map("tipo_credencial")

  usuario     String @db.VarChar(255)
  passwordCifrado Bytes @map("password_cifrado")
  algoritmoCifrado String @map("algoritmo_cifrado") @db.VarChar(50)
  iv          Bytes
  tag         Bytes?
  salt        Bytes?

  actualizadoPorUsuarioId Int @map("actualizado_por_usuario_id")
  fechaUltimaActualizacion DateTime @map("fecha_ultima_actualizacion") @db.DateTime(3)
  activo Boolean @default(true)

  creadoEn      DateTime @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn DateTime @map("actualizado_en") @updatedAt @db.DateTime(3)

  conexion  SiesaConexion @relation(fields: [conexionId], references: [id], onDelete: Cascade)
  actualizadoPor Usuario @relation(fields: [actualizadoPorUsuarioId], references: [id])

  @@unique([conexionId, tipoCredencial, activo], map: "uk_siesa_credenciales")
  @@index([conexionId], map: "idx_siesa_credenciales_conexion")
  @@map("siesa_credenciales")
}

model SiesaConexionLog {
  id         BigInt   @id @default(autoincrement())
  conexionId Int      @map("conexion_id")
  accion     AccionConexionSiesa
  resultado  ResultadoConexionSiesa
  mensajeResultado String? @map("mensaje_resultado") @db.VarChar(1000)

  usuarioAppId Int @map("usuario_app_id")
  fechaHora    DateTime @map("fecha_hora") @default(now()) @db.DateTime(3)
  ipOrigen     String? @map("ip_origen") @db.VarChar(45)
  userAgent    String? @map("user_agent") @db.VarChar(500)
  sesionId     String? @map("sesion_id") @db.VarChar(100)
  motivoFallo  String? @map("motivo_fallo") @db.Text
  detalleAdicional Json? @map("detalle_adicional")
  camposModificados Json? @map("campos_modificados")

  conexion SiesaConexion @relation(fields: [conexionId], references: [id], onDelete: Cascade)
  usuario  Usuario      @relation(fields: [usuarioAppId], references: [id])

  @@index([conexionId], map: "idx_siesa_logs_conexion")
  @@index([usuarioAppId], map: "idx_siesa_logs_usuario")
  @@index([fechaHora], map: "idx_siesa_logs_fecha")
  @@map("siesa_conexiones_logs")
}

model SiesaSalidaInventario {
  id          Int      @id @default(autoincrement())
  entregaId   Int      @map("entrega_id") @unique
  conexionSiesaId Int  @map("conexion_siesa_id")

  numeroSdi   String?  @map("numero_sdi") @db.VarChar(20)
  fechaDocumento DateTime @map("fecha_documento") @db.Date
  centroOperacionId Int @map("centro_operacion_id")
  terceroDocumento String @map("tercero_documento") @db.VarChar(50)
  notaEncabezado String @map("nota_encabezado") @db.VarChar(255)

  estadoConciliacion EstadoSiesaConciliacion @map("estado_conciliacion") @default(pendiente_siesa)
  cantidadLineasSolicitadas Int @map("cantidad_lineas_solicitadas") @default(0)
  cantidadLineasRegistradas Int @map("cantidad_lineas_registradas") @default(0)

  registradoEnSiesaEn DateTime? @map("registrado_en_siesa_en") @db.DateTime(3)
  conciliadoEn        DateTime? @map("conciliado_en") @db.DateTime(3)
  errorMensaje        String?   @map("error_mensaje") @db.Text

  creadoPorUsuarioId Int @map("creado_por_usuario_id")
  actualizadoPorUsuarioId Int? @map("actualizado_por_usuario_id")
  creadoEn      DateTime @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn DateTime @map("actualizado_en") @updatedAt @db.DateTime(3)
  activo        Boolean  @default(true)

  entrega        Entrega @relation(fields: [entregaId], references: [id])
  conexion       SiesaConexion @relation(fields: [conexionSiesaId], references: [id])
  centroOperacion CentroOperacion @relation(fields: [centroOperacionId], references: [id])
  creadoPor      Usuario @relation("siesa_salidas_creadas", fields: [creadoPorUsuarioId], references: [id])
  actualizadoPor Usuario? @relation("siesa_salidas_editadas", fields: [actualizadoPorUsuarioId], references: [id])

  detalles SiesaSalidaInventarioDetalle[]

  @@unique([numeroSdi], map: "uk_siesa_salidas_numero_sdi")
  @@index([estadoConciliacion], map: "idx_siesa_salidas_estado")
  @@map("siesa_salidas_inventario")
}

model SiesaSalidaInventarioDetalle {
  id                 Int      @id @default(autoincrement())
  siesaSalidaId      Int      @map("siesa_salida_id")
  entregaDetalleId   Int      @map("entrega_detalle_id")
  inventarioSiesaSnapshotId Int @map("inventario_siesa_snapshot_id")

  numeroLineaSdi Int? @map("numero_linea_sdi")
  referenciaSiesa String @map("referencia_siesa") @db.VarChar(50)
  descripcionItem String @map("descripcion_item") @db.VarChar(500)
  cantidadDespachada Decimal @map("cantidad_despachada") @db.Decimal(18, 4)
  unidadMedida String? @map("unidad_medida") @db.VarChar(20)
  bodegaId Int @map("bodega_id")

  estadoLinea EstadoSiesaConciliacion @map("estado_linea") @default(pendiente_siesa)
  registradoEnSiesaEn DateTime? @map("registrado_en_siesa_en") @db.DateTime(3)
  errorMensaje String? @map("error_mensaje") @db.Text

  creadoEn      DateTime @map("creado_en") @default(now()) @db.DateTime(3)
  actualizadoEn DateTime @map("actualizado_en") @updatedAt @db.DateTime(3)
  activo        Boolean  @default(true)

  siesaSalida   SiesaSalidaInventario @relation(fields: [siesaSalidaId], references: [id], onDelete: Cascade)
  entregaDetalle EntregaDetalle @relation(fields: [entregaDetalleId], references: [id])
  inventario    InventarioSiesaSnapshot @relation(fields: [inventarioSiesaSnapshotId], references: [id])
  bodega        Bodega @relation(fields: [bodegaId], references: [id])

  @@unique([siesaSalidaId, entregaDetalleId], map: "uk_siesa_salida_linea")
  @@index([estadoLinea], map: "idx_siesa_salida_det_estado")
  @@map("siesa_salidas_inventario_detalle")
}

model SiesaImportacion {
  id              Int      @id @default(autoincrement())
  tipoImportacion TipoImportacionSiesa @map("tipo_importacion")
  archivoNombre   String?  @map("archivo_nombre") @db.VarChar(255)
  hashArchivo     String?  @map("hash_archivo") @db.VarChar(128)
  estado          EstadoImportacionSiesa @default(INICIADA)

  totalRegistros  Int @map("total_registros") @default(0)
  totalOk         Int @map("total_ok") @default(0)
  totalError      Int @map("total_error") @default(0)

  iniciadoEn      DateTime @map("iniciado_en") @default(now()) @db.DateTime(3)
  finalizadoEn    DateTime? @map("finalizado_en") @db.DateTime(3)
  usuarioId       Int @map("usuario_id")
  mensaje         String? @db.Text

  usuario Usuario @relation(fields: [usuarioId], references: [id])

  personalStaging  SiesaPersonalStaging[]
  personalErrores  SiesaPersonalError[]
  inventarioStaging SiesaInventarioStaging[]
  inventarioErrores SiesaInventarioError[]

  @@index([tipoImportacion], map: "idx_importaciones_tipo")
  @@index([estado], map: "idx_importaciones_estado")
  @@index([iniciadoEn], map: "idx_importaciones_iniciado")
  @@map("siesa_importaciones")
}

model SiesaPersonalStaging {
  id            BigInt   @id @default(autoincrement())
  importacionId Int      @map("importacion_id")

  codigoInternoSiesa String? @map("codigo_interno_siesa") @db.VarChar(50)
  empleadoSiesa      String? @map("empleado_siesa") @db.VarChar(50)
  documento          String? @db.VarChar(50)
  nombreCompleto     String? @map("nombre_completo") @db.VarChar(150)
  ndc                String? @db.VarChar(20)

  cargoCodigoSiesa          String? @map("cargo_codigo_siesa") @db.VarChar(50)
  centroOperacionCodigoSiesa String? @map("centro_operacion_codigo_siesa") @db.VarChar(50)
  centroCostoCodigoSiesa     String? @map("centro_costo_codigo_siesa") @db.VarChar(50)
  proyectoCodigoSiesa        String? @map("proyecto_codigo_siesa") @db.VarChar(50)
  unidadNegocioCodigoSiesa   String? @map("unidad_negocio_codigo_siesa") @db.VarChar(50)
  grupoEmpleadoCodigoSiesa   String? @map("grupo_empleado_codigo_siesa") @db.VarChar(50)

  estadoSiesa            String? @map("estado_siesa") @db.VarChar(50)
  descripcionEstadoSiesa String? @map("descripcion_estado_siesa") @db.VarChar(255)
  fechaIngreso           DateTime? @map("fecha_ingreso") @db.Date

  filaNumero Int? @map("fila_numero")
  creadoEn    DateTime @map("creado_en") @default(now()) @db.DateTime(3)

  importacion SiesaImportacion @relation(fields: [importacionId], references: [id], onDelete: Cascade)

  @@index([importacionId], map: "idx_personal_staging_importacion")
  @@map("siesa_personal_staging")
}

model SiesaPersonalError {
  id            BigInt   @id @default(autoincrement())
  importacionId Int      @map("importacion_id")
  filaNumero    Int?     @map("fila_numero")
  campo         String?  @db.VarChar(100)
  valor         String?  @db.VarChar(500)
  errorMensaje  String   @map("error_mensaje") @db.Text
  creadoEn      DateTime @map("creado_en") @default(now()) @db.DateTime(3)

  importacion SiesaImportacion @relation(fields: [importacionId], references: [id], onDelete: Cascade)

  @@index([importacionId], map: "idx_personal_errores_importacion")
  @@map("siesa_personal_errores")
}

model SiesaInventarioStaging {
  id            BigInt   @id @default(autoincrement())
  importacionId Int      @map("importacion_id")

  centroOperacionCodigoSiesa String? @map("centro_operacion_codigo_siesa") @db.VarChar(50)
  bodegaCodigoSiesa          String? @map("bodega_codigo_siesa") @db.VarChar(50)
  tipoInventarioCodigoSiesa  String? @map("tipo_inventario_codigo_siesa") @db.VarChar(50)

  referenciaSiesa String? @map("referencia_siesa") @db.VarChar(50)
  descripcionItem String? @map("descripcion_item") @db.VarChar(500)
  color           String? @db.VarChar(100)
  talla           String? @db.VarChar(50)
  unidadMedida    String? @map("unidad_medida") @db.VarChar(20)

  cantidadDisponibleSiesa Decimal? @map("cantidad_disponible_siesa") @db.Decimal(18, 4)
  costoUnitario           Decimal? @map("costo_unitario") @db.Decimal(18, 4)

  filaNumero Int? @map("fila_numero")
  creadoEn   DateTime @map("creado_en") @default(now()) @db.DateTime(3)

  importacion SiesaImportacion @relation(fields: [importacionId], references: [id], onDelete: Cascade)

  @@index([importacionId], map: "idx_inventario_staging_importacion")
  @@map("siesa_inventario_staging")
}

model SiesaInventarioError {
  id            BigInt   @id @default(autoincrement())
  importacionId Int      @map("importacion_id")
  filaNumero    Int?     @map("fila_numero")
  campo         String?  @db.VarChar(100)
  valor         String?  @db.VarChar(500)
  errorMensaje  String   @map("error_mensaje") @db.Text
  creadoEn      DateTime @map("creado_en") @default(now()) @db.DateTime(3)

  importacion SiesaImportacion @relation(fields: [importacionId], references: [id], onDelete: Cascade)

  @@index([importacionId], map: "idx_inventario_errores_importacion")
  @@map("siesa_inventario_errores")
}

model AuditoriaEvento {
  id       BigInt   @id @default(autoincrement())
  entidad  String   @db.VarChar(100)
  entidadId String  @map("entidad_id") @db.VarChar(100)
  accion   String   @db.VarChar(50)
  usuarioId Int?    @map("usuario_id")
  fechaHora DateTime @map("fecha_hora") @default(now()) @db.DateTime(3)
  metadata  Json?
  payload   Json?

  usuario Usuario? @relation(fields: [usuarioId], references: [id])

  @@index([entidad, entidadId], map: "idx_auditoria_entidad")
  @@index([fechaHora], map: "idx_auditoria_fecha")
  @@index([usuarioId], map: "idx_auditoria_usuario")
  @@map("auditoria_eventos")
}
```

---

## 3. Checklist de coherencia (Prisma ↔ DDL)

- Todas las tablas canónicas del DDL aparecen modeladas.
- No hay referencias a `users` (solo `usuarios`).
- `inventario_siesa_snapshot.cantidad_disponible_siesa` es el campo oficial de cantidad.
- La relación 1:1 oficial: `Entrega` ↔ `SiesaSalidaInventario` por `entrega_id`.
