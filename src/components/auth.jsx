import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { 
  Mail, Lock, Loader2, Eye, EyeOff, 
  ArrowLeft, Sparkles, ShieldCheck 
} from 'lucide-react';

export default function Auth({ onBack }) {
  const [view, setView] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = view === 'login' 
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });

    if (error) setError(error.message);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#020310] flex items-center justify-center p-6 relative overflow-hidden font-sans">
      
      {/* Fondo con Luces (Mesh Gradient) para coherencia visual */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-600/10 blur-[120px] rounded-full animate-pulse"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-600/10 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="max-w-md w-full relative z-10">
        
        {/* Botón Volver Minimalista */}
        <button 
          onClick={onBack} 
          className="group mb-8 flex items-center gap-2 text-slate-500 hover:text-white transition-all text-xs font-black uppercase tracking-widest"
        >
          <div className="w-8 h-8 rounded-full border border-white/5 flex items-center justify-center group-hover:bg-white/5 group-hover:border-white/10 transition-all">
            <ArrowLeft size={14} />
          </div>
          Volver
        </button>

        {/* Tarjeta de Auth Glassmorphism */}
        <div className="bg-white/[0.02] border border-white/10 p-10 rounded-[3rem] backdrop-blur-3xl shadow-[0_30px_100px_rgba(0,0,0,0.5)]">
          
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4">
               <ShieldCheck size={12} /> Acceso Seguro
            </div>
            <h2 className="text-4xl font-black tracking-tighter text-white mb-2 italic">
              {view === 'login' ? 'BIENVENIDO' : 'ÚNETE A PRO'}
            </h2>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">
              {view === 'login' ? 'Gestiona tus finanzas hoy' : 'Empieza tu tracking inteligente'}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            
            {/* Input Email */}
            <div className="group relative">
              <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors" size={18} />
              <input 
                type="email" 
                placeholder="Correo electrónico" 
                required 
                value={email} 
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-white/[0.03] border border-white/5 p-5 pl-14 rounded-2xl outline-none focus:border-indigo-500/50 focus:bg-white/[0.05] text-white transition-all font-medium placeholder:text-slate-700"
              />
            </div>

            {/* Input Password con Toggle de Ojito */}
            <div className="group relative">
              <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors" size={18} />
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Contraseña" 
                required 
                value={password} 
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-white/[0.03] border border-white/5 p-5 pl-14 pr-14 rounded-2xl outline-none focus:border-indigo-500/50 focus:bg-white/[0.05] text-white transition-all font-medium placeholder:text-slate-700"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl">
                <p className="text-rose-500 text-[10px] font-black uppercase tracking-widest leading-relaxed">
                  {error}
                </p>
              </div>
            )}

            <button 
              disabled={loading} 
              className="w-full relative group overflow-hidden bg-white text-black py-5 rounded-2xl font-black text-lg active:scale-[0.98] transition-all shadow-xl shadow-white/5"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <span className="relative z-10 group-hover:text-white flex items-center justify-center gap-2">
                {loading ? <Loader2 className="animate-spin" /> : (view === 'login' ? 'ENTRAR AHORA' : 'CREAR MI CUENTA')}
              </span>
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-white/5 text-center">
            <button 
              onClick={() => {
                setView(view === 'login' ? 'register' : 'login');
                setError(null);
              }} 
              className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] hover:text-indigo-400 transition-colors"
            >
              {view === 'login' ? '¿No tienes cuenta? Regístrate gratis' : '¿Ya eres miembro? Inicia sesión'}
            </button>
          </div>

        </div>

        {/* Decoración inferior */}
        <p className="mt-8 text-center text-slate-600 text-[9px] font-bold uppercase tracking-[0.4em]">
          Protegido por GastoPro Security v4.0
        </p>
      </div>
    </div>
  );
}