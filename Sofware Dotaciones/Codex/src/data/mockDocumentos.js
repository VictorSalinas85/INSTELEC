import { mockEntregas } from './mockEntregas';

export const mockDocumentos = mockEntregas.map((entrega, index) => ({
  id: 501 + index,
  tipo_documento: index === 2 ? 'paz_salvo' : 'acta_entrega',
  numero_entrega: entrega.numero_entrega,
  documento: entrega.documento,
  empleado_siesa: entrega.empleado_siesa,
  colaborador: entrega.nombre_colaborador,
  centro_operacion_codigo: entrega.colaborador.centro_operacion_codigo,
  centro_operacion_descripcion: entrega.colaborador.centro_operacion_descripcion,
  fecha_entrega: entrega.fecha_entrega,
  estado_entrega: entrega.estado_entrega,
  estado_siesa: entrega.estado_siesa,
  numero_sdi: entrega.numero_sdi,
  fecha_sdi: entrega.fecha_sdi,
  estado_documento: entrega.estado_documento,
  estado_firma: entrega.estado_firma,
  acta_entrega: entrega.estado_documento === 'documento_generado' ? 'documento_generado' : 'documento_pendiente',
  paz_salvo: index === 2 ? 'documento_generado' : 'documento_pendiente',
  generado_por: 'Usuario Almacen',
}));
