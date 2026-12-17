import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useData } from '@/lib/store';
import { BRAND } from '@/lib/theme';
import { ROLES, cycleOptions, initials, thisYear } from '@/lib/domain';
import { Button, Field, FormScreen, Label, Pills, Seg, T, toast } from '@/components/ui';

export default function EditProfile() {
  const { settings: s, saveSettings } = useData();
  const [f, setF] = useState({ name: s.name, school: s.school, major: s.major, grad: String(s.grad || thisYear() + 2), roles: s.roles, locations: s.locations, cycle: s.cycle || cycleOptions()[0] });
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  return <FormScreen title="Edit profile" footer={<Button title="Save" onPress={() => { saveSettings({ ...f, name: f.name.trim(), school: f.school.trim(), major: f.major.trim(), locations: f.locations.trim() }); router.back(); toast('Saved'); }} />}>
    <View style={{ alignItems: 'center' }}><View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: BRAND, alignItems: 'center', justifyContent: 'center' }}><T w="semibold" size={24} color="#fff">{f.name ? initials(f.name) : '?'}</T></View></View>
    <Field label="Name" value={f.name} onChange={set('name')} autoCap="words" />
    <Field label="University" value={f.school} onChange={set('school')} placeholder="e.g. University of Tennessee" autoCap="words" />
    <Field label="Major" value={f.major} onChange={set('major')} placeholder="e.g. Finance" autoCap="words" />
    <View style={{ gap: 6 }}><Label>Graduation year</Label><Seg small options={[0, 1, 2, 3, 4].map((n): [string, string] => [String(thisYear() + n), String(thisYear() + n)])} value={f.grad} onChange={set('grad')} /></View>
    <View style={{ gap: 6 }}><Label>Target roles</Label><Pills options={ROLES.map((r): [string, string] => [r, r])} selected={f.roles} onToggle={(r) => setF({ ...f, roles: f.roles.includes(r) ? f.roles.filter((x) => x !== r) : [...f.roles, r] })} /></View>
    <Field label="Locations" value={f.locations} onChange={set('locations')} placeholder="e.g. New York, Boston, CT" />
    <View style={{ gap: 6 }}><Label>Current cycle</Label><Seg options={cycleOptions().map((c): [string, string] => [c, `Summer ${c}`])} value={f.cycle} onChange={set('cycle')} /></View>
  </FormScreen>;
}
