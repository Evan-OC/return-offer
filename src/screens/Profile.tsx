import { Linking, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useData } from '@/lib/store';
import { BRAND, useTheme } from '@/lib/theme';
import { defCycle, initials } from '@/lib/domain';
import { askPermission } from '@/lib/notify';
import { exportExcel } from '@/lib/exporter';
import { sampleItems } from '@/lib/sample';
import { PRIVACY_URL, SUPPORT_URL } from '@/lib/links';
import { Card, H1, Icon, P, Row, RowText, Screen, Section, T, Toggle, toast } from '@/components/ui';

export default function Profile() {
  const th = useTheme(); const { data: d, settings: s, saveSettings, putMany, signOut, session, lastError } = useData();
  const nApps = d.firms.reduce((n, f) => n + (f.apps || []).length, 0);
  const line = [s.major, s.school].filter(Boolean).join(' · ') + (s.grad ? ` '${String(s.grad).slice(-2)}` : '');
  const tog = async (k: keyof typeof s.rem, v: boolean) => {
    if (v && !(await askPermission())) toast('Turn on notifications for Return Offer in iPhone Settings.');
    saveSettings({ rem: { ...s.rem, [k]: v }, remSet: true });
  };
  const stat = (n: number, l: string, border?: boolean) => <View style={[{ flex: 1, gap: 2 }, border && { borderLeftWidth: 1, borderLeftColor: th.foot, paddingLeft: 16 }]}><T mono size={22}>{n}</T><T size={13} color={th.mute}>{l}</T></View>;
  const action = (icon: string, label: string, onPress: () => void, i: number) => <Row key={label} first={i === 0} onPress={onPress} style={{ minHeight: 48 }}><Icon d={icon} /><T w="medium" style={{ flex: 1 }}>{label}</T></Row>;
  return <Screen>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><H1>Profile</H1>
      <Pressable accessibilityRole="button" accessibilityLabel="Edit profile" onPress={() => router.push('/edit-profile')} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: th.edge, backgroundColor: th.card, alignItems: 'center', justifyContent: 'center' }}><Icon d={P.pencil} size={18} /></Pressable></View>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: BRAND, alignItems: 'center', justifyContent: 'center' }}><T w="semibold" size={20} color="#fff">{s.name ? initials(s.name) : '?'}</T></View>
      <View style={{ flex: 1 }}><T w="bold" size={18}>{s.name || 'Add your name'}</T><T size={13} color={th.mute}>{line || 'Tap the pencil to add your school'}</T></View></View>
    <View style={{ flexDirection: 'row', gap: 16, paddingVertical: 4 }}>{stat(d.firms.length, 'firms')}{stat(d.contacts.length, 'contacts', true)}{stat(nApps, 'applications', true)}</View>
    <Section title="Recruiting focus"><Card>
      <View style={{ padding: 12, paddingHorizontal: 14, gap: 8 }}><T size={13} color={th.mute}>Target roles</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{s.roles.length ? s.roles.map((r) => <View key={r} style={{ borderWidth: 1, borderColor: th.edge, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 }}><T w="medium" size={12} color={th.soft}>{r}</T></View>) : <T size={14} color={th.mute}>None picked yet</T>}</View></View>
      <Row><T size={13} color={th.mute} style={{ flex: 1 }}>Locations</T><T w="medium" size={14}>{s.locations || '—'}</T></Row>
      <Row><T size={13} color={th.mute} style={{ flex: 1 }}>Current cycle</T><T w="medium" size={14}>Summer {defCycle(d)}</T></Row>
    </Card></Section>
    <Section title="Reminders"><Card>
      {([['thanks', 'Thank-you reminders', 'Next morning after a call'], ['quiet', 'Gone-quiet alerts', 'When a firm has no touchpoint in 30 days'], ['weekly', 'Weekly summary', 'Your week recap on Sundays']] as const).map(([k, l, sub], i) =>
        <Row key={k} first={i === 0}><RowText title={l} sub={sub} /><Toggle label={l} on={s.rem[k]} onChange={(v) => tog(k, v)} /></Row>)}
    </Card></Section>
    <Section title="Plan and display"><Card>
      <Row first onPress={() => router.push('/paywall')} style={{ minHeight: 48 }}><View style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: BRAND, alignItems: 'center', justifyContent: 'center' }}><Icon d={P.star} size={16} color="#fff" /></View><RowText title="Free plan" sub="Upgrade for AI prep cards" /><T w="semibold" size={14} color={th.gt}>See Pro</T></Row>
      <Row style={{ minHeight: 48, paddingVertical: 10 }}><T w="medium" style={{ flex: 1 }}>Appearance</T>
        <View style={{ flexDirection: 'row', backgroundColor: th.seg, borderRadius: 9, padding: 2 }}>{(['Auto', 'Light', 'Dark'] as const).map((x) => { const on = s.look === x; return <Pressable key={x} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => saveSettings({ look: x })} style={[{ minHeight: 30, paddingHorizontal: 10, borderRadius: 7, justifyContent: 'center' }, on && { backgroundColor: th.segOn }]}><T w={on ? 'semibold' : 'medium'} size={13} color={on ? th.ink : th.mute}>{x}</T></Pressable>; })}</View></Row>
    </Card></Section>
    <Section title="Your data"><Card>
      {[action(P.upload, 'Import from spreadsheet', () => router.push('/import'), 0),
        action(P.down, 'Export to Excel', () => { if (!d.firms.length && !d.contacts.length) return toast('Nothing to export yet.'); exportExcel(d).catch(() => toast('Could not export. Try again.')); }, 1),
        ...(d.firms.length ? [] : [action(P.cards, 'Try it with sample data', () => { putMany(sampleItems(d)); saveSettings({ onboarded: true }); toast('Sample data added'); }, 2)]),
        action(P.logout, 'Sign out', () => { void signOut(); }, 3)]}
    </Card>
    <T size={12} color={th.mute} style={{ paddingHorizontal: 2 }}>Signed in as {session?.user.email}.{lastError ? ' Some changes haven’t synced yet; they’ll retry automatically.' : ''}</T></Section>
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 4 }}>
      {([['Help', () => Linking.openURL(SUPPORT_URL)], ['Privacy Policy', () => Linking.openURL(PRIVACY_URL)]] as const).map(([l, go]) =>
        <Pressable key={l} accessibilityRole="link" onPress={go} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 10 }}><T size={14} color={th.mute}>{l}</T></Pressable>)}
    </View>
    <Pressable accessibilityRole="button" onPress={() => router.push('/delete')} style={{ alignSelf: 'center', padding: 10 }}><T size={14} color={th.mute} style={{ textDecorationLine: 'underline' }}>Delete account and data</T></Pressable>
  </Screen>;
}
