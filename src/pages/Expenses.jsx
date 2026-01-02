import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { createLog } from '../lib/logger';
import { 
  ArrowLeft, Fuel, Wrench, Shield, CreditCard, Droplets, 
  MoreHorizontal, Trash2, CheckCircle2, Circle, Edit3, X, AlertTriangle,
  PieChart, Calendar, AlertCircle
} from 'lucide-react';

export default function Expenses({ onBack, user }) {
  const [activeTab, setActiveTab] = useState('add');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Combustible');
  const [customCategory, setCustomCategory] = useState('');
  const [selectedUser, setSelectedUser] = useState(user || 'Tomas');
  const [loading, setLoading] = useState(false);
  const [expensesList, setExpensesList] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const categories = [
    { name: 'Combustible', icon: Fuel },
    { name: 'Mantenimiento', icon: Wrench },
    { name: 'Seguro', icon: Shield },
    { name: 'Patente', icon: CreditCard },
    { name: 'Lavado', icon: Droplets },
    { name: 'Otros', icon: MoreHorizontal },
  ];

  useEffect(() => {
    if (activeTab === 'history' || activeTab === 'stats') fetchExpenses();
  }, [activeTab]);

  async function fetchExpenses() {
    setFetching(true);
    try {
      const { data } = await supabase.from('car_expenses').select('*').order('expense_date', { ascending: false });
      setExpensesList(data || []);
    } catch (err) {
      console.error("Error fetching:", err);
    } finally {
      setFetching(false);
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || loading) return;
    setLoading(true);
    try {
      const finalCategory = category === 'Otros' && customCategory ? customCategory : category;
      const { error } = await supabase.from('car_expenses').insert({
        amount: parseFloat(amount),
        description: description || `Gasto de ${finalCategory}`,
        category: category,
        user_id: selectedUser,
        expense_date: new Date().toISOString().split('T')[0],
        is_settled: false
      });
      
      if (error) throw error;

      await createLog(
        selectedUser, 
        'GASTO_CREADO', 
        `Cargó un gasto de $${amount} en ${finalCategory}`, 
        'Gasto'
      );

      setAmount(''); setDescription(''); setCustomCategory('');
      setActiveTab('history');
    } catch (error) {
      alert('Error al guardar: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleSettled = async (id, currentStatus) => {
    const item = expensesList.find(e => e.id === id);
    const { error } = await supabase.from('car_expenses').update({ is_settled: !currentStatus }).eq('id', id);
    
    if (!error) {
      await createLog(
        selectedUser, 
        'GASTO_ESTADO', 
        `${!currentStatus ? 'Marcó como PAGADO' : 'Marcó como PENDIENTE'} el gasto: ${item?.description}`, 
        'Gasto'
      );
      fetchExpenses();
    }
  };

  const handleUpdateAmount = async () => {
    if (!editItem || !editItem.amount) return;
    try {
      const { error } = await supabase.from('car_expenses').update({ amount: parseFloat(editItem.amount) }).eq('id', editItem.id);
      if (error) throw error;

      await createLog(selectedUser, 'GASTO_EDITADO', `Editó monto a $${editItem.amount}`, 'Gasto');
      setEditItem(null);
      fetchExpenses();
    } catch (err) {
      alert("Error al editar: " + err.message);
    }
  };

  // --- SOLUCIÓN AL BUG DE ELIMINAR ---
  const handleDelete = async () => {
    if (!deleteId) return;
    
    const itemToDelete = expensesList.find(e => e.id === deleteId);
    
    try {
      const { error } = await supabase.from('car_expenses').delete().eq('id', deleteId);
      
      if (error) throw error;

      // Solo si no hubo error, registramos en el log
      await createLog(
        selectedUser, 
        'GASTO_BORRADO', 
        `Eliminó el gasto: ${itemToDelete?.description || 'Gasto'} de $${itemToDelete?.amount}`, 
        'Gasto'
      );

      fetchExpenses();
    } catch (error) {
      console.error("Error delete:", error);
      alert('Error al eliminar: ' + error.message + ". ¿Revisaste los permisos DELETE en Supabase?");
    } finally {
      // CLAVE: Cerramos el modal SIEMPRE, haya error o no, para que no se tilde la UI
      setDeleteId(null);
    }
  };

  const getMonthlyStats = () => {
    const stats = {};
    expensesList.forEach(item => {
      const date = new Date(item.expense_date);
      const monthKey = date.toLocaleString('es-AR', { month: 'long', year: 'numeric' });
      if (!stats[monthKey]) {
        stats[monthKey] = { total: 0, byCategory: {} };
      }
      const amountValue = Number(item.amount);
      stats[monthKey].total += amountValue;
      const cat = item.category || 'Otros';
      stats[monthKey].byCategory[cat] = (stats[monthKey].byCategory[cat] || 0) + amountValue;
    });
    return Object.entries(stats);
  };

  return (
    <div className="w-full bg-white min-h-screen pt-28 md:pt-44 pb-20 px-4 md:px-6 max-w-3xl mx-auto">
      {/* BOTÓN VOLVER */}
      <button onClick={onBack} className="flex items-center gap-2 text-slate-400 font-black text-[9px] md:text-[10px] uppercase tracking-[0.2em] mb-8 md:mb-12 hover:text-indigo-600 transition">
        <ArrowLeft size={14} /> Volver al inicio
      </button>

      {/* CABECERA Y TABS */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 mb-12 md:mb-16">
        <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-slate-900 uppercase leading-none">Gastos.</h1>
        <div className="flex w-full sm:w-auto bg-gray-50 p-1.5 rounded-2xl border border-gray-100 overflow-x-auto">
          <button onClick={() => setActiveTab('add')} className={`whitespace-nowrap flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'add' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Cargar</button>
          <button onClick={() => setActiveTab('history')} className={`whitespace-nowrap flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'history' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Historial</button>
          <button onClick={() => setActiveTab('stats')} className={`whitespace-nowrap flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'stats' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Resumen</button>
        </div>
      </div>

      {/* VISTAS... (código omitido para brevedad, igual al anterior) */}
      {activeTab === 'add' && (
        <form onSubmit={handleSubmit} className="space-y-10 md:space-y-12">
          {/* Formulario idéntico al anterior */}
          <div>
            <label className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-4">Monto en Pesos</label>
            <div className="flex items-center border-b-4 border-slate-900 pb-2">
              <span className="text-3xl md:text-5xl font-black text-slate-900 mr-2 md:mr-4">$</span>
              <input type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} required className="w-full text-5xl md:text-7xl font-black tracking-tighter border-none focus:ring-0 p-0 text-slate-900 placeholder:text-slate-100 bg-transparent outline-none" />
            </div>
          </div>
          <div>
            <label className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-4 md:mb-6">¿Quién pagó?</label>
            <div className="grid grid-cols-2 gap-3 md:gap-4">
              {['Tomas', 'Tiago'].map(name => (
                <button key={name} type="button" onClick={() => setSelectedUser(name)} className={`py-5 md:py-8 rounded-[1.5rem] md:rounded-[2rem] font-black uppercase text-xs md:text-sm tracking-widest transition-all duration-300 border-2 ${selectedUser === name ? 'bg-slate-900 border-slate-900 text-white shadow-xl' : 'bg-white border-gray-100 text-slate-300'}`}>{name}</button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4">
            {categories.map(cat => (
              <button key={cat.name} type="button" onClick={() => setCategory(cat.name)} className={`p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] flex flex-col items-center gap-2 md:gap-3 transition-all border-2 ${category === cat.name ? 'border-indigo-600 bg-indigo-50/50 text-indigo-600' : 'border-gray-50 text-slate-400 bg-gray-50/30'}`}>
                <cat.icon size={20} className="md:w-6 md:h-6" />
                <span className="text-[8px] md:text-[9px] font-black uppercase">{cat.name}</span>
              </button>
            ))}
          </div>
          <div className="space-y-4">
            {category === 'Otros' && <input type="text" placeholder="¿Qué compraste?" value={customCategory} onChange={(e) => setCustomCategory(e.target.value)} className="w-full py-4 md:py-6 px-6 md:px-8 rounded-2xl md:rounded-3xl bg-indigo-50 border-2 border-indigo-100 font-bold text-slate-900 outline-none" />}
            <input type="text" placeholder="Descripción (opcional)" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full py-4 md:py-6 px-6 md:px-8 rounded-2xl md:rounded-3xl bg-gray-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white font-bold text-slate-900 outline-none" />
          </div>
          <button disabled={loading} type="submit" className="w-full bg-slate-900 text-white py-6 md:py-10 rounded-[1.8rem] md:rounded-[2.5rem] font-black text-xl md:text-2xl uppercase tracking-tighter hover:bg-indigo-600 shadow-2xl transition-all">{loading ? 'Guardando...' : 'Confirmar Gasto'}</button>
        </form>
      )}

      {activeTab === 'history' && (
        <div className="space-y-4 md:space-y-6">
          {fetching ? <p className="text-center py-20 font-black text-slate-200 uppercase text-xs tracking-widest">Cargando...</p> : 
           expensesList.length === 0 ? <p className="text-center py-20 font-black text-slate-200 uppercase text-xs tracking-widest">No hay gastos</p> :
           expensesList.map(item => (
            <div key={item.id} className={`p-4 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${item.is_settled ? 'bg-gray-50 border-transparent opacity-60' : 'bg-white border-gray-100 shadow-sm'}`}>
              <div className="flex items-center gap-4 md:gap-6 w-full sm:w-auto">
                <button onClick={() => toggleSettled(item.id, item.is_settled)} className={item.is_settled ? 'text-green-500' : 'text-slate-200'} >{item.is_settled ? <CheckCircle2 size={28}/> : <Circle size={28}/>}</button>
                <div className="flex-1 min-w-0">
                  <h3 className={`font-black uppercase text-xs md:text-sm tracking-tight truncate ${item.is_settled ? 'line-through text-slate-400' : 'text-slate-900'}`}>{item.description}</h3>
                  <p className="text-[8px] md:text-[10px] font-bold text-slate-400 uppercase mt-0.5">{item.user_id} • {item.expense_date}</p>
                </div>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto border-t sm:border-none pt-3 sm:pt-0">
                <span className="text-xl md:text-2xl font-black text-slate-900 tracking-tighter">${Number(item.amount).toLocaleString()}</span>
                <div className="flex gap-1 md:gap-2">
                  <button onClick={() => setEditItem(item)} className="p-2 text-slate-300 hover:text-indigo-600"><Edit3 size={16}/></button>
                  <button onClick={() => setDeleteId(item.id)} className="p-2 text-slate-300 hover:text-red-500"><Trash2 size={16}/></button>
                </div>
              </div>
            </div>
           ))
          }
        </div>
      )}

      {/* MODAL ELIMINAR CORREGIDO */}
      {deleteId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xs md:max-w-sm rounded-[2.5rem] p-8 md:p-10 text-center shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={28} />
            </div>
            <h2 className="text-xl md:text-2xl font-black text-slate-900 uppercase tracking-tighter mb-2">¿Borrar Gasto?</h2>
            <p className="text-slate-400 font-medium mb-8 text-xs leading-relaxed">Esta acción eliminará el registro de forma permanente.</p>
            <div className="grid grid-cols-2 gap-3 md:gap-4">
              <button onClick={() => setDeleteId(null)} className="py-3 md:py-4 rounded-xl font-black uppercase text-[9px] md:text-xs text-slate-400 bg-gray-50">No, cancelar</button>
              <button onClick={handleDelete} className="py-3 md:py-4 rounded-xl font-black uppercase text-[9px] md:text-xs text-white bg-red-500 shadow-lg active:scale-95 transition-all">Sí, borrar</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDICIÓN (mismo estilo que antes) */}
      {editItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl relative">
            <button onClick={() => setEditItem(null)} className="absolute top-6 right-6 text-slate-400"><X size={20} /></button>
            <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-600 mb-2">Editar Monto</h4>
            <h2 className="text-xl font-black text-slate-900 uppercase mb-6 truncate">{editItem.description}</h2>
            <div className="flex items-center border-b-4 border-slate-900 pb-2 mb-8">
               <span className="text-2xl font-black text-slate-900 mr-2">$</span>
               <input type="number" value={editItem.amount} onChange={(e) => setEditItem({...editItem, amount: e.target.value})} className="w-full text-4xl font-black tracking-tighter border-none focus:ring-0 p-0 text-slate-900 bg-transparent outline-none" />
            </div>
            <button onClick={handleUpdateAmount} className="w-full py-4 rounded-2xl font-black uppercase text-[10px] text-white bg-indigo-600 shadow-lg">Guardar Cambios</button>
          </div>
        </div>
      )}
    </div>
  );
}