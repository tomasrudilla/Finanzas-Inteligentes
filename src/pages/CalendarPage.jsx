import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { createLog } from '../lib/logger'; // <--- IMPORTAMOS TU LOGGER
import { 
  ChevronLeft, ChevronRight, ArrowLeft, Car, 
  Loader2, ArrowRightLeft, Trash2, AlertCircle, Sparkles 
} from 'lucide-react';

export default function CalendarPage({ onBack }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [usage, setUsage] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [notification, setNotification] = useState(null);
  
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showAutoFillModal, setShowAutoFillModal] = useState(false);
  const [selectedStarter, setSelectedStarter] = useState(null);

  const users = ['Tomas', 'Tiago'];

  useEffect(() => {
    fetchCalendarData();
  }, [currentMonth]);

  async function fetchCalendarData() {
    setLoading(true);
    const { data, error } = await supabase.from('car_usage').select('*');
    if (!error) setUsage(data || []);
    setLoading(false);
  }

  // --- 1. LOG AL GENERAR AUTOFILL ---
  const handleAutoFill = async () => {
    if (!selectedStarter) return;
    
    setShowAutoFillModal(false);
    setIsUpdating(true);
    
    const today = new Date();
    const endOfYear = new Date(today.getFullYear(), 11, 31);
    const updates = [];
    let cursor = new Date(today);
    let currentUser = selectedStarter;

    while (cursor <= endOfYear) {
      updates.push({
        usage_date: cursor.toISOString().split('T')[0],
        user_id: currentUser
      });
      currentUser = currentUser === 'Tomas' ? 'Tiago' : 'Tomas';
      cursor.setDate(cursor.getDate() + 1);
    }

    const { error } = await supabase.from('car_usage').upsert(updates, { onConflict: 'usage_date' });
    
    if (!error) {
      // REGISTRO DE LOG
      await createLog(
        selectedStarter, 
        'CALENDARIO_AUTO', 
        `Generó secuencia automática 1:1 empezando por ${selectedStarter} hasta fin de año`, 
        'Calendario'
      );
      
      setUsage(updates);
      setNotification({ title: "Calendario Lleno", desc: `Secuencia 1:1 generada correctamente.` });
    }
    setIsUpdating(false);
    setTimeout(() => setNotification(null), 5000);
  };

  // --- 2. LOG AL RESETEAR CALENDARIO ---
  const handleResetCalendar = async () => {
    setIsUpdating(true);
    const { error } = await supabase.from('car_usage').delete().filter('user_id', 'in', '("Tomas","Tiago")');
    
    if (!error) {
      // REGISTRO DE LOG (Usamos 'Sistema' o el usuario actual si lo tuvieras)
      await createLog(
        'Sistema', 
        'CALENDARIO_RESET', 
        'Limpió todos los turnos del calendario anual', 
        'Calendario'
      );
      
      setUsage([]);
      setNotification({ title: "Reseteo Exitoso", desc: "Se limpiaron todos los turnos." });
    }
    setShowDeleteModal(false);
    setIsUpdating(false);
    setTimeout(() => setNotification(null), 5000);
  };

  // --- 3. LOG AL INTERCAMBIAR O ASIGNAR DÍA ---
  const handleSwapDay = async (targetDateStr, newUser) => {
    const oldAssignment = usage.find(u => u.usage_date === targetDateStr);
    const dayLabel = targetDateStr.split('-')[2]; // Solo el día para el log
    
    if (!oldAssignment || oldAssignment.user_id === newUser) {
      const { error } = await supabase.from('car_usage').upsert({ usage_date: targetDateStr, user_id: newUser });
      if (!error) {
        await createLog(newUser, 'CALENDARIO_ASIG', `Se asignó el turno del día ${dayLabel}`, 'Calendario');
        fetchCalendarData();
      }
      return;
    }

    const previousUser = oldAssignment.user_id;
    setIsUpdating(true);
    const futureDays = usage.filter(u => u.usage_date > targetDateStr && u.user_id === newUser).sort((a, b) => a.usage_date.localeCompare(b.usage_date));
    const compDay = futureDays[0];

    try {
      let updates = [];
      if (compDay) {
        updates = [{ usage_date: targetDateStr, user_id: newUser }, { usage_date: compDay.usage_date, user_id: previousUser }];
        const { error } = await supabase.from('car_usage').upsert(updates, { onConflict: 'usage_date' });
        
        if (!error) {
          // REGISTRO DE LOG DE INTERCAMBIO
          await createLog(
            newUser, 
            'CALENDARIO_SWAP', 
            `${newUser} intercambió: tomó el ${dayLabel} y cedió el ${compDay.usage_date.split('-')[2]} a ${previousUser}`, 
            'Calendario'
          );

          setUsage(prev => {
            const filtered = prev.filter(u => u.usage_date !== targetDateStr && u.usage_date !== compDay.usage_date);
            return [...filtered, ...updates];
          });
          setNotification({ title: "Intercambio Justo", desc: `${newUser} tomó el día ${dayLabel}, y el ${compDay.usage_date.split('-')[2]} pasó a ${previousUser}.` });
        }
      } else {
        await supabase.from('car_usage').upsert({ usage_date: targetDateStr, user_id: newUser });
        await createLog(newUser, 'CALENDARIO_ASIG', `Tomó el turno del día ${dayLabel} (sin intercambio)`, 'Calendario');
        fetchCalendarData();
      }
    } catch (err) { console.error(err); } finally {
      setIsUpdating(false);
      setTimeout(() => setNotification(null), 6000);
    }
  };

  const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
  const calendarDays = [];
  for (let i = 0; i < firstDayOfMonth; i++) calendarDays.push(null);
  for (let i = 1; i <= daysInMonth(currentMonth.getFullYear(), currentMonth.getMonth()); i++) calendarDays.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i));

  const triggerAutoFillConfirm = (user) => {
    setSelectedStarter(user);
    setShowAutoFillModal(true);
  };

  return (
    <div className="w-full bg-white min-h-screen pt-24 md:pt-44 pb-10 md:pb-20 px-4 md:px-6 animate-in fade-in duration-700">
      
      {/* NOTIFICACIÓN */}
      {notification && (
        <div className="fixed bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 z-[500] w-[92%] max-w-xl animate-in slide-in-from-bottom duration-500">
          <div className="bg-slate-900 text-white p-4 md:p-6 rounded-[2rem] shadow-2xl flex items-center gap-4 border border-white/10">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shrink-0 shadow-lg"><ArrowRightLeft size={20} className="md:w-6 md:h-6" /></div>
            <div>
              <p className="font-black text-[8px] md:text-[10px] uppercase tracking-[0.3em] text-indigo-400 mb-1">{notification.title}</p>
              <p className="font-bold text-xs md:text-sm leading-tight">{notification.desc}</p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL RESET ANUAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[500] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xs md:max-w-sm rounded-[2.5rem] md:rounded-[3rem] p-8 md:p-10 text-center shadow-2xl animate-in zoom-in-95">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-6"><AlertCircle size={32} /></div>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 uppercase tracking-tighter mb-4 text-center">¿Borrar todo?</h2>
            <p className="text-slate-400 text-[10px] font-bold uppercase mb-6 leading-relaxed">Se eliminarán todos los turnos del año actual.</p>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <button onClick={() => setShowDeleteModal(false)} className="py-3 md:py-4 rounded-xl font-black uppercase text-[10px] text-slate-400 bg-gray-50">No</button>
              <button onClick={handleResetCalendar} className="py-3 md:py-4 rounded-xl font-black uppercase text-[10px] text-white bg-red-500 shadow-lg">Sí, borrar</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONFIRMAR ARRANQUE */}
      {showAutoFillModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[500] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xs md:max-w-sm rounded-[2.5rem] md:rounded-[3rem] p-8 md:p-10 text-center shadow-2xl animate-in zoom-in-95">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6"><Sparkles size={32} /></div>
            <h2 className="text-xl md:text-2xl font-black text-slate-900 uppercase tracking-tighter mb-4 text-center">¿Deseas arrancar de nuevo el calendario?</h2>
            <p className="text-slate-400 text-[10px] font-bold uppercase mb-6 leading-relaxed">Esto sobreescribirá los turnos desde hoy hasta fin de año empezando por {selectedStarter}.</p>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <button onClick={() => setShowAutoFillModal(false)} className="py-3 md:py-4 rounded-xl font-black uppercase text-[10px] text-slate-400 bg-gray-50">Cancelar</button>
              <button onClick={handleAutoFill} className="py-3 md:py-4 rounded-xl font-black uppercase text-[10px] text-white bg-indigo-600 shadow-lg">Sí, arrancar</button>
            </div>
          </div>
        </div>
      )}

      {isUpdating && <div className="fixed inset-0 bg-white/40 backdrop-blur-sm z-[300] flex items-center justify-center"><Loader2 className="w-10 h-10 md:w-12 md:h-12 text-indigo-600 animate-spin" /></div>}

      <div className="max-w-7xl mx-auto">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-400 font-black text-[9px] md:text-[10px] uppercase mb-8 md:mb-12 hover:text-indigo-600 transition"><ArrowLeft size={14} /> Volver</button>

        <div className="flex flex-col lg:flex-row justify-between lg:items-end gap-10 lg:gap-12 mb-10 md:mb-16">
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
            <h1 className="text-5xl md:text-7xl lg:text-9xl font-black tracking-tighter text-slate-900 leading-[0.8] uppercase mb-8 md:mb-10">Calendario.</h1>
            
            <div className="flex flex-col sm:flex-row flex-wrap gap-4 items-center justify-center">
               <div className="bg-gray-100 p-1.5 md:p-2 rounded-[1.5rem] md:rounded-[2rem] flex gap-2 border border-gray-100 w-full sm:w-auto items-center">
                  <span className="pl-4 pr-2 text-[8px] md:text-[9px] font-black uppercase text-slate-500 whitespace-nowrap">Arrancar con:</span>
                  <button onClick={() => triggerAutoFillConfirm('Tomas')} className="flex-1 sm:flex-none px-4 md:px-6 py-2.5 md:py-3 bg-indigo-600 text-white rounded-xl md:rounded-2xl text-[8px] md:text-[9px] font-black uppercase shadow-md active:scale-95 transition-all">Tomas</button>
                  <button onClick={() => triggerAutoFillConfirm('Tiago')} className="flex-1 sm:flex-none px-4 md:px-6 py-2.5 md:py-3 bg-slate-900 text-white rounded-xl md:rounded-2xl text-[8px] md:text-[9px] font-black uppercase shadow-md active:scale-95 transition-all">Tiago</button>
               </div>
               <button onClick={() => setShowDeleteModal(true)} className="w-full sm:w-auto px-6 py-4 bg-red-50 text-red-500 rounded-[1.5rem] md:rounded-[2rem] text-[8px] md:text-[9px] font-black uppercase flex items-center justify-center gap-2 border border-red-100 hover:bg-red-100 transition-colors"><Trash2 size={14} /> Borrar Anual</button>
            </div>
          </div>
          
          <div className="flex items-center justify-between sm:justify-center gap-4 bg-gray-50 p-1.5 md:p-2 rounded-[2.5rem] border shadow-sm w-full lg:w-auto">
            <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))} className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-white text-indigo-600 rounded-full shadow-md active:scale-90 transition-all"><ChevronLeft size={20} /></button>
            <span className="text-sm md:text-lg font-black uppercase flex-1 lg:w-48 text-center text-slate-900">{currentMonth.toLocaleString('es-AR', { month: 'long', year: 'numeric' })}</span>
            <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))} className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-white text-indigo-600 rounded-full shadow-md active:scale-90 transition-all"><ChevronRight size={20} /></button>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-[2.5rem] md:rounded-[4rem] p-4 md:p-12 shadow-sm overflow-x-auto lg:overflow-visible">
          <div className="min-w-[700px] lg:min-w-0 grid grid-cols-7 gap-3 md:gap-6">
            {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(d => (
              <div key={d} className="text-center text-[8px] md:text-[10px] font-black text-slate-300 uppercase tracking-widest mb-4 md:mb-6">{d}</div>
            ))}
            
            {calendarDays.map((date, idx) => {
              if (!date) return <div key={idx} className="h-36 md:h-48 opacity-0" />;
              const dateStr = date.toISOString().split('T')[0];
              const assignment = usage.find(u => u.usage_date === dateStr);
              const isToday = dateStr === new Date().toISOString().split('T')[0];

              return (
                <div key={idx} className={`relative h-36 md:h-48 p-3 md:p-5 rounded-[1.8rem] md:rounded-[2.5rem] border flex flex-col justify-between transition-all ${isToday ? 'border-indigo-600 bg-indigo-50/20 ring-1 ring-indigo-600' : 'border-gray-50 bg-white hover:shadow-md'}`}>
                  <div className="flex justify-between items-start">
                    <span className={`text-xl md:text-2xl font-black ${isToday ? 'text-indigo-600' : 'text-slate-900'}`}>{date.getDate()}</span>
                    {assignment && <Car size={14} className={`md:w-5 md:h-5 ${assignment.user_id === 'Tomas' ? 'text-indigo-600' : 'text-slate-900'}`} />}
                  </div>

                  <div className="flex flex-col gap-1.5 md:gap-2 mt-auto">
                    {users.map(name => (
                      <button 
                        key={name} 
                        onClick={() => handleSwapDay(dateStr, name)} 
                        className={`py-1.5 md:py-2 rounded-lg md:rounded-xl text-[7px] md:text-[9px] font-black uppercase transition-all border ${
                          assignment?.user_id === name 
                          ? (name === 'Tomas' ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'bg-slate-900 border-slate-900 text-white shadow-md')
                          : 'bg-white border-gray-100 text-slate-400 active:bg-gray-50'
                        }`}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}