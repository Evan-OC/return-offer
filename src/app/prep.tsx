import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useData } from '@/lib/store';
import { BRAND, useTheme } from '@/lib/theme';
import { Card as PCard, contactsOf, low, logsOfFirm, relIn, today, uid, nowMs } from '@/lib/domain';
import { BEHAV, TECH } from '@/lib/questions';
import { supabase } from '@/lib/supabase';
import { H1, Mark, T, toast } from '@/components/ui';

type Deck = 'notes' | 'tech' | 'behav'; type Q = { q: string; a: string; src: string };
export default function Prep() {
  const th = useTheme(); const ins = useSafeAreaInsets();
  const { firm } = useLocalSearchParams<{ firm?: string }>(); const { data: d, putMany } = useData();
  const f = firm ? d.firms.find((x) => x.id === firm) : undefined;
  const notes = d.cards.filter((x) => !f || x.firmId === f.id).sort((a, b) => (a.created || 0) - (b.created || 0));
  const [deck, setDeck] = useState<Deck>(notes.length ? 'notes' : 'tech');
  const [order, setOrder] = useState<Q[] | null>(null); const [i, setI] = useState(0); const [flip, setFlip] = useState(false);
  const [known, setKnown] = useState(0); const [missed, setMissed] = useState<Q[]>([]); const [gen, setGen] = useState(false);
  const base = useMemo<Q[]>(() => deck === 'notes' ? notes.map((x) => ({ q: x.q, a: x.a, src: x.src || 'From your notes' })) : (deck === 'tech' ? TECH : BEHAV).map(([q, a]) => ({ q, a, src: deck === 'tech' ? 'Common first-round question' : 'Use the STAR format where it fits' })), [deck, notes]);
  const q = order ?? base, done = q.length > 0 && i >= q.length, c = done ? null : q[i];
  const hasNotes = !!f && (logsOfFirm(d, f).length > 0 || contactsOf(d, f).some((x) => x.notes));
  const reset = (o: Q[] | null) => { setOrder(o); setI(0); setKnown(0); setFlip(false); setMissed([]); };

  async function make() {
    if (!f || gen) return; setGen(true);
    const { data, error } = await supabase.functions.invoke('make-cards', { body: { firmId: f.id } });
    setGen(false);
    if (error || !Array.isArray(data?.cards)) return toast('Could not make cards right now. Try again later.');
    const t0 = nowMs();
    putMany((data.cards as { q: string; a: string; src?: string }[]).map((x, k) => ({ col: 'cards' as const, obj: { id: uid(), firmId: f.id, q: x.q, a: x.a, src: x.src || 'From your notes', created: t0 + k } as PCard })));
    setDeck('notes'); reset(null); toast(`${data.cards.length} cards added`);
  }
  let side: string, text: string, sub: string, hint: string, on: boolean;
  if (!q.length) { on = false; side = 'From your notes'; text = gen ? 'Making cards from your notes…' : 'No cards from your notes yet';
    sub = !f ? 'Open Practice questions from a firm’s page to make cards from your calls with people there.' : !hasNotes ? `Log a call with someone at ${f.name} first. Then cards get built from what they told you.` : `Tap to make cards from your call notes with ${f.name}.`;
    hint = !gen && f && hasNotes ? 'Tap to make cards' : ''; }
  else if (done) { on = true; side = 'Deck done'; text = `${known} of ${q.length} down cold`; sub = 'Tap to run this deck again. Cards you marked “Review again” come back first.'; hint = ''; }
  else { on = flip; side = flip ? 'Your answer' : 'Question'; text = flip ? c!.a : c!.q; sub = flip ? '' : c!.src; hint = flip ? 'Tap to see the question' : 'Tap to see your answer'; }
  const tap = () => { if (!q.length) return void make(); if (done) return reset([...missed, ...q.filter((x) => !missed.includes(x))]); setFlip(!flip); };
  const tag = on ? '#A9CDB8' : th.mute, pct = q.length ? Math.round((100 * Math.min(i, q.length)) / q.length) : 0;
  const btn = (label: string, primary: boolean, onPress: () => void, disabled = false) => <Pressable key={label} accessibilityRole="button" disabled={disabled} onPress={onPress} style={{ flex: 1, height: 52, borderRadius: 14, backgroundColor: primary ? BRAND : th.card, borderWidth: primary ? 0 : 1, borderColor: th.edge, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.5 : 1 }}><T w="semibold" size={16} color={primary ? '#fff' : th.ink}>{label}</T></Pressable>;
  return <View style={{ flex: 1, backgroundColor: th.bg, paddingTop: ins.top + 16, paddingHorizontal: 20, paddingBottom: ins.bottom + 16, gap: 16 }}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 }}><Pressable accessibilityRole="button" onPress={() => router.back()}><T size={16}>Close</T></Pressable><T size={13} color={th.mute}>{!q.length ? '' : done ? 'Done' : `Card ${i + 1} of ${q.length}`}</T></View>
    <View style={{ gap: 4 }}>{f && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Mark name={f.name} size={22} /><T size={13} color={th.mute} numberOfLines={1} style={{ flexShrink: 1 }}>{f.name}{f.nextDate && f.nextDate >= today() ? ` · ${low(f.nextLabel || 'next step')} ${relIn(f.nextDate)}` : ''}</T></View>}<H1 size={27}>Practice questions</H1></View>
    <View style={{ height: 6, borderRadius: 3, backgroundColor: th.tint, overflow: 'hidden' }}><View style={{ height: 6, width: `${pct}%`, backgroundColor: th.gbar }} /></View>
    <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>{([['notes', 'From your notes'], ['tech', 'Technicals'], ['behav', 'Behavioral']] as [Deck, string][]).map(([k, l]) => { const sel = k === deck; return <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: sel }} onPress={() => { setDeck(k); reset(null); }} style={{ minHeight: 34, paddingHorizontal: 12, borderRadius: 17, justifyContent: 'center', backgroundColor: sel ? BRAND : th.card, borderWidth: sel ? 0 : 1, borderColor: th.edge }}><T w="semibold" size={13} color={sel ? '#fff' : th.soft}>{l}</T></Pressable>; })}</View>
    <Pressable accessibilityRole="button" accessibilityLabel="Flip card" onPress={tap} style={{ flex: 1, minHeight: 280, borderRadius: 20, padding: 22, paddingHorizontal: 20, gap: 12, backgroundColor: on ? BRAND : th.card, borderWidth: on ? 0 : 1, borderColor: th.ring }}>
      <T w="semibold" size={12} color={tag} style={{ letterSpacing: 0.5, textTransform: 'uppercase' }}>{side}</T>
      <T serif size={22} color={on ? '#fff' : th.ink} style={{ lineHeight: 26 }}>{text}</T>
      {!!sub && <T size={on ? 15 : 14} color={on ? '#CFE3D6' : th.mute} style={{ lineHeight: 20 }}>{sub}</T>}
      <T size={13} color={tag} style={{ marginTop: 'auto' }}>{hint}</T>
    </Pressable>
    <View style={{ flexDirection: 'row', gap: 10 }}>{done && deck === 'notes' && f
      ? [btn('Run again', false, tap), btn(gen ? 'Making…' : 'Make more', true, make, gen)]
      : [btn('Review again', false, () => { if (c) { setMissed([...missed, c]); setI(i + 1); setFlip(false); } }, !c), btn('Got it', true, () => { if (c) { setKnown(known + 1); setI(i + 1); setFlip(false); } }, !c)]}</View>
  </View>;
}
