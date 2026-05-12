import { KeyRound, MonitorUp, ShieldCheck } from 'lucide-react';

export default function SiesaAccessFlow({ title, steps, highlightDoubleAuth = false }) {
  return (
    <section className="panel p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          {highlightDoubleAuth && (
            <p className="mt-1 text-sm font-semibold text-orange-700">
              Doble autenticacion: Log on inicial + Seguridad interna SIESA.
            </p>
          )}
        </div>
        <div className="flex gap-2 text-instelec-blue">
          <MonitorUp size={20} />
          <KeyRound size={20} />
          <ShieldCheck size={20} />
        </div>
      </div>
      <ol className="mt-4 grid gap-2 md:grid-cols-2">
        {steps.map((step, index) => (
          <li key={step} className="rounded-md border border-slate-200 bg-white p-3 text-sm text-slate-700">
            <span className="mr-2 font-bold text-instelec-blue">{index + 1}.</span>
            {step}
          </li>
        ))}
      </ol>
    </section>
  );
}
