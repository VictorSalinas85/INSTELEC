import { Navigate, Route, Routes } from 'react-router-dom';
import { useEffect, useState } from 'react';
import MainLayout from './layouts/MainLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import InventarioPage from './pages/InventarioPage';
import PersonalActivoPage from './pages/PersonalActivoPage';
import EntregaDotacionPage from './pages/EntregaDotacionPage';
import ConsultasDocumentosPage from './pages/ConsultasDocumentosPage';
import ConfiguracionSiesaPage from './pages/ConfiguracionSiesaPage';

function Protected({ user, onLogout }) {
  if (!user) return <Navigate to="/login" replace />;
  return <MainLayout user={user} onLogout={onLogout} />;
}

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('instelec_user');
    if (!stored) return;
    try {
      setUser(JSON.parse(stored));
    } catch {
      localStorage.removeItem('instelec_user');
    }
  }, []);

  const handleLogin = (usuario) => {
    localStorage.setItem('instelec_user', JSON.stringify(usuario));
    setUser(usuario);
  };

  const handleLogout = () => {
    localStorage.removeItem('instelec_user');
    setUser(null);
  };

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage onLogin={handleLogin} />} />
      <Route element={<Protected user={user} onLogout={handleLogout} />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/inventario" element={<InventarioPage />} />
        <Route path="/personal" element={<PersonalActivoPage />} />
        <Route path="/entrega" element={<EntregaDotacionPage />} />
        <Route path="/consultas-documentos" element={<ConsultasDocumentosPage />} />
        <Route path="/admin/configuracion-siesa" element={<ConfiguracionSiesaPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
