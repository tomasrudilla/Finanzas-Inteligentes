import React, { useState, useEffect } from 'react';
import { 
  Car, Menu, X, LayoutDashboard, Receipt, 
  CalendarDays, LogOut, ArrowRight, History // <--- IMPORTAMOS ICONO HISTORY
} from 'lucide-react';

export default function Navbar({ setView, currentView, onLogout }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // IDS CLAVE: He añadido 'logs' aquí
  const links = [
    { name: 'Panel', id: 'home', icon: LayoutDashboard },
    { name: 'Gastos', id: 'expenses', icon: Receipt },
    { name: 'Calendario', id: 'calendar', icon: CalendarDays },
    { name: 'Logs', id: 'logs', icon: History } // <--- NUEVA SECCIÓN
  ];

  // Cerrar menú al elegir una vista
  const handleNavigation = (id) => {
    setView(id);
    setMobileMenu(false);
  };

  return (
    <>
      <nav className={`fixed top-0 w-full z-[110] transition-all duration-500 ${
        scrolled || mobileMenu 
          ? 'py-4 bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm' 
          : 'py-6 bg-white'
      }`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          
          {/* LOGO */}
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => handleNavigation('home')}>
            <div className="w-10 h-10 md:w-11 md:h-11 bg-slate-900 rounded-2xl flex items-center justify-center shadow-lg group-hover:bg-indigo-600 transition-all duration-300">
              <Car className="text-white w-5 h-5 md:w-6 md:h-6" />
            </div>
            <span className="text-lg md:text-xl font-black tracking-tighter text-slate-900 uppercase">
              Auto<span className="text-indigo-600">Planning</span>
            </span>
          </div>

          {/* MENÚ DESKTOP */}
          <div className="hidden md:flex items-center bg-gray-50 p-1.5 rounded-2xl border border-gray-100 overflow-x-auto">
            {links.map(link => (
              <button
                key={link.id}
                onClick={() => setView(link.id)}
                className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 transition-all ${
                  currentView === link.id 
                    ? 'bg-white text-indigo-600 shadow-sm' 
                    : 'text-slate-400 hover:text-slate-900'
                }`}
              >
                <link.icon size={14} />
                {link.name}
              </button>
            ))}
          </div>

          {/* BOTÓN SALIR DESKTOP */}
          <button 
            onClick={onLogout} 
            className="hidden md:flex items-center gap-2 text-slate-400 hover:text-red-500 font-black text-[10px] uppercase tracking-[0.2em] transition-colors pl-4 border-l border-gray-100 ml-2"
          >
            <LogOut size={16} /> Salir
          </button>

          {/* BOTÓN HAMBURGUESA MOBILE */}
          <button 
            onClick={() => setMobileMenu(!mobileMenu)} 
            className={`md:hidden p-3 rounded-2xl transition-all duration-300 ${
              mobileMenu ? 'bg-slate-900 text-white rotate-90' : 'bg-gray-50 text-slate-900'
            }`}
          >
            {mobileMenu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* OVERLAY MENÚ MOBILE (FULL SCREEN) */}
      <div className={`fixed inset-0 bg-white z-[100] md:hidden transition-all duration-500 ease-in-out ${
        mobileMenu ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
      }`}>
        <div className="h-full flex flex-col justify-between pt-32 pb-12 px-8 overflow-y-auto">
          
          <div className="space-y-4">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600 mb-8">Navegación</p>
            {links.map((link, index) => (
              <button 
                key={link.id} 
                onClick={() => handleNavigation(link.id)}
                className={`w-full flex items-center justify-between group transition-all duration-300`}
                style={{ transitionDelay: `${index * 50}ms` }}
              >
                <span className={`text-5xl font-black tracking-tighter uppercase transition-all ${
                  currentView === link.id ? 'text-indigo-600 translate-x-4' : 'text-slate-900'
                }`}>
                  {link.name}
                </span>
                <ArrowRight className={`transition-all ${
                  currentView === link.id ? 'opacity-100 translate-x-0 text-indigo-600' : 'opacity-0 -translate-x-4'
                }`} size={32} />
              </button>
            ))}
          </div>

          {/* FOOTER DEL MENÚ MOBILE */}
          <div className="pt-8 border-t border-gray-100 mt-8">
            <button 
              onClick={onLogout} 
              className="flex items-center gap-4 w-full py-6 px-8 rounded-[2rem] bg-red-50 text-red-500 font-black uppercase text-sm tracking-widest hover:bg-red-100 transition-colors"
            >
              <LogOut size={20} />
              Cerrar Sesión
            </button>
          </div>

        </div>
      </div>
    </>
  );
}