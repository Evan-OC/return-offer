import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useData } from '@/lib/store';
import { addDays, first, fmt, today } from '@/lib/domain';
import { askPermission } from '@/lib/notify';
import { Avatar, Button, DateField, Field, FormScreen, Label, Pills, T, toast } from '@/components/ui';

export default function FollowUpEdit() {
  const { id } = useLocalSearchParams<{ id: string }>(); const { data: d, put } = useData();
  const c = d.contacts.find((x) => x.id === id);
  const [text, setText] = useState(c?.followText || `Follow up with ${first(c?.name)}`); const [date, setDate] = useState(c?.followDate || addDays(today(), 7));
  if (!c) return null;
  return <FormScreen title="Follow-up" footer={<Button title="Save" onPress={async () => { put('contacts', { ...c, followText: text.trim() || `Follow up with ${first(c.name)}`, followDate: date, followKind: c.followKind === 'thanks' ? 'thanks' : 'check' }); router.back(); toast(`Reminder set for ${fmt(date)}`); await askPermission(); }} />}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Avatar name={c.name} /><T w="semibold">{c.name}</T></View>
    <Field label="Reminder" value={text} onChange={setText} />
    <View style={{ gap: 6 }}><Label>When</Label><Pills options={[['1', 'Tomorrow'], ['3', 'In 3 days'], ['14', 'In 2 weeks'], ['42', 'In 6 weeks']]} selected={[]} onToggle={(v) => setDate(addDays(today(), +v))} /></View>
    <DateField label="Date" value={date} onChange={setDate} />
    {c.followDate ? <Button kind="text" danger title="Clear reminder" onPress={() => { put('contacts', { ...c, followDate: '', followText: '', followKind: '' }); router.back(); }} /> : null}
  </FormScreen>;
}
