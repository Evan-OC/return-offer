import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND, useTheme } from '@/lib/theme';
import { Button, Card, H1, Icon, P, Screen, T, toast } from '@/components/ui';

// Payments are not wired up yet: that needs In-App Purchase (StoreKit) in a development build.
export default function Paywall() {
  const th = useTheme(); const ins = useSafeAreaInsets(); const [plan, setPlan] = useState<'year' | 'month'>('year');
  const R: [string, boolean][] = [['Firms, contacts, reminders', true], ['Calendar, recap, import', true], ['Starter question bank', true], ['Full bank, 300+ questions', false], ['AI cards from your notes', false], ['AI-drafted thank-yous', false]];
  const P2: ['year' | 'month', string, string, string, string][] = [['year', 'Yearly', '7-day free trial, then $29.99/yr', '$29.99', '$2.50/mo'], ['month', 'Monthly', 'Cancel anytime', '$4.99', '']];
  return <View style={{ flex: 1, backgroundColor: th.bg }}>
    <Screen top={56} bottom={170}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 }}><Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => router.back()} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: th.seg, alignItems: 'center', justifyContent: 'center' }}><Icon d={P.x} size={18} w={2.2} /></Pressable><T size={14} color={th.mute}>Restore purchases</T></View>
      <View style={{ gap: 6 }}><T w="semibold" size={13} color={th.gt}>Return Offer Pro</T><H1 size={32}>Walk into every interview ready</H1><T color={th.mute}>Tracking stays free. Pro adds prep built from your own calls.</T></View>
      <Card><View style={{ flexDirection: 'row', padding: 10, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: th.line }}><View style={{ flex: 1 }} /><T w="semibold" size={12} color={th.mute} style={{ width: 48, textAlign: 'center' }}>Free</T><T w="semibold" size={12} color={th.gt} style={{ width: 48, textAlign: 'center' }}>Pro</T></View>
        {R.map(([l, free], i) => <View key={l} style={{ flexDirection: 'row', alignItems: 'center', padding: 10, paddingHorizontal: 14, borderBottomWidth: i < R.length - 1 ? 1 : 0, borderBottomColor: th.line }}><T size={14} style={{ flex: 1 }}>{l}</T><View style={{ width: 48, alignItems: 'center' }}>{free ? <Icon d={P.check} size={16} w={2.6} color={th.gt} /> : <T color={th.tlDot}>—</T>}</View><View style={{ width: 48, alignItems: 'center' }}><Icon d={P.check} size={16} w={2.6} color={th.gt} /></View></View>)}</Card>
      <View style={{ gap: 8 }}>{P2.map(([k, n, s, p, b]) => { const on = plan === k; return <Pressable key={k} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => setPlan(k)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, backgroundColor: th.card, borderWidth: on ? 2 : 1, borderColor: on ? BRAND : th.edge }}>
        <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: on ? 6 : 1.5, borderColor: on ? BRAND : th.circle }} /><View style={{ flex: 1 }}><T w="semibold">{n}</T><T size={13} color={th.mute}>{s}</T></View>
        <View style={{ alignItems: 'flex-end' }}><T w="semibold">{p}</T>{!!b && <T w="semibold" size={12} color={th.gt}>{b}</T>}</View></Pressable>; })}</View>
    </Screen>
    <View style={{ position: 'absolute', left: 20, right: 20, bottom: ins.bottom + 12, gap: 8 }}><Button title={plan === 'year' ? 'Start 7-day free trial' : 'Subscribe for $4.99/mo'} onPress={() => toast('Payments aren’t turned on yet. Everything is free for now.')} />
      <T size={12} color={th.mute} style={{ textAlign: 'center' }}>Payments aren’t turned on in this version. Everything is free for now, including AI cards.</T></View>
  </View>;
}
