export const estadosSiesa = [
  'pendiente_siesa',
  'en_elaboracion_siesa',
  'pendiente_aprobacion_siesa',
  'registrada_siesa',
  'conciliada_siesa',
  'error_siesa',
  'anulada',
];

export const estadosDocumentoFirma = [
  'documento_pendiente',
  'documento_generado',
  'pendiente_firma',
  'firmado_digitalmente',
  'firmado_manual',
  'rechazado_firma',
  'anulado',
  'error',
];

export const estadoLabels = {
  pendiente_siesa: 'Pendiente SIESA',
  en_elaboracion_siesa: 'En elaboracion SIESA',
  pendiente_aprobacion_siesa: 'Pendiente aprobacion SIESA',
  registrada_siesa: 'Registrada SIESA',
  conciliada_siesa: 'Conciliada SIESA',
  error_siesa: 'Error SIESA',
  anulada: 'Anulada',
  confirmada: 'Confirmada',
  borrador: 'Borrador',
  documento_pendiente: 'Documento pendiente',
  documento_generado: 'Documento generado',
  pendiente_firma: 'Pendiente firma',
  firmado_digitalmente: 'Firmado digitalmente',
  firmado_manual: 'Firmado manual',
  rechazado_firma: 'Firma rechazada',
  anulado: 'Anulado',
  error: 'Error',
  configurada: 'Configurada',
  pendiente: 'Pendiente',
  bajo_stock: 'Bajo stock',
  disponible: 'Disponible',
  sin_disponibilidad: 'Sin disponibilidad',
  activo: 'Activo',
  inactivo: 'Inactivo',
};

export const estadoClasses = {
  pendiente_siesa: 'bg-amber-50 text-amber-700 ring-amber-200',
  en_elaboracion_siesa: 'bg-blue-50 text-blue-700 ring-blue-200',
  pendiente_aprobacion_siesa: 'bg-orange-50 text-orange-700 ring-orange-200',
  registrada_siesa: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  conciliada_siesa: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  error_siesa: 'bg-red-50 text-red-700 ring-red-200',
  anulada: 'bg-slate-100 text-slate-600 ring-slate-200',
  confirmada: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  borrador: 'bg-slate-100 text-slate-600 ring-slate-200',
  documento_pendiente: 'bg-slate-100 text-slate-700 ring-slate-200',
  documento_generado: 'bg-blue-50 text-blue-700 ring-blue-200',
  pendiente_firma: 'bg-amber-50 text-amber-700 ring-amber-200',
  firmado_digitalmente: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  firmado_manual: 'bg-teal-50 text-teal-700 ring-teal-200',
  rechazado_firma: 'bg-red-50 text-red-700 ring-red-200',
  anulado: 'bg-slate-100 text-slate-600 ring-slate-200',
  error: 'bg-red-50 text-red-700 ring-red-200',
  configurada: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  pendiente: 'bg-amber-50 text-amber-700 ring-amber-200',
  bajo_stock: 'bg-amber-50 text-amber-700 ring-amber-200',
  disponible: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  sin_disponibilidad: 'bg-red-50 text-red-700 ring-red-200',
  activo: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  inactivo: 'bg-slate-100 text-slate-600 ring-slate-200',
};

export function estadoInventario(item) {
  if (item.disponibilidad_operativa <= 0) return 'sin_disponibilidad';
  if (item.disponibilidad_operativa <= 3) return 'bajo_stock';
  return 'disponible';
}
