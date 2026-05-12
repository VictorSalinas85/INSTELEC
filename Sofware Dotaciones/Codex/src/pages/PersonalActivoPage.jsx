import { useMemo, useState } from 'react';
import { Eye } from 'lucide-react';
import BadgeEstado from '../components/BadgeEstado';
import DataTable from '../components/DataTable';
import FilterPanel from '../components/FilterPanel';
import Modal from '../components/Modal';
import SiesaCodesDisplay from '../components/SiesaCodesDisplay';
import { mockColaboradores } from '../data/mockColaboradores';
import { mockEntregas } from '../data/mockEntregas';
import { formatDate, formatDateTime, uniqueOptions } from '../utils/formatters';

const emptyFilters = { empleado: '', interno: '', documento: '', nombre: '', coCodigo: '', co: '', cargoCodigo: '', cargo: '', ccCodigo: '', cc: '', proyecto: '', estado: '' };

export default function PersonalActivoPage() {
  const [filters, setFilters] = useState(emptyFilters);
  const [detail, setDetail] = useState(null);
  const setField = (key, value) => setFilters((current) => ({ ...current, [key]: value }));

  const rows = useMemo(() => mockColaboradores.filter((item) => (
    (!filters.empleado || item.empleado_siesa.includes(filters.empleado)) &&
    (!filters.interno || item.codigo_interno_siesa.toLowerCase().includes(filters.interno.toLowerCase())) &&
    (!filters.documento || item.documento.includes(filters.documento)) &&
    (!filters.nombre || item.nombre_completo.toLowerCase().includes(filters.nombre.toLowerCase())) &&
    (!filters.coCodigo || item.centro_operacion_codigo === filters.coCodigo) &&
    (!filters.co || item.centro_operacion_descripcion === filters.co) &&
    (!filters.cargoCodigo || item.cargo_codigo === filters.cargoCodigo) &&
    (!filters.cargo || item.cargo_descripcion === filters.cargo) &&
    (!filters.ccCodigo || item.centro_costo_codigo === filters.ccCodigo) &&
    (!filters.cc || item.centro_costo_descripcion === filters.cc) &&
    (!filters.proyecto || item.proyecto_descripcion === filters.proyecto) &&
    (!filters.estado || item.estado_siesa === filters.estado)
  )), [filters]);

  return (
    <main className="page-shell">
      <section>
        <h2 className="text-2xl font-bold text-slate-900">Personal activo</h2>
        <p className="mt-2 max-w-4xl text-sm text-slate-600">
          Consulta de colaboradores y catalogos laborales sincronizados desde SIESA Nomina / Personal.
        </p>
      </section>

      <FilterPanel onClear={() => setFilters(emptyFilters)}>
        <Input label="Codigo empleado SIESA" value={filters.empleado} onChange={(value) => setField('empleado', value)} />
        <Input label="Codigo interno SIESA" value={filters.interno} onChange={(value) => setField('interno', value)} />
        <Input label="Documento" value={filters.documento} onChange={(value) => setField('documento', value)} />
        <Input label="Nombre" value={filters.nombre} onChange={(value) => setField('nombre', value)} />
        <Select label="Codigo CO" value={filters.coCodigo} onChange={(value) => setField('coCodigo', value)} options={uniqueOptions(mockColaboradores, 'centro_operacion_codigo')} />
        <Select label="Centro operacion" value={filters.co} onChange={(value) => setField('co', value)} options={uniqueOptions(mockColaboradores, 'centro_operacion_descripcion')} />
        <Select label="Codigo cargo" value={filters.cargoCodigo} onChange={(value) => setField('cargoCodigo', value)} options={uniqueOptions(mockColaboradores, 'cargo_codigo')} />
        <Select label="Cargo" value={filters.cargo} onChange={(value) => setField('cargo', value)} options={uniqueOptions(mockColaboradores, 'cargo_descripcion')} />
        <Select label="Codigo centro costo" value={filters.ccCodigo} onChange={(value) => setField('ccCodigo', value)} options={uniqueOptions(mockColaboradores, 'centro_costo_codigo')} />
        <Select label="Centro costo" value={filters.cc} onChange={(value) => setField('cc', value)} options={uniqueOptions(mockColaboradores, 'centro_costo_descripcion')} />
        <Select label="Proyecto" value={filters.proyecto} onChange={(value) => setField('proyecto', value)} options={uniqueOptions(mockColaboradores, 'proyecto_descripcion')} />
        <Select label="Estado SIESA" value={filters.estado} onChange={(value) => setField('estado', value)} options={uniqueOptions(mockColaboradores, 'estado_siesa')} />
      </FilterPanel>

      <DataTable
        rows={rows}
        columns={[
          { key: 'codigo_interno_siesa', header: 'Codigo interno SIESA' },
          { key: 'empleado_siesa', header: 'Empleado SIESA' },
          { key: 'documento', header: 'Documento' },
          { key: 'nombre_completo', header: 'Nombre completo' },
          { key: 'cargo_codigo', header: 'Codigo cargo' },
          { key: 'cargo_descripcion', header: 'Cargo' },
          { key: 'centro_operacion_codigo', header: 'Codigo CO' },
          { key: 'centro_operacion_descripcion', header: 'Centro operacion' },
          { key: 'centro_costo_codigo', header: 'Codigo centro costo' },
          { key: 'centro_costo_descripcion', header: 'Centro costo' },
          { key: 'proyecto_codigo', header: 'Codigo proyecto' },
          { key: 'proyecto_descripcion', header: 'Proyecto' },
          { key: 'estado_siesa', header: 'Estado SIESA', render: (row) => <BadgeEstado estado={row.estado_siesa} /> },
          { key: 'fecha_ingreso', header: 'Fecha ingreso', render: (row) => formatDate(row.fecha_ingreso) },
          { key: 'fecha_ultima_sincronizacion', header: 'Ultima sincronizacion', render: (row) => formatDateTime(row.fecha_ultima_sincronizacion) },
          { key: 'acciones', header: 'Acciones', render: (row) => <button className="btn-secondary" type="button" onClick={() => setDetail(row)}><Eye size={16} />Ver detalle</button> },
        ]}
      />

      <Modal title="Detalle colaborador SIESA" onClose={() => setDetail(null)} width="max-w-5xl">
        {detail && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <Info label="Empleado" value={`${detail.empleado_siesa} - ${detail.documento} - ${detail.nombre_completo}`} />
              <Info label="Codigo interno" value={detail.codigo_interno_siesa} />
              <Info label="Estado SIESA" value={<BadgeEstado estado={detail.estado_siesa} />} />
              <Info label="Cargo" value={<SiesaCodesDisplay code={detail.cargo_codigo} description={detail.cargo_descripcion} />} />
              <Info label="CO" value={<SiesaCodesDisplay code={detail.centro_operacion_codigo} description={detail.centro_operacion_descripcion} />} />
              <Info label="Centro costo" value={<SiesaCodesDisplay code={detail.centro_costo_codigo} description={detail.centro_costo_descripcion} />} />
              <Info label="Proyecto" value={<SiesaCodesDisplay code={detail.proyecto_codigo} description={detail.proyecto_descripcion} />} />
              <Info label="Unidad negocio" value={<SiesaCodesDisplay code={detail.unidad_negocio_codigo} description={detail.unidad_negocio_descripcion} />} />
              <Info label="Grupo empleado" value={<SiesaCodesDisplay code={detail.grupo_empleado_codigo} description={detail.grupo_empleado_descripcion} />} />
            </div>
            <section>
              <h3 className="mb-3 font-bold text-slate-900">Tallas operativas</h3>
              <div className="grid gap-3 sm:grid-cols-5">
                <Info label="Camisa" value={detail.talla_camisa} />
                <Info label="Pantalon" value={detail.talla_pantalon} />
                <Info label="Botas" value={detail.talla_botas} />
                <Info label="Guantes" value={detail.talla_guantes} />
                <Info label="Chaqueta" value={detail.talla_chaqueta} />
              </div>
            </section>
            <section>
              <h3 className="mb-3 font-bold text-slate-900">Historial simulado de entregas</h3>
              <div className="space-y-2">
                {mockEntregas.filter((entrega) => entrega.colaborador_id === detail.id).map((entrega) => (
                  <div key={entrega.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 p-3">
                    <span className="font-semibold text-slate-800">{entrega.numero_entrega}</span>
                    <BadgeEstado estado={entrega.estado_siesa} />
                    <BadgeEstado estado={entrega.estado_firma} />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </Modal>
    </main>
  );
}

function Input({ label, value, onChange }) {
  return <label><span className="label">{label}</span><input className="input" value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}

function Select({ label, value, onChange, options }) {
  return <label><span className="label">{label}</span><select className="input" value={value} onChange={(event) => onChange(event.target.value)}><option value="">Todos</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>;
}

function Info({ label, value }) {
  return <div className="rounded-md bg-slate-50 p-3"><p className="text-xs font-semibold uppercase text-slate-500">{label}</p><div className="mt-1 font-semibold text-slate-900">{value}</div></div>;
}
