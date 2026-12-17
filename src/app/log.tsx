import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useData } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { Collection, Contact, Firm, LOG_TYPES, Log, LogType, addDays, defCycle, first, firmById, fmt, logsOfContact, matchFirm, nk, today, uid } from '@/lib/domain';
import { askPermission } from '@/lib/notify';
import { Avatar, Button, Card, DateField, Field, FormScreen, H2, Icon, Label, P, Row, RowText, Seg, T, toast } from '@/components/ui';

export default function LogCall() {
  const th = useTheme(); const p = useLocalSearchParams<{ contact?: string; firm?: string }>();
  const { data: d, settings, putMany, saveSettings } = useData();
  const pre = p.contact ? d.contacts.find((c) => c.id === p.contact) : undefined;
  const [contactId, setContactId] = useState(pre?.id || '');
  const [picking, setPicking] = useState(!pre); const [isNew, setIsNew] = useState(!pre && !d.contacts.length);
  const [type, setType] = useState<LogType>('Call'); const [date, setDate] = useState(today());
  const [talked, setTalked] = useState(''); const [suggested, setSuggested] = useState(''); const [connect, setConnect] = useState('');
  const [newName, setNewName] = useState(''); const [newFirm, setNewFirm] = useState(p.firm || d.firms[0]?.id || '_new'); const [newFirmName, setNewFirmName] = useState('');
  const c = contactId ? d.contacts.find((x) => x.id === contactId) : undefined;
  const nm = first(c ? c.name : newName) || 'them';
  const rows: [string, string][] = [];
  if (settings.rem.thanks && type !== 'Email') rows.push(['Thank-you note', date === today() ? 'Tomorrow 9am' : fmt(addDays(date, 1))]);
  const cn = connect.split(',')[0].trim(); if (cn) rows.push([`Reach out to ${first(cn)}`, 'In 3 days']);
  rows.push([`Check in with ${nm}`, fmt(addDays(date, 42))]);

  async function save() {
    const items: { col: Collection; obj: { id: string } }[] = [];
    let ct: Contact | undefined = c && !picking ? { ...c } : undefined;
    if (!ct) {
      if (!isNew) return toast('Pick who you talked to, or tap Someone new.');
      const name = newName.trim(); if (!name) return toast('Add their name.');
      let fid = newFirm;
      if (fid === '_new' || !firmById(d, fid)) {
        const fname = newFirmName.trim(); if (!fname) return toast('Add the firm name.');
        const ex = matchFirm(d, fname);
        if (ex) fid = ex.f.id; else { const f: Firm = { id: uid(), name: fname, cycle: defCycle(d), stage: 0, created: Date.now(), hist: [], apps: [] }; items.push({ col: 'firms', obj: f }); fid = f.id; }
      }
      ct = { id: uid(), name, firmId: fid, created: Date.now() };
    }
    const fn = first(ct.name);
    const log: Log = { id: uid(), contactId: ct.id, firmId: ct.firmId, type, date, talked: talked.trim(), suggested: suggested.trim(), connect: connect.trim() };
    if (settings.rem.thanks && type !== 'Email') { const td = addDays(date, 1); Object.assign(ct, { followDate: td < today() ? today() : td, followText: `Send ${fn} a thank-you`, followKind: 'thanks', checkDate: addDays(date, 42) }); }
    else Object.assign(ct, { followDate: addDays(date, 42), followText: `Check in with ${fn}`, followKind: 'check', checkDate: '' });
    items.push({ col: 'contacts', obj: ct }, { col: 'logs', obj: log });
    const parts = log.connect!.split(','); const cname = parts[0].trim();
    if (cname && !d.contacts.some((x) => x.firmId === ct!.firmId && nk(x.name) === nk(cname)))
      items.push({ col: 'contacts', obj: { id: uid(), name: cname, role: parts.slice(1).join(',').trim(), firmId: ct.firmId, howMet: `Intro from ${fn}`, followDate: addDays(today(), 3), followText: `Reach out to ${first(cname)}`, followKind: 'reach', created: Date.now() } as Contact });
    putMany(items);
    if (!settings.onboarded) saveSettings({ onboarded: true });
    if (!settings.remSet) { saveSettings({ remSet: true }); await askPermission(); }
    router.back(); toast('Logged');
  }

  const recent = [...d.contacts].map((x) => ({ x, l: logsOfContact(d, x)[0]?.date || '' })).sort((a, b) => b.l.localeCompare(a.l) || a.x.name.localeCompare(b.x.name)).slice(0, 12);
  const firms = [...d.firms].sort((a, b) => a.name.localeCompare(b.name));
  return <FormScreen title="Log a call" footer={<Button title="Save" onPress={save} />}>
    {!picking && c ? <Card style={{ padding: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Avatar name={c.name} /><RowText title={c.name} sub={firmById(d, c.firmId)?.name} />
      <Pressable accessibilityRole="button" onPress={() => { setPicking(true); setIsNew(false); }} style={{ minHeight: 44, justifyContent: 'center' }}><T w="semibold" size={13}>Change</T></Pressable></Card>
      : !isNew && d.contacts.length ? <View style={{ gap: 8 }}><Label>Who did you talk to?</Label><Card>
        {recent.map(({ x }, i) => <Row key={x.id} first={i === 0} tight onPress={() => { setContactId(x.id); setPicking(false); }}><Avatar name={x.name} /><RowText title={x.name} sub={`${firmById(d, x.firmId)?.name || ''}${x.role ? ` · ${x.role}` : ''}`} /></Row>)}
        <Row onPress={() => { setIsNew(true); setContactId(''); }}><View style={{ width: 36, alignItems: 'center' }}><Icon d={P.plus} size={18} w={2.2} color={th.gt} /></View><T w="semibold" color={th.gt}>Someone new</T></Row></Card></View>
      : <Card style={{ padding: 14, gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><T w="semibold">Someone new</T>{d.contacts.length > 0 && <Pressable onPress={() => setIsNew(false)} style={{ minHeight: 36, justifyContent: 'center' }}><T w="semibold" size={13}>Pick existing</T></Pressable>}</View>
        <Field label="Name" value={newName} onChange={setNewName} placeholder="e.g. Maya Chen" autoCap="words" />
        <View style={{ gap: 6 }}><Label>Firm</Label><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {[...firms.map((f): [string, string] => [f.id, f.name]), ['_new', '+ New firm'] as [string, string]].map(([v, l]) => { const on = newFirm === v; return <Pressable key={v} onPress={() => setNewFirm(v)} style={{ minHeight: 36, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: on ? '#14452F' : th.edge, backgroundColor: on ? '#14452F' : th.card, justifyContent: 'center' }}><T w={on ? 'semibold' : 'medium'} size={14} color={on ? '#fff' : th.soft}>{l}</T></Pressable>; })}</View></View>
        {newFirm === '_new' && <Field label="Firm name" value={newFirmName} onChange={setNewFirmName} placeholder="e.g. Goldman Sachs" autoCap="words" />}
      </Card>}
    <DateField label="When" value={date} onChange={setDate} />
    <Seg small options={LOG_TYPES.map((x): [LogType, string] => [x, x])} value={type} onChange={setType} />
    <Field area label="What you talked about" value={talked} onChange={setTalked} placeholder="What they cover, their path, advice" />
    <Field area label="What they suggested" value={suggested} onChange={setSuggested} placeholder="Read a note, apply early, reach out to someone" />
    <Field label="Who they’ll connect you with" value={connect} onChange={setConnect} placeholder="Name, role" autoCap="words" />
    <Card style={{ padding: 12, paddingHorizontal: 14, gap: 10 }}><H2>Reminders we’ll set</H2>
      {rows.map(([a, b]) => <View key={a} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Icon d={P.okc} size={18} color={th.gt} /><T size={14} style={{ flex: 1 }}>{a}</T><T size={13} color={th.mute}>{b}</T></View>)}</Card>
  </FormScreen>;
}
