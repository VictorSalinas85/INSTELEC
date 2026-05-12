import { useState } from 'react';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { mockApi } from '../services/mockApi';

export default function LoginPage({ onLogin }) {
  const [correo, setCorreo] = useState('almacen@instelec.com');
  const [contrasena, setContrasena] = useState('demo123');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    const response = await mockApi.login({ correo, contrasena });
    onLogin(response.data.usuario);
    setLoading(false);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-instelec-soft px-4">
      <section className="grid w-full max-w-5xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-panel lg:grid-cols-[1fr_420px]">
        <div className="hidden bg-instelec-navy p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <p className="text-3xl font-black">INSTELEC</p>
            <p className="mt-2 text-lg text-blue-100">Dotaciones y Seguridad</p>
          </div>
          <div>
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-lg bg-white/10">
              <ShieldCheck size={28} />
            </div>
            <h1 className="text-3xl font-bold">Control operativo de dotación y EPP</h1>
            <p className="mt-3 max-w-md text-sm leading-6 text-blue-100">
              Consulta inventario sincronizado desde SIESA, personal activo, entregas y trazabilidad documental en un solo frente de trabajo.
            </p>
          </div>
          <p className="text-xs text-blue-100">Autenticación simulada para MVP frontend.</p>
        </div>
        <form className="p-8 sm:p-10" onSubmit={submit}>
          <div className="mb-8 lg:hidden">
            <p className="text-2xl font-black text-instelec-navy">INSTELEC</p>
            <p className="text-sm text-slate-500">Dotaciones y Seguridad</p>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Ingresar</h2>
          <p className="mt-2 text-sm text-slate-500">Usa cualquier correo y contraseña para entrar al MVP.</p>
          <div className="mt-6 space-y-4">
            <label>
              <span className="label">Usuario o correo</span>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <input className="input pl-10" value={correo} onChange={(event) => setCorreo(event.target.value)} />
              </div>
            </label>
            <label>
              <span className="label">Contraseña</span>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <input className="input pl-10" type="password" value={contrasena} onChange={(event) => setContrasena(event.target.value)} />
              </div>
            </label>
          </div>
          <button className="btn-primary mt-6 w-full" type="submit" disabled={loading}>
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>
      </section>
    </main>
  );
}
