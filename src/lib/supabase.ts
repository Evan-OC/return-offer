import 'expo-sqlite/localStorage/install';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

// The Return Offer Supabase project. A .env file (see .env.example) can point at a different one.
// The publishable key is meant to ship inside the app: row level security in
// supabase/migrations/0001_init.sql keeps each user's data private.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://hwnjhlucwehnyxcfyrze.supabase.co';
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_EXpFVXI0TgM9p-klNBm5-w_AllnTIq9';
export const supabaseConfigured = !!url && !!key;

export const supabase = createClient(url || 'https://placeholder.supabase.co', key || 'placeholder', {
  auth: { storage: localStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});

AppState.addEventListener('change', (state) => {
  if (state === 'active') supabase.auth.startAutoRefresh();
  else supabase.auth.stopAutoRefresh();
});
