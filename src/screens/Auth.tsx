import { useState } from 'react';
import { KeyboardAvoidingView, Linking, Pressable, View } from 'react-native';
import { supabase } from '@/lib/supabase';
import { CONFIRM_URL, PRIVACY_URL } from '@/lib/links';
import { useTheme } from '@/lib/theme';
import { Button, Field, H1, Logo, Screen, Sub, T } from '@/components/ui';

export default function Auth() {
  const th = useTheme();
  const [mode, setMode] = useState<'in' | 'up'>('up');
  const [email, setEmail] = useState(''); const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState<string | null>(null);
  async function go() {
    if (!email.includes('@')) return setMsg('Enter your email.');
    if (pw.length < 8) return setMsg('Use a password with at least 8 characters.');
    setBusy(true); setMsg(null);
    const r = mode === 'up' ? await supabase.auth.signUp({ email: email.trim(), password: pw, options: { emailRedirectTo: CONFIRM_URL } }) : await supabase.auth.signInWithPassword({ email: email.trim(), password: pw });
    setBusy(false);
    if (r.error) return setMsg(r.error.message);
    if (mode === 'up' && !r.data.session) setMsg('Check your email to confirm your account, then sign in.');
  }
  async function reset() {
    if (!email.includes('@')) return setMsg('Enter your email first.');
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    setMsg(error ? error.message : 'We sent a password reset email.');
  }
  return <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: th.bg }}>
    <Screen top={96} gap={22} bottom={40}>
      <Logo />
      <View style={{ gap: 10 }}><T w="semibold" size={14}>Return Offer</T><H1 size={34}>{mode === 'up' ? 'Create your account' : 'Welcome back'}</H1><Sub>Your firms, contacts and follow-ups, synced to every device you sign in on.</Sub></View>
      <Field label="Email" value={email} onChange={setEmail} keyboard="email-address" autoCap="none" placeholder="you@school.edu" />
      <Field label="Password" value={pw} onChange={setPw} autoCap="none" secure placeholder="At least 8 characters" />
      {!!msg && <T size={14} color={th.soft}>{msg}</T>}
      <Button title={busy ? 'One sec…' : mode === 'up' ? 'Create account' : 'Sign in'} onPress={go} disabled={busy} />
      <Pressable accessibilityRole="button" onPress={() => { setMode(mode === 'up' ? 'in' : 'up'); setMsg(null); }} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}>
        <T w="semibold" color={th.gt}>{mode === 'up' ? 'I already have an account' : 'Create a new account'}</T></Pressable>
      {mode === 'up' && <Pressable accessibilityRole="link" onPress={() => Linking.openURL(PRIVACY_URL)} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}><T size={13} color={th.mute} style={{ textAlign: 'center' }}>By creating an account you agree to the <T size={13} color={th.mute} style={{ textDecorationLine: 'underline' }}>Privacy Policy</T>.</T></Pressable>}
      {mode === 'in' && <Pressable accessibilityRole="button" onPress={reset} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}><T size={14} color={th.mute}>Forgot password?</T></Pressable>}
    </Screen>
  </KeyboardAvoidingView>;
}
