import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://gfvkpgjdyqzbinrziwmx.supabase.co';
// Public publishable key (safe for browser clients; access is enforced by Postgres RLS)
export const SUPABASE_PUBLISHABLE_KEY =
  'sb_publishable_Jv--vRu2VotnfDr0sRpxDg_7SkVHjyG';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
