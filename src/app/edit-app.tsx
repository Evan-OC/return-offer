import { useState } from 'react';
import { Linking, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useData } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { APP_STATUSES, AppStatus, Application, setStage, uid } from '@/lib/domain';
import { Button, Field, FormScreen, Label, Mark, Pills, T, toast } from '@/components/ui';

const RANK: Partial<Record<AppStatus, number>> = { Applied: 1, HireVue: 2, Interviewing: 3, Superday: 4, Offer: 5, Accepted: 5 };
export default function EditApp() {
  const th = useTheme(); const p = useLocalSearchParams<{ id: string; app?: string }>(); const { data: d, put } = useData();
  const f = d.firms.find((x) => x.id === p.id); const a = f?.apps?.find((x) => x.id === p.app);
  const [title, setTitle] = useState(a?.title || ''); const [detail, setDetail] = useState(a?.detail || '');
  const [status, setStatus] = useState<AppStatus>(a?.status || 'Watching'); const [link, setLink] = useState(a?.link || ''); const [confirm, setConfirm] = useState(false);
  if (!f) return null;
  function save() {
    if (!f) return;
    const next: Application = { ...(a || { id: uid(), created: Date.now() }), title: title.trim() || 'Application', detail: detail.trim(), status, link: /^https?:\/\//.test(link.trim()) ? link.trim() : '' };
    const apps = a ? (f.apps || []).map((x) => (x.id === a.id ? next : x)) : [...(f.apps || []), next];
    const r = RANK[status]; put('firms', r && r > (f.stage || 0) ? { ...setStage(f, r), apps } : { ...f, apps });
    router.back(); toast('Saved');
  }
  return <FormScreen title={a ? 'Application' : 'Add application'} footer={<Button title="Save" onPress={save} />}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Mark name={f.name} /><T w="semibold">{f.name}</T></View>
    <Field label="Role" value={title} onChange={setTitle} placeholder="e.g. Markets Summer Analyst" />
    <Field label="Details" value={detail} onChange={setDetail} placeholder="e.g. New York · applied Dec 10" />
    <View style={{ gap: 6 }}><Label>Status</Label><Pills options={APP_STATUSES.map((s): [AppStatus, string] => [s, s])} selected={[status]} onToggle={setStatus} /></View>
    <Field label="Job link" value={link} onChange={setLink} keyboard="url" autoCap="none" placeholder="https://" />
    {/^https:\/\//.test(link) && <Button kind="text" title="Open job posting" onPress={() => Linking.openURL(link)} />}
    {a && (confirm ? <View style={{ gap: 8 }}><T size={14} color={th.soft} style={{ textAlign: 'center' }}>This removes the application from {f.name}.</T>
      <Button danger title="Yes, delete application" onPress={() => { put('firms', { ...f, apps: (f.apps || []).filter((x) => x.id !== a.id) }); router.back(); toast('Application deleted'); }} />
      <Button kind="ghost" title="Keep it" onPress={() => setConfirm(false)} /></View>
      : <Button kind="text" danger title="Delete application" onPress={() => setConfirm(true)} />)}
  </FormScreen>;
}
