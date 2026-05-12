import { Bell, Menu, RefreshCw } from 'lucide-react';

export default function Topbar({ title, user, onMenu }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button className="btn-ghost h-10 w-10 px-0 lg:hidden" type="button" onClick={onMenu} aria-label="Abrir menú">
            <Menu size={20} />
          </button>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">INSTELEC Dotaciones y Seguridad</p>
            <h1 className="text-lg font-bold text-slate-900">{title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-md bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 md:flex">
            <RefreshCw size={14} />
            Snapshot SIESA: 28 abr 2026 08:25
          </div>
          <button className="btn-ghost h-10 w-10 px-0" type="button" aria-label="Notificaciones">
            <Bell size={18} />
          </button>
          <div className="text-right">
            <p className="text-sm font-bold text-slate-900">{user?.nombre || 'Usuario Almacén'}</p>
            <p className="text-xs text-slate-500">{user?.roles?.[0] || 'almacen'}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
