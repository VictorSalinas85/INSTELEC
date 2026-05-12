import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-instelec-soft px-4">
          <section className="max-w-xl rounded-lg border border-red-200 bg-white p-6 shadow-panel">
            <p className="text-sm font-semibold uppercase text-red-600">Error al cargar la aplicación</p>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">No se pudo iniciar INSTELEC Dotaciones y Seguridad</h1>
            <p className="mt-3 text-sm text-slate-600">
              Reinicia el servidor de desarrollo y recarga la página. Si el problema continúa, revisa la consola del navegador.
            </p>
            <pre className="mt-4 max-h-52 overflow-auto rounded-md bg-slate-950 p-3 text-xs text-white">
              {this.state.error.message}
            </pre>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
