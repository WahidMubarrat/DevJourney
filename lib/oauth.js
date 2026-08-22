import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

import { supabase } from '@/lib/supabase';

/** Reads tokens from the redirect URL — handles both `#fragment` (implicit
 *  flow, the supabase-js default) and `?query` shapes. */
function paramsFromUrl(url) {
  const raw = url.includes('#') ? url.split('#')[1] : url.split('?')[1] || '';
  return Object.fromEntries(new URLSearchParams(raw));
}

export async function signInWithProvider(provider) {
  const redirectTo = Linking.createURL('oauth');
  // ^ devjourney://oauth in dev/prod builds (exp://…/--/oauth inside Expo Go)

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo, skipBrowserRedirect: true }, // WE open the browser
  });
  if (error || !data?.url) throw error || new Error('No OAuth URL');

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success' || !result.url) return; // user cancelled — no-op

  const { access_token: accessToken, refresh_token: refreshToken } = paramsFromUrl(result.url);
  if (!accessToken || !refreshToken) throw new Error('Tokens missing in redirect');

  const { error: sessionError } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });
  if (sessionError) throw sessionError;
  // onAuthStateChange in _layout picks this up → tabs render. Done.
}
