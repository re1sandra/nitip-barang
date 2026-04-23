// src/lib/supabaseClient.ts
import { createClient } from '@supabase/supabase-js';

// These variables are injected by Vite from your .env file
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// It's good practice to ensure they exist before creating the client
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase URL and Anon Key are required. Please check your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true
  },
  // Perbaiki header untuk menghindari error 406
  global: {
    headers: {
      'Accept': 'application/json'  // Gunakan header standar
    }
  }
});

// Buat fungsi test
export const testConnection = async () => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('count')
      .limit(1);
    
    if (error) {
      console.error('Connection test error:', error);
      return false;
    }
    
    console.log('Connection successful:', data);
    return true;
  } catch (err) {
    console.error('Connection test failed:', err);
    return false;
  }
};