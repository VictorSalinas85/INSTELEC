export default function StatCard({ icon: Icon, label, value, helper, accent = 'blue' }) {
  const color = accent === 'gold' ? 'bg-amber-50 text-amber-700' : accent === 'green' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700';
  return (
    <div className="panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
          {helper && <p className="mt-1 text-xs text-slate-500">{helper}</p>}
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 items-center justify-center rounded-md ${color}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
    </div>
  );
}
