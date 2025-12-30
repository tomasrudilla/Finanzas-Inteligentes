import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { 
  Car, Plus, Trash2, ArrowLeft, TrendingUp, Target, 
  Activity, Loader2, Edit2, Check, X, Sparkles, 
  Zap, AlertCircle, Save, Sun, Moon
} from 'lucide-react';

export default function SavingsDashboard({ user, onBack }) {
  const [savings, setSavings] = useState([]);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [isDark, setIsDark] = useState(true);
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [editValue, setEditValue] = useState('');

  const GOAL = 16000;

  useEffect(() => { fetchSavings(); }, []);

  async function fetchSavings() {
    setLoading(true);
    const { data } = await supabase
      .from('savings')
      .select('*')
      .order('date', { ascending: false });
    if (data) setSavings(data);
    setLoading(false);
  }

  async function handleAdd(e) {
    e.preventDefault();
    if (!amount || amount <= 0) return;
    const { error } = await supabase.from('savings').insert([
      { amount_usd: Number(amount), user_id: user.id }
    ]);
    if (!error) { setAmount(''); fetchSavings(); }
  }

  const openEditModal = (item) => {
    setSelectedItem(item);
    setEditValue(item.amount_usd);
    setIsEditModalOpen(true);
  };

  const openDeleteModal = (item) => {
    setSelectedItem(item);
    setIsDeleteModalOpen(true);
  };

  async function confirmUpdate() {
    if (!editValue || editValue <= 0) return;
    const { error } = await supabase
      .from('savings')
      .update({ amount_usd: Number(editValue) })
      .eq('id', selectedItem.id);
    
    if (!error) {
      setIsEditModalOpen(false);
      fetchSavings();
    }
  }

  async function confirmDelete() {
    const { error } = await supabase.from('savings').delete().eq('id', selectedItem.id);
    if (!error) {
      setIsDeleteModalOpen(false);
      fetchSavings();
    }
  }

  const total = savings.reduce((acc, s) => acc + Number(s.amount_usd), 0);
  const percent = Math.min((total / GOAL) * 100, 100);
  const remaining = Math.max(GOAL - total, 0);

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDark ? 'bg-[#010208] text-slate-200' : 'bg-slate-50 text-slate-900'} font-sans selection:bg-indigo-500/30 overflow-x-hidden`}>
      
      {/* Fondo Ambiental */}
      <div className={`fixed inset-0 pointer-events-none transition-opacity duration-700 ${isDark ? 'opacity-100' : 'opacity-0'}`}>
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/10 blur-[150px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-600/10 blur-[150px] rounded-full"></div>
      </div>

      <header className="max-w-7xl mx-auto p-4 md:p-10 flex justify-between items-center relative z-10">
        <button onClick={onBack} className={`flex items-center gap-2 transition-all font-black uppercase text-[10px] tracking-widest group ${isDark ? 'text-slate-500 hover:text-white' : 'text-slate-400 hover:text-indigo-600'}`}>
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span className="hidden sm:inline">Volver</span>
        </button>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsDark(!isDark)}
            className={`p-2.5 rounded-xl border transition-all active:scale-90 ${isDark ? 'bg-white/5 border-white/10 text-yellow-400 hover:bg-white/10' : 'bg-white border-slate-200 text-slate-600 shadow-sm hover:bg-slate-50'}`}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <div className="flex items-center gap-3">
            <Car size={24} className="text-indigo-500" />
            <span className={`text-xl md:text-2xl font-black italic tracking-tighter uppercase ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Objetivo <span className="text-indigo-500">16k</span>
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-6 pb-20 space-y-8 relative z-10">
        
        {/* HERO CARD */}
        <div className={`border p-8 md:p-16 rounded-[2.5rem] md:rounded-[4rem] relative overflow-hidden transition-all duration-500 shadow-2xl backdrop-blur-md ${isDark ? 'bg-white/[0.02] border-white/10' : 'bg-white border-slate-200'}`}>
          <div className={`absolute -right-20 -top-20 w-96 h-96 blur-[120px] rounded-full transition-colors ${isDark ? 'bg-indigo-600/20' : 'bg-indigo-500/10'}`}></div>
          
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-center md:items-end gap-8">
            <div className="text-center md:text-left">
              <p className={`font-black uppercase tracking-[0.4em] text-[10px] md:text-[11px] mb-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Total Acumulado</p>
              <h2 className={`text-6xl md:text-[8rem] font-black tracking-tighter leading-none ${isDark ? 'text-white' : 'text-slate-900'}`}>
                <span className="text-indigo-500 text-3xl md:text-6xl mr-1">$</span>{total.toLocaleString('es-AR')}
              </h2>
            </div>
            
            <div className="text-center md:text-right">
                <p className={`font-black uppercase tracking-[0.4em] text-[10px] mb-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Dinero Restante</p>
                <h3 className="text-4xl md:text-6xl font-black text-emerald-400 tracking-tighter">
                    <span className={`text-lg md:text-2xl mr-2 ${isDark ? 'text-slate-500' : 'text-slate-300'}`}>USD</span>{remaining.toLocaleString('es-AR')}
                </h3>
            </div>
          </div>

          <div className="mt-12 relative z-10">
            <div className={`w-full h-4 md:h-6 rounded-full p-1 border shadow-inner ${isDark ? 'bg-black/40 border-white/5' : 'bg-slate-100 border-slate-200'}`}>
              <div 
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-purple-500 to-cyan-400 shadow-[0_0_20px_rgba(79,70,229,0.4)] transition-all duration-1000" 
                style={{ width: `${percent}%` }}
              ></div>
            </div>
            <div className={`flex justify-between mt-4 text-[9px] md:text-[10px] font-black uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              <span className="text-indigo-500">Progreso: {percent.toFixed(1)}%</span>
              <span>Meta USD 16.000</span>
            </div>
          </div>
        </div>

        {/* GRID PRINCIPAL CORREGIDO */}
        <div className="grid lg:grid-cols-12 gap-6 md:gap-8 items-start">
          
          {/* FORMULARIO (5 columnas) */}
          <div className={`lg:col-span-5 border p-6 md:p-10 rounded-[2.5rem] transition-all duration-500 ${isDark ? 'bg-white/[0.03] border-white/10' : 'bg-white border-slate-200 shadow-lg'}`}>
            <h3 className={`text-[10px] font-black uppercase tracking-widest mb-8 flex items-center gap-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                <Plus size={14} /> Agregar Aporte
            </h3>
            <form onSubmit={handleAdd} className="space-y-6">
              <div className="relative group">
                <div className={`absolute left-6 top-1/2 -translate-y-1/2 font-black text-lg z-20 pointer-events-none transition-colors ${isDark ? 'text-slate-600 group-focus-within:text-indigo-400' : 'text-slate-300 group-focus-within:text-indigo-500'}`}>
                  USD
                </div>
                <input 
                  type="number" 
                  placeholder="0.00" 
                  value={amount} 
                  onChange={e => setAmount(e.target.value)}
                  className={`w-full border p-6 pl-20 rounded-[2rem] outline-none transition-all font-black text-3xl md:text-4xl ${isDark ? 'bg-white/5 border-white/5 text-white placeholder:text-slate-800 focus:border-indigo-500/50' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-200 focus:border-indigo-400'}`} 
                />
              </div>
              <button className={`w-full py-6 rounded-[2rem] font-black text-sm uppercase tracking-widest transition-all active:scale-95 ${isDark ? 'bg-indigo-600 text-white hover:bg-indigo-500' : 'bg-slate-900 text-white hover:bg-indigo-600 shadow-xl shadow-indigo-500/10'}`}>
                Confirmar
              </button>
            </form>
          </div>

          {/* HISTORIAL (7 columnas) */}
          <div className={`lg:col-span-7 border rounded-[2.5rem] p-6 md:p-10 shadow-2xl backdrop-blur-sm transition-all duration-500 min-h-[400px] ${isDark ? 'bg-white/[0.01] border-white/5' : 'bg-white border-slate-200'}`}>
            <h3 className={`text-[10px] font-black uppercase tracking-widest mb-8 italic ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              Actividad de progreso
            </h3>
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 opacity-20"><Loader2 className="animate-spin" /></div>
              ) : savings.length === 0 ? (
                <p className="text-center py-20 text-slate-500 text-xs uppercase tracking-widest font-bold opacity-50">No hay aportes aún</p>
              ) : (
                savings.map(s => (
                  <div key={s.id} className={`flex justify-between items-center p-4 md:p-6 border rounded-[2rem] transition-all group ${isDark ? 'bg-white/[0.02] border-white/5 hover:bg-white/[0.04]' : 'bg-slate-50 border-slate-100 hover:bg-white hover:shadow-lg'}`}>
                    <div className="flex items-center gap-4 md:gap-6">
                      <div className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center transition-colors ${isDark ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                        <TrendingUp size={20} />
                      </div>
                      <div>
                        <p className={`font-black text-xl md:text-2xl tracking-tighter ${isDark ? 'text-white' : 'text-slate-900'}`}>${Number(s.amount_usd).toLocaleString()}</p>
                        <p className={`text-[9px] md:text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                          {new Date(s.date).toLocaleDateString('es-AR', {day: '2-digit', month: 'short', year: 'numeric'})}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEditModal(s)} className={`p-3 rounded-xl transition-all ${isDark ? 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10' : 'bg-white border border-slate-100 text-slate-400 hover:text-indigo-600 shadow-sm'}`}>
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => openDeleteModal(s)} className={`p-3 rounded-xl transition-all ${isDark ? 'bg-white/5 text-rose-500/40 hover:text-rose-500 hover:bg-rose-500/10' : 'bg-white border border-slate-100 text-rose-300 hover:text-rose-600 shadow-sm'}`}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>

      {/* MODALES CON Z-INDEX CORREGIDO */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setIsEditModalOpen(false)}></div>
          <div className={`border w-full max-w-md p-8 md:p-10 rounded-[3rem] shadow-3xl relative z-[110] animate-in zoom-in-95 duration-200 ${isDark ? 'bg-[#0A0C14] border-white/10' : 'bg-white border-slate-200'}`}>
            <h3 className={`text-2xl font-black mb-8 italic tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>Editar Aporte</h3>
            <div className="relative mb-8 group">
                <span className={`absolute left-6 top-1/2 -translate-y-1/2 font-black text-lg z-20 ${isDark ? 'text-slate-600' : 'text-slate-300'}`}>USD</span>
                <input 
                    type="number" 
                    value={editValue} 
                    onChange={e => setEditValue(e.target.value)}
                    className={`w-full border p-6 pl-20 rounded-2xl text-3xl font-black outline-none transition-all ${isDark ? 'bg-white/5 border-white/10 text-white focus:border-indigo-500' : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-indigo-400'}`}
                />
            </div>
            <div className="flex gap-4">
              <button onClick={() => setIsEditModalOpen(false)} className="flex-1 py-4 font-bold text-slate-500 uppercase text-[10px] tracking-widest hover:text-indigo-500 transition-colors">Cancelar</button>
              <button onClick={confirmUpdate} className={`flex-1 py-4 rounded-2xl font-black flex items-center justify-center gap-2 transition-all shadow-lg ${isDark ? 'bg-white text-black hover:bg-indigo-500 hover:text-white' : 'bg-slate-900 text-white hover:bg-indigo-600'}`}>
                <Save size={16} /> GUARDAR
              </button>
            </div>
          </div>
        </div>
      )}

      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setIsDeleteModalOpen(false)}></div>
          <div className={`border w-full max-w-sm p-10 rounded-[3rem] text-center shadow-3xl relative z-[110] animate-in fade-in zoom-in-95 duration-200 ${isDark ? 'bg-[#0A0C14] border-rose-500/20' : 'bg-white border-slate-200'}`}>
            <div className="w-20 h-20 bg-rose-500/10 text-rose-500 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
                <AlertCircle size={40} />
            </div>
            <h3 className={`text-2xl font-black mb-3 italic ${isDark ? 'text-white' : 'text-slate-900'}`}>¿Eliminar?</h3>
            <p className="text-slate-500 text-[11px] mb-10 font-bold uppercase tracking-widest">Se restará de tu progreso total</p>
            <div className="space-y-4">
              <button onClick={confirmDelete} className="w-full bg-rose-600 text-white py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest active:scale-95 transition-all shadow-xl shadow-rose-500/20">Confirmar Eliminación</button>
              <button onClick={() => setIsDeleteModalOpen(false)} className={`w-full py-2 font-bold text-[10px] uppercase tracking-widest ${isDark ? 'text-slate-500 hover:text-white' : 'text-slate-400 hover:text-slate-900'}`}>Tal vez luego</button>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { 
          background: ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}; 
          border-radius: 20px; 
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #6366f1;
        }
      `}} />
    </div>
  );
}