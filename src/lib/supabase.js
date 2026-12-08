import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://akhyalexvszyjybguzga.supabase.co';

const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured =
  Boolean(rawAnonKey) && rawAnonKey !== 'tu_supabase_anon_key_aqui';

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;
