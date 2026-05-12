export const siesaConnections = [
  {
    id: 'nomina',
    nombre_conexion: 'SIESA Nomina / Personal - Instelec_Real',
    tipo_conexion: 'SIESA Nomina / Personal',
    ambiente: 'Instelec_Real',
    usuario_siesa: 'usuario_nomina_simulado',
    estado_conexion: 'configurada',
    fecha_ultima_sincronizacion: '2026-04-28T08:10:00',
    usos: [
      'Personal activo',
      'Cargos',
      'Centros de operacion',
      'Centros de costo',
      'Proyectos',
      'Unidades de negocio',
      'Grupos de empleados',
      'Estados de empleados',
    ],
  },
  {
    id: 'comercial',
    nombre_conexion: 'SIESA Comercial / Inventarios - Instelec_Real',
    tipo_conexion: 'SIESA Comercial / Inventarios',
    ambiente: 'Instelec_Real',
    usuario_siesa: 'usuario_comercial_simulado',
    estado_conexion: 'configurada',
    fecha_ultima_sincronizacion: '2026-04-28T08:25:00',
    usos: [
      'Inventario',
      'Bodegas',
      'Tipos de inventario',
      'Referencias/items',
      'Salidas SDI',
      'Conciliacion',
    ],
  },
];

export const flujoAccesoComercial = [
  'Abrir portal SIESA / Remote App',
  'Pantalla Log on',
  'Ingresar usuario inicial',
  'Seleccionar opcion HTML5 o RemoteApp segun corresponda',
  'Seleccionar ambiente: Instelec_Real',
  'Abrir seguridad interna',
  'Ingresar usuario SIESA',
  'Ingresar clave SIESA',
  'Confirmar con boton Aceptar',
  'Acceder al modulo Comercial / Inventarios',
];

export const flujoAccesoNomina = [
  'Abrir conexion SIESA Nomina / Personal',
  'Validar ambiente Instelec_Real',
  'Sincronizar personal activo',
  'Sincronizar cargos, CO, centros de costo y proyectos',
  'Actualizar grupos de empleados y estados SIESA',
];

export const rutaSiesaSdi = 'Inventarios > Documentos > Transferencia en transito > Salidas... > Salida...';

export const pasosProcesoParalelo = [
  'Ingresar a SIESA Comercial',
  'Abrir modulo Inventarios',
  'Ir a Documentos',
  'Seleccionar Transferencia en transito',
  'Seleccionar Salidas...',
  'Seleccionar Salida...',
  'Diligenciar documento SDI',
  'Registrar los items entregados',
  'Dejar la salida pendiente de aprobacion, si aplica',
  'Tomar numero SDI',
  'Registrar numero SDI en la aplicacion',
  'Generar acta/documento de entrega en la aplicacion',
  'Enviar a firma digital o registrar firma manual',
  'Usar el documento firmado como soporte para aprobar la salida en SIESA',
  'Aprobar o registrar definitivamente la salida SDI en SIESA',
  'Conciliar entrega en la aplicacion',
];
