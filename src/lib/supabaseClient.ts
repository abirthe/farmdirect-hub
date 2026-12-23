import { createClient } from '@supabase/supabase-js';

// Use direct Supabase URL instead of proxy to prevent POST requests from hanging
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Set them in your environment (see .env.example).'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
