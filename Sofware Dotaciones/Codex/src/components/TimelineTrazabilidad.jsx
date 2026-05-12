export default function TimelineTrazabilidad({ events = [] }) {
  return (
    <ol className="space-y-3">
      {events.map((event, index) => (
        <li key={`${event}-${index}`} className="flex gap-3">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-instelec-blue text-xs font-bold text-white">
            {index + 1}
          </span>
          <p className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700">{event}</p>
        </li>
      ))}
    </ol>
  );
}
