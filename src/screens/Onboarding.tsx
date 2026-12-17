import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useData } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { ROLES, cycleOptions, thisYear } from '@/lib/domain';
import { sampleItems } from '@/lib/sample';
import { Button, Card, Field, FormScreen, H1, Icon, Label, Logo, P, Pills, Screen, Seg, Sub, T, toast } from '@/components/ui';

export default function Onboarding() {
  const th = useTheme(); const { data: d, settings: s, saveSettings, putMany } = useData();
  const [step, setStep] = useState<'welcome' | 'setup' | 'start'>('welcome');
  const [f, setF] = useState({ name: s.name, school: s.school, grad: String(s.grad || thisYear() + 2), roles: s.roles, cycle: s.cycle || cycleOptions()[0] });
  const finish = (to?: '/import' | '/add-firm' | '/log') => { saveSettings({ onboarded: true }); if (to) setTimeout(() => router.push(to), 50); };

  if (step === 'welcome') return <Screen top={96} gap={28} bottom={40}>
    <Logo />
    <View style={{ gap: 10 }}><T w="semibold" size={14}>Return Offer</T><H1 size={35}>Stay on top of every firm, contact and follow-up.</H1></View>
    <View style={{ gap: 18 }}>{[['Every firm in one place', 'Contacts, applications and notes together.'], ['Never miss a follow-up', 'Thank-yous and check-ins remind you on time.'], ['See where you stand', 'From first call to offer, at a glance.']].map(([a, b]) =>
      <View key={a} style={{ flexDirection: 'row', gap: 12 }}><View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: th.seg, alignItems: 'center', justifyContent: 'center' }}><Icon d={P.check} size={16} w={2.6} /></View><View style={{ flex: 1 }}><T w="semibold" size={16}>{a}</T><T size={14} color={th.mute} style={{ marginTop: 2 }}>{b}</T></View></View>)}</View>
    <View style={{ gap: 10, marginTop: 20 }}><Button title="Get started" onPress={() => setStep('setup')} /><Button kind="ghost" title="I’ll look around first" onPress={() => finish()} /></View>
  </Screen>;

  if (step === 'setup') return <FormScreen left="Back" onLeft={() => setStep('welcome')} title="Step 1 of 2" footer={<Button title="Continue" onPress={() => { saveSettings({ name: f.name.trim(), school: f.school.trim(), grad: f.grad, roles: f.roles, cycle: f.cycle }); setStep('start'); }} />}>
    <View style={{ gap: 6 }}><H1 size={27}>What are you going for?</H1><Sub>This sets up your cycles and reminders. You can change it anytime.</Sub></View>
    <Field label="Name" value={f.name} onChange={(v) => setF({ ...f, name: v })} placeholder="Your name" autoCap="words" />
    <Field label="University" value={f.school} onChange={(v) => setF({ ...f, school: v })} placeholder="e.g. University of Tennessee" autoCap="words" />
    <View style={{ gap: 6 }}><Label>Graduation year</Label><Seg small options={[0, 1, 2, 3, 4].map((n): [string, string] => [String(thisYear() + n), String(thisYear() + n)])} value={f.grad} onChange={(v) => setF({ ...f, grad: v })} /></View>
    <View style={{ gap: 6 }}><Label>What roles? Pick any</Label><Pills options={ROLES.map((r): [string, string] => [r, r])} selected={f.roles} onToggle={(r) => setF({ ...f, roles: f.roles.includes(r) ? f.roles.filter((x) => x !== r) : [...f.roles, r] })} /></View>
    <View style={{ gap: 6 }}><Label>Which internship are you recruiting for now?</Label><Seg options={cycleOptions().map((c): [string, string] => [c, `Summer ${c}`])} value={f.cycle} onChange={(v) => setF({ ...f, cycle: v })} /></View>
  </FormScreen>;

  const opt = (icon: string, title: string, desc: string, onPress: () => void, chip?: string) => <Card key={title} onPress={onPress} style={{ padding: 18, paddingHorizontal: 16, flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}>
    <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: th.seg, alignItems: 'center', justifyContent: 'center' }}><Icon d={icon} /></View>
    <View style={{ flex: 1, gap: 4 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}><T w="bold" size={17}>{title}</T>{chip && <View style={{ backgroundColor: th.chipBg, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 }}><T w="bold" size={11} color={th.chipInk}>{chip}</T></View>}</View><T size={14} color={th.mute} style={{ lineHeight: 20 }}>{desc}</T></View>
    <Icon d={P.chev} size={18} color={th.mute} /></Card>;
  return <Screen gap={16} bottom={40}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', minHeight: 44, alignItems: 'center' }}><Pressable onPress={() => setStep('setup')}><T w="medium">Back</T></Pressable><T w="semibold" size={13} color={th.mute}>Step 2 of 2</T><View style={{ width: 40 }} /></View>
    <View style={{ gap: 6, marginBottom: 8 }}><H1 size={27}>How do you want to start?</H1><Sub>Most people bring in the tracker they already have.</Sub></View>
    {opt(P.upload, 'Import my spreadsheet', 'Bring in your Excel or Google Sheets tracker in about a minute.', () => finish('/import'), 'Fastest')}
    {opt(P.building, 'Add my first firm', 'Start fresh with one firm you are talking to right now.', () => finish('/add-firm'))}
    {opt(P.phone, 'Log a recent call', 'Had a networking call this week? Start there.', () => finish('/log'))}
    {opt(P.cards, 'Try it with sample data', 'Look around with made-up firms and contacts first. You can delete them later.', () => { putMany(sampleItems(d)); finish(); toast('Sample data added'); })}
    <Button kind="text" title="Skip for now" onPress={() => finish()} />
  </Screen>;
}
