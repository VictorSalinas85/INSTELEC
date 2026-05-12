import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';

const titles = {
  '/': 'Dashboard',
  '/inventario': 'Inventario general',
  '/personal': 'Personal activo',
  '/entrega': 'Entrega de dotacion/EPP',
  '/consultas-documentos': 'Consultas y documentos',
  '/admin/configuracion-siesa': 'Configuracion SIESA',
};

export default function MainLayout({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-instelec-soft">
      <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">
        <Sidebar onLogout={handleLogout} user={user} />
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-slate-950/40" type="button" aria-label="Cerrar menu" onClick={() => setOpen(false)} />
          <div className="relative h-full">
            <Sidebar onLogout={handleLogout} user={user} />
          </div>
        </div>
      )}
      <div className="lg:pl-72">
        <Topbar title={titles[location.pathname] || 'Dashboard'} user={user} onMenu={() => setOpen(true)} />
        <Outlet />
      </div>
    </div>
  );
}
