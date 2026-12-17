import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { router } from 'expo-router';
import { useData } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { CLOSED_C, Collection, Contact, Firm, GREEN, GREY, AMBER, Log, STAGE_LONG, cycleOptions, defCycle, firmById, first, matchFirm, nk, setStage, stageToApp, today, uid, nowMs } from '@/lib/domain';
import { AppRow, FIELDS, Kind, PersonRow, STATUS_CHOICES, Sheet, dataRows, findHeader, guessKind, guessMap, guessStage, readWorkbook, rowsOf, setColumn } from '@/lib/importer';
import { Avatar, Badge, Button, Card, FormScreen, H1, H2, Icon, Label, P, Row, Seg, Sub, T, toast } from '@/components/ui';

type Pick = { key: string; label: string; n: number; how: string };
export default function Import() {
  const th = useTheme(); const { data: d, putMany, settings, saveSettings } = useData();
  const [step, setStep] = useState(1);
  const [file, setFile] = useState<{ name: string; sheets: Sheet[] } | null>(null);
  const [sheet, setSheet] = useState(0); const [kind, setKind] = useState<Kind>('apps');
  const [hdr, setHdr] = useState(0); const [map, setMap] = useState<string[]>([]);
  const [stmap, setStmap] = useState<Record<string, string>>({}); const [fmap, setFmap] = useState<Record<string, string>>({});
  const [cycle, setCycle] = useState(defCycle(d)); const [chooser, setChooser] = useState<{ title: string; options: [string, string][]; onPick: (v: string) => void } | null>(null);

  const s = file?.sheets[sheet];
  const reset = (sh: Sheet, k: Kind, h?: number) => { const hh = h ?? findHeader(sh.rows, k); setHdr(hh); setMap(guessMap((sh.rows[hh] || []).map(String), k)); setStmap({}); setFmap({}); };
  async function pick() {
    const r = await DocumentPicker.getDocumentAsync({ type: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel', 'text/csv', 'text/comma-separated-values', 'public.comma-separated-values-text'], copyToCacheDirectory: true });
    if (r.canceled || !r.assets?.[0]) return;
    try {
      const sheets = readWorkbook(await new File(r.assets[0].uri).arrayBuffer());
      const best = sheets.reduce((b, x, i) => (x.rows.length > sheets[b].rows.length ? i : b), 0);
      const k = guessKind(sheets[best]); setFile({ name: r.assets[0].name, sheets }); setSheet(best); setKind(k); reset(sheets[best], k);
    } catch { toast('Could not read that file. Try saving it as .xlsx or .csv.'); }
  }
  const header = s ? (s.rows[hdr] || []).map((x) => String(x).trim()) : [];
  const rows = useMemo(() => (s ? dataRows(s.rows, hdr) : []), [s, hdr]);
  const statuses = useMemo(() => { const si = map.indexOf('stage'); return kind === 'apps' && si >= 0 ? [...new Set(rows.map((r) => String(r[si] || '').trim()).filter(Boolean))].slice(0, 12) : []; }, [rows, map, kind]);
  const stOf = (v: string) => stmap[v] ?? guessStage(v);
  const parsed = useMemo(() => rowsOf(rows, map, kind, Object.fromEntries(statuses.map((v) => [v, stOf(v)]))), [rows, map, kind, statuses, stmap]); // eslint-disable-line react-hooks/exhaustive-deps
  const good = parsed.filter((r) => (kind === 'people' ? (r as PersonRow).name : r.firm));
  const picks: Pick[] = useMemo(() => { const out = new Map<string, Pick>(); for (const r of good) { const k = nk(r.firm); if (!out.has(k)) { const m = k ? matchFirm(d, r.firm) : null; out.set(k, { key: k, label: r.firm || '(No company listed)', n: 0, how: m?.how || '' }); } out.get(k)!.n++; } return [...out.values()]; }, [good, d]);
  const target = (k: string) => fmap[k] ?? (k ? matchFirm(d, picks.find((p) => p.key === k)?.label || '')?.f.id ?? '_new' : '_skip');
  const use = good.filter((r) => target(nk(r.firm)) !== '_skip');
  const newF = picks.filter((p) => target(p.key) === '_new').length, oldF = new Set(picks.map((p) => target(p.key)).filter((v) => firmById(d, v))).size;

  function doImport() {
    const items: { col: Collection; obj: { id: string } }[] = []; const made = new Map<string, Firm>(); const firms = new Map<string, Firm>();
    const firmFor = (r: { firm: string; cycle?: string }) => { const k = nk(r.firm), v = target(k); if (v === '_skip') return null;
      const ex = firmById(d, v); if (ex) { if (!firms.has(ex.id)) firms.set(ex.id, { ...ex, apps: [...(ex.apps || [])] }); return firms.get(ex.id)!; }
      if (!made.has(k)) { const f: Firm = { id: uid(), name: r.firm, cycle: r.cycle || cycle, stage: 0, created: nowMs(), hist: [], apps: [] }; made.set(k, f); firms.set(f.id, f); } return made.get(k)!; };
    let added = 0, upd = 0;
    if (kind === 'people') {
      for (const r of use as PersonRow[]) { const f = firmFor(r); if (!f) continue;
        const ex = d.contacts.find((x) => x.firmId === f.id && nk(x.name) === nk(r.name)); const c: Contact = ex ? { ...ex } : { id: uid(), name: r.name, firmId: f.id, created: nowMs() };
        for (const k of ['role', 'email', 'phone', 'howMet'] as const) if (r[k] && !c[k]) c[k] = r[k];
        if (r.linkedin && !c.linkedin) c.linkedin = /^https?:\/\//.test(r.linkedin) ? r.linkedin.replace(/^http:/, 'https:') : /linkedin\.com/i.test(r.linkedin) ? `https://${r.linkedin.replace(/^\/+/, '')}` : '';
        if (r.tags) c.tags = [...new Set([...String(c.tags || '').split(','), ...r.tags.split(/[,;]/)].map((x) => x.trim()).filter(Boolean))].join(', ');
        if (r.notes && !String(c.notes || '').includes(r.notes)) c.notes = [c.notes, r.notes].filter(Boolean).join('\n');
        if (r.follow && !c.followDate) Object.assign(c, { followDate: r.follow, followText: `Follow up with ${first(c.name)}`, followKind: 'check' });
        items.push({ col: 'contacts', obj: c }); if (ex) upd++; else added++;
        if (r.last && !d.logs.some((l) => l.contactId === c.id && l.date === r.last)) items.push({ col: 'logs', obj: { id: uid(), contactId: c.id, firmId: f.id, type: 'Talked', date: r.last, talked: 'Last contact, from your spreadsheet.' } as Log });
      }
      for (const f of made.values()) items.unshift({ col: 'firms', obj: f });
      putMany(items); if (!settings.onboarded) saveSettings({ onboarded: true });
      router.back(); toast(`${added} contact${added === 1 ? '' : 's'} added${upd ? `, ${upd} updated` : ''}${made.size ? ` · ${made.size} new firm${made.size === 1 ? '' : 's'}` : ''}`); return;
    }
    let n = 0; const mx = new Map<string, number>(); const allClosed = new Map<string, boolean>();
    for (const r of use as AppRow[]) { const f = firmFor(r); if (!f) continue; n++;
      f.apps!.push({ id: uid(), title: r.role || 'Application', detail: [r.location, r.notes].filter(Boolean).join(' · '), status: r.closed ? 'Closed' : stageToApp(r.stage), link: /^https?:\/\//.test(r.link) ? r.link : '', created: nowMs() });
      if (!r.closed) mx.set(f.id, Math.max(mx.get(f.id) ?? f.stage ?? 0, r.stage));
      allClosed.set(f.id, (allClosed.get(f.id) ?? true) && r.closed);
      if (r.deadline && r.deadline >= today() && !f.nextDate) Object.assign(f, { nextDate: r.deadline, nextLabel: 'Application deadline', nextKind: 'deadline' });
      if (r.contact && !d.contacts.some((c) => c.firmId === f.id && nk(c.name) === nk(r.contact))) items.push({ col: 'contacts', obj: { id: uid(), name: r.contact, firmId: f.id, created: nowMs() } as Contact });
    }
    for (const f of firms.values()) { let nf = setStage(f, mx.get(f.id) ?? f.stage ?? 0); if (made.has(nk(f.name)) && allClosed.get(f.id)) nf = { ...nf, closed: true }; items.unshift({ col: 'firms', obj: nf }); }
    putMany(items); if (!settings.onboarded) saveSettings({ onboarded: true });
    router.back(); toast(`${n} application${n === 1 ? '' : 's'} imported · ${made.size} new firm${made.size === 1 ? '' : 's'}`);
  }

  const top = <View style={{ gap: 12 }}><View style={{ flexDirection: 'row', gap: 6 }}>{[1, 2, 3].map((i) => <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= step ? th.ink : th.tl }} />)}</View></View>;
  const sel = (label: string, value: string, warn: boolean, options: [string, string][], onPick: (v: string) => void) => <Pressable accessibilityRole="button" accessibilityLabel={`Change ${label}`} onPress={() => setChooser({ title: label, options, onPick })} style={{ height: 36, maxWidth: '50%', borderWidth: 1, borderColor: warn ? '#C9A25E' : th.edge, borderRadius: 10, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: th.card }}>
    <T w="semibold" size={14} color={warn ? '#7A4A00' : th.ink} numberOfLines={1} style={{ flexShrink: 1 }}>{value}</T><Icon d={P.chev} size={14} color={th.mute} /></Pressable>;

  if (chooser) return <FormScreen left="Back" onLeft={() => setChooser(null)} title={chooser.title}><Card>{chooser.options.map(([v, l], i) => <Row key={v} first={i === 0} onPress={() => { chooser.onPick(v); setChooser(null); }}><T style={{ flex: 1 }}>{l}</T></Row>)}</Card></FormScreen>;

  if (step === 1) return <FormScreen left="Cancel" title="Step 1 of 3" footer={<Button title="Continue" disabled={!rows.length} onPress={() => setStep(2)} />}>
    {top}
    <View style={{ gap: 6 }}><H1 size={27}>Bring in your tracker</H1><Sub>Pick the spreadsheet you use now. Nothing in it gets changed.</Sub></View>
    <Pressable accessibilityRole="button" onPress={pick} style={{ alignItems: 'center', gap: 8, padding: 24, borderWidth: 1.5, borderStyle: 'dashed', borderColor: th.circle, borderRadius: 14, backgroundColor: th.card }}>
      <Icon d={P.upload} size={28} /><T w="semibold">{file ? 'Choose a different file' : 'Choose a file'}</T><T size={13} color={th.mute} style={{ textAlign: 'center' }}>Excel (.xlsx) or CSV from Files, iCloud Drive or Google Drive</T></Pressable>
    {file && s && <>
      <View style={{ gap: 8 }}><H2>Selected</H2><Card style={{ padding: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: th.chipBg, alignItems: 'center', justifyContent: 'center' }}><T w="bold" size={12} color={th.chipInk}>{(file.name.split('.').pop() || '').toUpperCase().slice(0, 4)}</T></View>
        <View style={{ flex: 1 }}><T w="semibold" numberOfLines={1}>{file.name}</T><T size={13} color={th.mute}>{file.sheets.length} sheet{file.sheets.length === 1 ? '' : 's'} · {rows.length} rows</T></View><Icon d={P.okc} size={20} color={th.gt} /></Card></View>
      {file.sheets.length > 1 && <View style={{ gap: 6 }}><Label>Which sheet?</Label>{file.sheets.length <= 3
        ? <Seg options={file.sheets.map((x, i): [string, string] => [String(i), x.name])} value={String(sheet)} onChange={(v) => { const sh = file.sheets[+v]; const k = guessKind(sh); setSheet(+v); setKind(k); reset(sh, k); }} />
        : sel('Sheet', s.name, false, file.sheets.map((x, i): [string, string] => [String(i), x.name]), (v) => { const sh = file.sheets[+v]; const k = guessKind(sh); setSheet(+v); setKind(k); reset(sh, k); })}</View>}
      <View style={{ gap: 6 }}><Label>What’s in this sheet?</Label><Seg options={[['apps', 'Applications'], ['people', 'Networking contacts']]} value={kind} onChange={(k) => { setKind(k); reset(s, k); }} />
        <T size={12} color={th.mute}>We guessed from your column titles. Networking contacts get matched to the firms already in your tracker.</T></View>
    </>}
    <View style={{ backgroundColor: th.seg, borderRadius: 14, padding: 12, paddingHorizontal: 14 }}><T size={14} style={{ lineHeight: 20 }}>Tip: import your applications sheet first, then run this again for your networking sheet. Contacts get matched to those firms.</T></View>
  </FormScreen>;

  if (step === 2 && s) { const matched = map.filter(Boolean).length; const FL = FIELDS[kind]; const label = (v: string) => FL.find(([k]) => k === v)?.[1] || 'Choose…';
    return <FormScreen left="Back" onLeft={() => setStep(1)} title="Step 2 of 3" footer={<Button title="Continue" onPress={() => {
      if (kind === 'people' && !map.includes('name') && !map.includes('first')) return toast('Pick which column has their name.');
      if (!map.includes('firm')) return toast(kind === 'people' ? 'Pick which column has their firm.' : 'Pick which column is the Firm.');
      setStep(3); }} />}>
      {top}
      <View style={{ gap: 6 }}><H1 size={27}>Match your columns</H1><Sub>{matched === header.length ? `We matched all ${header.length}. Check they look right.` : `We matched ${matched} of ${header.length}. Check the ${header.length - matched === 1 ? 'one' : 'ones'} left.`}</Sub></View>
      <View style={{ gap: 6 }}><Label>Your column titles are in</Label>
        {sel('Column titles row', `Row ${hdr + 1}: ${(s.rows[hdr] || []).filter((x) => String(x).trim()).slice(0, 3).join(', ').slice(0, 34) || '(blank)'}`, false, s.rows.slice(0, 20).map((r, i): [string, string] => [String(i), `Row ${i + 1}: ${r.filter((x) => String(x).trim()).slice(0, 3).join(', ').slice(0, 40) || '(blank)'}`]), (v) => reset(s, kind, +v))}
        <T size={12} color={th.mute}>We found this row automatically. Rows above it are skipped.</T></View>
      <View style={{ gap: 8 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 }}><T w="medium" size={13} color={th.mute}>Your column</T><T w="medium" size={13} color={th.mute}>Goes to</T></View>
        <Card>{header.map((h, i) => { const ok = !!map[i]; return <Row key={i} first={i === 0} style={ok ? undefined : { backgroundColor: th.warnBg }}>
          <Icon d={ok ? P.okc : P.warn} size={18} color={ok ? th.gt : AMBER} /><T w="medium" style={{ flex: 1 }}>{h || `Column ${i + 1}`}</T><Icon d={P.arrow} size={16} color={th.mute} />
          {sel(h || `Column ${i + 1}`, label(map[i]), !ok, FL, (v) => setMap(setColumn(map, i, v)))}</Row>; })}</Card></View>
      {statuses.length > 0 && <View style={{ gap: 8 }}><H2>Your status words</H2><Card>{statuses.map((v, i) => <Row key={v} first={i === 0} style={{ paddingVertical: 9 }}><T size={14} style={{ flex: 1 }}>“{v}”</T><Icon d={P.arrow} size={16} color={th.mute} />
        {sel(`Stage for ${v}`, STATUS_CHOICES.find(([k]) => k === stOf(v))?.[1] || '', false, STATUS_CHOICES, (x) => setStmap({ ...stmap, [v]: x }))}</Row>)}</Card></View>}
    </FormScreen>; }

  const firmsSorted = [...d.firms].sort((a, b) => a.name.localeCompare(b.name));
  const firmOpts: [string, string][] = [...firmsSorted.map((f): [string, string] => [f.id, f.name]), ['_new', 'Add as new firm'], ['_skip', 'Don’t import']];
  const order = (p: Pick) => { const v = target(p.key); return v === '_new' ? 1 : v === '_skip' ? 3 : p.how === 'exact' ? 2 : 0; };
  const tone = (r: AppRow) => (r.closed ? CLOSED_C : r.stage >= 5 ? GREEN : r.stage >= 2 ? AMBER : GREY);
  const skipped = good.length - use.length, skipN = parsed.length - good.length;
  const isUpd = (r: PersonRow) => d.contacts.some((c) => c.firmId === target(nk(r.firm)) && nk(c.name) === nk(r.name));
  const heads = kind === 'people'
    ? [skipN ? `${skipN} row${skipN === 1 ? ' has' : 's have'} no name, so ${skipN === 1 ? 'it' : 'they'}’ll be skipped.` : '', (use as PersonRow[]).filter(isUpd).length ? `${(use as PersonRow[]).filter(isUpd).length} already in your tracker. We’ll fill in what’s missing and keep what you have.` : '', skipped ? `${skipped} row${skipped === 1 ? '' : 's'} set to “Don’t import” under Firm matches.` : '', newF ? `${newF} new firm${newF === 1 ? '' : 's'} will be added.` : '']
    : [skipN ? `${skipN} row${skipN === 1 ? ' has' : 's have'} no company name, so ${skipN === 1 ? 'it' : 'they'}’ll be skipped.` : '', oldF ? `${oldF} firm${oldF === 1 ? ' is' : 's are'} already in your tracker. New applications get added to ${oldF === 1 ? 'it' : 'them'}.` : '', skipped ? `${skipped} row${skipped === 1 ? '' : 's'} set to “Don’t import” under Firm matches.` : ''];
  const stat = (n: number, l: string) => <Card key={l} style={{ flex: 1, padding: 12, paddingHorizontal: 14 }}><T w="bold" size={24}>{n}</T><T size={13} color={th.mute}>{l}</T></Card>;
  return <FormScreen left="Back" onLeft={() => setStep(2)} title="Step 3 of 3" footer={<Button title={`Import ${use.length} ${kind === 'people' ? (use.length === 1 ? 'contact' : 'contacts') : use.length === 1 ? 'application' : 'applications'}`} disabled={!use.length} onPress={doImport} />}>
    {top}
    <View style={{ gap: 6 }}><H1 size={27}>Ready to import</H1><Sub>Here’s what will land in your tracker.</Sub></View>
    <View style={{ flexDirection: 'row', gap: 8 }}>{kind === 'people' ? [stat(use.length, 'contacts'), stat(oldF, 'firms matched'), stat(newF, 'new firms')] : [stat(oldF + newF, 'firms'), stat(use.length, 'applications')]}</View>
    {newF > 0 && !(kind === 'apps' && map.includes('cycle')) && <View style={{ gap: 6 }}><Label>New firms are for which summer?</Label><Seg options={cycleOptions().map((c): [string, string] => [c, `Summer ${c}`])} value={cycle} onChange={setCycle} /></View>}
    {heads.some(Boolean) && <View style={{ gap: 8 }}><H2>Heads up</H2><Card>{heads.filter(Boolean).map((h, i) => <Row key={i} first={i === 0} style={{ alignItems: 'flex-start' }}><Icon d={P.warn} size={18} color={AMBER} /><T size={14} style={{ flex: 1, lineHeight: 20 }}>{h}</T></Row>)}</Card></View>}
    {picks.length > 0 && <View style={{ gap: 8 }}><H2>Firm matches</H2><Card>{[...picks].sort((a, b) => order(a) - order(b) || a.label.localeCompare(b.label)).map((p, i) => { const v = target(p.key);
      return <Row key={p.key} first={i === 0}><Icon d={v === '_skip' ? P.minusc : v === '_new' ? P.plusc : P.okc} size={18} color={v === '_skip' ? th.mute : th.gt} />
        <View style={{ flex: 1 }}><T w="medium">{p.label}</T><T size={12} color={th.mute}>{p.n} row{p.n === 1 ? '' : 's'}{p.how === 'close' && firmById(d, v) ? ' · close match' : ''}</T></View>
        {sel(`Firm for ${p.label}`, firmOpts.find(([k]) => k === v)?.[1] || '', false, firmOpts, (x) => setFmap({ ...fmap, [p.key]: x }))}</Row>; })}</Card>
      <T size={12} color={th.mute}>We matched names that mean the same firm, like “JPMorgan Chase & Co.” and “J.P. Morgan”. Change any that are wrong.</T></View>}
    <View style={{ gap: 8 }}><H2>Preview</H2><Card>{use.slice(0, 4).map((r, i) => { const fn = firmById(d, target(nk(r.firm)))?.name || r.firm;
      return kind === 'people' ? <Row key={i} first={i === 0}><Avatar name={(r as PersonRow).name} /><View style={{ flex: 1 }}><T w="semibold">{(r as PersonRow).name}</T><T size={13} color={th.mute}>{[fn, r.role].filter(Boolean).join(' · ')}</T></View><Badge text={isUpd(r as PersonRow) ? 'Update' : 'New'} tone={isUpd(r as PersonRow) ? GREY : GREEN} /></Row>
        : <Row key={i} first={i === 0}><View style={{ flex: 1 }}><T w="semibold">{fn}</T><T size={13} color={th.mute}>{r.role || (r as AppRow).location || 'Application'}</T></View><Badge text={(r as AppRow).closed ? 'Closed' : STAGE_LONG[(r as AppRow).stage]} tone={tone(r as AppRow)} /></Row>; })}
      {use.length > 4 && <Row><T size={13} color={th.mute} style={{ flex: 1, textAlign: 'center' }}>+ {use.length - 4} more</T></Row>}
      {!use.length && <T size={14} color={th.mute} style={{ padding: 14 }}>Nothing to import. Go back and check the columns.</T>}</Card></View>
  </FormScreen>;
}
