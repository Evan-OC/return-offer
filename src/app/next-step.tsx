import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useData } from '@/lib/store';
import { Firm, NextKind, setStage, t12, t24 } from '@/lib/domain';
import { askPermission } from '@/lib/notify';
import { Button, DateField, Field, FormScreen, Label, Mark, Pills, T, toast } from '@/components/ui';

export default function NextStep() {
  const { id } = useLocalSearchParams<{ id: string }>(); const { data: d, put } = useData();
  const f = d.firms.find((x) => x.id === id);
  const [label, setLabel] = useState(f?.nextLabel || ''); const [kind, setKind] = useState<NextKind>(f?.nextKind || 'interview');
  const [date, setDate] = useState(f?.nextDate || ''); const [time, setTime] = useState(t24(f?.nextTime));
  if (!f) return null;
  async function save() {
    if (!f) return;
    if (!date && kind !== 'task') return toast('Add a date.');
    const l = label.trim() || ({ interview: 'Interview', deadline: 'Deadline', opening: 'Applications open', task: 'To-do', '': 'Next step' } as const)[kind];
    let nf: Firm = { ...f, nextLabel: l, nextKind: kind, nextDate: date, nextTime: t12(time) };
    if (kind === 'interview' && (f.stage || 0) < 3 && /interview|round/i.test(l)) nf = setStage(nf, 3);
    put('firms', nf); router.back(); toast('Saved'); await askPermission();
  }
  return <FormScreen title="Next step" footer={<Button title="Save" onPress={save} />}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Mark name={f.name} /><T w="semibold">{f.name}</T></View>
    <Field label="What’s next" value={label} onChange={setLabel} placeholder="e.g. First-round interview" />
    <View style={{ gap: 6 }}><Label>Type</Label><Pills options={[['interview', 'Interview'], ['deadline', 'Deadline'], ['opening', 'Applications open'], ['task', 'To-do']]} selected={[kind]} onToggle={(v) => setKind(v as NextKind)} /></View>
    <DateField label="Date" value={date} onChange={setDate} />
    <DateField label="Time (optional)" value={time} onChange={setTime} mode="time" />
    {(f.nextLabel || f.nextDate) ? <Button kind="text" danger title="Remove next step" onPress={() => { put('firms', { ...f, nextLabel: '', nextDate: '', nextTime: '', nextKind: '' }); router.back(); }} /> : null}
  </FormScreen>;
}
