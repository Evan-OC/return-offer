import { Pressable, RefreshControl, View } from 'react-native';
import { router } from 'expo-router';
import Svg, { Circle as SCircle } from 'react-native-svg';
import { useData } from '@/lib/store';
import { BRAND, useTheme } from '@/lib/theme';
import { AMBER, DOWL, MON, RED, active, addDays, contactsOf, diff, firmById, first, fmt, fmtDow, logsOfContact, low, nContacts, owed, quiet, relWord, stageMoves, streakInfo, today, upcoming } from '@/lib/domain';
import { sampleItems } from '@/lib/sample';
import { startPrep } from '@/lib/prep';
import { Avatar, Badge, Button, Card, Empty, Fab, H1, Icon, Mark, P, Row, RowText, Screen, Section, Sub, T, setTab, toast } from '@/components/ui';

export default function Today() {
  const th = useTheme();
  const { data: d, syncing, refresh } = useData();
  if (!d.firms.length) return <TodayEmpty />;
  const t = today(), now = new Date();
  const ow = owed(d), qu = quiet(d);
  const dl = active(d).filter((f) => f.nextKind === 'deadline' && f.nextDate && f.nextDate >= t && diff(f.nextDate, t) <= 30).sort((a, b) => a.nextDate!.localeCompare(b.nextDate!));
  const up = upcoming(d).filter((x) => x.kind === 'interview' || x.kind === 'deadline');
  const need = ow.length + dl.filter((f) => diff(f.nextDate!, t) <= 7).length + qu.length;
  const si = streakInfo(d), g = si.g, cur = si.cur, pct = Math.min(cur, g) / g;
  const calls = d.logs.filter((l) => l.date >= si.w0 && l.type !== 'Email').length;
  const apps = stageMoves(d, si.w0, addDays(si.w0, 6)).filter((m) => m.stage === 1).length;
  const left = g - cur;
  const subt = cur >= g ? (si.streak > 1 ? `Goal hit. That’s ${si.streak} weeks in a row.` : 'Goal hit for this week. Nice work.') : `${left === 1 ? 'One more' : `${left} more`} call or email ${si.prev ? `keeps your ${si.prev}-week streak going.` : 'hits your goal this week.'}`;
  return <View style={{ flex: 1 }}>
    <Screen top={56} gap={20} refresh={<RefreshControl refreshing={syncing} onRefresh={refresh} />}>
      <View style={{ gap: 4 }}>
        <T w="medium" size={13} color={th.mute}>{DOWL[now.getDay()]}, {MON[now.getMonth()]} {now.getDate()}</T>
        <H1>Today</H1>
        <Sub>{need ? `${need} ${need === 1 ? 'thing needs' : 'things need'} you` : 'You’re all caught up'}</Sub>
      </View>
      {up[0] && (() => { const x = up[0], f = x.f, n = diff(x.date, t);
        const c = contactsOf(d, f).map((c) => ({ c, l: logsOfContact(d, c)[0] })).sort((a, b) => (b.l?.date || '').localeCompare(a.l?.date || ''))[0]?.c;
        return <View style={{ backgroundColor: BRAND, borderRadius: 20, padding: 18, paddingBottom: 16, gap: 14, shadowColor: BRAND, shadowOpacity: 0.28, shadowRadius: 14, shadowOffset: { width: 0, height: 12 } }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T w="semibold" size={13} color="#A9CDB8">Up next</T><T size={13} color="#CFE3D6">{fmtDow(x.date)}{x.time ? ` · ${x.time}` : ''}</T></View>
          <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/firm/[id]', params: { id: f.id } })} style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
            <View style={{ flex: 1, gap: 4 }}><T serif size={24} color="#fff" style={{ lineHeight: 26 }}>{x.label}</T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Mark name={f.name} size={22} /><T size={14} color="#CFE3D6" numberOfLines={1} style={{ flexShrink: 1 }}>{f.name}{f.group ? ` · ${f.group}` : ''}</T></View></View>
            <View style={{ alignItems: 'flex-end' }}><T serif size={n === 0 ? 30 : 45} color="#fff" style={{ lineHeight: n === 0 ? 32 : 44 }}>{n === 0 ? 'Today' : n}</T>{n > 0 && <T size={12} color="#A9CDB8">{n === 1 ? 'day' : 'days'}</T>}</View>
          </Pressable>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable accessibilityRole="button" onPress={() => startPrep(f.id)} style={{ flex: 1, height: 40, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><T w="semibold" size={14} color={BRAND}>Practice questions</T></Pressable>
            <Pressable accessibilityRole="button" onPress={() => c ? router.push({ pathname: '/contact/[id]', params: { id: c.id } }) : router.push({ pathname: '/firm/[id]', params: { id: f.id } })} style={{ flex: 1, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}><T w="semibold" size={14} color="#fff" numberOfLines={1}>{c ? `Text ${first(c.name)}` : 'Open firm'}</T></Pressable>
          </View>
        </View>; })()}
      <Card onPress={() => router.push('/recap')} label="Weekly goal" style={{ borderRadius: 16, padding: 14, paddingHorizontal: 16, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 56, height: 56 }}>
            <Svg width={56} height={56} style={{ transform: [{ rotate: '-90deg' }] }}><SCircle cx={28} cy={28} r={25} fill="none" stroke={th.tint} strokeWidth={6} />{cur > 0 && <SCircle cx={28} cy={28} r={25} fill="none" stroke={th.gbar} strokeWidth={6} strokeLinecap="round" strokeDasharray={`${(157.1 * pct).toFixed(1)} 157.1`} />}</Svg>
            <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}><T mono size={15}>{cur}/{g}</T></View>
          </View>
          <View style={{ flex: 1 }}><T w="semibold">{cur} of {g} touchpoints this week</T><T size={13} color={th.mute} style={{ lineHeight: 18 }}>{subt}</T></View>
          <Icon d={P.chev} size={18} color={th.mute} />
        </View>
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', gap: 4 }}>{[6, 5, 4, 3, 2, 1, 0].map((i) => { const n = si.m[addDays(si.w0, -7 * i)] || 0; return <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i === 0 ? (n >= g ? th.gbar : '#7FA893') : n >= g ? th.gbar : th.track }} />; })}</View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T size={12} color={th.mute}>{si.streak ? `${si.streak}-week streak` : 'No streak yet'}</T><T size={12} color={th.mute}>{calls} call{calls === 1 ? '' : 's'} · {apps} app{apps === 1 ? '' : 's'} this week</T></View>
        </View>
      </Card>
      {ow.length > 0 && <Section title="Follow-ups owed">{ow.map((c) => { const f = firmById(d, c.firmId), l = logsOfContact(d, c)[0], n = diff(t, c.followDate!);
        const sub = (f ? `${f.name} · ` : '') + (c.followKind === 'thanks' && l ? `${low(l.type)} ${relWord(l.date)}` : l ? `last talked ${relWord(l.date)}` : 'no conversations yet');
        return <Card key={c.id} onPress={() => c.followKind === 'thanks' ? router.push({ pathname: '/thanks', params: { id: c.id } }) : router.push({ pathname: '/contact/[id]', params: { id: c.id } })}><Row first><Avatar name={c.name} /><RowText title={c.followText || `Follow up with ${c.name}`} sub={sub} />{n === 0 ? <Badge text="Today" tone={AMBER} /> : <Badge text={n === 1 ? 'Yesterday' : `${n}d late`} tone={RED} />}</Row></Card>; })}</Section>}
      {dl.length > 0 && <Section title="Deadlines"><Card>{dl.slice(0, 5).map((f, i) => { const n = diff(f.nextDate!, t); return <Row key={f.id} first={i === 0} onPress={() => router.push({ pathname: '/firm/[id]', params: { id: f.id } })}><Mark name={f.name} /><RowText title={f.nextLabel || 'Deadline'} sub={`${f.name}${f.group ? ` · ${f.group}` : ''}`} /><View style={{ alignItems: 'flex-end' }}><T w="semibold" size={14}>{fmt(f.nextDate)}</T><T size={12} color={th.mute}>{n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`}</T></View></Row>; })}</Card></Section>}
      {qu.length > 0 && <Section title="Gone quiet">{qu.slice(0, 4).map((x) => <Card key={x.f.id} onPress={() => router.push({ pathname: '/firm/[id]', params: { id: x.f.id } })}><Row first><Mark name={x.f.name} /><RowText title={x.f.name} sub={`${nContacts(d, x.f)} · no touchpoint in ${x.days} days`} /><Badge text={`${x.days}d`} tone={RED} /></Row></Card>)}</Section>}
      {!up.length && !ow.length && !dl.length && !qu.length && <Empty icon={P.okc} title="Nothing due right now" text="When you log a call, thank-yous and check-ins show up here on the right day. Add interview dates on a firm’s page to see them up top." />}
    </Screen>
    <Fab onPress={() => router.push('/log')} />
  </View>;
}

function TodayEmpty() {
  const th = useTheme(); const { data: d, settings, putMany, saveSettings } = useData();
  const done = [d.firms.length > 0, d.logs.length > 0, !!settings.remSet]; const n = done.filter(Boolean).length;
  const item = (ok: boolean, label: string, onPress: () => void, i: number) => <Row key={label} first={i === 0} onPress={onPress} style={{ minHeight: 48 }}>
    <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: ok ? BRAND : th.circle, backgroundColor: ok ? BRAND : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{ok && <Icon d={P.check} size={12} w={3} color="#fff" />}</View>
    <T w="medium" style={{ flex: 1, ...(ok ? { color: th.mute, textDecorationLine: 'line-through' } : {}) }}>{label}</T><Icon d={P.chev} size={18} color={th.mute} /></Row>;
  return <Screen>
    <H1>Today</H1>
    <Sub style={{ marginTop: -10 }}>Welcome{settings.name ? `, ${first(settings.name)}` : ''}! Here’s how to get going.</Sub>
    <Card><T w="semibold" style={{ paddingHorizontal: 14, paddingTop: 12, paddingBottom: 4 }}>Get set up · {n} of 3</T>
      {[item(done[0], 'Add your first firm', () => router.push('/add-firm'), 0), item(done[1], 'Log your first call', () => router.push('/log'), 1), item(done[2], 'Turn on reminders', () => setTab('profile'), 2)]}</Card>
    <Empty icon={P.cal} title="Nothing due yet" text="Once you log a call, thank-yous and check-ins show up here on the right day." />
    <Button kind="text" title="Try it with sample data" onPress={() => { putMany(sampleItems(d)); saveSettings({ onboarded: true }); toast('Sample data added'); }} />
  </Screen>;
}
