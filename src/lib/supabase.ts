import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export const UPI_CONFIG = {
  vpa: import.meta.env.VITE_UPI_ID?.trim() || 'yugacas@upi',
  payeeName: import.meta.env.VITE_UPI_NAME?.trim() || 'YUGA 26 CAS Vazhakkad',
  isConfigured: Boolean(import.meta.env.VITE_UPI_ID?.trim()),
};
