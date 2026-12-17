import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useData } from '@/lib/store';
import { BRAND, useTheme } from '@/lib/theme';
import { DOW, GREEN, MON, RED, STAGE_LONG, active, addDays, contactById, created, diff, firmById, fmtDow, low, owed, parse, quiet, stageMoves, streakInfo, today, upcoming } from '@/lib/domain';
import { startPrep } from '@/lib/prep';
import { Button, Card, H1, H2, Mark, Row, RowText, Screen, T } from '@/components/ui';

export default function Recap() {
  const th = useTheme(); const ins = useSafeAreaInsets(); const { data: d } = useData();
  const t = today(), si = streakInfo(d), g = si.g;
  let ws = addDays(si.w0, -7);
  if (!d.logs.some((l) => l.date >= ws && l.date < si.w0) && d.logs.some((l) => l.date >= si.w0)) ws = si.w0;
  const we = addDays(ws, 6), cur = ws === si.w0;
  const wl = d.logs.filter((l) => l.date >= ws && l.date <= we), mv = stageMoves(d, ws, we);
  const nApp = new Set(mv.filter((m) => m.stage === 1).map((m) => m.f.id)).size, nInt = new Set(mv.filter((m) => m.stage >= 2 && m.stage < 5).map((m) => m.f.id)).size;
  const per = [0, 1, 2, 3, 4, 5, 6].map((i) => wl.filter((l) => l.date === addDays(ws, i)).length), mx = Math.max(1, ...per);
  const sd = parse(ws), ed = parse(we);
  const range = `${MON[sd.getMonth()]} ${sd.getDate()} – ${sd.getMonth() === ed.getMonth() ? '' : `${MON[ed.getMonth()]} `}${ed.getDate()}`;
  const big = [...mv].sort((a, b) => b.stage - a.stage)[0];
  const top = !big && wl.length ? [...wl].sort((a, b) => (b.talked || '').length - (a.talked || '').length)[0] : null;
  const past = active(d).filter((f) => (f.stage || 0) >= 1).length;
  const pastNew = d.firms.filter((f) => { const h = (f.hist || []).find((x) => x.stage >= 1); return h && h.date >= ws && h.date <= we; }).length;
  const newC = d.contacts.filter((c) => { const x = created(c); return x >= ws && x <= we; }).length;
  const focus: { go: () => void; l: string; r: string; c: string }[] = [];
  const iv = upcoming(d).find((x) => x.kind === 'interview' && diff(x.date, t) <= 10);
  if (iv) focus.push({ go: () => startPrep(iv.f.id), l: `Prep for ${iv.f.name}, ${DOW[parse(iv.date).getDay()]}`, r: 'Practice questions', c: th.mute });
  const dl = upcoming(d).find((x) => x.kind === 'deadline' && diff(x.date, t) <= 10);
  if (dl) focus.push({ go: () => router.push({ pathname: '/firm/[id]', params: { id: dl.f.id } }), l: `${dl.label} · ${dl.f.name}`, r: DOW[parse(dl.date).getDay()], c: th.mute });
  const q = quiet(d)[0]; if (q) focus.push({ go: () => router.push({ pathname: '/firm/[id]', params: { id: q.f.id } }), l: `Reconnect with ${q.f.name}`, r: `${q.days} days`, c: RED });
  const o = owed(d)[0]; if (!focus.length && o) focus.push({ go: () => router.push({ pathname: '/contact/[id]', params: { id: o.id } }), l: o.followText || `Follow up with ${o.name}`, r: 'Today', c: th.mute });
  const stat = (n: number, l: string) => <View style={{ flex: 1, gap: 2 }}><T mono size={30} color="#fff">{n}</T><T size={13} color="#CFE3D6">{l}</T></View>;
  const line = (l: string, v: string, plus: number, last?: boolean) => <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 12, paddingHorizontal: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: th.line }}><T>{l}</T><T w="semibold">{v}{plus ? <T size={13} color={GREEN}>{`  +${plus}`}</T> : null}</T></View>;
  return <View style={{ flex: 1, backgroundColor: th.bg }}>
    <Screen top={56} gap={18} bottom={110}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 }}><Pressable accessibilityRole="button" onPress={() => router.back()}><T size={16}>Done</T></Pressable><T size={13} color={th.mute}>{range}{cur ? ' · so far' : ''}</T></View>
      <H1 size={32}>{cur ? 'This week' : 'Your week'}</H1>
      <View style={{ backgroundColor: BRAND, borderRadius: 20, padding: 20, paddingHorizontal: 18, gap: 18 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><T w="semibold" size={13} color="#A9CDB8">{wl.length >= g ? 'Weekly goal hit' : `${wl.length} of ${g} weekly goal`}</T>
          <View style={{ backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}><T w="semibold" size={13} color="#fff">{si.streak ? `${si.streak}-week streak` : 'Start a streak'}</T></View></View>
        <View style={{ flexDirection: 'row', gap: 10 }}>{stat(wl.length, wl.length === 1 ? 'touchpoint' : 'touchpoints')}{stat(nApp, nApp === 1 ? 'application' : 'applications')}{stat(nInt, nInt === 1 ? 'interview invite' : 'interview invites')}</View>
        <View style={{ flexDirection: 'row', gap: 6 }}>{per.map((n, i) => <View key={i} style={{ flex: 1, alignItems: 'center', gap: 6 }}><View style={{ width: '100%', height: 56, justifyContent: 'flex-end' }}><View style={{ height: n ? Math.round(12 + (n / mx) * 40) : 4, borderRadius: 6, backgroundColor: n ? '#7FA893' : 'rgba(255,255,255,0.14)' }} /></View><T size={11} color="#A9CDB8">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}</T></View>)}</View>
      </View>
      {(big || top) && <View style={{ gap: 8 }}><H2>Biggest moment</H2>
        {big ? <Card onPress={() => router.push({ pathname: '/firm/[id]', params: { id: big.f.id } })}><Row first style={{ padding: 14 }}><Mark name={big.f.name} /><RowText title={`${big.f.name} moved to ${big.stage === 2 ? 'HireVue' : low(STAGE_LONG[big.stage])}`} sub={`On ${fmtDow(big.date)}.`} /></Row></Card>
          : top && <Card onPress={() => router.push({ pathname: '/contact/[id]', params: { id: top.contactId } })}><Row first style={{ padding: 14 }}>{firmById(d, top.firmId) && <Mark name={firmById(d, top.firmId)!.name} />}<RowText title={`${top.type} with ${contactById(d, top.contactId)?.name || 'a contact'}`} sub={top.talked || fmtDow(top.date)} /></Row></Card>}</View>}
      <View style={{ gap: 8 }}><H2>Where you stand</H2><Card>{line('Firms past networking', `${past} of ${active(d).length}`, pastNew)}{line('Contacts', String(d.contacts.length), newC)}{line('Conversations logged', String(d.logs.length), 0, true)}</Card></View>
      {focus.length > 0 && <View style={{ gap: 8 }}><H2>This week, focus on</H2><Card>{focus.map((x, i) => <Row key={i} first={i === 0} onPress={x.go}><T style={{ flex: 1 }}>{x.l}</T><T size={13} color={x.c}>{x.r}</T></Row>)}</Card></View>}
    </Screen>
    <View style={{ position: 'absolute', left: 20, right: 20, bottom: ins.bottom + 12 }}><Button title="Set this week’s goal" onPress={() => router.push('/goal')} /></View>
  </View>;
}
