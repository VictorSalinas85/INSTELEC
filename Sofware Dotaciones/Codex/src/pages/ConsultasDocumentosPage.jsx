import { useMemo, useState } from 'react';
import { Database, Download, Eye, Route } from 'lucide-react';
import BadgeEstado from '../components/BadgeEstado';
import DataTable from '../components/DataTable';
import FilterPanel from '../components/FilterPanel';
import Modal from '../components/Modal';
import TimelineTrazabilidad from '../components/TimelineTrazabilidad';
import { mockDocumentos } from '../data/mockDocumentos';
import { mockEntregas } from '../data/mockEntregas';
import { rutaSiesaSdi } from '../data/mockSiesaConfig';
import { estadosDocumentoFirma, estadosSiesa } from '../utils/estados';
import { formatDateTime } from '../utils/formatters';

const emptyFilters = { numeroEntrega: '', documento: '', empleado: '', nombre: '', co: '', numeroSdi: '', estadoSiesa: '', estadoDocumento: '', estadoFirma: '', fechaDesde: '', fechaHasta: '', tipoDocumento: '' };

export default function ConsultasDocumentosPage() {
  const [filters, setFilters] = useState(emptyFilters);
  const [detail, setDetail] = useState(null);
  const [toast, setToast] = useState('');
  const setField = (key, value) => setFilters((current) => ({ ...current, [key]: value }));

  const rows = useMemo(() => mockDocumentos.filter((item) => {
    const fecha = new Date(item.fecha_entrega);
    return (
      (!filters.numeroEntrega || item.numero_entrega.toLowerCase().includes(filters.numeroEntrega.toLowerCase())) &&
      (!filters.documento || item.documento.includes(filters.documento)) &&
      (!filters.empleado || item.empleado_siesa.includes(filters.empleado)) &&
      (!filters.nombre || item.colaborador.toLowerCase().includes(filters.nombre.toLowerCase())) &&
      (!filters.co || item.centro_operacion_codigo === filters.co) &&
      (!filters.numeroSdi || item.numero_sdi.toLowerCase().includes(filters.numeroSdi.toLowerCase())) &&
      (!filters.estadoSiesa || item.estado_siesa === filters.estadoSiesa) &&
      (!filters.estadoDocumento || item.estado_documento === filters.estadoDocumento) &&
      (!filters.estadoFirma || item.estado_firma === filters.estadoFirma) &&
      (!filters.tipoDocumento || item.tipo_documento === filters.tipoDocumento) &&
      (!filters.fechaDesde || fecha >= new Date(filters.fechaDesde)) &&
      (!filters.fechaHasta || fecha <= new Date(`${filters.fechaHasta}T23:59:59`))
    );
  }), [filters]);

  const simulateDownload = (type) => {
    setToast(`${type} PDF simulado. Backend real usara /api/v1/documentos/{id}/descargar y registrara auditoria.`);
    window.setTimeout(() => setToast(''), 3000);
  };

  return (
    <main className="page-shell">
      <section>
        <h2 className="text-2xl font-bold text-slate-900">Consultas y documentos</h2>
        <p className="mt-2 max-w-4xl text-sm text-slate-600">
          Consulta entregas, actas, paz y salvo, estados SIESA, firma y trazabilidad documental.
        </p>
      </section>
      {toast && <div className="rounded-md bg-blue-50 p-3 text-sm font-semibold text-blue-800">{toast}</div>}

      <FilterPanel onClear={() => setFilters(emptyFilters)}>
        <Input label="Numero entrega" value={filters.numeroEntrega} onChange={(value) => setField('numeroEntrega', value)} />
        <Input label="Documento colaborador" value={filters.documento} onChange={(value) => setField('documento', value)} />
        <Input label="Codigo empleado SIESA" value={filters.empleado} onChange={(value) => setField('empleado', value)} />
        <Input label="Nombre colaborador" value={filters.nombre} onChange={(value) => setField('nombre', value)} />
        <Input label="Codigo CO" value={filters.co} onChange={(value) => setField('co', value)} />
        <Input label="Numero SDI" value={filters.numeroSdi} onChange={(value) => setField('numeroSdi', value)} />
        <Select label="Estado SIESA" value={filters.estadoSiesa} onChange={(value) => setField('estadoSiesa', value)} options={estadosSiesa} />
        <Select label="Estado documento" value={filters.estadoDocumento} onChange={(value) => setField('estadoDocumento', value)} options={estadosDocumentoFirma} />
        <Select label="Estado firma" value={filters.estadoFirma} onChange={(value) => setField('estadoFirma', value)} options={estadosDocumentoFirma} />
        <Input label="Fecha desde" type="date" value={filters.fechaDesde} onChange={(value) => setField('fechaDesde', value)} />
        <Input label="Fecha hasta" type="date" value={filters.fechaHasta} onChange={(value) => setField('fechaHasta', value)} />
        <Select label="Tipo documento" value={filters.tipoDocumento} onChange={(value) => setField('tipoDocumento', value)} options={['acta_entrega', 'paz_salvo']} />
      </FilterPanel>

      <DataTable
        rows={rows}
        columns={[
          { key: 'numero_entrega', header: 'Numero entrega' },
          { key: 'documento', header: 'Documento colaborador' },
          { key: 'empleado_siesa', header: 'Codigo empleado SIESA' },
          { key: 'colaborador', header: 'Colaborador' },
          { key: 'centro_operacion_codigo', header: 'Codigo CO' },
          { key: 'centro_operacion_descripcion', header: 'CO' },
          { key: 'fecha_entrega', header: 'Fecha entrega', render: (row) => formatDateTime(row.fecha_entrega) },
          { key: 'estado_entrega', header: 'Estado entrega', render: (row) => <BadgeEstado estado={row.estado_entrega} /> },
          { key: 'estado_siesa', header: 'Estado SIESA', render: (row) => <BadgeEstado estado={row.estado_siesa} /> },
          { key: 'numero_sdi', header: 'Numero SDI', render: (row) => row.numero_sdi || 'Pendiente' },
          { key: 'fecha_sdi', header: 'Fecha SDI', render: (row) => row.fecha_sdi || 'Pendiente' },
          { key: 'estado_documento', header: 'Estado documento', render: (row) => <BadgeEstado estado={row.estado_documento} /> },
          { key: 'estado_firma', header: 'Estado firma', render: (row) => <BadgeEstado estado={row.estado_firma} /> },
          { key: 'acta_entrega', header: 'Acta entrega', render: (row) => <BadgeEstado estado={row.acta_entrega} /> },
          { key: 'paz_salvo', header: 'Paz y salvo', render: (row) => <BadgeEstado estado={row.paz_salvo} /> },
          { key: 'acciones', header: 'Acciones', render: (row) => (
            <div className="flex flex-wrap gap-2">
              <button className="btn-secondary" type="button" onClick={() => setDetail(row)}><Eye size={16} />Ver detalle</button>
              <button className="btn-secondary" type="button" onClick={() => simulateDownload('Acta')}><Download size={16} />Acta</button>
              <button className="btn-secondary" type="button" onClick={() => simulateDownload('Paz y salvo')}><Download size={16} />Paz y salvo</button>
              <button className="btn-secondary" type="button" onClick={() => setDetail({ ...row, trazabilidad: true })}><Route size={16} />Trazabilidad</button>
              <button className="btn-secondary" type="button" onClick={() => setDetail({ ...row, siesa: true })}><Database size={16} />Datos SIESA</button>
            </div>
          ) },
        ]}
      />

      <Modal title="Detalle documental" onClose={() => setDetail(null)} width="max-w-5xl">
        {detail && <DocumentDetail detail={detail} />}
      </Modal>
    </main>
  );
}

function DocumentDetail({ detail }) {
  const entrega = mockEntregas.find((item) => item.numero_entrega === detail.numero_entrega);
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Info label="Colaborador" value={`${detail.empleado_siesa} - ${detail.documento} - ${detail.colaborador}`} />
        <Info label="Entrega" value={detail.numero_entrega} />
        <Info label="CO" value={`${detail.centro_operacion_codigo} - ${detail.centro_operacion_descripcion}`} />
        <Info label="Estado SIESA" value={<BadgeEstado estado={detail.estado_siesa} />} />
        <Info label="Numero SDI" value={detail.numero_sdi || 'Pendiente'} />
        <Info label="Estado firma" value={<BadgeEstado estado={detail.estado_firma} />} />
      </div>
      <section className="panel border-l-4 border-l-instelec-gold p-4 shadow-none">
        <p className="font-semibold text-slate-900">Ruta de conciliacion SIESA</p>
        <p className="mt-1 text-sm text-slate-600">{rutaSiesaSdi}</p>
      </section>
      <section>
        <h3 className="mb-3 font-bold text-slate-900">Articulos entregados</h3>
        <div className="space-y-2">
          {entrega?.items.map((item) => (
            <div key={`${item.referencia}-${item.descripcion}`} className="rounded-md border border-slate-200 p-3">
              <p className="font-semibold text-slate-900">{item.referencia} - {item.descripcion}</p>
              <p className="text-sm text-slate-500">Talla {item.talla} · {item.bodega_codigo} - {item.bodega_descripcion} · Cantidad {item.cantidad}</p>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h3 className="mb-3 font-bold text-slate-900">Documentos generados</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <Info label="Acta entrega" value={<BadgeEstado estado={detail.acta_entrega} />} />
          <Info label="Paz y salvo" value={<BadgeEstado estado={detail.paz_salvo} />} />
          <Info label="Firma" value={<BadgeEstado estado={detail.estado_firma} />} />
        </div>
      </section>
      <section>
        <h3 className="mb-3 font-bold text-slate-900">Historial de eventos</h3>
        <TimelineTrazabilidad events={entrega?.trazabilidad || ['Consulta documental simulada.']} />
      </section>
    </div>
  );
}

function Input({ label, value, onChange, type = 'text' }) {
  return <label><span className="label">{label}</span><input className="input" type={type} value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}

function Select({ label, value, onChange, options }) {
  return <label><span className="label">{label}</span><select className="input" value={value} onChange={(event) => onChange(event.target.value)}><option value="">Todos</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>;
}

function Info({ label, value }) {
  return <div className="rounded-md bg-slate-50 p-3"><p className="text-xs font-semibold uppercase text-slate-500">{label}</p><div className="mt-1 font-semibold text-slate-900">{value}</div></div>;
}
