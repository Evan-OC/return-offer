import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useData } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { Collection, Contact, Firm, STAGE_LONG, cycleOptions, defCycle, matchFirm, setStage, stageToApp, uid } from '@/lib/domain';
import { Button, Card, Field, FormScreen, Label, Mark, Pills, Seg, T, toast } from '@/components/ui';

export default function AddFirm() {
  const th = useTheme(); const { id } = useLocalSearchParams<{ id?: string }>();
  const { data: d, put, putMany, del, settings, saveSettings } = useData();
  const ex = id ? d.firms.find((f) => f.id === id) : undefined;
  const [name, setName] = useState(ex?.name || ''); const [cycle, setCycle] = useState(String(ex?.cycle || defCycle(d)));
  const [group, setGroup] = useState(ex?.group || ''); const [stage, setStageV] = useState(String(ex?.stage || 0));
  const [cname, setCname] = useState(''); const [crole, setCrole] = useState(''); const [confirm, setConfirm] = useState(false);
  const nm = name.trim(); const dup = !ex && nm ? matchFirm(d, nm) : null;
  const cyc = [...new Set([...cycleOptions(), cycle])].sort();

  function save() {
    if (!nm) return toast('Add the firm name.');
    if (ex) { put('firms', { ...setStage(ex, +stage), name: nm, cycle, group: group.trim() }); router.back(); return toast('Saved'); }
    if (dup?.how === 'exact') return toast(`You already have ${dup.f.name}.`);
    const st = +stage; const f: Firm = { id: uid(), name: nm, cycle, group: group.trim(), stage: st, created: Date.now(), hist: st ? [{ stage: st, date: new Date().toISOString().slice(0, 10) }] : [], apps: [] };
    if (st >= 1) f.apps!.push({ id: uid(), title: f.group ? `${f.group} Summer Analyst` : 'Summer Analyst', detail: '', status: stageToApp(st), created: Date.now() });
    const items: { col: Collection; obj: { id: string } }[] = [{ col: 'firms', obj: f }];
    if (cname.trim()) items.push({ col: 'contacts', obj: { id: uid(), name: cname.trim(), firmId: f.id, howMet: crole.trim(), created: Date.now() } as Contact });
    putMany(items); if (!settings.onboarded) saveSettings({ onboarded: true });
    router.replace({ pathname: '/firm/[id]', params: { id: f.id } }); toast(`${nm} added`);
  }
  return <FormScreen title={ex ? 'Edit firm' : 'Add firm'} footer={<Button title={ex ? 'Save' : 'Add firm'} onPress={save} />}>
    <View style={{ gap: 6 }}>
      <Field label="Firm" value={name} onChange={setName} placeholder="e.g. Goldman Sachs" autoCap="words" />
      {!!nm && <Card style={{ padding: 10, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}><Mark name={nm} size={40} />
        <View style={{ flex: 1 }}><T w="semibold">{nm}</T><T size={12} color={th.mute}>{dup ? `Looks like ${dup.f.name}, already in your tracker` : 'Tile stands in for the logo'}</T></View>
        {dup && <Button kind="text" title="Open" onPress={() => router.replace({ pathname: '/firm/[id]', params: { id: dup.f.id } })} />}</Card>}
    </View>
    <View style={{ gap: 6 }}><Label>Recruiting for</Label><Seg options={cyc.map((c): [string, string] => [c, `Summer ${c}`])} value={cycle} onChange={setCycle} /></View>
    <Field label="Group or role" value={group} onChange={setGroup} placeholder="e.g. Global Markets" autoCap="words" />
    <View style={{ gap: 6 }}><Label>Where you are</Label><Pills options={STAGE_LONG.map((s, i): [string, string] => [String(i), s])} selected={[stage]} onToggle={setStageV} /></View>
    {ex ? <>
      <Button kind="ghost" title={ex.closed ? 'Reopen this firm' : 'Close out this firm'} onPress={() => { put('firms', { ...ex, closed: !ex.closed }); router.back(); toast(ex.closed ? 'Reopened' : 'Closed. It’s hidden from Today.'); }} />
      <T size={13} color={th.mute} style={{ marginTop: -8 }}>{ex.closed ? 'It comes back on Today and Progress.' : 'Closing hides it from Today and Progress, like a rejection or a firm you stopped pursuing. You can reopen it.'}</T>
      {confirm ? <View style={{ gap: 8 }}><T size={14} color={th.soft} style={{ textAlign: 'center' }}>This deletes the firm and its applications. Contacts and call notes stay.</T>
        <Button danger title="Yes, delete firm" onPress={() => { del('firms', ex.id); router.dismissAll(); toast(`${ex.name} deleted`); }} /><Button kind="ghost" title="Keep it" onPress={() => setConfirm(false)} /></View>
        : <Button kind="text" danger title="Delete firm" onPress={() => setConfirm(true)} />}
    </> : <Card style={{ padding: 14, gap: 12 }}><View><T w="semibold">First contact</T><T size={13} color={th.mute}>Optional. You can add more later.</T></View>
      <Field label="Name" value={cname} onChange={setCname} placeholder="e.g. Alex Morgan" autoCap="words" />
      <Field label="How you know them" value={crole} onChange={setCrole} placeholder="UT alum, referral, info session…" /></Card>}
  </FormScreen>;
}
