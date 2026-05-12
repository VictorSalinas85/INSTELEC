import { AlertTriangle, Boxes, ClipboardCheck, FileSignature, FileText, Users } from 'lucide-react';
import BadgeEstado from '../components/BadgeEstado';
import DataTable from '../components/DataTable';
import StatCard from '../components/StatCard';
import { mockInventario } from '../data/mockInventario';
import { mockColaboradores } from '../data/mockColaboradores';
import { mockEntregas } from '../data/mockEntregas';
import { mockDocumentos } from '../data/mockDocumentos';
import { formatDateTime } from '../utils/formatters';

export default function DashboardPage() {
  const pendientesSiesa = mockEntregas.filter((item) => item.estado_siesa === 'pendiente_siesa').length;
  const pendientesAprobacion = mockEntregas.filter((item) => item.estado_siesa === 'pendiente_aprobacion_siesa').length;
  const pendientesFirma = mockEntregas.filter((item) => item.estado_firma === 'pendiente_firma').length;
  const conciliadas = mockEntregas.filter((item) => item.estado_siesa === 'conciliada_siesa').length;

  return (
    <main className="page-shell">
      <section>
        <p className="text-sm font-semibold text-instelec-blue">Resumen operativo App + SIESA</p>
        <h2 className="mt-1 text-2xl font-bold text-slate-900">Dashboard</h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          SIESA conserva el inventario oficial. La app gestiona evidencia operativa, actas, firma y trazabilidad para conciliacion final.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Boxes} label="Referencias snapshot" value={mockInventario.length} helper="Inventario sincronizado SIESA" />
        <StatCard icon={Users} label="Personal activo" value={mockColaboradores.length} helper="Ultima sync personal: 28 abr 2026 07:55" />
        <StatCard icon={AlertTriangle} label="Entregas pendientes SIESA" value={pendientesSiesa} accent="gold" />
        <StatCard icon={AlertTriangle} label="SDI pendientes aprobacion" value={pendientesAprobacion} accent="gold" />
        <StatCard icon={FileSignature} label="Documentos pendientes firma" value={pendientesFirma} accent="gold" />
        <StatCard icon={ClipboardCheck} label="Entregas conciliadas" value={conciliadas} accent="green" />
        <StatCard icon={FileText} label="Documentos generados" value={mockDocumentos.length} />
        <StatCard icon={Boxes} label="Ultima sync inventario" value="08:25" helper="28 abr 2026" />
      </section>

      <section className="panel border-l-4 border-l-instelec-gold p-4">
        <p className="font-semibold text-slate-900">Flujo correcto App -> SIESA</p>
        <p className="mt-1 text-sm text-slate-600">
          Entrega app -> SDI pendiente de aprobacion -> acta/firma en app -> aprobacion en SIESA -> conciliacion final por accion explicita.
        </p>
      </section>

      <section>
        <h3 className="mb-3 text-lg font-bold text-slate-900">Ultimas entregas</h3>
        <DataTable
          columns={[
            { key: 'numero_entrega', header: 'Numero entrega' },
            { key: 'colaborador', header: 'Colaborador', render: (row) => row.nombre_colaborador },
            { key: 'co', header: 'Codigo CO', render: (row) => row.colaborador.centro_operacion_codigo },
            { key: 'estado_siesa', header: 'Estado SIESA', render: (row) => <BadgeEstado estado={row.estado_siesa} /> },
            { key: 'estado_firma', header: 'Estado firma', render: (row) => <BadgeEstado estado={row.estado_firma} /> },
            { key: 'numero_sdi', header: 'Numero SDI', render: (row) => row.numero_sdi || 'Pendiente' },
            { key: 'fecha_entrega', header: 'Fecha', render: (row) => formatDateTime(row.fecha_entrega) },
          ]}
          rows={mockEntregas}
        />
      </section>
    </main>
  );
}
