import React, { PropsWithChildren } from 'react';
import { Loader2, CheckCircle2, AlertCircle, Circle, Terminal } from 'lucide-react';

interface TestCardProps {
  title: string;
  description: string;
  isLoading: boolean;
  logs?: { timestamp: string; message: string; type: string }[];
  error?: string | null;
  result?: any | null;
}

export const TestCard: React.FC<PropsWithChildren<TestCardProps>> = ({ 
  title, 
  description, 
  isLoading, 
  logs, 
  error,
  result,
  children 
}) => {
  // Determinar el estado visual
  const status = error ? 'error' : (result ? 'success' : (isLoading ? 'loading' : 'idle'));

  // Configuración de estilos basada en el estado
  // Base styling uses the requested RGB: rgb(240, 253, 244) for the card background
  const styles = {
    idle: {
      container: 'border-emerald-100 bg-app-card', // rgb(240, 253, 244)
      header: 'bg-emerald-500/5 border-emerald-100',
      icon: <Circle className="w-6 h-6 text-emerald-600/40" />,
      title: 'text-slate-800',
      statusBadge: 'bg-emerald-100 text-emerald-700 border-emerald-200'
    },
    loading: {
      container: 'border-blue-200 bg-white shadow-lg shadow-blue-100',
      header: 'bg-blue-50 border-blue-100',
      icon: <Loader2 className="w-6 h-6 animate-spin text-blue-500" />,
      title: 'text-blue-700',
      statusBadge: 'bg-blue-100 text-blue-700 border-blue-200'
    },
    success: {
      container: 'border-emerald-200 bg-app-card shadow-lg shadow-emerald-100', // rgb(240, 253, 244)
      header: 'bg-emerald-500/5 border-emerald-100',
      icon: <CheckCircle2 className="w-6 h-6 text-emerald-500" />,
      title: 'text-emerald-800',
      statusBadge: 'bg-emerald-100 text-emerald-700 border-emerald-200'
    },
    error: {
      container: 'border-red-200 bg-red-50 shadow-lg shadow-red-100',
      header: 'bg-red-100/50 border-red-200',
      icon: <AlertCircle className="w-6 h-6 text-red-500" />,
      title: 'text-red-700',
      statusBadge: 'bg-red-100 text-red-700 border-red-200'
    }
  };

  const currentStyle = styles[status];

  return (
    <div className={`rounded-xl overflow-hidden border transition-all duration-500 flex flex-col h-full w-full ${currentStyle.container}`}>
      {/* Header */}
      <div className={`p-5 border-b flex items-start gap-4 transition-colors duration-300 ${currentStyle.header}`}>
        <div className="mt-0.5 shrink-0">
          {currentStyle.icon}
        </div>
        <div className="flex-1">
          <h2 className={`text-lg font-bold tracking-tight transition-colors duration-300 ${currentStyle.title}`}>
            {title}
          </h2>
          <p className="text-slate-500 text-sm mt-1 leading-relaxed">
            {description}
          </p>
        </div>
        {/* Indicador de estado tipo "pill" */}
        <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${currentStyle.statusBadge}`}>
          {status === 'idle' ? 'Ready' : status}
        </div>
      </div>
      
      {/* Área de Contenido Principal (Inputs) */}
      <div className="p-6 flex-1 overflow-y-auto space-y-6 custom-scrollbar">
        {children}
      </div>

      {/* Área de Logs / Diagnóstico estilo Terminal - usando rgb(229, 240, 232) */}
      {logs && logs.length > 0 && (
        <div className="border-t border-emerald-100 bg-app-message">
            <div className="flex items-center px-4 py-2 bg-emerald-500/5 border-b border-emerald-100 gap-2">
                <Terminal size={12} className="text-slate-500" />
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">System Output</span>
            </div>
            <div className="p-4 font-mono text-xs max-h-48 overflow-y-auto space-y-2 custom-scrollbar text-slate-700">
                {logs.map((log, i) => (
                <div key={i} className={`flex gap-3 animate-in fade-in slide-in-from-left-2 duration-300 ${
                    log.type === 'error' ? 'text-red-600 bg-red-100/50 p-1 -mx-1 rounded' : 
                    log.type === 'success' ? 'text-emerald-700 font-semibold' : 'text-slate-600'
                }`}>
                    <span className="opacity-40 select-none text-slate-400">[{log.timestamp}]</span>
                    <span className="flex-1 break-words">{log.message}</span>
                </div>
                ))}
            </div>
        </div>
      )}
    </div>
  );
};