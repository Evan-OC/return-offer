import { Linking, Pressable, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useData } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { diff, first, firmById, fmt, fmtDow, logsOfContact, low, today } from '@/lib/domain';
import { Avatar, BackBar, Card, Circle, EditLink, H1, H2, Icon, NavBar, P, Row, Screen, Section, Sub, T, shadow, toast } from '@/components/ui';

export default function ContactScreen() {
  const th = useTheme(); const { id } = useLocalSearchParams<{ id: string }>();
  const { data: d, put } = useData();
  const c = d.contacts.find((x) => x.id === id);
  if (!c) return <Screen><BackBar label="Back" /><Sub>This contact was deleted.</Sub></Screen>;
  const f = firmById(d, c.firmId), l = logsOfContact(d, c), t = today();
  const tags = String(c.tags || '').split(',').map((x) => x.trim()).filter(Boolean);
  const notes = String(c.notes || '').split('\n').map((x) => x.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
  const edit = () => router.push({ pathname: '/edit-contact', params: { id: c.id } });
  const openFollow = () => c.followKind === 'thanks' ? router.push({ pathname: '/thanks', params: { id: c.id } }) : router.push({ pathname: '/follow-up', params: { id: c.id } });
  const email = async () => { if (!c.email) { toast('Add their email first.'); return edit(); } const u = `mailto:${c.email}`; if (await Linking.canOpenURL(u)) Linking.openURL(u); else { await Clipboard.setStringAsync(c.email); toast(`Email copied: ${c.email}`); } };
  const linkedin = () => Linking.openURL(/^https:\/\/([a-z]+\.)?linkedin\.com\//i.test(c.linkedin || '') ? c.linkedin! : `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(c.name + (f ? ` ${f.name}` : ''))}`);
  const done = () => {
    if (c.followKind === 'thanks' && c.checkDate) { put('contacts', { ...c, followDate: c.checkDate, followText: `Check in with ${first(c.name)}`, followKind: 'check', checkDate: '' }); toast(`Done. Next check-in ${fmt(c.checkDate)}.`); }
    else { put('contacts', { ...c, followDate: '', followText: '', followKind: '' }); toast('Done'); }
  };
  const act = (icon: string, label: string, onPress: () => void) => <Pressable key={label} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [{ flex: 1, minHeight: 60, borderRadius: 12, backgroundColor: th.card, alignItems: 'center', justifyContent: 'center', gap: 4, opacity: pressed ? 0.7 : 1 }, shadow(th)]}><Icon d={icon} /><T w="semibold" size={13}>{label}</T></Pressable>;
  const n = c.followDate ? diff(c.followDate, t) : 0;
  const det = (k: string, v: string | undefined, add: string, tap = true, isFirst = false) => <Row key={k} first={isFirst} onPress={tap ? edit : undefined} style={{ paddingVertical: 11 }}><T size={13} color={th.mute} style={{ flex: 1 }}>{k}</T><T w={v ? 'medium' : 'semibold'} size={14} color={v ? th.ink : add === 'Not yet' ? th.mute : th.ink} style={{ flexShrink: 1, textAlign: 'right' }}>{v || add}</T></Row>;
  return <View style={{ flex: 1 }}><Screen top={52}>
    <BackBar label={f?.name || 'Back'} right={<EditLink onPress={edit} />} />
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}><Avatar name={c.name} size={60} />
      <View style={{ flex: 1, gap: 4 }}><H1 size={26}>{c.name}</H1><T size={14} color={th.mute}>{[c.role, f?.name].filter(Boolean).join(' · ')}</T>
        {tags.length > 0 && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{tags.map((x) => <View key={x} style={{ borderWidth: 1, borderColor: th.edge, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 }}><T w="medium" size={12} color={th.soft}>{x}</T></View>)}</View>}</View></View>
    <View style={{ flexDirection: 'row', gap: 8 }}>{act(P.plus, 'Log a call', () => router.push({ pathname: '/log', params: { contact: c.id } }))}{act(P.mail, 'Email', email)}{act(P.li, 'LinkedIn', linkedin)}</View>
    {c.followDate ? <Card style={{ padding: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}><Circle label="Mark follow-up done" onPress={done} />
      <Pressable accessibilityRole="button" onPress={openFollow} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}><View style={{ flex: 1 }}>
        <T w="medium" size={13} color={n <= 1 ? th.amt : th.mute}>{n < 0 ? 'Next follow-up · Overdue' : n === 0 ? 'Next follow-up · Due today' : n === 1 ? 'Next follow-up · Tomorrow' : `Next follow-up · ${fmtDow(c.followDate)}`}</T>
        <T w="semibold" size={16} style={{ marginTop: 2 }}>{c.followText || 'Follow up'}</T></View><Icon d={P.chev} size={18} color={th.mute} /></Pressable></Card>
      : <Card onPress={() => router.push({ pathname: '/follow-up', params: { id: c.id } })} style={{ padding: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}><Circle dashed /><View style={{ flex: 1 }}><T w="medium" size={13} color={th.mute}>Next follow-up</T><T w="semibold" size={16} style={{ marginTop: 2 }}>Set a reminder</T></View><Icon d={P.chev} size={18} color={th.mute} /></Card>}
    <Section title="Details"><Card>
      {[det('How you met', c.howMet, 'Add', true, true), det('Last talked', l[0] ? `${fmt(l[0].date)} · ${low(l[0].type)}` : '', 'Not yet', false), det('Conversations', String(l.length), '', false), det('Email', c.email, 'Add email'), det('Phone', c.phone, 'Add phone')]}
    </Card></Section>
    <Section title="Notes">{notes.length ? <Card onPress={edit} style={{ padding: 12, paddingHorizontal: 14, gap: 8 }}>{notes.map((x, i) => <View key={i} style={{ flexDirection: 'row', gap: 10 }}><View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: th.ink, marginTop: 8 }} /><T size={14} style={{ flex: 1, lineHeight: 20 }}>{x}</T></View>)}</Card>
      : <Card onPress={edit} style={{ padding: 14 }}><T size={14} color={th.mute}>Add notes: what they cover, what they suggested, how they like to be contacted</T></Card>}</Section>
    <View style={{ gap: 8 }}><H2>Conversations</H2>{l.length ? <View style={{ paddingLeft: 4 }}>{l.map((x, i) => <View key={x.id} style={{ flexDirection: 'row', gap: 12 }}>
      <View style={{ width: 12, alignItems: 'center' }}><View style={{ width: 10, height: 10, borderRadius: 5, marginTop: 4, backgroundColor: i === 0 ? th.gbar : th.tlDot }} />{i < l.length - 1 && <View style={{ flex: 1, width: 2, backgroundColor: th.tl }} />}</View>
      <View style={{ flex: 1, paddingBottom: 12 }}><T size={13} color={th.mute}>{fmt(x.date)} · {x.type}</T><T size={14}>{[x.talked, x.suggested && `Suggested: ${x.suggested}`, x.connect && `Intro to ${x.connect}`].filter(Boolean).join(' ') || 'No notes'}</T></View></View>)}</View>
      : <T size={14} color={th.mute}>No conversations yet. Tap Log a call after you talk.</T>}</View>
  </Screen><NavBar /></View>;
}
