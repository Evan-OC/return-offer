// Writes practice flashcards from the user's own call notes for one firm, using Claude.
// Needs a secret: npx supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
// Deploy: npx supabase functions deploy make-cards --no-verify-jwt (the function checks the token itself through row level security)
import { createClient } from 'jsr:@supabase/supabase-js@2';

const MODEL = Deno.env.get('ANTHROPIC_MODEL') ?? 'claude-sonnet-5-5';
function publishableKey(): string {
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') ?? '{}');
    if (keys.default) return keys.default;
  } catch { /* fall back to the legacy key */ }
  return Deno.env.get('SUPABASE_ANON_KEY')!;
}
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  const auth = req.headers.get('Authorization');
  const key = Deno.env.get('ANTHROPIC_API_KEY');
  if (!auth) return json({ error: 'Not signed in' }, 401);
  if (!key) return json({ error: 'AI cards are not set up' }, 503);
  const { firmId } = await req.json().catch(() => ({}));
  if (typeof firmId !== 'string') return json({ error: 'firmId required' }, 400);
  // Reads with the user's own token, so row level security limits this to their data.
  const db = createClient(Deno.env.get('SUPABASE_URL')!, publishableKey(), { global: { headers: { Authorization: auth } } });
  const [{ data: firm }, { data: contacts }, { data: logs }, { data: cards }, { data: prof }] = await Promise.all([
    db.from('firms').select('data').eq('id', firmId).maybeSingle(),
    db.from('contacts').select('id,data').eq('data->>firmId', firmId),
    db.from('logs').select('data').eq('data->>firmId', firmId),
    db.from('cards').select('data').eq('data->>firmId', firmId),
    db.from('profiles').select('data').maybeSingle(),
  ]);
  if (!firm) return json({ error: 'Firm not found' }, 404);
  const f = firm.data as Record<string, string>;
  const people = new Map((contacts ?? []).map((c) => [c.id, c.data as Record<string, string>]));
  const notes = [
    ...(logs ?? []).map((l) => { const x = l.data as Record<string, string>; const c = people.get(x.contactId); return `${x.date} ${x.type}${c ? ` with ${c.name}${c.role ? ` (${c.role})` : ''}` : ''}: talked about: ${x.talked || '-'}; they suggested: ${x.suggested || '-'}; connecting to: ${x.connect || '-'}`; }),
    ...[...people.values()].filter((c) => c.notes).map((c) => `Notes on ${c.name}${c.role ? ` (${c.role})` : ''}: ${c.notes}`),
  ].join('\n').slice(0, 12000);
  if (!notes) return json({ error: 'No notes for this firm yet' }, 400);
  const have = (cards ?? []).map((c) => `- ${(c.data as Record<string, string>).q}`).join('\n');
  const me = (prof?.data ?? {}) as Record<string, string>;
  const prompt = `You help a college student prepare for a finance internship interview.
Firm: ${f.name}. Group or role: ${f.group || 'not given'}. ${f.nextLabel ? `Next: ${f.nextLabel}${f.nextDate ? ` on ${f.nextDate}` : ''}.` : ''}
Student: ${[me.name, me.major, me.school].filter(Boolean).join(', ') || 'not given'}.

The student's own networking notes for this firm:
${notes}

Write 5 flashcards the student is likely to need for this firm, using only facts from the notes above. Include "Why ${f.name}?" and one card of smart questions to ask the interviewer. Each answer is 2 to 4 short sentences of talking points in plain language, built from what people at the firm told the student. Do not invent facts, names or numbers that are not in the notes.${have ? `\nDo not repeat these existing questions:\n${have}` : ''}

Reply with only a JSON array: [{"q":"question","a":"answer","src":"which note it came from, e.g. Call with Daniel Reyes, Dec 13"}]`;
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: MODEL, max_tokens: 2000, messages: [{ role: 'user', content: prompt }] }),
  });
  if (!r.ok) return json({ error: 'AI request failed' }, 502);
  const out = await r.json();
  const text: string = out.content?.find((b: { type: string }) => b.type === 'text')?.text ?? '';
  const m = text.match(/\[[\s\S]*\]/);
  let list: { q: string; a: string; src?: string }[] = [];
  try { list = JSON.parse(m ? m[0] : '[]'); } catch { /* fall through */ }
  list = list.filter((x) => typeof x?.q === 'string' && typeof x?.a === 'string').slice(0, 8).map((x) => ({ q: x.q.slice(0, 300), a: x.a.slice(0, 1200), src: String(x.src || 'From your notes').slice(0, 120) }));
  if (!list.length) return json({ error: 'No cards came back' }, 502);
  return json({ cards: list });
});
