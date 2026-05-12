export default function SiesaCodesDisplay({ code, description, stacked = false }) {
  if (stacked) {
    return (
      <div>
        <p className="font-semibold text-slate-900">{code}</p>
        <p className="text-xs text-slate-500">{description}</p>
      </div>
    );
  }

  return <span className="font-semibold text-slate-800">{code} - {description}</span>;
}
