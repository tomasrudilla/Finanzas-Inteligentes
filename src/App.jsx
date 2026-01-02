import React, { useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Home from './components/home.jsx';
import Expenses from './pages/Expenses.jsx';
import CalendarPage from './pages/CalendarPage.jsx';
import Logs from './pages/Logs.jsx'; // <--- 1. IMPORTAMOS LA PÁGINA DE LOGS

export default function App() {
  const [view, setView] = useState('home');
  const [user, setUser] = useState('Tomas'); // Acceso directo como Tomas

  const handleLogout = () => {
    // Aquí podrías limpiar estados si tuvieras auth real
    setView('home');
  };

  const renderContent = () => {
    switch(view) {
      case 'home': 
        return <Home setView={setView} user={user} />;
      case 'expenses': 
        return <Expenses onBack={() => setView('home')} user={user} />;
      case 'calendar': 
        return <CalendarPage onBack={() => setView('home')} user={user} />;
      case 'logs': // <--- 2. AGREGAMOS EL CASO PARA LOGS
        return <Logs onBack={() => setView('home')} user={user} />;
      default: 
        return <Home setView={setView} user={user} />;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* El Navbar ya tiene el ID 'logs' configurado en la lista de links */}
      <Navbar setView={setView} currentView={view} onLogout={handleLogout} />
      
      <main className="transition-all duration-500">
        {renderContent()}
      </main>
    </div>
  );
}