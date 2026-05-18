import { createClient } from "@supabase/supabase-js";

// Safe access for Vite environment variables
const env = (import.meta as any).env || {};
const supabaseUrl = env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Trigger OAuth Sign in with Google
 */
export async function signInWithGoogle() {
  if (!supabase) {
    alert("Supabase environment variables (URL/Anon Key) are not configured yet. Add them in your Vercel or Google Cloud environment variables.");
    return;
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin
    }
  });
  if (error) {
    alert("Google Sign In Error: " + error.message);
  }
}

/**
 * Sign out current user
 */
export async function signOutUser() {
  if (!supabase) return;
  await supabase.auth.signOut();
  window.location.reload();
}

/**
 * Universal Storage Helper
 * Seamlessly syncs between Supabase (if configured & authenticated) and localStorage
 */
export async function syncStorageWithSupabase<T>(key: string, localData: T, tableName?: string) {
  if (!isSupabaseConfigured || !supabase || !tableName) {
    localStorage.setItem(key, JSON.stringify(localData));
    return localData;
  }

  try {
    const { data: authData } = await supabase.auth.getUser();
    if (!authData?.user) {
      localStorage.setItem(key, JSON.stringify(localData));
      return localData;
    }

    // Upsert user specific data
    const { error } = await supabase.from(tableName).upsert({
      user_id: authData.user.id,
      storage_key: key,
      payload: localData,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id,storage_key' });

    if (error) {
      console.warn(`Supabase sync warning for ${key}:`, error.message);
    }
    
    localStorage.setItem(key, JSON.stringify(localData));
    return localData;
  } catch (err) {
    console.warn(`Storage sync error for ${key}:`, err);
    localStorage.setItem(key, JSON.stringify(localData));
    return localData;
  }
}
