// Spreadsheet import: finds the column-title row, guesses which column is which,
// and turns rows into applications or networking contacts.
import * as XLSX from 'xlsx';
const toArr = (r: unknown[]): string[] => (Array.isArray(r) ? r.map((c) => (c instanceof Date ? c.toISOString().slice(0, 10) : String(c ?? ''))) : []);

export type Kind = 'apps' | 'people';
export type Sheet = { name: string; rows: string[][] };
export const FIELDS: Record<Kind, [string, string][]> = {
  apps: [['firm', 'Firm'], ['role', 'Role'], ['stage', 'Stage'], ['location', 'Location'], ['link', 'Job link'], ['deadline', 'Deadline'], ['contact', 'Contact'], ['cycle', 'Summer'], ['notes', 'Notes'], ['skip', 'Don’t import']],
  people: [['name', 'Name'], ['first', 'First name'], ['last', 'Last name'], ['firm', 'Firm'], ['role', 'Role or title'], ['email', 'Email'], ['phone', 'Phone'], ['linkedin', 'LinkedIn'], ['howMet', 'How you met'], ['last_talked', 'Last talked'], ['follow', 'Follow-up date'], ['tags', 'Tags'], ['notes', 'Notes'], ['skip', 'Don’t import']],
};
export const STATUS_CHOICES: [string, string][] = [['0', 'Networking'], ['1', 'Applied'], ['2', 'HireVue'], ['3', 'First round'], ['4', 'Superday'], ['5', 'Offer'], ['x', 'Closed']];
const MULTI = ['notes', 'skip', 'tags'];

export function guessApp(h: string): string {
  h = String(h || '').toLowerCase();
  if (/company|firm|bank|employer|organi[sz]ation/.test(h)) return 'firm';
  if (/status|stage/.test(h)) return 'stage';
  if (/position|role|title|job(?!.*(link|url|desc))|division|group|team|desk/.test(h)) return 'role';
  if (/location|city|office/.test(h)) return 'location';
  if (/link|url|website/.test(h)) return 'link';
  if (/deadline|due|close/.test(h)) return 'deadline';
  if (/contact|recruiter|person|referr/.test(h)) return 'contact';
  if (/cycle|summer|class|year/.test(h)) return 'cycle';
  if (/note|desc|comment/.test(h)) return 'notes';
  return '';
}
export function guessPerson(h: string): string {
  h = String(h || '').toLowerCase().trim();
  if (/linked\s*in/.test(h)) return 'linkedin';
  if (/e-?mail/.test(h)) return 'email';
  if (/phone|cell|mobile|number/.test(h)) return 'phone';
  if (/company|firm|bank|employer|organi[sz]ation|works at/.test(h)) return 'firm';
  if (/first/.test(h) && /name/.test(h)) return 'first';
  if (/last/.test(h) && /name/.test(h)) return 'last';
  if (/follow|next step|next touch|reminder|reach out by/.test(h)) return 'follow';
  if (/last (contact|talk|spoke|touch|call|reached)|date (contacted|of call|spoke)|contacted on|call date|^date$|^last$/.test(h)) return 'last_talked';
  if (/how (we |you |i )?met|source|met at|connection|referr|intro|how known/.test(h)) return 'howMet';
  if (/title|position|role|group|team|division|desk/.test(h)) return 'role';
  if (/^name$|full name|contact|person|who/.test(h)) return 'name';
  if (/tag|relationship|warmth|strength|status/.test(h)) return 'tags';
  if (/note|comment|summary|takeaway|discuss|advice|topics/.test(h)) return 'notes';
  return '';
}
export const guessFor = (k: Kind) => (k === 'people' ? guessPerson : guessApp);
export function guessStage(v: string) {
  v = String(v || '').toLowerCase();
  if (/reject|declin|closed|no longer|withdr|ghost|denied|not selected/.test(v)) return 'x';
  if (/offer|accept/.test(v)) return '5'; if (/super|final/.test(v)) return '4';
  if (/interview|first|1st|round|phone/.test(v)) return '3'; if (/hirevue|hire vue|\boa\b|assessment|test|video/.test(v)) return '2';
  if (/appl|submit|sent/.test(v)) return '1'; return '0';
}
const nonEmpty = (r: string[]) => r.some((c) => String(c).trim());

export function readWorkbook(buf: ArrayBuffer): Sheet[] {
  const wb = XLSX.read(new Uint8Array(buf), { type: 'array', cellDates: true });
  const sheets = wb.SheetNames.map((n) => ({ name: n, rows: (XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: false, defval: '', dateNF: 'yyyy-mm-dd' }) as unknown[][]).map(toArr) }));
  const kept = sheets.filter((s) => s.rows.some(nonEmpty));
  return kept.length ? kept : sheets;
}
export function findHeader(rows: string[][], kind: Kind) {
  const g = guessFor(kind); let best = -1, bs = 0;
  for (let i = 0; i < Math.min(20, rows.length); i++) {
    const cells = rows[i].map((x) => String(x).trim()).filter(Boolean); const fs = cells.map(g);
    const hits = new Set(fs.filter(Boolean)).size; const texty = cells.filter((c) => !/^[\d\s$.,/%-]+$/.test(c) && c.length < 40).length;
    const sc = hits * 10 + (cells.length >= 2 ? texty : 0) + (fs.includes('firm') ? 15 : 0);
    if (sc > bs) { bs = sc; best = i; }
  }
  return best < 0 ? 0 : best;
}
export function guessKind(s: Sheet): Kind {
  const h = s.rows[findHeader(s.rows, 'people')] || []; const p = h.map(guessPerson), a = h.map(guessApp);
  const ps = ['name', 'first', 'email', 'linkedin', 'howMet', 'last_talked', 'phone'].filter((x) => p.includes(x)).length;
  const as = ['stage', 'deadline', 'location', 'cycle'].filter((x) => a.includes(x)).length + (/applic|job|posting/i.test(s.name) ? 2 : 0);
  return ps > as || (/network|contact|people|coffee|chat/i.test(s.name) && ps >= 1) ? 'people' : 'apps';
}
export function guessMap(hdr: string[], kind: Kind) {
  const g = guessFor(kind), seen: Record<string, boolean> = {};
  const map = hdr.map((h) => g(h)).map((f) => { if (!f || MULTI.includes(f)) return f; if (seen[f]) return ''; seen[f] = true; return f; });
  if (kind === 'apps' && !map.includes('firm') && hdr.length) map[map.indexOf('') >= 0 ? map.indexOf('') : 0] = 'firm';
  return map;
}
export function setColumn(map: string[], i: number, v: string) { const m = v && !MULTI.includes(v) ? map.map((x, j) => (j !== i && x === v ? '' : x)) : [...map]; m[i] = v; return m; }

export function toDate(v: string) {
  v = String(v || '').trim(); let m: RegExpMatchArray | null;
  const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  if ((m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return ymd(new Date(+m[1], +m[2] - 1, +m[3]));
  if ((m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/))) { let y = +m[3]; if (y < 100) y += 2000; return ymd(new Date(y, +m[1] - 1, +m[2])); }
  const d = new Date(v); return isNaN(+d) || !/\d/.test(v) ? '' : ymd(d);
}
export type AppRow = { firm: string; role: string; location: string; link: string; deadline: string; contact: string; cycle: string; notes: string; stage: number; closed: boolean };
export type PersonRow = { name: string; firm: string; role: string; email: string; phone: string; linkedin: string; howMet: string; last: string; follow: string; tags: string; notes: string };
export function rowsOf(rows: string[][], map: string[], kind: Kind, stmap: Record<string, string>): (AppRow | PersonRow)[] {
  const col = (k: string) => map.indexOf(k); const g = (r: string[], k: string) => (col(k) >= 0 ? String(r[col(k)] || '').trim() : '');
  const all = (r: string[], k: string) => map.map((f, i) => (f === k && String(r[i] || '').trim() ? String(r[i]).trim() : '')).filter(Boolean);
  if (kind === 'people') return rows.map((r) => ({ name: (g(r, 'name') || [g(r, 'first'), g(r, 'last')].filter(Boolean).join(' ')).replace(/\s+/g, ' '), firm: g(r, 'firm'), role: g(r, 'role'), email: g(r, 'email'), phone: g(r, 'phone'), linkedin: g(r, 'linkedin'), howMet: g(r, 'howMet'), last: toDate(g(r, 'last_talked')), follow: toDate(g(r, 'follow')), tags: all(r, 'tags').join(', '), notes: all(r, 'notes').join('\n') }));
  return rows.map((r) => { const st = g(r, 'stage'); const sv = st ? stmap[st] ?? guessStage(st) : '0';
    return { firm: g(r, 'firm'), role: g(r, 'role'), location: g(r, 'location'), link: g(r, 'link'), deadline: toDate(g(r, 'deadline')), contact: g(r, 'contact'), cycle: (g(r, 'cycle').match(/20\d\d/) || [''])[0], notes: all(r, 'notes').join(' · '), stage: sv === 'x' ? 1 : +sv, closed: sv === 'x' }; });
}
export const dataRows = (rows: string[][], hdr: number) => rows.slice(hdr + 1).filter(nonEmpty);
