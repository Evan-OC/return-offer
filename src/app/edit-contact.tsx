import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useData } from '@/lib/store';
import { BRAND, useTheme } from '@/lib/theme';
import { Contact, uid } from '@/lib/domain';
import { Button, Field, FormScreen, Label, T, toast } from '@/components/ui';

export default function EditContact() {
  const th = useTheme(); const p = useLocalSearchParams<{ id?: string; firm?: string }>();
  const { data: d, put, del } = useData();
  const c = p.id ? d.contacts.find((x) => x.id === p.id) : undefined;
  const [f, setF] = useState({ name: c?.name || '', firmId: c?.firmId || p.firm || d.firms[0]?.id || '', role: c?.role || '', howMet: c?.howMet || '', tags: c?.tags || '', email: c?.email || '', phone: c?.phone || '', linkedin: c?.linkedin || '', notes: c?.notes || '' });
  const [confirm, setConfirm] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  function save() {
    if (!f.name.trim()) return toast('Add their name.');
    if (!d.firms.some((x) => x.id === f.firmId)) return toast('Add a firm first.');
    const next: Contact = { ...(c || { id: uid(), created: Date.now() }), ...Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim()])) } as Contact;
    put('contacts', next);
    if (c) router.back(); else router.replace({ pathname: '/contact/[id]', params: { id: next.id } });
    toast('Saved');
  }
  return <FormScreen title={c ? 'Edit contact' : 'Add contact'} footer={<Button title="Save" onPress={save} />}>
    <Field label="Name" value={f.name} onChange={set('name')} placeholder="e.g. Maya Chen" autoCap="words" />
    <View style={{ gap: 6 }}><Label>Firm</Label><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{[...d.firms].sort((a, b) => a.name.localeCompare(b.name)).map((x) => { const on = f.firmId === x.id; return <Pressable key={x.id} onPress={() => set('firmId')(x.id)} style={{ minHeight: 36, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: on ? BRAND : th.edge, backgroundColor: on ? BRAND : th.card, justifyContent: 'center' }}><T w={on ? 'semibold' : 'medium'} size={14} color={on ? '#fff' : th.soft}>{x.name}</T></Pressable>; })}</View></View>
    <Field label="Role" value={f.role} onChange={set('role')} placeholder="e.g. VP, Equity Research" />
    <Field label="How you met" value={f.howMet} onChange={set('howMet')} placeholder="e.g. Cold email after info session" />
    <Field label="Tags, separated by commas" value={f.tags} onChange={set('tags')} placeholder="e.g. UT alum, Warm" />
    <Field label="Email" value={f.email} onChange={set('email')} keyboard="email-address" autoCap="none" placeholder="name@firm.com" />
    <Field label="Phone" value={f.phone} onChange={set('phone')} keyboard="phone-pad" />
    <Field label="LinkedIn profile link" value={f.linkedin} onChange={set('linkedin')} keyboard="url" autoCap="none" placeholder="https://www.linkedin.com/in/…" />
    <Field area height={120} label="Notes, one per line" value={f.notes} onChange={set('notes')} placeholder={'Covers semis\nPrefers short emails'} />
    {c && (confirm ? <View style={{ gap: 8 }}><T size={14} color={th.soft} style={{ textAlign: 'center' }}>This deletes {c.name} and their call notes.</T>
      <Button danger title="Yes, delete contact" onPress={() => { for (const l of d.logs.filter((x) => x.contactId === c.id)) del('logs', l.id); del('contacts', c.id); router.dismissAll(); toast(`${c.name} deleted`); }} />
      <Button kind="ghost" title="Keep them" onPress={() => setConfirm(false)} /></View>
      : <Button kind="text" danger title="Delete contact" onPress={() => setConfirm(true)} />)}
  </FormScreen>;
}
