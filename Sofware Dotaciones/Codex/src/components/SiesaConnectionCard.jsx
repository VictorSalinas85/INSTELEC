import { Edit, PlugZap, Route } from 'lucide-react';
import BadgeEstado from './BadgeEstado';
import { formatDateTime } from '../utils/formatters';

export default function SiesaConnectionCard({ connection, onTest, onFlow, onEdit }) {
  return (
    <article className="panel p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900">{connection.nombre_conexion}</h3>
          <p className="mt-1 text-sm text-slate-600">{connection.tipo_conexion}</p>
        </div>
        <BadgeEstado estado={connection.estado_conexion} />
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <Info label="Ambiente" value={connection.ambiente} />
        <Info label="Usuario SIESA simulado" value={connection.usuario_siesa} />
        <Info label="Ultima sincronizacion" value={formatDateTime(connection.fecha_ultima_sincronizacion)} />
        <Info label="Clave" value="No visible. Credenciales reales solo en backend cifrado." />
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn-secondary" type="button" onClick={() => onTest(connection)}>
          <PlugZap size={16} />
          Probar conexion
        </button>
        <button className="btn-secondary" type="button" onClick={() => onFlow(connection)}>
          <Route size={16} />
          Ver pasos de acceso
        </button>
        <button className="btn-secondary" type="button" onClick={() => onEdit(connection)}>
          <Edit size={16} />
          Editar configuracion
        </button>
      </div>
      <div className="mt-4 rounded-md bg-slate-50 p-3">
        <p className="mb-2 text-xs font-semibold uppercase text-slate-500">Uso funcional</p>
        <div className="flex flex-wrap gap-2">
          {connection.usos.map((use) => (
            <span key={use} className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
              {use}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-slate-800">{value}</dd>
    </div>
  );
}
