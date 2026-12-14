export { supabase } from '@/utils/supabase';

export const supabaseConfig = {
  url: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  key: process.env.EXPO_PUBLIC_SUPABASE_KEY ?? '',
} as const;
