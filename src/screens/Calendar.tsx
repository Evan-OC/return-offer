import { useState } from 'react';
import { Pressable, View, ViewStyle } from 'react-native';
import { router } from 'expo-router';
import { useData } from '@/lib/store';
import { BRAND, Theme, useTheme } from '@/lib/theme';
import { AMBER, Data, MON, MONL, active, firmById, first, fmt, fmtDow, parse, today, ymd } from '@/lib/domain';
import { Card, H1, H2, Icon, P, Row, RowText, Screen, T } from '@/components/ui';

type Kind = 'interview' | 'deadline' | 'opening' | 'task' | 'follow';
type Ev = { t: string; s: string; k: Kind; time: string; go: () => void };
const ORDER: Record<Kind, number> = { interview: 0, deadline: 1, opening: 2, task: 3, follow: 4 };
const dot = (th: Theme, k: Kind): ViewStyle => k === 'interview' ? { backgroundColor: th.gbar } : k === 'deadline' ? { backgroundColor: AMBER } : k === 'opening' ? { borderWidth: 1.5, borderColor: th.mute } : { backgroundColor: th.tlDot };

function events(d: Data) {
  const m: Record<string, Ev[]> = {}, add = (k: string, e: Ev) => (m[k] = m[k] || []).push(e), t = today();
  for (const f of active(d)) if (f.nextDate) add(f.nextDate, { t: f.nextLabel || 'Next step', s: f.name + (f.group ? ` · ${f.group}` : ''), k: (f.nextKind || 'task') as Kind, time: f.nextTime || (f.nextKind === 'deadline' ? '11:59 PM' : 'Anytime'), go: () => router.push({ pathname: '/firm/[id]', params: { id: f.id } }) });
  for (const c of d.contacts) {
    const f = firmById(d, c.firmId); if (f?.closed) continue;
    const open = () => c.followKind === 'thanks' ? router.push({ pathname: '/thanks', params: { id: c.id } }) : router.push({ pathname: '/contact/[id]', params: { id: c.id } });
    if (c.followDate) { const k = c.followDate < t ? t : c.followDate; add(k, { t: c.followText || `Follow up with ${c.name}`, s: (f ? `${f.name} · ` : '') + c.name, k: 'follow', time: c.followDate < t ? 'Overdue' : k === t ? 'Today' : 'Anytime', go: open }); }
    if (c.checkDate && c.checkDate !== c.followDate && c.checkDate >= t) add(c.checkDate, { t: `Check in with ${first(c.name)}`, s: (f ? `${f.name} · ` : '') + '6 weeks since last talk', k: 'follow', time: 'Anytime', go: () => router.push({ pathname: '/contact/[id]', params: { id: c.id } }) });
  }
  for (const k in m) m[k].sort((a, b) => ORDER[a.k] - ORDER[b.k]);
  return m;
}

export default function CalendarTab() {
  const th = useTheme(); const { data: d } = useData();
  const [off, setOff] = useState(0); const [sel, setSel] = useState<string | null>(null);
  const now = new Date(), t = today(), b0 = new Date(now.getFullYear(), now.getMonth() + off, 1);
  const Y = b0.getFullYear(), M = b0.getMonth(), days = new Date(Y, M + 1, 0).getDate(), start = b0.getDay();
  const ev = events(d), key = (n: number) => ymd(new Date(Y, M, n));
  const cells: (number | null)[] = [...Array(start).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  let dayKeys = Object.keys(ev).filter((k) => { const x = parse(k); return x.getFullYear() === Y && x.getMonth() === M; }).sort();
  if (sel) dayKeys = dayKeys.filter((k) => k === sel); else if (off === 0) dayKeys = dayKeys.filter((k) => k >= t);
  const move = (n: number) => { setOff(n === 0 ? 0 : off + n); setSel(null); };
  return <Screen>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}><H1>Calendar</H1>
      <View style={{ flexDirection: 'row' }}>{[[-1, P.back, 'Previous month'], [1, P.chev, 'Next month']].map(([n, p, l]) => <Pressable key={l as string} accessibilityRole="button" accessibilityLabel={l as string} onPress={() => move(n as number)} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><Icon d={p as string} size={20} /></Pressable>)}</View></View>
    <Card style={{ padding: 14, paddingHorizontal: 10, paddingBottom: 10 }}>
      <T w="semibold" style={{ paddingHorizontal: 6, paddingBottom: 10 }}>{MONL[M]} {Y}</T>
      <View style={{ flexDirection: 'row', paddingBottom: 4 }}>{['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((x, i) => <T key={i} w="medium" size={11} color={th.mute} style={{ flex: 1, textAlign: 'center' }}>{x}</T>)}</View>
      {Array.from({ length: cells.length / 7 }, (_, r) => <View key={r} style={{ flexDirection: 'row' }}>{cells.slice(r * 7, r * 7 + 7).map((n, i) => {
        if (!n) return <View key={i} style={{ flex: 1, height: 44 }} />;
        const k = key(n), items = ev[k], isSel = sel === k, isT = k === t;
        return <Pressable key={i} disabled={!items} accessibilityLabel={`${MON[M]} ${n}${items ? `, ${items.length} event${items.length > 1 ? 's' : ''}` : ''}`} onPress={() => setSel(isSel ? null : k)} style={{ flex: 1, height: 44, alignItems: 'center', justifyContent: 'center', gap: 3 }}>
          <View style={[{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }, isSel ? { backgroundColor: BRAND } : isT ? { borderWidth: 1.5, borderColor: th.gt } : null]}>
            <T w={isSel || isT || items ? 'semibold' : 'regular'} size={14} color={isSel ? '#fff' : isT ? th.gt : items ? th.ink : th.mute}>{n}</T></View>
          <View style={[{ width: 5, height: 5, borderRadius: 3 }, items ? dot(th, items[0].k) : null]} />
        </Pressable>; })}</View>)}
    </Card>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>{([['interview', 'Interview'], ['deadline', 'Deadline'], ['opening', 'Applications open'], ['follow', 'Follow-up']] as [Kind, string][]).map(([k, l]) => <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={[{ width: 7, height: 7, borderRadius: 4 }, dot(th, k)]} /><T size={12} color={th.mute}>{l}</T></View>)}</View>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><H2>{sel ? `On ${fmt(sel)}` : 'Coming up'}</H2>
      {(sel || off !== 0) && <Pressable accessibilityRole="button" onPress={() => (sel ? setSel(null) : move(0))} style={{ minHeight: 36, justifyContent: 'center' }}><T w="semibold" size={14}>{sel ? 'Show all' : 'Today'}</T></Pressable>}</View>
    {dayKeys.length ? dayKeys.map((k) => <View key={k} style={{ gap: 6 }}><T size={13} color={th.mute}>{fmtDow(k)}{k === t ? ' · Today' : ''}</T>
      <Card>{ev[k].map((e, i) => <Row key={i} first={i === 0} onPress={e.go}><View style={[{ width: 8, height: 8, borderRadius: 4 }, dot(th, e.k)]} /><RowText title={e.t} sub={e.s} /><T size={13} color={th.soft}>{e.time}</T></Row>)}</Card></View>)
      : <T size={14} color={th.mute}>Nothing scheduled{sel ? ' on this day' : ' this month'}. Add interview dates, deadlines and follow-ups from a firm or contact page.</T>}
  </Screen>;
}
