import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import BadgeEstado from '../components/BadgeEstado';
import Modal from '../components/Modal';
import SiesaAccessFlow from '../components/SiesaAccessFlow';
import SiesaConnectionCard from '../components/SiesaConnectionCard';
import { flujoAccesoComercial, flujoAccesoNomina, siesaConnections } from '../data/mockSiesaConfig';
import { formatDateTime } from '../utils/formatters';

export default function ConfiguracionSiesaPage() {
  const [modal, setModal] = useState(null);
  const [syncResult, setSyncResult] = useState(null);
  const [testResult, setTestResult] = useState(null);

  const testConnection = (connection) => {
    setTestResult({
      connection,
      message: `Prueba simulada exitosa para ${connection.nombre_conexion}. No se realizo conexion real a SIESA.`,
    });
  };

  const syncPersonal = () => {
    setSyncResult({
      procesados: 126,
      actualizados: 18,
      errores: 0,
      fecha: new Date().toISOString(),
      estado: 'sincronizacion simulada exitosa',
    });
  };

  const nomina = siesaConnections.find((connection) => connection.id === 'nomina');
  const comercial = siesaConnections.find((connection) => connection.id === 'comercial');

  return (
    <main className="page-shell">
      <section>
        <p className="text-sm font-semibold text-instelec-blue">Administracion</p>
        <h2 className="text-2xl font-bold text-slate-900">Configuracion SIESA</h2>
        <p className="mt-2 max-w-4xl text-sm text-slate-600">
          Configuracion simulada para rol administrador. No se guardan claves reales ni se conecta a SIESA desde el frontend.
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        {siesaConnections.map((connection) => (
          <SiesaConnectionCard
            key={connection.id}
            connection={connection}
            onTest={testConnection}
            onFlow={(item) => setModal(item)}
            onEdit={(item) => setModal({ ...item, edit: true })}
          />
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <SiesaAccessFlow title="Flujo de acceso SIESA Comercial" steps={flujoAccesoComercial} highlightDoubleAuth />
        <SiesaAccessFlow title="Flujo de acceso SIESA Nomina / Personal" steps={flujoAccesoNomina} />
      </section>

      <section className="panel p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Sincronizar personal desde SIESA</h3>
            <p className="mt-1 text-sm text-slate-600">
              Conexion usada para personal activo, cargos, CO, centros de costo, proyectos, unidades de negocio, grupos y estados.
            </p>
          </div>
          <button className="btn-primary" type="button" onClick={syncPersonal}>
            <RefreshCw size={16} />
            Sincronizar personal desde SIESA
          </button>
        </div>
        {syncResult && (
          <div className="mt-4 grid gap-3 rounded-md bg-emerald-50 p-4 md:grid-cols-5">
            <Info label="Registros procesados" value={syncResult.procesados} />
            <Info label="Actualizados" value={syncResult.actualizados} />
            <Info label="Con error" value={syncResult.errores} />
            <Info label="Fecha/hora" value={formatDateTime(syncResult.fecha)} />
            <Info label="Estado" value={syncResult.estado} />
          </div>
        )}
      </section>

      <section className="panel border-l-4 border-l-instelec-gold p-4">
        <h3 className="font-bold text-slate-900">Diferenciacion funcional obligatoria</h3>
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          <div>
            <p className="font-semibold text-slate-800">{nomina.nombre_conexion}</p>
            <p className="mt-1 text-sm text-slate-600">Actualiza colaboradores y catalogos laborales desde SIESA Nomina / Personal.</p>
          </div>
          <div>
            <p className="font-semibold text-slate-800">{comercial.nombre_conexion}</p>
            <p className="mt-1 text-sm text-slate-600">Consulta inventario, bodegas, referencias y acompaña salidas SDI desde SIESA Comercial / Inventarios.</p>
          </div>
        </div>
      </section>

      <Modal title={modal?.edit ? 'Editar configuracion simulada' : 'Pasos de acceso SIESA'} onClose={() => setModal(null)} width="max-w-4xl">
        {modal && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Info label="Nombre conexion" value={modal.nombre_conexion} />
              <Info label="Tipo conexion" value={modal.tipo_conexion} />
              <Info label="Ambiente" value={modal.ambiente} />
              <Info label="Estado" value={<BadgeEstado estado={modal.estado_conexion} />} />
              <Info label="Usuario SIESA simulado" value={modal.usuario_siesa} />
              <Info label="Clave" value="No visible. Nunca se muestran claves reales." />
            </div>
            <SiesaAccessFlow
              title={modal.id === 'comercial' ? 'Flujo de acceso SIESA Comercial' : 'Flujo de acceso SIESA Nomina / Personal'}
              steps={modal.id === 'comercial' ? flujoAccesoComercial : flujoAccesoNomina}
              highlightDoubleAuth={modal.id === 'comercial'}
            />
          </div>
        )}
      </Modal>

      <Modal title="Resultado prueba de conexion" onClose={() => setTestResult(null)}>
        {testResult && (
          <div className="space-y-3">
            <BadgeEstado estado="configurada" />
            <p className="text-sm text-slate-700">{testResult.message}</p>
          </div>
        )}
      </Modal>
    </main>
  );
}

function Info({ label, value }) {
  return <div><p className="text-xs font-semibold uppercase text-slate-500">{label}</p><div className="mt-1 text-sm font-semibold text-slate-900">{value}</div></div>;
}
