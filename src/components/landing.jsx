import React from 'react';
import { 
  TrendingUp, ChevronRight, ShieldCheck, Zap, 
  ArrowUpRight, PieChart, Globe, Sparkles, 
  Layers, MousePointerClick, Smartphone, BarChart3
} from 'lucide-react';

export default function Landing({ onEnter }) {
  return (
    <div className="min-h-screen bg-[#020310] text-slate-200 font-sans selection:bg-indigo-500/30 overflow-x-hidden">
      
      {/* Fondo de Gradientes Dinámicos (Mesh) */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/10 blur-[150px] rounded-full animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[150px] rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Navbar Minimalista */}
      <nav className="fixed top-0 w-full z-50 backdrop-blur-xl border-b border-white/5 bg-[#020310]/60">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <TrendingUp size={20} className="text-white" />
            </div>
            <span className="text-xl font-black tracking-tighter text-white">GASTOPRO</span>
          </div>
          <button 
            onClick={onEnter} 
            className="group relative px-6 py-2 bg-white text-black rounded-full font-bold text-sm overflow-hidden transition-all hover:pr-10"
          >
            <span className="relative z-10">Acceso Pro</span>
            <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all" size={16} />
          </button>
        </div>
      </nav>

      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-20">
        
        {/* HERO SECTION: High Impact */}
        <section className="text-center space-y-8 mb-32">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/5 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em]">
            <Sparkles size={12} className="animate-spin-slow" /> Inteligencia Financiera v4.0
          </div>
          
          <h1 className="text-6xl md:text-[140px] font-black tracking-tighter leading-[0.8] text-white">
            Tu plata, <br />
            <span className="bg-gradient-to-r from-indigo-400 via-white to-blue-400 bg-clip-text text-transparent italic">bajo control.</span>
          </h1>

          <p className="text-slate-400 text-lg md:text-2xl max-w-3xl mx-auto font-medium leading-relaxed">
            La plataforma definitiva para gestionar tus gastos con una experiencia visual sin precedentes. No es solo tracking, es poder financiero.
          </p>

          <div className="flex flex-col sm:flex-row gap-5 justify-center items-center pt-8">
            <button 
              onClick={onEnter} 
              className="px-12 py-5 bg-white text-black rounded-2xl font-black text-xl hover:bg-indigo-500 hover:text-white transition-all shadow-[0_20px_40px_rgba(255,255,255,0.05)] active:scale-95"
            >
              Comenzar ahora
            </button>
            <button className="px-12 py-5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-2xl font-black text-xl transition-all backdrop-blur-md">
              Explorar Features
            </button>
          </div>
        </section>

        {/* BENTO GRID: Features & Layout */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-[200px]">
          
          {/* Card Grande: Preview */}
          <div className="md:col-span-8 md:row-span-2 bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-10 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:opacity-100 transition-opacity">
               <ArrowUpRight size={40} className="text-indigo-400" />
            </div>
            <h3 className="text-4xl font-black tracking-tighter text-white mb-4">Dashboard <br/> Ultra-Intuitivo</h3>
            <p className="text-slate-400 max-w-sm mb-8 font-medium">Analiza tus hábitos de consumo con gráficas generadas en tiempo real. La claridad que necesitabas.</p>
            <div className="mt-4 h-64 bg-gradient-to-t from-indigo-500/20 to-transparent rounded-t-3xl border-t border-x border-white/10 p-6">
                <div className="flex gap-4">
                  <div className="w-1/3 h-32 bg-white/5 rounded-2xl animate-pulse"></div>
                  <div className="w-2/3 h-32 bg-white/5 rounded-2xl animate-pulse"></div>
                </div>
            </div>
          </div>

          {/* Card: Seguridad */}
          <div className="md:col-span-4 md:row-span-1 bg-gradient-to-br from-indigo-600 to-blue-700 rounded-[2.5rem] p-8 flex flex-col justify-between group hover:scale-[1.02] transition-transform">
            <ShieldCheck size={32} className="text-white" />
            <div>
              <h4 className="text-xl font-black text-white uppercase tracking-tighter">Seguridad</h4>
              <p className="text-indigo-100/70 text-sm font-medium">Encriptación AES-256 de punta a punta.</p>
            </div>
          </div>

          {/* Card: Cloud Sync */}
          <div className="md:col-span-4 md:row-span-1 bg-white/[0.03] border border-white/10 rounded-[2.5rem] p-8 flex flex-col justify-between hover:bg-white/[0.06] transition-all">
            <Globe size={32} className="text-blue-400" />
            <div>
              <h4 className="text-xl font-black text-white uppercase tracking-tighter">Cloud Sync</h4>
              <p className="text-slate-500 text-sm font-medium">Tus datos en todos tus dispositivos.</p>
            </div>
          </div>

          {/* Card: Bento Bottom 1 */}
          <div className="md:col-span-4 md:row-span-1 bg-[#101123] border border-white/5 rounded-[2.5rem] p-8 flex items-center gap-6">
            <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center">
              <BarChart3 className="text-indigo-400" />
            </div>
            <div>
              <p className="text-2xl font-black text-white tracking-tighter">100%</p>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Precisión</p>
            </div>
          </div>

          {/* Card: Bento Bottom 2 */}
          <div className="md:col-span-4 md:row-span-1 bg-[#101123] border border-white/5 rounded-[2.5rem] p-8 flex items-center gap-6">
            <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center">
              <Smartphone className="text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-black text-white tracking-tighter">Mobile</p>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Optimizado</p>
            </div>
          </div>

          {/* Card: Bento Bottom 3 */}
          <div className="md:col-span-4 md:row-span-1 bg-gradient-to-tr from-indigo-500/20 to-blue-500/20 border border-indigo-500/20 rounded-[2.5rem] p-8 flex items-center gap-6">
             <Layers className="text-white" />
             <p className="font-black text-white italic tracking-tighter uppercase">Diseño Modular</p>
          </div>

        </section>

        {/* CTA FINAL */}
        <section className="mt-40 mb-20 text-center py-24 bg-gradient-to-b from-white/[0.02] to-transparent rounded-[3rem] border border-white/5 relative overflow-hidden">
           <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/20 blur-[100px] rounded-full"></div>
           <h2 className="text-5xl font-black tracking-tighter text-white mb-6">¿Listo para cambiar tus finanzas?</h2>
           <p className="text-slate-500 mb-10 font-medium">Únete a los miles de usuarios que ya optimizaron sus ahorros.</p>
           <button onClick={onEnter} className="px-12 py-5 bg-white text-black rounded-2xl font-black text-xl hover:scale-105 transition-transform">
             CREAR CUENTA GRATIS
           </button>
        </section>

      </main>

      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-slate-500 font-bold text-[10px] uppercase tracking-[0.2em]">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-white/5 rounded flex items-center justify-center">
             <TrendingUp size={12} />
          </div>
          <span>GASTOPRO © 2025</span>
        </div>
        <div className="flex gap-8">
          <a href="#" className="hover:text-white transition-colors">Twitter</a>
          <a href="#" className="hover:text-white transition-colors">Linkedin</a>
          <a href="#" className="hover:text-white transition-colors">GitHub</a>
        </div>
      </footer>

      {/* Estilos Adicionales CSS para animaciones suaves */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}} />
    </div>
  );
}