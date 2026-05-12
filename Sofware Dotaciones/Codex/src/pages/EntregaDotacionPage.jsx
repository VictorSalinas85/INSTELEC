import { useMemo, useState } from 'react';
import { CheckCircle2, Minus, Plus, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BadgeEstado from '../components/BadgeEstado';
import DataTable from '../components/DataTable';
import DocumentSignaturePanel from '../components/DocumentSignaturePanel';
import TimelineTrazabilidad from '../components/TimelineTrazabilidad';
import SiesaCodesDisplay from '../components/SiesaCodesDisplay';
import { mockColaboradores } from '../data/mockColaboradores';
import { mockInventario } from '../data/mockInventario';
import { pasosProcesoParalelo, rutaSiesaSdi } from '../data/mockSiesaConfig';
import { formatNumber, uniqueOptions } from '../utils/formatters';

const steps = ['Colaborador', 'Articulos', 'Confirmacion', 'Proceso SIESA', 'Documento y firma', 'Conciliacion'];

export default function EntregaDotacionPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [searchCol, setSearchCol] = useState('');
  const [selectedCol, setSelectedCol] = useState(null);
  const [filters, setFilters] = useState({ buscar: '', bodega: '', tipo: '', talla: '' });
  const [cart, setCart] = useState([]);
  const [observaciones, setObservaciones] = useState('');
  const [responsable, setResponsable] = useState('Usuario Administrador');
  const [numeroSdi, setNumeroSdi] = useState('');
  const [estadoSiesa, setEstadoSiesa] = useState('pendiente_siesa');
  const [estadoDocumento, setEstadoDocumento] = useState('documento_pendiente');
  const [estadoFirma, setEstadoFirma] = useState('documento_pendiente');
  const [trazabilidad, setTrazabilidad] = useState(['Entrega en preparacion.']);
  const [numeroEntrega, setNumeroEntrega] = useState('');

  const colaboradores = mockColaboradores.filter((item) => {
    const term = searchCol.toLowerCase();
    return !term || item.documento.includes(term) || item.nombre_completo.toLowerCase().includes(term) || item.codigo_interno_siesa.toLowerCase().includes(term) || item.empleado_siesa.includes(term);
  });

  const inventario = useMemo(() => mockInventario.filter((item) => (
    (!filters.buscar || `${item.referencia} ${item.descripcion}`.toLowerCase().includes(filters.buscar.toLowerCase())) &&
    (!filters.bodega || `${item.bodega_codigo} - ${item.bodega_descripcion}` === filters.bodega) &&
    (!filters.tipo || `${item.tipo_inventario_codigo} - ${item.tipo_inventario_descripcion}` === filters.tipo) &&
    (!filters.talla || item.talla === filters.talla)
  )), [filters]);

  const addItem = (item) => {
    if (item.disponibilidad_operativa <= 0) return;
    setCart((current) => {
      const found = current.find((line) => line.id === item.id);
      if (found) return current.map((line) => line.id === item.id ? { ...line, cantidad: Math.min(line.cantidad + 1, item.disponibilidad_operativa) } : line);
      return [...current, { ...item, cantidad: 1 }];
    });
  };

  const updateQty = (id, quantity) => {
    setCart((current) => current.map((line) => line.id === id ? { ...line, cantidad: Math.max(1, Number(quantity || 1)) } : line));
  };

  const invalidLines = cart.filter((line) => line.cantidad > line.disponibilidad_operativa);
  const canConfirm = selectedCol && cart.length > 0 && invalidLines.length === 0;

  const confirm = () => {
    const generated = `ENT-2026-${String(1300 + Math.floor(Math.random() * 80)).padStart(4, '0')}`;
    setNumeroEntrega(generated);
    setEstadoSiesa('pendiente_siesa');
    setTrazabilidad([`Entrega ${generated} confirmada en la app.`, 'Estado inicial SIESA: pendiente_siesa.']);
    setStep(3);
  };

  const markPendingApproval = () => {
    setEstadoSiesa('pendiente_aprobacion_siesa');
    setTrazabilidad((current) => [...current, `SDI ${numeroSdi || 'sin numero'} registrada como pendiente_aprobacion_siesa.`, 'La app continua con acta y firma.']);
  };

  const generateActa = () => {
    setEstadoDocumento('documento_generado');
    setTrazabilidad((current) => [...current, 'Acta de entrega generada en la app como soporte documental.']);
  };

  const sendSignature = () => {
    setEstadoFirma('pendiente_firma');
    setTrazabilidad((current) => [...current, 'Acta enviada a firma digital simulada.']);
  };

  const manualSignature = () => {
    setEstadoFirma('firmado_manual');
    setTrazabilidad((current) => [...current, 'Firma manual autorizada registrada de forma simulada.']);
  };

  const digitalSignature = () => {
    setEstadoFirma('firmado_digitalmente');
    setTrazabilidad((current) => [...current, 'Firma digital simulada recibida. Documento listo para soportar aprobacion SIESA.']);
  };

  const canConciliate = ['registrada_siesa'].includes(estadoSiesa) && ['firmado_digitalmente', 'firmado_manual'].includes(estadoFirma);
  const conciliate = () => {
    if (!canConciliate) return;
    setEstadoSiesa('conciliada_siesa');
    setTrazabilidad((current) => [...current, 'Conciliacion final simulada ejecutada por accion explicita del usuario.']);
  };

  return (
    <main className="page-shell">
      <section>
        <h2 className="text-2xl font-bold text-slate-900">Entrega de dotacion/EPP</h2>
        <p className="mt-2 max-w-4xl text-sm text-slate-600">
          La app registra evidencia operativa y documental. SIESA Comercial / Inventarios conserva la salida oficial SDI.
        </p>
      </section>

      <div className="panel p-4">
        <div className="grid gap-2 md:grid-cols-3 xl:grid-cols-6">
          {steps.map((label, index) => (
            <button key={label} className={`rounded-md px-3 py-3 text-left text-sm font-semibold ${step === index ? 'bg-instelec-blue text-white' : 'bg-slate-100 text-slate-600'}`} type="button" onClick={() => index <= step && setStep(index)}>
              Paso {index + 1}: {label}
            </button>
          ))}
        </div>
      </div>

      {step === 0 && (
        <section className="grid gap-4 xl:grid-cols-[1fr_420px]">
          <div className="panel p-4">
            <label>
              <span className="label">Buscar por documento, nombre, codigo interno o empleado SIESA</span>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <input className="input pl-10" value={searchCol} onChange={(event) => setSearchCol(event.target.value)} />
              </div>
            </label>
            <div className="mt-4 grid gap-3">
              {colaboradores.map((col) => (
                <button key={col.id} className={`rounded-md border p-4 text-left transition ${selectedCol?.id === col.id ? 'border-instelec-blue bg-blue-50' : 'border-slate-200 bg-white hover:bg-slate-50'}`} type="button" onClick={() => setSelectedCol(col)}>
                  <p className="font-bold text-slate-900">{col.empleado_siesa} - {col.documento} - {col.nombre_completo}</p>
                  <p className="mt-1 text-sm text-slate-600">{col.cargo_codigo} - {col.cargo_descripcion} · {col.centro_operacion_codigo} - {col.centro_operacion_descripcion}</p>
                </button>
              ))}
            </div>
          </div>
          <SummaryColaborador selectedCol={selectedCol} />
          <div className="xl:col-span-2 flex justify-end">
            <button className="btn-primary" type="button" disabled={!selectedCol} onClick={() => setStep(1)}>Continuar</button>
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="space-y-4">
          <div className="panel grid gap-4 p-4 md:grid-cols-4">
            <Input label="Referencia o descripcion" value={filters.buscar} onChange={(value) => setFilters({ ...filters, buscar: value })} />
            <Select label="Bodega" value={filters.bodega} onChange={(value) => setFilters({ ...filters, bodega: value })} options={uniqueOptions(mockInventario.map((i) => ({ value: `${i.bodega_codigo} - ${i.bodega_descripcion}` })), 'value')} />
            <Select label="Tipo inventario" value={filters.tipo} onChange={(value) => setFilters({ ...filters, tipo: value })} options={uniqueOptions(mockInventario.map((i) => ({ value: `${i.tipo_inventario_codigo} - ${i.tipo_inventario_descripcion}` })), 'value')} />
            <Select label="Talla" value={filters.talla} onChange={(value) => setFilters({ ...filters, talla: value })} options={uniqueOptions(mockInventario, 'talla')} />
          </div>
          <DataTable
            rows={inventario}
            columns={[
              { key: 'referencia', header: 'Referencia' },
              { key: 'descripcion', header: 'Descripcion' },
              { key: 'tipo', header: 'Tipo inventario', render: (row) => `${row.tipo_inventario_codigo} - ${row.tipo_inventario_descripcion}` },
              { key: 'bodega', header: 'Bodega', render: (row) => `${row.bodega_codigo} - ${row.bodega_descripcion}` },
              { key: 'talla', header: 'Talla' },
              { key: 'cantidad_disponible_siesa', header: 'Cantidad disponible SIESA', render: (row) => formatNumber(row.cantidad_disponible_siesa) },
              { key: 'cantidad_pendiente_salida_siesa', header: 'Pendiente salida SIESA', render: (row) => formatNumber(row.cantidad_pendiente_salida_siesa) },
              { key: 'disponibilidad_operativa', header: 'Disponibilidad operativa', render: (row) => formatNumber(row.disponibilidad_operativa) },
              { key: 'acciones', header: 'Acciones', render: (row) => <button className="btn-secondary" type="button" disabled={row.disponibilidad_operativa <= 0} onClick={() => addItem(row)}><Plus size={16} />Agregar</button> },
            ]}
          />
          <Cart cart={cart} updateQty={updateQty} remove={(id) => setCart((current) => current.filter((line) => line.id !== id))} />
          {invalidLines.length > 0 && <p className="rounded-md bg-red-50 p-3 text-sm font-semibold text-red-700">Hay lineas con cantidad superior a la disponibilidad operativa.</p>}
          <div className="flex justify-between">
            <button className="btn-secondary" type="button" onClick={() => setStep(0)}>Volver</button>
            <button className="btn-primary" type="button" disabled={cart.length === 0 || invalidLines.length > 0} onClick={() => setStep(2)}>Continuar</button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-4">
          <SummaryColaborador selectedCol={selectedCol} />
          <Cart cart={cart} updateQty={updateQty} readonly remove={() => {}} />
          <div className="panel grid gap-4 p-4 md:grid-cols-2">
            <label><span className="label">Responsable de entrega</span><input className="input" value={responsable} onChange={(event) => setResponsable(event.target.value)} /></label>
            <label><span className="label">Estado inicial</span><div className="pt-2"><BadgeEstado estado="pendiente_siesa" /></div></label>
            <label className="md:col-span-2"><span className="label">Observaciones</span><textarea className="input h-24 py-2" value={observaciones} onChange={(event) => setObservaciones(event.target.value)} /></label>
          </div>
          <div className="flex justify-between">
            <button className="btn-secondary" type="button" onClick={() => setStep(1)}>Volver</button>
            <button className="btn-primary" type="button" disabled={!canConfirm} onClick={confirm}>Confirmar entrega</button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-4">
          <div className="panel border-l-4 border-l-instelec-gold p-4">
            <h3 className="text-lg font-bold text-slate-900">Proceso paralelo en SIESA</h3>
            <p className="mt-2 text-sm text-slate-600">La entrega queda registrada operativamente en la aplicacion, pero el cierre definitivo depende de la salida SDI registrada o conciliada en SIESA.</p>
            <p className="mt-3 rounded-md bg-slate-50 p-3 text-sm font-semibold text-slate-800">{rutaSiesaSdi}</p>
          </div>
          <div className="panel grid gap-3 p-4 md:grid-cols-2">
            <label><span className="label">Numero SDI simulado</span><input className="input" placeholder="SDI-000999" value={numeroSdi} onChange={(event) => setNumeroSdi(event.target.value)} /></label>
            <label><span className="label">Estado SIESA</span><div className="pt-2"><BadgeEstado estado={estadoSiesa} /></div></label>
            <button className="btn-primary md:col-span-2" type="button" onClick={markPendingApproval}>Cambiar a pendiente_aprobacion_siesa</button>
          </div>
          {estadoSiesa === 'pendiente_aprobacion_siesa' && (
            <p className="rounded-md bg-orange-50 p-4 text-sm font-semibold text-orange-800">
              La salida SDI esta pendiente de aprobacion en SIESA. La aplicacion continuara con la generacion del documento de entrega para firma digital. El documento firmado sera el soporte para aprobar la salida en SIESA.
            </p>
          )}
          <ol className="grid gap-2 md:grid-cols-2">
            {pasosProcesoParalelo.map((paso, index) => <li key={paso} className="rounded-md border border-slate-200 bg-white p-3 text-sm text-slate-700"><strong>{index + 1}.</strong> {paso}</li>)}
          </ol>
          <div className="flex justify-between">
            <button className="btn-secondary" type="button" onClick={() => setStep(2)}>Volver</button>
            <button className="btn-primary" type="button" onClick={() => setStep(4)}>Continuar a documento</button>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="space-y-4">
          <DocumentSignaturePanel documentStatus={estadoDocumento} signatureStatus={estadoFirma} onGenerate={generateActa} onSend={sendSignature} onManual={manualSignature} />
          <div className="panel p-4">
            <p className="text-sm text-slate-600">Accion adicional simulada para completar el ciclo de firma digital:</p>
            <button className="btn-secondary mt-3" type="button" onClick={digitalSignature}>Marcar firma digital recibida</button>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <button className="btn-secondary" type="button" onClick={() => setStep(3)}>Volver</button>
            <button className="btn-secondary" type="button" onClick={() => navigate('/consultas-documentos')}>Ir a Consultas y documentos</button>
            <button className="btn-primary" type="button" onClick={() => setStep(5)}>Continuar a conciliacion</button>
          </div>
        </section>
      )}

      {step === 5 && (
        <section className="space-y-4">
          <div className="panel p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Conciliacion final simulada</h3>
                <p className="mt-2 text-sm text-slate-600">La entrega solo queda conciliada por accion explicita. Requiere SDI registrada y documento firmado.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <BadgeEstado estado={estadoSiesa} />
                <BadgeEstado estado={estadoFirma} />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn-secondary" type="button" onClick={() => setEstadoSiesa('registrada_siesa')}>Marcar SDI registrada SIESA</button>
              <button className="btn-primary" type="button" disabled={!canConciliate} onClick={conciliate}><CheckCircle2 size={16} />Conciliar entrega</button>
            </div>
          </div>
          <div className="panel p-4">
            <h3 className="mb-3 font-bold text-slate-900">Trazabilidad</h3>
            <TimelineTrazabilidad events={trazabilidad} />
          </div>
        </section>
      )}
    </main>
  );
}

function SummaryColaborador({ selectedCol }) {
  return (
    <aside className="panel p-4">
      {selectedCol ? (
        <div className="space-y-3">
          <h3 className="font-bold text-slate-900">{selectedCol.empleado_siesa} - {selectedCol.documento} - {selectedCol.nombre_completo}</h3>
          <p className="text-sm text-slate-600"><SiesaCodesDisplay code={selectedCol.cargo_codigo} description={selectedCol.cargo_descripcion} /></p>
          <p className="text-sm text-slate-600"><SiesaCodesDisplay code={selectedCol.centro_operacion_codigo} description={selectedCol.centro_operacion_descripcion} /></p>
          <p className="text-sm text-slate-600"><SiesaCodesDisplay code={selectedCol.centro_costo_codigo} description={selectedCol.centro_costo_descripcion} /></p>
          <p className="text-sm text-slate-600"><SiesaCodesDisplay code={selectedCol.proyecto_codigo} description={selectedCol.proyecto_descripcion} /></p>
          <BadgeEstado estado={selectedCol.estado_siesa} />
        </div>
      ) : <p className="text-sm text-slate-500">Selecciona un colaborador activo sincronizado desde SIESA.</p>}
    </aside>
  );
}

function Cart({ cart, updateQty, remove, readonly = false }) {
  return <div className="panel p-4"><h3 className="mb-3 font-bold text-slate-900">Articulos seleccionados</h3><div className="space-y-2">{cart.length === 0 ? <p className="text-sm text-slate-500">Aun no hay articulos agregados.</p> : cart.map((line) => <div key={line.id} className="grid gap-3 rounded-md border border-slate-200 p-3 md:grid-cols-[1fr_120px_110px] md:items-center"><div><p className="font-semibold text-slate-900">{line.referencia} - {line.descripcion}</p><p className="text-sm text-slate-500">{line.talla} · {line.bodega_codigo} - {line.bodega_descripcion} · Disponible operativo: {formatNumber(line.disponibilidad_operativa)}</p>{line.cantidad > line.disponibilidad_operativa && <p className="mt-1 text-sm font-semibold text-red-600">Sin disponibilidad suficiente.</p>}</div><input className="input" type="number" min="1" max={line.disponibilidad_operativa} disabled={readonly} value={line.cantidad} onChange={(event) => updateQty(line.id, event.target.value)} />{!readonly && <button className="btn-secondary" type="button" onClick={() => remove(line.id)}><Minus size={16} />Quitar</button>}</div>)}</div></div>;
}

function Input({ label, value, onChange }) {
  return <label><span className="label">{label}</span><input className="input" value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}

function Select({ label, value, onChange, options }) {
  return <label><span className="label">{label}</span><select className="input" value={value} onChange={(event) => onChange(event.target.value)}><option value="">Todos</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>;
}
