// src/lib/logger.js
import { supabase } from './supabase';

export const createLog = async (user_id, action, description, category) => {
  console.log("🚀 Intentando guardar log:", { user_id, action, description, category });

  try {
    const { data, error } = await supabase.from('app_logs').insert([
      { 
        user_id, 
        action, 
        description, 
        category,
        created_at: new Date().toISOString() 
      }
    ]);

    if (error) {
      console.error("❌ Error de Supabase al crear log:", error.message);
      alert("Error log: " + error.message); // Esto te avisará en pantalla si falla
    } else {
      console.log("✅ Log guardado correctamente en la DB");
    }
  } catch (err) {
    console.error("💥 Error crítico en logger.js:", err);
  }
};