import { useState } from 'react';
import { Pressable, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useData } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { Contact, Log, addDays, diff, first, firmById, fmt, logsOfContact, relWord, thankNote, today, uid } from '@/lib/domain';
import { Avatar, Button, Card, Field, FormScreen, H1, H2, Icon, P, Row, RowText, Sub, T, toast } from '@/components/ui';

export default function Thanks() {
  const th = useTheme(); const { id } = useLocalSearchParams<{ id: string }>(); const { data: d, putMany } = useData();
  const c = d.contacts.find((x) => x.id === id); const [note, setNote] = useState(c ? thankNote(d, c) : '');
  if (!c) return null;
  const f = firmById(d, c.firmId), l = logsOfContact(d, c)[0], n = c.followDate ? diff(c.followDate, today()) : 0;
  const pts = l ? [l.talked, l.suggested && `Suggested: ${l.suggested}`, l.connect && `Offered to intro you to ${l.connect}`].filter(Boolean) as string[] : [];
  const sent = () => {
    const log: Log = { id: uid(), contactId: c.id, firmId: c.firmId, type: 'Email', date: today(), talked: 'Sent a thank-you note.' };
    const next: Contact = { ...c, followDate: c.checkDate || addDays(today(), 42), followText: `Check in with ${first(c.name)}`, followKind: 'check', checkDate: '' };
    putMany([{ col: 'logs', obj: log }, { col: 'contacts', obj: next }]); router.back(); toast(`Nice. Next check-in ${fmt(next.followDate)}.`);
  };
  return <FormScreen left="Close" title="" right={<View style={{ backgroundColor: '#FFF1D6', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}><T w="bold" size={12} color="#7A4A00">{n < 0 ? 'Overdue' : n === 0 ? 'Due today' : `Due ${fmt(c.followDate)}`}</T></View>}
    footer={<><View style={{ flexDirection: 'row', gap: 8 }}>
      <Pressable accessibilityRole="button" onPress={async () => { await Clipboard.setStringAsync(note); toast('Copied. Paste it into your email.'); }} style={{ flex: 1, height: 48, borderRadius: 14, borderWidth: 1, borderColor: th.edge, backgroundColor: th.card, alignItems: 'center', justifyContent: 'center' }}><T w="semibold">Copy note</T></Pressable>
      <Pressable accessibilityRole="button" onPress={() => { putMany([{ col: 'contacts', obj: { ...c, followDate: addDays(today(), 1) } as Contact }]); router.back(); toast('We’ll remind you tomorrow'); }} style={{ flex: 1, height: 48, borderRadius: 14, borderWidth: 1, borderColor: th.edge, backgroundColor: th.card, alignItems: 'center', justifyContent: 'center' }}><T w="semibold">Remind me later</T></Pressable></View>
      <Button title="Mark as sent" onPress={sent} /></>}>
    <View style={{ gap: 6 }}><H1 size={27}>Send {first(c.name)} a thank-you</H1><Sub>{l ? `You talked ${relWord(l.date)}. ` : ''}Most people send this within 24 hours.</Sub></View>
    <Card onPress={() => router.push({ pathname: '/contact/[id]', params: { id: c.id } })}><Row first><Avatar name={c.name} size={40} /><RowText title={c.name} sub={[c.role, f?.name].filter(Boolean).join(' · ')} /><Icon d={P.chev} size={18} color={th.mute} /></Row></Card>
    {pts.length > 0 && <View style={{ gap: 8 }}><H2>From your call notes</H2><Card style={{ padding: 12, paddingHorizontal: 14, gap: 8 }}>{pts.map((x, i) => <View key={i} style={{ flexDirection: 'row', gap: 10 }}><View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: th.ink, marginTop: 8 }} /><T size={14} style={{ flex: 1, lineHeight: 20 }}>{x}</T></View>)}</Card></View>}
    <Field area height={200} label="Starter note (edit before sending)" value={note} onChange={setNote} />
  </FormScreen>;
}
