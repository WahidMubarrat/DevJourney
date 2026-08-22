import { supabase } from '@/lib/supabase';

/** Auth data layer — screens call these; they never touch the client directly.
 *  Errors are re-thrown for callers to present via DESIGN.md copy voice. */

export async function signIn({ email, password }) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signUp({ displayName, email, password }) {
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } },
  });
  if (error) throw error;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
