"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** False when env vars are missing: the app then runs in demo mode. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let browserClient: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!isSupabaseConfigured) throw new Error("Supabase is not configured");
  browserClient ??= createClient(supabaseUrl!, supabaseAnonKey!, {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: "bagready.auth" },
  });
  return browserClient;
}

/**
 * Every visitor gets an anonymous Supabase user so RLS can scope data with auth.uid().
 * Requires "Anonymous sign-ins" to be enabled in the Supabase dashboard.
 */
export async function ensureAnonSession(): Promise<string> {
  const supabase = getSupabase();
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session.user.id;
  const { data: signIn, error } = await supabase.auth.signInAnonymously();
  if (error || !signIn.user) {
    throw new Error(error?.message ?? "Could not start an anonymous session. Is anonymous sign-in enabled?");
  }
  return signIn.user.id;
}
