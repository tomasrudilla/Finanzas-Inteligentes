import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { 
  Fuel, Wrench, Clock, Zap, ChevronLeft, ChevronRight, 
  ArrowRight, Shield, CreditCard, Droplets, MoreHorizontal, Calendar,
  CheckCircle2, User
} from 'lucide-react';

export default function Home({ setView, user }) {
  const [expenses, setExpenses] = useState([]);
  const [usage, setUsage] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const todayStr = new Date().toISOString().split('T')[0];

  const categoryIcons = {
    'Combustible': Fuel,
    'Mantenimiento': Wrench,
    'Seguro': Shield,
    'Patente': CreditCard,
    'Lavado': Droplets,
    'Otros': MoreHorizontal
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'Hoy';
    if (date.toDateString() === yesterday.toDateString()) return 'Ayer';
    return date.toLocaleDateString('es-AR', { day: '2-digit', month: 'short' });
  };

  useEffect(() => {
    fetchData();
  }, [currentMonth, user]);

  async function fetchData() {
    setLoading(true);
    const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).toISOString();
    const lastDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0, 23, 59, 59).toISOString();

    const { data: expData } = await supabase
      .from('car_expenses')
      .select('*')
      .gte('expense_date', firstDay)
      .lte('expense_date', lastDay)
      .order('expense_date', { ascending: false });

    const { data: useData } = await supabase.from('car_usage').select('*');
    
    setExpenses(expData || []);
    setUsage(useData || []);
    setLoading(false);
  }

  const tomasTotal = expenses.filter(e => e.user_id === 'Tomas' && !e.is_settled).reduce((acc, c) => acc + Number(c.amount), 0);
  const tiagoTotal = expenses.filter(e => e.user_id === 'Tiago' && !e.is_settled).reduce((acc, c) => acc + Number(c.amount), 0);
  
  const diff = tomasTotal - tiagoTotal;
  const balance = Math.abs(diff / 2);

  const renderBalanceInfo = () => {
    if (diff === 0) return { text: "Están a mano", color: "bg-gray-50 border-gray-100 text-slate-900" };
    
    if (diff > 0) {
      return { 
        text: `Tiago le debe $${balance.toLocaleString()} a Tomas`, 
        color: user === 'Tomas' ? "bg-green-50 border-green-100 text-green-600" : "bg-red-50 border-red-100 text-red-600" 
      };
    } else {
      return { 
        text: `Tomas le debe $${balance.toLocaleString()} a Tiago`, 
        color: user === 'Tomas' ? "bg-red-50 border-red-100 text-red-600" : "bg-green-50 border-green-100 text-green-600" 
      };
    }
  };

  const status = renderBalanceInfo();

  return (
    <div className="w-full bg-white min-h-screen pb-20 md:pb-32">
      <section className="relative pt-28 md:pt-44 pb-12 md:pb-20 px-4 md:px-6 max-w-7xl mx-auto">
        
        {/* ENCABEZADO RESPONSIVE */}
        <div className="animate-in fade-in slide-in-from-left duration-1000">
          <div className="inline-flex items-center gap-2 px-4 md:px-5 py-2 rounded-full bg-indigo-600 text-white text-[8px] md:text-[10px] font-black tracking-[0.2em] md:tracking-[0.3em] mb-6 md:mb-10 shadow-xl uppercase">
            <Zap className="w-3 h-3 md:w-4 md:h-4" /> Bienvenido, {user}
          </div>
          <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[110px] font-black leading-[0.9] md:leading-[0.8] tracking-tighter text-slate-900 mb-8 md:mb-12 uppercase">
            CONTROL <br /><span className="text-indigo-600 italic">MENSUAL.</span>
          </h1>
        </div>

        {/* DASHBOARD DE MÉTRICAS (1 col en mobile, 3 en desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8 mt-10 md:mt-16">
          
          {/* Card: Quién tiene el auto hoy */}
          <div className="bg-slate-900 p-8 md:p-10 rounded-[2.5rem] md:rounded-[3.5rem] shadow-2xl text-white relative overflow-hidden h-48 md:h-auto">
            <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em] text-slate-500">Estado Hoy</span>
            <h4 className="text-3xl md:text-4xl font-black mt-4 uppercase tracking-tighter relative z-10">
              {usage.find(u => u.usage_date === todayStr)?.user_id || 'Sin asignar'}
            </h4>
            <Clock className="absolute -bottom-4 -right-4 w-24 h-24 md:w-32 md:h-32 text-white/5 rotate-12" />
          </div>

          {/* Card: Gastos del Mes */}
          <div className="bg-white p-8 md:p-10 rounded-[2.5rem] md:rounded-[3.5rem] border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-4 text-slate-400">
               <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em]">Gastos {currentMonth.toLocaleString('es-AR', { month: 'long' })}</span>
               <div className="flex gap-2">
                 <button className="p-1 hover:text-indigo-600 transition" onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))}><ChevronLeft size={18}/></button>
                 <button className="p-1 hover:text-indigo-600 transition" onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))}><ChevronRight size={18}/></button>
               </div>
            </div>
            <h4 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter">${(tomasTotal + tiagoTotal).toLocaleString()}</h4>
            <div className="flex flex-wrap gap-2 md:gap-4 mt-6">
              <div className="text-[8px] md:text-[9px] font-black bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg uppercase whitespace-nowrap">Tomas: ${tomasTotal.toLocaleString()}</div>
              <div className="text-[8px] md:text-[9px] font-black bg-slate-50 text-slate-400 px-3 py-1.5 rounded-lg uppercase whitespace-nowrap">Tiago: ${tiagoTotal.toLocaleString()}</div>
            </div>
          </div>

          {/* Card: Balance */}
          <div className={`p-8 md:p-10 rounded-[2.5rem] md:rounded-[3.5rem] border transition-all duration-500 md:col-span-2 lg:col-span-1 ${status.color}`}>
            <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em] opacity-60">Tu Situación</span>
            <h4 className="text-2xl md:text-4xl font-black mt-4 tracking-tighter leading-tight uppercase">
              {status.text}
            </h4>
            <p className="text-[8px] md:text-[10px] font-black mt-4 uppercase tracking-[0.2em] opacity-50 italic">
              Cuentas claras al día de hoy
            </p>
          </div>
        </div>

        {/* SECCIÓN ACTIVIDAD RECIENTE */}
        <div className="mt-20 md:mt-32">
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-6 md:gap-8 mb-8 md:mb-12">
            <div>
              <span className="text-indigo-600 font-black uppercase tracking-[0.2em] md:tracking-[0.3em] text-[9px] md:text-[10px]">Últimos movimientos</span>
              <h3 className="text-4xl md:text-5xl font-black tracking-tighter text-slate-900 uppercase">Actividad <br className="hidden md:block" /> <span className="italic text-3xl md:text-5xl">Reciente.</span></h3>
            </div>
            
            <button 
              onClick={() => setView('expenses')}
              className="flex items-center justify-center gap-3 bg-slate-900 text-white px-8 py-4 md:px-10 md:py-5 rounded-xl md:rounded-2xl shadow-xl shadow-slate-200 transition-all active:scale-95 font-black text-[9px] md:text-[10px] uppercase tracking-[0.2em] w-full md:w-auto"
            >
              Ver historial completo <ArrowRight size={14} className="text-indigo-400 md:w-4 md:h-4" />
            </button>
          </div>

          {/* GRILLA DE TARJETAS RESPONSIVE */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {expenses.length === 0 ? (
              <div className="col-span-full py-16 md:py-24 border-2 border-dashed border-gray-100 rounded-[2rem] md:rounded-[3rem] flex flex-col items-center justify-center text-slate-300">
                <Calendar className="w-10 h-10 md:w-12 md:h-12 mb-4 opacity-10" />
                <p className="font-black uppercase text-[9px] md:text-[10px] tracking-widest text-center">Sin movimientos este mes</p>
              </div>
            ) : (
              expenses.slice(0, 6).map((exp) => {
                const Icon = categoryIcons[exp.category] || MoreHorizontal;
                return (
                  <div key={exp.id} className="relative bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] shadow-sm border border-gray-50 transition-all hover:shadow-2xl hover:shadow-indigo-100/40 group overflow-hidden">
                    <Icon className="absolute -right-6 -bottom-6 md:-right-8 md:-bottom-8 w-32 h-32 md:w-40 md:h-40 text-gray-50 opacity-30 -rotate-12 transition-transform duration-700 group-hover:rotate-0" />
                    
                    <div className="flex justify-between items-start mb-6 md:mb-8 relative z-10">
                      <div className={`w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl flex items-center justify-center ${exp.is_settled ? 'bg-gray-100 text-slate-300' : 'bg-indigo-50 text-indigo-600'}`}>
                        <Icon size={24} className="md:w-7 md:h-7" />
                      </div>
                      <div className="text-right">
                        <span className={`text-2xl md:text-3xl font-black tracking-tighter ${exp.is_settled ? 'text-slate-200' : 'text-slate-900'}`}>
                          ${Number(exp.amount).toLocaleString()}
                        </span>
                        {exp.is_settled && (
                          <div className="flex items-center justify-end gap-1 text-green-500 mt-1">
                             <CheckCircle2 size={10} className="md:w-3 md:h-3" />
                             <span className="text-[7px] md:text-[8px] font-black uppercase italic">Saldado</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="relative z-10">
                      <h4 className={`text-base md:text-lg font-black uppercase tracking-tight mb-3 md:mb-4 truncate ${exp.is_settled ? 'line-through text-slate-300' : 'text-slate-900'}`}>
                        {exp.description}
                      </h4>
                      <div className="flex items-center gap-2 md:gap-3">
                        <div className={`px-2 md:px-3 py-1 md:py-1.5 rounded-lg md:rounded-xl text-[8px] md:text-[9px] font-black uppercase flex items-center gap-1.5 ${exp.user_id === 'Tomas' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white'}`}>
                           <User size={8} className="md:w-2.5 md:h-2.5" /> {exp.user_id}
                        </div>
                        <div className="text-[8px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-gray-50 px-2 md:px-3 py-1 md:py-1.5 rounded-lg md:rounded-xl">
                           {formatDate(exp.expense_date)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
}