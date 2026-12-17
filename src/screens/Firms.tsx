import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useData } from '@/lib/store';
import { F, useTheme } from '@/lib/theme';
import { Firm, STAGE_LONG, contactsOf, cycles, firmStatus, nContacts } from '@/lib/domain';
import { Badge, Button, Card, Empty, H1, Icon, Mark, P, Row, RowText, Screen, Seg, T } from '@/components/ui';

export default function Firms() {
  const th = useTheme(); const { data: d } = useData();
  const [seg, setSeg] = useState('all'); const [q, setQ] = useState('');
  if (!d.firms.length) return <Screen><H1>Firms</H1><Empty icon={P.building} title="No firms yet" text="Add the firms you are networking with or applying to. Each one keeps its contacts, applications and notes."><Button title="Import my spreadsheet" onPress={() => router.push('/import')} /><Button kind="ghost" title="Add a firm" onPress={() => router.push('/add-firm')} /></Empty></Screen>;
  const qq = q.trim().toLowerCase();
  let list: Firm[] = [...d.firms].sort((a, b) => Number(!!a.closed) - Number(!!b.closed) || a.name.localeCompare(b.name));
  if (seg !== 'all') list = list.filter((f) => String(f.cycle) === seg);
  if (qq) list = list.filter((f) => f.name.toLowerCase().includes(qq) || (f.group || '').toLowerCase().includes(qq) || contactsOf(d, f).some((c) => c.name.toLowerCase().includes(qq)));
  return <Screen gap={14}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><H1>Firms</H1>
      <Pressable accessibilityRole="button" onPress={() => router.push('/add-firm')} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 14, borderWidth: 1, borderColor: th.edge, backgroundColor: th.card, borderRadius: 999 }}><Icon d={P.plus} size={18} w={2.2} /><T w="semibold" size={14}>Add firm</T></Pressable></View>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, backgroundColor: th.card, borderWidth: 1, borderColor: th.edge, borderRadius: 12, paddingHorizontal: 12 }}>
      <Icon d={P.search} size={18} color={th.mute} /><TextInput value={q} onChangeText={setQ} placeholder="Search firms or contacts" placeholderTextColor={th.mute} accessibilityLabel="Search firms" clearButtonMode="while-editing" style={{ flex: 1, fontSize: 16, fontFamily: F.regular, color: th.ink }} /></View>
    <Seg options={[['all', `All ${d.firms.length}`], ...cycles(d).map((c): [string, string] => [c, `Summer ${c}`])]} value={seg} onChange={setSeg} />
    <Card>{list.length ? list.map((f, i) => { const [b, tn] = firmStatus(d, f); return <Row key={f.id} first={i === 0} tight onPress={() => router.push({ pathname: '/firm/[id]', params: { id: f.id } })}><Mark name={f.name} /><RowText title={f.name} sub={`${f.closed ? 'Closed' : STAGE_LONG[f.stage || 0]} · ${nContacts(d, f)}`} /><Badge text={b} tone={tn} /></Row>; })
      : <T size={14} color={th.mute} style={{ padding: 16 }}>No firms match.</T>}</Card>
  </Screen>;
}
