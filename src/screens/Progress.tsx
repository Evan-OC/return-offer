import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useData } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { STAGE_LONG, STAGE_SHORT, active, cycles, defCycle, firmStatus, nContacts } from '@/lib/domain';
import { Badge, Button, Card, Empty, H1, Mark, P, Row, RowText, Screen, Section, Seg, Sub, T } from '@/components/ui';

export default function Progress() {
  const th = useTheme(); const { data: d } = useData();
  const cy = cycles(d); const [pick, setPick] = useState<string | null>(null);
  if (!d.firms.length) return <Screen><H1>Progress</H1><Empty icon={P.chart} title="Your progress shows up here" text="As firms move from networking to offers, you will see where everything stands."><Button title="Add your first firm" onPress={() => router.push('/add-firm')} /></Empty></Screen>;
  const c = pick && cy.includes(pick) ? pick : cy.includes(defCycle(d)) ? defCycle(d) : cy[0];
  const list = active(d).filter((f) => String(f.cycle || defCycle(d)) === c);
  const counts = [0, 0, 0, 0, 0, 0]; for (const f of list) counts[f.stage || 0]++;
  const max = Math.max(1, ...counts);
  const closedN = d.firms.filter((f) => f.closed && String(f.cycle || defCycle(d)) === c).length;
  return <Screen gap={14}>
    <View style={{ gap: 4 }}><H1>Progress</H1><Sub>{list.length} firm{list.length === 1 ? '' : 's'} · Summer {c}</Sub></View>
    {cy.length > 1 && <Seg options={cy.map((x): [string, string] => [x, `Summer ${x}`])} value={c} onChange={setPick} />}
    <Card style={{ padding: 14, paddingHorizontal: 12, paddingBottom: 10, flexDirection: 'row', gap: 6, alignItems: 'flex-end' }}>
      {STAGE_SHORT.map((s, i) => { const n = counts[i], h = n === 0 ? 4 : Math.round(6 + (n / max) * 22); return <View key={s} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
        <T mono size={15} color={n ? th.ink : th.mute}>{n}</T><View style={{ width: '100%', height: 28, justifyContent: 'flex-end' }}><View style={{ height: h, borderRadius: 4, backgroundColor: n ? th.gbar : th.zero }} /></View>
        <T w="medium" size={11} color={th.navInk} numberOfLines={1}>{s}</T></View>; })}
    </Card>
    {[5, 4, 3, 2, 1, 0].map((st) => { const fs = list.filter((f) => (f.stage || 0) === st).sort((a, b) => a.name.localeCompare(b.name)); if (!fs.length) return null;
      return <Section key={st} title={`${STAGE_LONG[st]} · ${fs.length}`}><Card>{fs.map((f, i) => { const [b, tn] = firmStatus(d, f); const ap = (f.apps || []).find((a) => a.status !== 'Closed');
        return <Row key={f.id} first={i === 0} tight onPress={() => router.push({ pathname: '/firm/[id]', params: { id: f.id } })}><Mark name={f.name} /><RowText title={f.name} sub={ap ? ap.title : f.group || nContacts(d, f)} /><Badge text={b} tone={tn} /></Row>; })}</Card></Section>; })}
    {!list.length && <Empty icon={P.chart} title={`No firms for Summer ${c}`} text="Firms you add for this summer show up here by stage." />}
    {closedN > 0 && <T size={13} color={th.mute} style={{ textAlign: 'center' }}>{closedN} closed firm{closedN === 1 ? '' : 's'} hidden</T>}
  </Screen>;
}
