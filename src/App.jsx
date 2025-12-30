import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import Landing from './components/landing.jsx';
import Auth from './components/auth.jsx';
import Dashboard from './components/dashboard.jsx';
import SavingsDashboard from './components/savingdashboard.jsx';

export default function App() {
  const [session, setSession] = useState(null);
  const [view, setView] = useState('main'); // 'main' o 'savings'
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (!session) {
    return showAuth 
      ? <Auth onBack={() => setShowAuth(false)} /> 
      : <Landing onEnter={() => setShowAuth(true)} />;
  }

  // Navegación condicional
  return view === 'main' 
    ? <Dashboard user={session.user} onGoToSavings={() => setView('savings')} />
    : <SavingsDashboard user={session.user} onBack={() => setView('main')} />;
}