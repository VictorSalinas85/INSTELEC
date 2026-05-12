import { FileSignature, FileText, PenLine, Send } from 'lucide-react';
import BadgeEstado from './BadgeEstado';

export default function DocumentSignaturePanel({ documentStatus, signatureStatus, onGenerate, onSend, onManual }) {
  return (
    <section className="panel p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Documento y firma</h3>
          <p className="mt-1 text-sm text-slate-600">
            El documento firmado sera el soporte para aprobar posteriormente la salida SDI en SIESA.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BadgeEstado estado={documentStatus} />
          <BadgeEstado estado={signatureStatus} />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn-secondary" type="button" onClick={onGenerate}>
          <FileText size={16} />
          Generar acta de entrega
        </button>
        <button className="btn-secondary" type="button" onClick={onSend}>
          <Send size={16} />
          Enviar a firma digital
        </button>
        <button className="btn-secondary" type="button" onClick={onManual}>
          <PenLine size={16} />
          Registrar firma manual
        </button>
        <button className="btn-secondary" type="button">
          <FileSignature size={16} />
          Ver trazabilidad
        </button>
      </div>
    </section>
  );
}
