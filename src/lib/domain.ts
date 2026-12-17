// Data model and the rules that turn raw data into what the screens show.
// Pure functions only: no React, no Supabase. Easy to test.

export type NextKind = 'interview' | 'deadline' | 'opening' | 'task' | '';
export type AppStatus = 'Watching' | 'Applied' | 'HireVue' | 'Interviewing' | 'Superday' | 'Offer' | 'Accepted' | 'Closed';
export type FollowKind = 'thanks' | 'check' | 'reach' | '';
export type LogType = 'Call' | 'Coffee' | 'Email' | 'Event' | 'Talked';

export interface Application { id: string; title: string; detail?: string; status: AppStatus; link?: string; created?: number }
export interface StageMove { stage: number; date: string }
export interface Firm {
  id: string; name: string; cycle: string; group?: string; stage: number; closed?: boolean; created: number;
  hist?: StageMove[]; apps?: Application[];
  nextLabel?: string; nextDate?: string; nextTime?: string; nextKind?: NextKind;
}
export interface Contact {
  id: string; name: string; firmId: string; role?: string; howMet?: string; tags?: string; email?: string; phone?: string; linkedin?: string; notes?: string;
  followDate?: string; followText?: string; followKind?: FollowKind; checkDate?: string; created?: number;
}
export interface Log { id: string; contactId: string; firmId: string; type: LogType; date: string; talked?: string; suggested?: string; connect?: string }
export interface Card { id: string; firmId: string; q: string; a: string; src?: string; created?: number }
export interface Settings {
  goal: number; name: string; school: string; major: string; grad: string; roles: string[]; locations: string; cycle: string;
  look: 'Auto' | 'Light' | 'Dark'; rem: { thanks: boolean; quiet: boolean; weekly: boolean }; onboarded: boolean; remSet?: boolean;
}
export interface Data { firms: Firm[]; contacts: Contact[]; logs: Log[]; cards: Card[]; settings: Partial<Settings> }
export type Collection = 'firms' | 'contacts' | 'logs' | 'cards';

export const STAGES = ['Network', 'Applied', 'HireVue', '1st round', 'Superday', 'Offer'];
export const STAGE_LONG = ['Networking', 'Applied', 'HireVue', 'First round', 'Superday', 'Offer'];
export const STAGE_SHORT = ['Network', 'Applied', 'HireVue', '1st rd', 'Superday', 'Offer'];
export const LOG_TYPES: LogType[] = ['Call', 'Coffee', 'Email', 'Event'];
export const ROLES = ['Investment Banking', 'Sales & Trading', 'Global Markets', 'Equity Research', 'Wealth Management', 'Asset Management', 'Structured Finance', 'Private Equity'];
export const APP_STATUSES: AppStatus[] = ['Watching', 'Applied', 'HireVue', 'Interviewing', 'Superday', 'Offer', 'Accepted', 'Closed'];
export const AMBER = '#D97706', GREY = '#A3A3A3', RED = '#DC2626', GREEN = '#16A34A', CLOSED_C = '#D6D5D0';
export const APP_TONE: Record<AppStatus, string> = { Watching: GREY, Applied: GREY, HireVue: AMBER, Interviewing: AMBER, Superday: AMBER, Offer: GREEN, Accepted: GREEN, Closed: CLOSED_C };
export const DEFAULT_SETTINGS: Settings = { goal: 5, name: '', school: '', major: '', grad: '', roles: [], locations: '', cycle: '', look: 'Auto', rem: { thanks: true, quiet: true, weekly: false }, onboarded: false };

/* ---------- dates (all local "YYYY-MM-DD" strings) ---------- */
export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const DOWL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = () => ymd(new Date());
export const parse = (s: string) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
export const addDays = (s: string, n: number) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
export const diff = (a: string, b: string) => Math.round((parse(a).getTime() - parse(b).getTime()) / 864e5);
export const fmt = (s?: string) => { if (!s) return ''; const d = parse(s); return `${MON[d.getMonth()]} ${d.getDate()}`; };
export const fmtDow = (s: string) => { const d = parse(s); return `${DOW[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`; };
export const relIn = (s: string) => { const n = diff(s, today()); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n > 1 ? `in ${n} days` : `${-n} days ago`; };
export const relWord = (s: string) => { const n = diff(today(), s); return n === 0 ? 'today' : n === 1 ? 'yesterday' : n < 7 ? `${n} days ago` : n < 14 ? 'last week' : fmt(s); };
export const created = (x: { created?: number }) => (x.created ? ymd(new Date(x.created)) : today());
export const weekStart = (s: string) => { const d = parse(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); };
export const thisYear = () => new Date().getFullYear();
export const t12 = (v?: string) => { if (!v) return ''; const [h, m] = v.split(':').map(Number); return `${(h % 12) || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
export const t24 = (v?: string) => { const m = String(v || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i); if (!m) return ''; let h = +m[1] % 12; if (/pm/i.test(m[3])) h += 12; return `${String(h).padStart(2, '0')}:${m[2]}`; };

/* ---------- strings ---------- */
/** Current time in ms. A function so screens don't call Date.now() directly during render. */
export const nowMs = () => Date.now();
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
export const first = (n?: string) => String(n || '').trim().split(/\s+/)[0] || '';
export const low = (s?: string) => (s ? s[0].toLowerCase() + s.slice(1) : '');
export const nk = (s?: string) => String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
export const hash = (s: string) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
export const initials = (n?: string) => {
  const s = String(n || '').trim(); if (/^j\.?\s?p\.?\s?morgan/i.test(s)) return 'JP';
  const w = s.replace(/[.,]/g, '').split(/\s+/).filter((x) => x && !/^(of|the|and|&|inc|llc|co)$/i.test(x));
  return w.length > 1 ? (w[0][0] + w[1][0]).toUpperCase() : (w[0] || '?').slice(0, 1).toUpperCase();
};
const MARKS: Record<string, [string, string]> = { 'bank of america': ['BA', '#2B4C8C'], bofa: ['BA', '#2B4C8C'], 'cigna investment mgmt': ['CI', '#1F6B78'], cigna: ['CI', '#1F6B78'], citi: ['C', '#3A6EA5'], evercore: ['E', '#33584A'], 'houlihan lokey': ['HL', '#7A3B4A'], 'j.p. morgan': ['JP', '#4A4036'], 'jp morgan': ['JP', '#4A4036'], jpmorgan: ['JP', '#4A4036'], jefferies: ['J', '#8C5A2B'], lazard: ['L', '#2E2E38'], 'morgan stanley': ['MS', '#30507A'], 'raymond james': ['RJ', '#6B4E8C'], 'goldman sachs': ['GS', '#5B6B7A'] };
const PAL = ['#2B4C8C', '#1F6B78', '#3A6EA5', '#33584A', '#7A3B4A', '#4A4036', '#8C5A2B', '#2E2E38', '#30507A', '#6B4E8C', '#5B6B7A'];
const AVP = ['#4F5D7A', '#4D7266', '#466C8C', '#7A5A8A', '#8A624A', '#5E7A4E', '#7A4E5E', '#4E6E7A'];
export const markOf = (name: string): [string, string] => { const k = String(name || '').trim().toLowerCase(); return MARKS[k] || [initials(name), PAL[hash(k) % PAL.length]]; };
export const avatarColor = (name: string) => AVP[hash(String(name || '').toLowerCase()) % AVP.length];

/* ---------- derived views ---------- */
export const settingsOf = (d: Data): Settings => ({ ...DEFAULT_SETTINGS, ...d.settings, rem: { ...DEFAULT_SETTINGS.rem, ...(d.settings.rem || {}) } });
export const defCycle = (d: Data) => String(settingsOf(d).cycle || thisYear() + 1);
export const firmById = (d: Data, id?: string) => d.firms.find((f) => f.id === id);
export const contactById = (d: Data, id?: string) => d.contacts.find((c) => c.id === id);
export const active = (d: Data) => d.firms.filter((f) => !f.closed);
export const logsOfFirm = (d: Data, f: Firm) => d.logs.filter((x) => x.firmId === f.id).sort((a, b) => b.date.localeCompare(a.date));
export const lastTouch = (d: Data, f: Firm) => logsOfFirm(d, f)[0]?.date ?? null;
export const contactsOf = (d: Data, f: Firm) => d.contacts.filter((c) => c.firmId === f.id);
export const logsOfContact = (d: Data, c: Contact) => d.logs.filter((x) => x.contactId === c.id).sort((a, b) => b.date.localeCompare(a.date));
export const nContacts = (d: Data, f: Firm) => { const n = contactsOf(d, f).length; return n === 0 ? 'no contacts yet' : `${n} ${n === 1 ? 'contact' : 'contacts'}`; };

export function streakInfo(d: Data) {
  const m: Record<string, number> = {}; for (const l of d.logs) { const w = weekStart(l.date); m[w] = (m[w] || 0) + 1; }
  const g = +settingsOf(d).goal || 5, w0 = weekStart(today());
  let prev = 0, w = addDays(w0, -7); while ((m[w] || 0) >= g) { prev++; w = addDays(w, -7); }
  const cur = m[w0] || 0; return { g, cur, prev, streak: prev + (cur >= g ? 1 : 0), m, w0 };
}
export const stageMoves = (d: Data, from: string, to: string) => d.firms.flatMap((f) => (f.hist || []).filter((h) => h.date >= from && h.date <= to).map((h) => ({ f, ...h })));
export function upcoming(d: Data) {
  const t = today();
  return active(d).filter((f) => f.nextDate && f.nextDate >= t)
    .map((f) => ({ f, date: f.nextDate!, label: f.nextLabel || 'Next step', kind: (f.nextKind || 'task') as NextKind, time: f.nextTime || '' }))
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
}
export const owed = (d: Data) => { const t = today(); return d.contacts.filter((c) => c.followDate && c.followDate <= t && !firmById(d, c.firmId)?.closed).sort((a, b) => a.followDate!.localeCompare(b.followDate!)); };
export function quiet(d: Data) {
  if (!settingsOf(d).rem.quiet) return [];
  const t = today();
  return active(d).filter((f) => (f.stage || 0) <= 1).map((f) => ({ f, days: diff(t, lastTouch(d, f) || created(f)) })).filter((x) => x.days >= 30).sort((a, b) => b.days - a.days);
}
export function firmStatus(d: Data, f: Firm): [string, string] {
  const t = today(), st = f.stage || 0;
  if (f.closed) return ['Closed', CLOSED_C];
  if (st === 5) return [(f.apps || []).some((a) => a.status === 'Accepted') ? 'Accepted' : 'Offer', GREEN];
  if (d.contacts.some((c) => c.firmId === f.id && c.followDate && c.followDate <= t)) return ['Today', AMBER];
  if (f.nextDate) { const n = diff(f.nextDate, t); if (n < 0) return ['Overdue', RED]; if (n === 0) return ['Today', AMBER]; if (n <= 14) return [(f.nextKind === 'deadline' ? 'Due ' : '') + fmt(f.nextDate), AMBER]; }
  const lt = lastTouch(d, f), since = diff(t, lt || created(f));
  if (st <= 1 && since >= 30) return [`Quiet ${since}d`, RED];
  if (st === 1) { const h = (f.hist || []).filter((x) => x.stage === 1).pop(); const dd = h ? h.date : created(f);
    if (diff(t, dd) >= 21 && !(lt && lt > dd)) return [`No reply ${Math.floor(diff(t, dd) / 7)} wk`, RED];
    return [`Applied ${fmt(dd)}`, GREY]; }
  if (st >= 2) return [STAGE_LONG[st], GREY];
  return lt ? [`Talked ${fmt(lt)}`, GREY] : ['New', GREY];
}
export const cycles = (d: Data) => { const s = new Set(d.firms.map((f) => String(f.cycle || '')).filter(Boolean)); s.add(defCycle(d)); return [...s].sort((a, b) => b.localeCompare(a)).slice(0, 2); };
export const cycleOptions = () => [String(thisYear() + 1), String(thisYear() + 2)];
export function setStage(f: Firm, stage: number): Firm { const hist = (f.stage || 0) !== stage ? [...(f.hist || []), { stage, date: today() }] : f.hist || []; return { ...f, stage, hist }; }
export const stageToApp = (s: number): AppStatus => (['Watching', 'Applied', 'HireVue', 'Interviewing', 'Superday', 'Offer'] as AppStatus[])[s] || 'Watching';

/* ---------- loose firm matching ("JPMorgan Chase & Co." = "J.P. Morgan") ---------- */
const FIRM_ALIASES: Record<string, string[]> = { jpmorgan: ['jpmorganchase', 'jpm', 'jpmc', 'chase', 'jpmorganchaseandco', 'jpmorgansecurities', 'jpmorganassetmanagement'], bankofamerica: ['bofa', 'bofasecurities', 'bankofamericamerrilllynch', 'merrilllynch', 'baml', 'boa', 'merrill'], citi: ['citigroup', 'citibank', 'citigroupglobalmarkets'], goldmansachs: ['gs', 'goldman', 'gsam'], morganstanley: ['ms', 'morganstanleywealthmanagement'], wellsfargo: ['wellsfargosecurities', 'wfs', 'wellsfargoandco'], evercore: ['evercoreisi', 'evercorepartners'], cignainvestmentmgmt: ['cigna', 'cignainvestments', 'cignainvestmentmanagement', 'cignagroup'], houlihanlokey: ['houlihan', 'hl'], raymondjames: ['rj', 'raymondjamesfinancial'], barclays: ['barclayscapital', 'barclaysinvestmentbank'], deutschebank: ['db', 'deutschebanksecurities'], rbc: ['rbccapitalmarkets', 'royalbankofcanada'], ubs: ['ubsinvestmentbank'], lazard: ['lazardfreres', 'lazardassetmanagement'], jefferies: ['jefferiesgroup', 'jefferiesllc'], pjtpartners: ['pjt'], moelis: ['moelisandcompany', 'moelisandco'], centerview: ['centerviewpartners'], guggenheim: ['guggenheimpartners', 'guggenheimsecurities'], blackrock: ['blk'], fidelity: ['fidelityinvestments', 'fmr'], vanguard: ['vanguardgroup'], truist: ['truistsecurities', 'suntrust'], pncbank: ['pnc'], bnymellon: ['bny', 'bankofnewyorkmellon'], statestreet: ['statestreetglobaladvisors', 'ssga'], keybanc: ['keybanccapitalmarkets', 'keybank'], williamblair: ['williamblairandcompany'], bairdrw: ['baird', 'rwbaird'], pipersandler: ['piper'], stifel: ['stifelnicolaus'], macquarie: ['macquariecapital'], nomura: ['nomurasecurities'], mizuho: ['mizuhoamericas', 'mizuhosecurities'], tdsecurities: ['td', 'tdbank', 'tdcowen', 'cowen'], bmo: ['bmocapitalmarkets'], hsbc: ['hsbcbank'], citizens: ['citizensbank', 'citizensjmp'], santander: ['santanderus'] };
const coreKey = (s: string) => nk(String(s || '').replace(/\b(inc|llc|ltd|l\.?p|corp(oration)?|co|company|group|holdings|plc|the|n\.?a)\b\.?/gi, ' '));
const aliasOf = (k: string) => { for (const [c, al] of Object.entries(FIRM_ALIASES)) if (k === c || al.includes(k)) return c; return k; };
export function matchFirm(d: Data, name: string): { f: Firm; how: 'exact' | 'close' } | null {
  const k = nk(name); if (!k) return null;
  let f = d.firms.find((x) => nk(x.name) === k); if (f) return { f, how: 'exact' };
  const ck = aliasOf(coreKey(name));
  f = d.firms.find((x) => aliasOf(coreKey(x.name)) === ck); if (f) return { f, how: 'close' };
  f = d.firms.find((x) => { const a = coreKey(x.name); return a.length >= 5 && ck.length >= 5 && (a.startsWith(ck) || ck.startsWith(a)); });
  return f ? { f, how: 'close' } : null;
}

/* ---------- thank-you starter note ---------- */
export function thankNote(d: Data, c: Contact) {
  const l = logsOfContact(d, c)[0], f = firmById(d, c.firmId), s = settingsOf(d);
  const n = l ? diff(today(), l.date) : -1;
  const when = n === 0 ? 'today' : n === 1 ? 'yesterday' : n > 1 ? 'the other day' : 'recently';
  let t = `Hi ${first(c.name)},\n\nThanks again for taking the time to talk ${when}. I really enjoyed hearing about your work${f ? ` at ${f.name}` : ''}`;
  if (l?.suggested) t += `, and I’m taking your advice to ${low(l.suggested.replace(/\.$/, ''))}`;
  t += '.';
  if (l?.connect) t += ` I’d love the intro to ${first(l.connect.split(',')[0])} whenever works.`;
  return `${t}\n\nThanks,\n${first(s.name) || '[Your name]'}`;
}
