import { estadoClasses, estadoLabels } from '../utils/estados';

export default function BadgeEstado({ estado }) {
  const classes = estadoClasses[estado] || 'bg-slate-100 text-slate-700 ring-slate-200';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${classes}`}>
      {estadoLabels[estado] || estado || 'Sin estado'}
    </span>
  );
}
