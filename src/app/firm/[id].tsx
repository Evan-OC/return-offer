import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useData } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { APP_TONE, STAGES, STAGE_LONG, contactById, contactsOf, created, defCycle, diff, first, fmt, fmtDow, logsOfContact, logsOfFirm, setStage, today } from '@/lib/domain';
import { startPrep } from '@/lib/prep';
import { Avatar, BackBar, Badge, Card, Circle, EditLink, H1, Icon, Mark, NavBar, P, Row, RowText, Screen, Section, Sub, T, toast } from '@/components/ui';

export default function FirmScreen() {
  const th = useTheme(); const { id } = useLocalSearchParams<{ id: string }>();
  const { data: d, put } = useData();
  const f = d.firms.find((x) => x.id === id);
  if (!f) return <Screen><BackBar label="Back" /><Sub>This firm was deleted.</Sub></Screen>;
  const t = today(), stg = f.stage || 0, cs = contactsOf(d, f), cards = d.cards.filter((x) => x.firmId === f.id).length;
  const n = f.nextDate ? diff(f.nextDate, t) : null;
  const lab = n === null ? 'Next step' : n < 0 ? 'Next step · overdue' : n === 0 ? 'Next step · due today' : n === 1 ? 'Next step · tomorrow' : `Next step · ${fmtDow(f.nextDate!)}`;
  const tl = [
    ...logsOfFirm(d, f).map((l) => { const c = contactById(d, l.contactId); return { d: l.date, h: `${fmt(l.date)} · ${l.type}${c ? ` with ${first(c.name)}` : ''}`, b: [l.talked, l.suggested && `Suggested: ${l.suggested}`].filter(Boolean).join(' ') || 'No notes' }; }),
    ...(f.hist || []).filter((x) => x.stage > 0).map((x) => ({ d: x.date, h: `${fmt(x.date)} · Moved to ${STAGE_LONG[x.stage]}`, b: '' })),
    { d: created(f), h: `${fmt(created(f))} · Added`, b: `Added ${f.name} to your list.` },
  ].sort((a, b) => b.d.localeCompare(a.d));
  const go = (pathname: string, params: Record<string, string>) => router.push({ pathname: pathname as never, params });
  return <View style={{ flex: 1 }}><Screen top={52}>
    <BackBar label="Back" right={<EditLink onPress={() => go('/add-firm', { id: f.id })} />} />
    <View style={{ gap: 10 }}><Mark name={f.name} size={48} /><View style={{ gap: 4 }}><H1 size={27}>{f.name}</H1><Sub>{[`Summer ${f.cycle || defCycle(d)}`, f.group, f.closed ? 'Closed' : STAGE_LONG[stg]].filter(Boolean).join(' · ')}</Sub></View></View>
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', gap: 4 }}>{STAGES.map((s, i) => <View key={s} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= stg && !f.closed ? th.gbar : th.track }} />)}</View>
      <View style={{ flexDirection: 'row', gap: 4 }}>{STAGES.map((s, i) => { const on = i === stg && !f.closed; return <Pressable key={s} disabled={f.closed} accessibilityRole="button" accessibilityLabel={`Set stage to ${STAGE_LONG[i]}`} onPress={() => { put('firms', setStage(f, i)); toast(`Moved to ${STAGE_LONG[i]}`); }} style={{ flex: 1, paddingVertical: 2 }} hitSlop={{ top: 10, bottom: 10 }}><T w={on ? 'bold' : 'medium'} size={10.5} color={on ? th.gt : th.mute} style={{ textAlign: 'center' }} numberOfLines={1}>{s}</T></Pressable>; })}</View>
    </View>
    {f.closed ? <T size={14} color={th.mute}>This firm is closed and hidden from Today. Tap Edit to reopen it.</T>
      : f.nextLabel || f.nextDate ? <Card style={{ padding: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Circle label="Mark next step done" onPress={() => { put('firms', { ...f, nextLabel: '', nextDate: '', nextTime: '', nextKind: '' }); toast('Done. Add the next step when you know it.'); }} />
        <Pressable accessibilityRole="button" onPress={() => go('/next-step', { id: f.id })} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ flex: 1 }}><T w="medium" size={13} color={n !== null && n <= 3 ? th.amt : th.mute}>{lab}{f.nextTime ? ` · ${f.nextTime}` : ''}</T><T w="semibold" size={16} style={{ marginTop: 2 }}>{f.nextLabel || 'Next step'}</T></View><Icon d={P.chev} size={18} color={th.mute} /></Pressable></Card>
      : <Card onPress={() => go('/next-step', { id: f.id })} style={{ padding: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}><Circle dashed /><View style={{ flex: 1 }}><T w="medium" size={13} color={th.mute}>Next step</T><T w="semibold" size={16} style={{ marginTop: 2 }}>Add an interview, deadline or to-do</T></View><Icon d={P.chev} size={18} color={th.mute} /></Card>}
    {(stg >= 2 || f.nextKind === 'interview' || cards > 0) && <Card onPress={() => startPrep(f.id)}><Row first><View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: th.tint, alignItems: 'center', justifyContent: 'center' }}><Icon d={P.cards} color={th.gt} /></View><RowText title="Practice questions" sub={cards ? `${cards} cards from your notes` : 'Technicals, behavioral and cards from your notes'} /><Icon d={P.chev} size={18} color={th.mute} /></Row></Card>}
    <Section title="Contacts"><Card>
      {cs.map((c, i) => { const l = logsOfContact(d, c); return <Row key={c.id} first={i === 0} onPress={() => go('/contact/[id]', { id: c.id })}><Avatar name={c.name} /><RowText title={c.name} sub={[c.role, (c.tags || '').split(',')[0]?.trim() || c.howMet].filter(Boolean).join(' · ') || 'No details yet'} /><T size={12} color={th.mute}>{l.length > 1 ? `${l.length} talks` : l.length ? l[0].type : 'Not yet'}</T></Row>; })}
      <Row first={!cs.length} onPress={() => go('/edit-contact', { firm: f.id })}><View style={{ width: 36, alignItems: 'center' }}><Icon d={P.plus} size={18} color={th.gt} w={2.2} /></View><T w="semibold" color={th.gt}>Add contact</T></Row>
    </Card></Section>
    <Section title="Applications">
      {(f.apps || []).map((a) => <Card key={a.id} onPress={() => go('/edit-app', { id: f.id, app: a.id })}><Row first><RowText title={a.title || 'Application'} sub={a.detail || (a.status === 'Watching' ? 'Not applied yet' : '')} /><Badge text={a.status} tone={APP_TONE[a.status]} /></Row></Card>)}
      <Card onPress={() => go('/edit-app', { id: f.id })}><Row first><Icon d={P.plus} size={18} color={th.gt} w={2.2} /><T w="semibold" color={th.gt}>Add application</T></Row></Card>
    </Section>
    <Section title="Timeline"><View style={{ paddingLeft: 4 }}>{tl.map((x, i) => <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
      <View style={{ width: 12, alignItems: 'center' }}><View style={{ width: 10, height: 10, borderRadius: 5, marginTop: 4, backgroundColor: i === 0 ? th.gbar : th.tlDot }} />{i < tl.length - 1 && <View style={{ flex: 1, width: 2, backgroundColor: th.tl }} />}</View>
      <View style={{ flex: 1, paddingBottom: 12 }}><T size={13} color={th.mute}>{x.h}</T>{!!x.b && <T size={14}>{x.b}</T>}</View></View>)}</View></Section>
  </Screen><NavBar /></View>;
}
