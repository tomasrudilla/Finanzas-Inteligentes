import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { 
  ArrowLeft, History, User, Clock, RefreshCcw, 
  ChevronRight, Calendar, Receipt, Settings 
} from 'lucide-react';

export default function Logs({ onBack }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  async function fetchLogs() {
    setLoading(true);
    const { data } = await supabase
      .from('app_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    setLogs(data || []);
    setLoading(false);
  }

  // Función para asignar iconos según la categoría
  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'gasto': return <Receipt size={18} />;
      case 'calendario': return <Calendar size={18} />;
      default: return <Settings size={18} />;
    }
  };

  // Función para colores de badge
  const getCategoryStyle = (category) => {
    switch (category?.toLowerCase()) {
      case 'gasto': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'calendario': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  return (
    <div className="w-full bg-white min-h-screen pt-28 md:pt-44 pb-20 px-4 md:px-6 max-w-4xl mx-auto animate-in fade-in duration-700">
      
      {/* BOTÓN VOLVER */}
      <button 
        onClick={onBack} 
        className="flex items-center gap-2 text-slate-400 font-black text-[9px] md:text-[10px] uppercase tracking-[0.2em] mb-12 hover:text-indigo-600 transition"
      >
        <ArrowLeft size={14} /> Volver al panel
      </button>

      {/* CABECERA */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 mb-16 md:mb-24">
        <div>
          <h1 className="text-6xl md:text-9xl font-black tracking-tighter text-slate-900 uppercase leading-none">
            Logs.
          </h1>
          <p className="text-[10px] md:text-[12px] font-black text-indigo-600 uppercase tracking-[0.3em] mt-4 flex items-center gap-2">
            <History size={14} /> Registro de actividad reciente
          </p>
        </div>
        
        <button 
          onClick={fetchLogs} 
          disabled={loading}
          className="p-4 md:p-6 bg-slate-900 text-white rounded-[1.5rem] md:rounded-[2rem] hover:bg-indigo-600 transition-all active:scale-95 disabled:opacity-50 group"
        >
          <RefreshCcw size={24} className={`${loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
        </button>
      </div>

      {/* LISTA DE ACTIVIDAD */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-20 flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            <p className="font-black text-[10px] uppercase tracking-widest text-slate-300">Sincronizando...</p>
          </div>
        ) : logs.length === 0 ? (
          <div className="py-20 text-center border-2 border-dashed border-slate-100 rounded-[3rem]">
            <p className="font-black text-[10px] uppercase tracking-widest text-slate-300">No hay registros aún</p>
          </div>
        ) : (
          logs.map((log) => (
            <div 
              key={log.id} 
              className="group p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border border-slate-100 bg-white hover:border-indigo-600 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500"
            >
              <div className="flex flex-col md:flex-row md:items-center gap-6">
                
                {/* ICONO Y CATEGORÍA */}
                <div className="flex items-center gap-4 shrink-0">
                  <div className={`w-14 h-14 md:w-16 md:h-16 rounded-[1.2rem] md:rounded-[1.5rem] flex items-center justify-center border-2 transition-colors ${getCategoryStyle(log.category)}`}>
                    {getCategoryIcon(log.category)}
                  </div>
                </div>

                {/* CONTENIDO PRINCIPAL */}
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`text-[8px] md:text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${getCategoryStyle(log.category)}`}>
                      {log.category}
                    </span>
                    <span className="text-slate-200 hidden md:block">|</span>
                    <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5">
                      <Clock size={12} />
                      {new Date(log.created_at).toLocaleString('es-AR', { 
                        day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' 
                      })}
                    </span>
                  </div>
                  <h3 className="text-lg md:text-xl font-black text-slate-900 uppercase tracking-tight leading-tight group-hover:text-indigo-600 transition-colors">
                    {log.description}
                  </h3>
                </div>

                {/* USUARIO */}
                <div className="flex items-center gap-3 md:pl-8 md:border-l border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-lg">
                    <User size={16} />
                  </div>
                  <div className="text-left">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Autor</p>
                    <p className="text-[11px] font-black text-slate-900 uppercase">{log.user_id}</p>
                  </div>
                </div>

              </div>
            </div>
          ))
        )}
      </div>

      {/* FOOTER INFORMATIVO */}
      {!loading && logs.length > 0 && (
        <p className="mt-12 text-center text-[9px] font-bold text-slate-300 uppercase tracking-[0.3em]">
          Mostrando los últimos 50 movimientos
        </p>
      )}
    </div>
  );
}