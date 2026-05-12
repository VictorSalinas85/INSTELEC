import { useMemo, useState } from 'react';
import { Eye } from 'lucide-react';
import BadgeEstado from '../components/BadgeEstado';
import DataTable from '../components/DataTable';
import FilterPanel from '../components/FilterPanel';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';
import SiesaCodesDisplay from '../components/SiesaCodesDisplay';
import { mockInventario } from '../data/mockInventario';
import { estadoInventario } from '../utils/estados';
import { formatDateTime, formatNumber, uniqueOptions } from '../utils/formatters';

const emptyFilters = { co: '', tipo: '', bodega: '', referencia: '', talla: '', estado: '' };

export default function InventarioPage() {
  const [filters, setFilters] = useState(emptyFilters);
  const [detail, setDetail] = useState(null);
  const setField = (key, value) => setFilters((current) => ({ ...current, [key]: value }));

  const rows = useMemo(() => mockInventario.filter((item) => {
    const estado = estadoInventario(item);
    const referenciaTexto = `${item.referencia} - ${item.descripcion}`;
    return (
      (!filters.co || `${item.centro_operacion_codigo} - ${item.centro_operacion_descripcion}` === filters.co) &&
      (!filters.tipo || `${item.tipo_inventario_codigo} - ${item.tipo_inventario_descripcion}` === filters.tipo) &&
      (!filters.bodega || `${item.bodega_codigo} - ${item.bodega_descripcion}` === filters.bodega) &&
      (!filters.referencia || referenciaTexto.toLowerCase().includes(filters.referencia.toLowerCase())) &&
      (!filters.talla || item.talla === filters.talla) &&
      (!filters.estado || estado === filters.estado)
    );
  }), [filters]);

  const totals = rows.reduce((acc, item) => ({
    siesa: acc.siesa + item.cantidad_disponible_siesa,
    pendiente: acc.pendiente + item.cantidad_pendiente_salida_siesa,
    operativa: acc.operativa + item.disponibilidad_operativa,
  }), { siesa: 0, pendiente: 0, operativa: 0 });

  return (
    <main className="page-shell">
      <section>
        <h2 className="text-2xl font-bold text-slate-900">Inventario general</h2>
        <p className="mt-2 max-w-4xl rounded-md bg-blue-50 p-3 text-sm font-semibold text-blue-800">
          SIESA es la fuente oficial del inventario. Esta pantalla muestra un snapshot operativo sincronizado.
        </p>
      </section>

      <FilterPanel onClear={() => setFilters(emptyFilters)}>
        <Select label="CO: codigo + descripcion" value={filters.co} onChange={(value) => setField('co', value)} options={uniqueOptions(mockInventario.map((i) => ({ value: `${i.centro_operacion_codigo} - ${i.centro_operacion_descripcion}` })), 'value')} />
        <Select label="Tipo inventario" value={filters.tipo} onChange={(value) => setField('tipo', value)} options={uniqueOptions(mockInventario.map((i) => ({ value: `${i.tipo_inventario_codigo} - ${i.tipo_inventario_descripcion}` })), 'value')} />
        <Select label="Bodega" value={filters.bodega} onChange={(value) => setField('bodega', value)} options={uniqueOptions(mockInventario.map((i) => ({ value: `${i.bodega_codigo} - ${i.bodega_descripcion}` })), 'value')} />
        <Input label="Referencia/item" value={filters.referencia} onChange={(value) => setField('referencia', value)} />
        <Select label="Talla" value={filters.talla} onChange={(value) => setField('talla', value)} options={uniqueOptions(mockInventario, 'talla')} />
        <Select label="Estado disponibilidad" value={filters.estado} onChange={(value) => setField('estado', value)} options={['disponible', 'bajo_stock', 'sin_disponibilidad']} />
      </FilterPanel>

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard label="Cantidad disponible SIESA" value={formatNumber(totals.siesa)} helper="Cantidad oficial sincronizada" />
        <StatCard label="Pendiente salida SIESA" value={formatNumber(totals.pendiente)} helper="Entregas confirmadas no conciliadas" accent="gold" />
        <StatCard label="Disponibilidad operativa" value={formatNumber(totals.operativa)} helper="SIESA - pendientes SDI" accent="green" />
      </section>

      <DataTable
        rows={rows}
        columns={[
          { key: 'centro_operacion_codigo', header: 'Codigo CO' },
          { key: 'centro_operacion_descripcion', header: 'Descripcion CO' },
          { key: 'tipo_inventario_codigo', header: 'Codigo tipo' },
          { key: 'tipo_inventario_descripcion', header: 'Tipo inventario' },
          { key: 'bodega_codigo', header: 'Codigo bodega' },
          { key: 'bodega_descripcion', header: 'Bodega' },
          { key: 'referencia', header: 'Referencia/item' },
          { key: 'descripcion', header: 'Descripcion item' },
          { key: 'talla', header: 'Talla' },
          { key: 'unidad', header: 'Unidad' },
          { key: 'cantidad_disponible_siesa', header: 'Cantidad disponible SIESA', render: (row) => formatNumber(row.cantidad_disponible_siesa) },
          { key: 'cantidad_pendiente_salida_siesa', header: 'Cantidad pendiente salida SIESA', render: (row) => formatNumber(row.cantidad_pendiente_salida_siesa) },
          { key: 'disponibilidad_operativa', header: 'Disponibilidad operativa', render: (row) => formatNumber(row.disponibilidad_operativa) },
          { key: 'fecha_ultima_sincronizacion', header: 'Ultima sincronizacion', render: (row) => formatDateTime(row.fecha_ultima_sincronizacion) },
          { key: 'estado', header: 'Estado', render: (row) => <BadgeEstado estado={estadoInventario(row)} /> },
          { key: 'acciones', header: 'Acciones', render: (row) => <button className="btn-secondary" type="button" onClick={() => setDetail(row)}><Eye size={16} />Ver detalle</button> },
        ]}
      />

      <Modal title="Detalle inventario SIESA" onClose={() => setDetail(null)}>
        {detail && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Info label="CO" value={<SiesaCodesDisplay code={detail.centro_operacion_codigo} description={detail.centro_operacion_descripcion} />} />
              <Info label="Bodega" value={<SiesaCodesDisplay code={detail.bodega_codigo} description={detail.bodega_descripcion} />} />
              <Info label="Tipo inventario" value={<SiesaCodesDisplay code={detail.tipo_inventario_codigo} description={detail.tipo_inventario_descripcion} />} />
              <Info label="Item" value={<SiesaCodesDisplay code={detail.referencia} description={detail.descripcion} />} />
              <Info label="Cantidad oficial SIESA" value={formatNumber(detail.cantidad_disponible_siesa)} />
              <Info label="Disponibilidad operativa" value={formatNumber(detail.disponibilidad_operativa)} />
            </div>
            <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-800">
              Formula: disponibilidad_operativa = cantidad_disponible_siesa - cantidad_pendiente_salida_siesa. No existe edicion manual de stock en frontend.
            </p>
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
  return (
    <label>
      <span className="label">{label}</span>
      <select className="input" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Todos</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

function Info({ label, value }) {
  return <div className="rounded-md bg-slate-50 p-3"><p className="text-xs font-semibold uppercase text-slate-500">{label}</p><div className="mt-1 font-semibold text-slate-900">{value}</div></div>;
}
