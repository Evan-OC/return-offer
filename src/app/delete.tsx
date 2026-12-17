import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useData } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { supabase } from '@/lib/supabase';
import { exportExcel } from '@/lib/exporter';
import { Button, Card, H1, Icon, P, T, toast } from '@/components/ui';

// App Store rule 5.1.1(v): apps with accounts must let people delete the account in the app.
export default function DeleteAccount() {
  const th = useTheme(); const ins = useSafeAreaInsets(); const { data: d, signOut } = useData();
  const [ok, setOk] = useState(false); const [busy, setBusy] = useState(false);
  const nApps = d.firms.reduce((n, f) => n + (f.apps || []).length, 0);
  async function go() {
    if (!ok || busy) return; setBusy(true);
    const { error } = await supabase.functions.invoke('delete-account', { body: {} });
    setBusy(false);
    if (error) return toast('Could not delete your account. Check your connection and try again.');
    router.dismissAll(); await signOut(); toast('Your account and data are deleted.');
  }
  const r = (l: string, n: number, last?: boolean) => <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 12, paddingHorizontal: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: th.line }}><T>{l}</T><T w="semibold">{n}</T></View>;
  return <View style={{ flex: 1, backgroundColor: th.bg, paddingTop: ins.top + 16, paddingHorizontal: 20, paddingBottom: ins.bottom + 16, gap: 18 }}>
    <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ minHeight: 44, justifyContent: 'center' }}><T size={16}>Cancel</T></Pressable>
    <H1 size={30}>Delete your account?</H1>
    <T color={th.soft} style={{ lineHeight: 21 }}>This permanently erases your Return Offer account and everything below. It can’t be undone.</T>
    <Card>{r('Firms', d.firms.length)}{r('Contacts and call notes', d.contacts.length)}{r('Applications', nApps)}{r('Prep cards', d.cards.length, true)}</Card>
    <Button kind="ghost" title="Export to Excel first" onPress={() => exportExcel(d).catch(() => toast('Could not export.'))} />
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: ok }} onPress={() => setOk(!ok)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ width: 22, height: 22, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: ok ? '#B42318' : th.card, borderWidth: ok ? 0 : 1.5, borderColor: th.tlDot }}>{ok && <Icon d={P.check} size={14} w={2.6} color="#fff" />}</View>
      <T>I understand this can’t be undone</T></Pressable>
    <View style={{ marginTop: 'auto' }}><Button danger title={busy ? 'Deleting…' : 'Delete everything'} disabled={!ok || busy} onPress={go} /></View>
  </View>;
}
