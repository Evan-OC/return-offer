// Phone reminders. Rebuilt from the data whenever it changes, so they always match the app.
import * as Notifications from 'expo-notifications';
import { Data, addDays, contactById, first, firmById, parse, settingsOf, today, upcoming } from './domain';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export async function askPermission() {
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  const req = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowBadge: true, allowSound: true } });
  return req.granted;
}

const at = (date: string, hour: number, minute = 0) => { const d = parse(date); d.setHours(hour, minute, 0, 0); return d; };
const timeOf = (s?: string) => { const m = String(s || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i); if (!m) return null; let h = +m[1] % 12; if (/pm/i.test(m[3])) h += 12; return [h, +m[2]] as const; };

type Plan = { when: Date; title: string; body: string; data: Record<string, string> };

export function planReminders(d: Data): Plan[] {
  const s = settingsOf(d), now = new Date(), t = today(), out: Plan[] = [];
  if (s.rem.thanks) for (const c of d.contacts) {
    if (!c.followDate || c.followDate < t || firmById(d, c.firmId)?.closed) continue;
    const f = firmById(d, c.firmId);
    out.push({ when: at(c.followDate, 9), title: c.followText || `Follow up with ${first(c.name)}`, body: c.followKind === 'thanks' ? 'Tap to open your starter note.' : f ? `${c.name} · ${f.name}` : c.name, data: { kind: c.followKind === 'thanks' ? 'thanks' : 'contact', id: c.id } });
  }
  for (const x of upcoming(d)) {
    if (x.kind === 'interview') {
      const tm = timeOf(x.time);
      out.push({ when: at(addDays(x.date, -1), 19), title: `Tomorrow: ${x.label}`, body: `${x.f.name}${x.time ? ` at ${x.time}` : ''}. Run through your practice questions tonight.`, data: { kind: 'prep', id: x.f.id } });
      if (tm) { const w = at(x.date, tm[0], tm[1]); w.setHours(w.getHours() - 1); out.push({ when: w, title: `In 1 hour: ${x.label}`, body: x.f.name, data: { kind: 'firm', id: x.f.id } }); }
    } else if (x.kind === 'deadline') {
      out.push({ when: at(addDays(x.date, -1), 9), title: `Due tomorrow: ${x.label}`, body: x.f.name, data: { kind: 'firm', id: x.f.id } });
    } else if (x.kind === 'opening') {
      out.push({ when: at(x.date, 9), title: x.label, body: `${x.f.name} applications may be open today.`, data: { kind: 'firm', id: x.f.id } });
    }
  }
  if (s.rem.weekly) { const d0 = new Date(); d0.setDate(d0.getDate() + ((7 - d0.getDay()) % 7 || 7)); d0.setHours(18, 0, 0, 0); out.push({ when: d0, title: 'Your week in recruiting', body: 'See your touchpoints, streak and what to focus on next week.', data: { kind: 'recap', id: '' } }); }
  // iOS keeps at most 64 pending reminders: keep the soonest.
  return out.filter((p) => p.when > now).sort((a, b) => +a.when - +b.when).slice(0, 60);
}

let last = '';
export async function syncReminders(d: Data) {
  const plan = planReminders(d);
  const sig = JSON.stringify(plan.map((p) => [+p.when, p.title, p.body]));
  if (sig === last) return; last = sig;
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const p of plan) await Notifications.scheduleNotificationAsync({ content: { title: p.title, body: p.body, data: p.data }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: p.when } });
}
export const contactName = (d: Data, id: string) => contactById(d, id)?.name;
