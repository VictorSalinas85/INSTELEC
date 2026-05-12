import { X } from 'lucide-react';

export default function Modal({ title, children, onClose, width = 'max-w-3xl' }) {
  if (!children) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 py-6">
      <div className={`max-h-[90vh] w-full ${width} overflow-hidden rounded-lg bg-white shadow-2xl`}>
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <button className="btn-ghost h-9 w-9 px-0" type="button" onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[calc(90vh-72px)] overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
