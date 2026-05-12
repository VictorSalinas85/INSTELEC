import { NavLink } from 'react-router-dom';
import { Boxes, FileText, Home, LogOut, Settings, ShieldCheck, Users } from 'lucide-react';

const operativeLinks = [
  { to: '/', label: 'Dashboard', icon: Home },
  { to: '/inventario', label: 'Inventario general', icon: Boxes },
  { to: '/personal', label: 'Personal activo', icon: Users },
  { to: '/entrega', label: 'Entrega de dotacion/EPP', icon: ShieldCheck },
  { to: '/consultas-documentos', label: 'Consultas y documentos', icon: FileText },
];

const adminLinks = [
  { to: '/admin/configuracion-siesa', label: 'Configuracion SIESA', icon: Settings },
];

export default function Sidebar({ onLogout, user }) {
  const isAdmin = user?.roles?.includes('administrador');

  return (
    <aside className="flex h-full w-72 flex-col bg-instelec-navy text-white">
      <div className="border-b border-white/10 px-6 py-6">
        <p className="text-xl font-black">INSTELEC</p>
        <p className="mt-1 text-sm text-blue-100">Dotaciones y Seguridad</p>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-xs font-bold uppercase tracking-wide text-blue-200">Modulos operativos</p>
        {operativeLinks.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition ${
                isActive ? 'bg-white text-instelec-navy' : 'text-blue-50 hover:bg-white/10'
              }`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}

        {isAdmin && (
          <div className="pt-5">
            <p className="px-3 pb-2 text-xs font-bold uppercase tracking-wide text-blue-200">Administracion</p>
            {adminLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition ${
                    isActive ? 'bg-white text-instelec-navy' : 'text-blue-50 hover:bg-white/10'
                  }`
                }
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        )}
      </nav>
      <div className="border-t border-white/10 p-3">
        <button className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold text-blue-50 hover:bg-white/10" type="button" onClick={onLogout}>
          <LogOut size={18} />
          Cerrar sesion
        </button>
      </div>
    </aside>
  );
}
