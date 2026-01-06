import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { 
  LogOut, Wallet, ArrowUpCircle, ArrowDownCircle, Trash2, 
  Plus, Calendar, Tag, FileText, Activity, TrendingUp, 
  TrendingDown, Search, Filter, X, PlusCircle, Car, ChevronLeft, AlertTriangle,
  Sun, Moon, ChevronDown
} from 'lucide-react';

export default function Dashboard({ user, onGoToSavings }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const [isDark, setIsDark] = useState(true);
  
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Varios');
  const [type, setType] = useState('expense');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => { fetchTransactions(); }, []);

  async function fetchTransactions() {
    setLoading(true);
    const { data, error } = await supabase.from('transactions').select('*').order('date', { ascending: false });
    if (!error) setTransactions(data || []);
    setLoading(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!amount || !description) return;
    const { error } = await supabase.from('transactions').insert([
      { amount: Number(amount), description, category, type, date, user_id: user.id }
    ]);
    if (!error) {
      setAmount(''); setDescription(''); setIsFormOpen(false); fetchTransactions();
    }
  }

  async function deleteItem(id) {
    const { error } = await supabase.from('transactions').delete().eq('id', id);
    if (!error) fetchTransactions();
  }

  const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + Number(t.amount), 0);
  const expenses = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + Number(t.amount), 0);
  const balance = income - expenses;

  const filteredTransactions = transactions.filter(t => {
    if (filter === 'all') return true;
    return t.type === filter;
  });

  const categoryStats = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + Number(t.amount);
      return acc;
    }, {});

  const topCategory = Object.entries(categoryStats).sort(([, a], [, b]) => b - a)[0];

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDark ? 'bg-[#020310] text-slate-200' : 'bg-slate-50 text-slate-900'} font-sans selection:bg-indigo-500/30 overflow-x-hidden pb-20 md:pb-0`}>
      
      {/* Fondo Ambiental */}
      <div className={`fixed inset-0 pointer-events-none transition-opacity duration-700 ${isDark ? 'opacity-100' : 'opacity-0'}`}>
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/5 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/5 blur-[120px] rounded-full"></div>
      </div>

      <header className={`sticky top-0 z-40 backdrop-blur-xl border-b transition-colors ${isDark ? 'bg-[#020310]/60 border-white/5' : 'bg-white/80 border-slate-200'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 md:h-20 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg md:rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <TrendingUp size={18} className="text-white" />
            </div>
            <h1 className={`text-lg md:text-xl font-black tracking-tighter italic ${isDark ? 'text-white' : 'text-indigo-900'}`}>GASTOPRO</h1>
          </div>
          
          <div className="flex items-center gap-2 md:gap-4">
            <button 
              onClick={() => setIsDark(!isDark)}
              className={`p-2.5 rounded-xl border transition-all active:scale-90 ${isDark ? 'bg-white/5 border-white/10 text-yellow-400 hover:bg-white/10' : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'}`}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button onClick={onGoToSavings} className="flex items-center gap-2 px-3 py-2 md:px-4 md:py-2.5 bg-indigo-600/10 border border-indigo-500/20 rounded-xl text-indigo-400 hover:bg-indigo-600 hover:text-white transition-all active:scale-95 group">
              <Car size={18} className="group-hover:rotate-12 transition-transform" />
              <span className="hidden sm:block text-[10px] font-black uppercase tracking-widest">Ahorro Auto</span>
            </button>
            
            <button onClick={() => supabase.auth.signOut()} className={`p-2.5 border rounded-xl transition-all active:scale-90 ${isDark ? 'bg-white/5 border-white/10 hover:bg-rose-500/20 hover:text-rose-400' : 'bg-slate-100 border-slate-200 hover:bg-rose-500/10 hover:text-rose-600'}`}>
              <LogOut size={18}/>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
          
          <div className="lg:col-span-5 space-y-6 md:space-y-8">
            
            {/* Balance Card */}
            <div className="bg-gradient-to-br from-indigo-600 to-violet-800 p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] shadow-2xl relative overflow-hidden group">
              <div className="absolute -right-10 -top-10 w-48 h-48 bg-white/10 blur-[80px] rounded-full transition-all duration-700"></div>
              <Activity className="mb-4 md:mb-6 text-white/30" size={28} />
              <p className="text-indigo-100/70 text-[10px] font-black uppercase tracking-[0.2em] mb-1">Tu Balance</p>
              <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter">${balance.toLocaleString('es-AR')}</h2>
              
              <div className="mt-8 md:mt-10 grid grid-cols-2 gap-3 md:gap-4">
                <div className="bg-white/10 backdrop-blur-md p-3 md:p-4 rounded-2xl border border-white/10">
                  <div className="flex items-center gap-2 mb-1 text-emerald-300"><TrendingUp size={12} /><span className="text-[9px] font-black uppercase">Ingresos</span></div>
                  <p className="text-sm md:text-lg font-bold text-white">+${income.toLocaleString()}</p>
                </div>
                <div className="bg-white/10 backdrop-blur-md p-3 md:p-4 rounded-2xl border border-white/10">
                  <div className="flex items-center gap-2 mb-1 text-rose-300"><TrendingDown size={12} /><span className="text-[9px] font-black uppercase">Gastos</span></div>
                  <p className="text-sm md:text-lg font-bold text-white">-${expenses.toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* INSIGHT CARD */}
            {topCategory && (
              <div className={`border p-6 rounded-[2rem] flex items-center gap-6 group transition-all ${isDark ? 'bg-white/[0.03] border-white/10 hover:bg-white/[0.05]' : 'bg-white border-slate-200 shadow-sm hover:shadow-md'}`}>
                <div className="w-14 h-14 bg-rose-500/10 rounded-2xl flex items-center justify-center text-rose-400 group-hover:scale-110 transition-transform">
                  <AlertTriangle size={24} />
                </div>
                <div className="flex-1">
                  <h4 className={`text-xs font-black uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Alerta de Gastos</h4>
                  <p className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>Estás gastando mucho en <span className="text-rose-400 uppercase tracking-tight italic underline decoration-rose-900/30">{topCategory[0]}</span></p>
                  <p className="text-[10px] font-bold text-slate-500 mt-1 uppercase tracking-widest">Total acumulado: ${topCategory[1].toLocaleString()}</p>
                </div>
              </div>
            )}

            {/* MODAL / FORMULARIO: CORREGIDO Y MEJORADO */}
            <div className={`fixed inset-0 z-50 p-6 lg:relative lg:inset-auto lg:z-0 lg:p-8 lg:block lg:rounded-[2.5rem] lg:border backdrop-blur-3xl lg:backdrop-blur-none transition-all ${isFormOpen ? 'block animate-in slide-in-from-bottom' : 'hidden'} ${isDark ? 'bg-[#020310] lg:bg-white/[0.02] lg:border-white/10' : 'bg-white lg:bg-white lg:border-slate-200 lg:shadow-xl'}`}>
              
              <div className="flex items-center gap-4 mb-6 lg:mb-8">
                <button 
                  onClick={() => setIsFormOpen(false)} 
                  className={`lg:hidden p-2 -ml-2 rounded-full transition-colors ${isDark ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
                >
                  <ChevronLeft size={28} />
                </button>
                <h3 className={`font-black uppercase tracking-tighter text-xl lg:text-lg ${isDark ? 'text-white' : 'text-indigo-900'}`}>
                  Nuevo Registro
                </h3>
                <button onClick={() => setIsFormOpen(false)} className={`hidden lg:block ml-auto p-2 rounded-full ${isDark ? 'bg-white/5 hover:bg-white/10' : 'bg-slate-100 hover:bg-slate-200'}`}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 md:space-y-5">
                <div className={`flex p-1 rounded-2xl border ${isDark ? 'bg-black/40 border-white/5' : 'bg-slate-100 border-slate-200'}`}>
                  <button type="button" onClick={()=>setType('expense')} className={`flex-1 py-3 rounded-xl text-[10px] font-black transition-all ${type==='expense' ? (isDark ? 'bg-white text-black shadow-xl' : 'bg-white text-slate-900 shadow-md') : 'text-slate-500'}`}>GASTO</button>
                  <button type="button" onClick={()=>setType('income')} className={`flex-1 py-3 rounded-xl text-[10px] font-black transition-all ${type==='income' ? 'bg-emerald-500 text-white shadow-xl' : 'text-slate-500'}`}>INGRESO</button>
                </div>
                
                <div className="relative group">
                  <input 
                    type="number" 
                    placeholder="0.00" 
                    required 
                    value={amount} 
                    onChange={e=>setAmount(e.target.value)} 
                    className={`w-full border p-6 md:p-8 rounded-3xl outline-none transition-all font-black text-5xl md:text-6xl relative text-center ${isDark ? 'bg-white/[0.03] border-white/5 text-white placeholder:text-slate-800 focus:border-indigo-500/50' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-300 focus:border-indigo-400'}`} 
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 md:gap-4">
                  <div className="relative">
                    <input 
                      type="date" 
                      value={date} 
                      onChange={e=>setDate(e.target.value)} 
                      className={`w-full border p-4 pr-10 rounded-2xl text-xs font-bold outline-none transition-all ${isDark ? 'bg-slate-900 border-white/10 text-slate-300 focus:border-indigo-500' : 'bg-slate-50 border-slate-200 text-slate-600 focus:border-indigo-400'}`} 
                    />
                  </div>
                  
                  {/* SELECT CORREGIDO */}
                  <div className="relative group">
                    <select 
                      value={category} 
                      onChange={e=>setCategory(e.target.value)} 
                      className={`w-full border p-4 pr-10 rounded-2xl text-xs font-bold outline-none appearance-none cursor-pointer transition-all ${isDark ? 'bg-slate-900 border-white/10 text-slate-300 focus:border-indigo-500' : 'bg-slate-50 border-slate-200 text-slate-600 focus:border-indigo-400'}`}
                    >
                      <option className="bg-[#020310] text-white">Varios</option>
                      <option className="bg-[#020310] text-white">Comida</option>
                      <option className="bg-[#020310] text-white">Transporte</option>
                      <option className="bg-[#020310] text-white">Ocio</option>
                      <option className="bg-[#020310] text-white">Salud</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" />
                  </div>
                </div>
                
                <textarea placeholder="Descripción del movimiento..." required value={description} onChange={e=>setDescription(e.target.value)} className={`w-full border p-5 rounded-2xl text-sm outline-none h-24 md:h-28 resize-none transition-all ${isDark ? 'bg-white/[0.03] border-white/5 text-white placeholder:text-slate-700 focus:border-indigo-500/50' : 'bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-300 focus:border-indigo-400'}`} />
                
                <div className="space-y-3">
                  <button type="submit" className={`w-full py-5 rounded-3xl font-black text-base md:text-lg transition-all shadow-2xl active:scale-95 uppercase tracking-widest ${isDark ? 'bg-white text-black hover:bg-indigo-500 hover:text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}>
                    GUARDAR REGISTRO
                  </button>
                  
                  <button 
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className={`lg:hidden w-full py-4 rounded-2xl font-black text-xs transition-all uppercase tracking-widest ${isDark ? 'text-slate-500 border border-white/5 hover:bg-white/5' : 'text-slate-400 border border-slate-200 hover:bg-slate-50'}`}
                  >
                    CANCELAR
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className={`lg:col-span-7 border rounded-[2rem] md:rounded-[3rem] p-5 md:p-10 flex flex-col shadow-2xl backdrop-blur-sm relative transition-all ${isDark ? 'bg-white/[0.01] border-white/5' : 'bg-white border-slate-200'}`}>
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 px-2 gap-4">
              <div>
                <h3 className={`text-xl md:text-2xl font-black tracking-tighter uppercase italic ${isDark ? 'text-white' : 'text-slate-800'}`}>Historial</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">Visualizando: {filter === 'all' ? 'Todo' : filter === 'income' ? 'Ingresos' : 'Gastos'}</p>
              </div>
              <div className={`flex p-1 rounded-xl border ${isDark ? 'bg-black/40 border-white/5' : 'bg-slate-100 border-slate-200'}`}>
                <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded-lg text-[9px] font-black transition-all ${filter==='all' ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}>TODOS</button>
                <button onClick={() => setFilter('income')} className={`px-4 py-2 rounded-lg text-[9px] font-black transition-all ${filter==='income' ? 'bg-emerald-600 text-white' : 'text-slate-500'}`}>INGRESOS</button>
                <button onClick={() => setFilter('expense')} className={`px-4 py-2 rounded-lg text-[9px] font-black transition-all ${filter==='expense' ? 'bg-rose-600 text-white' : 'text-slate-500'}`}>GASTOS</button>
              </div>
            </div>

            <div className="space-y-3 overflow-y-auto max-h-[500px] lg:max-h-[750px] pr-2 custom-scrollbar">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 opacity-20"><Activity className="animate-spin" /></div>
              ) : filteredTransactions.length === 0 ? (
                <div className="text-center py-20 opacity-20"><p className="text-xs font-black uppercase tracking-widest">Sin movimientos registrados</p></div>
              ) : (
                filteredTransactions.map(t => (
                  <div key={t.id} className={`flex justify-between items-center p-4 md:p-6 border rounded-2xl md:rounded-3xl group transition-all ${isDark ? 'bg-white/[0.02] border-white/5 hover:bg-white/[0.05]' : 'bg-slate-50 border-slate-100 hover:bg-white hover:shadow-md'}`}>
                    <div className="flex items-center gap-3 md:gap-6">
                      <div className={`w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl flex items-center justify-center shadow-2xl ${t.type === 'income' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-red-400 border border-red-500/20'}`}>
                        {t.type === 'income' ? <ArrowUpCircle size={20} className="md:w-7 md:h-7"/> : <ArrowDownCircle size={20} className="md:w-7 md:h-7"/>}
                      </div>
                      <div className="max-w-[120px] sm:max-w-none">
                        <p className={`font-black text-sm md:text-lg leading-tight mb-1 truncate ${isDark ? 'text-white' : 'text-slate-800'}`}>{t.description}</p>
                        <p className={`text-[9px] font-bold uppercase tracking-widest ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>{t.category} • {new Date(t.date).toLocaleDateString('es-AR', {day:'2-digit', month:'short'})}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 md:gap-6">
                      <span className={`text-base md:text-2xl font-black tracking-tighter ${t.type === 'income' ? 'text-emerald-400' : (isDark ? 'text-slate-100' : 'text-slate-700')}`}>
                        ${Number(t.amount).toLocaleString()}
                      </span>
                      <button onClick={() => deleteItem(t.id)} className={`p-2 md:p-3 rounded-xl transition-all ${isDark ? 'text-slate-800 hover:text-rose-500 hover:bg-rose-500/10' : 'text-slate-300 hover:text-rose-600 hover:bg-rose-50'}`}>
                        <Trash2 size={16} className="md:w-5 md:h-5"/>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>

      <button onClick={() => setIsFormOpen(true)} className="lg:hidden fixed bottom-6 right-6 w-16 h-16 bg-indigo-600 text-white rounded-full shadow-2xl flex items-center justify-center z-40 active:scale-95">
        <PlusCircle size={32} />
      </button>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { 
          background: ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}; 
          border-radius: 10px; 
        }
      `}} />
    </div>
  );
}