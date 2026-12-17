import { AppStatus, Collection, Contact, Data, Firm, Log, addDays, thisYear, today, uid } from './domain';

/** Sample people and firms so a new user can see how the app works. */
export function sampleItems(d: Data): { col: Collection; obj: { id: string } }[] {
  const t = today(), A = (n: number) => addDays(t, n), y = thisYear(), out: { col: Collection; obj: { id: string } }[] = [];
  const F: [string, number, string, number, Partial<Firm>, [string, string, AppStatus][]][] = [
    ['J.P. Morgan', 3, 'Markets', y + 1, { nextLabel: 'First-round interview', nextKind: 'interview', nextDate: A(2), nextTime: '2:00 PM' }, [['Markets Summer Analyst', 'New York · referral from Daniel', 'Interviewing']]],
    ['Bank of America', 2, 'Global Markets', y + 2, { nextLabel: 'BofA HireVue', nextKind: 'deadline', nextDate: A(3) }, [['Global Markets Summer Analyst', 'Charlotte or New York', 'HireVue']]],
    ['Citi', 1, 'Markets', y + 2, { nextLabel: 'Citi Markets application', nextKind: 'deadline', nextDate: A(7) }, [['Markets Summer Analyst', 'Applied recently', 'Applied']]],
    ['Evercore', 0, 'Equity Research', y + 2, { nextLabel: 'Applications open (est.)', nextKind: 'opening', nextDate: A(22) }, [['ER Summer Analyst', 'Opens ~Jan · not applied yet', 'Watching']]],
    ['Lazard', 0, 'Asset Management', y + 2, {}, []], ['Jefferies', 0, 'Sales & Trading', y + 2, {}, []],
    ['Cigna Investment Mgmt', 5, 'Investment Mgmt', y + 1, {}, [['Summer Analyst', 'Bloomfield, CT', 'Accepted']]],
    ['Houlihan Lokey', 1, 'Portfolio Valuation', y + 1, {}, [['Portfolio Valuation Intern', 'Applied in September', 'Applied']]],
    ['Morgan Stanley', 1, 'Operations', y + 1, {}, [['Operations Summer Analyst', 'Applied in September', 'Applied']]],
    ['Raymond James', 1, 'FI Sales & Trading', y + 2, {}, [['FI Sales & Trading Analyst', 'Applied a few weeks ago', 'Applied']]],
  ];
  const ids: Record<string, string> = {};
  for (const [name, stage, group, cyc, x, apps] of F) {
    const id = uid(); ids[name] = id; const hist = [];
    if (stage >= 1) hist.push({ stage: 1, date: A(name === 'Raymond James' ? -24 : name === 'Citi' ? -5 : -60) });
    if (stage >= 2) hist.push({ stage: 2, date: A(-9) }); if (stage >= 3) hist.push({ stage: 3, date: A(-6) }); if (stage >= 5) hist.push({ stage: 5, date: A(-80) });
    const f: Firm = { id, name, stage, group, cycle: String(cyc), created: Date.now() - 60 * 864e5, hist, apps: apps.map(([title, detail, status]) => ({ id: uid(), title, detail, status })), ...x };
    out.push({ col: 'firms', obj: f });
  }
  const C: [string, string, string, string, string, string, Partial<Contact>][] = [
    ['Maya Chen', 'Evercore', 'VP, Equity Research', 'Cold email after info session', 'UT alum, Warm', 'Covers semis; read the latest initiation note before applying\nHappy to intro you to Jordan\nPrefers short emails', { followDate: t, followText: 'Send Maya a thank-you', followKind: 'thanks', checkDate: A(41) }],
    ['Jordan Price', 'Evercore', 'Analyst', 'Intro from Maya', '', '', { followDate: A(2), followText: 'Reach out to Jordan', followKind: 'reach' }],
    ['Daniel Reyes', 'J.P. Morgan', 'Associate, Research', 'UT alumni database', 'UT alum', 'Moved from S&T to research\nResearch wants people who can write', {}],
    ['Kara Singh', 'J.P. Morgan', 'Campus recruiter', 'Recruiting email', '', '', {}],
    ['Priya Nair', 'Bank of America', 'VP, Sales & Trading', 'UT finance club panel', '', '', {}],
    ['Ben Alvarez', 'Jefferies', 'Associate, Equities Trading', 'LinkedIn message', '', '', { followDate: t, followText: 'Check in with Ben Alvarez', followKind: 'check' }],
    ['Megan Hart', 'Lazard', 'Analyst, Asset Mgmt', 'UT alumni database', '', '', {}], ['Sam Patel', 'Lazard', 'Associate', 'Info session', '', '', {}],
    ['Tyler Walsh', 'Cigna Investment Mgmt', 'Analyst, Fixed Income', 'Superday', '', '', {}], ['Nick Grant', 'Raymond James', 'Associate, FI Sales', 'Career fair', '', '', {}],
  ];
  const cid: Record<string, Contact> = {};
  for (const [name, firm, role, howMet, tags, notes, x] of C) { const c: Contact = { id: uid(), name, firmId: ids[firm], role, howMet, tags, notes, created: Date.now() - 50 * 864e5, ...x }; cid[name] = c; out.push({ col: 'contacts', obj: c }); }
  const L: [string, number, Log['type'], string, string, string][] = [
    ['Maya Chen', -1, 'Call', 'Covers semis. Path from analyst to VP and how ER differs from S&T.', 'Read the latest initiation note before applying.', 'Jordan Price, Analyst'],
    ['Maya Chen', -16, 'Email', 'Cold email after the info session. Replied in 2 days and offered a call.', '', ''],
    ['Daniel Reyes', -49, 'Call', 'Referred you for Markets Summer Analyst. Research wants people who can write.', '', ''],
    ['Kara Singh', -6, 'Email', 'First round set: 30 min, video.', '', ''], ['Priya Nair', -12, 'Call', 'Walked through the rates desk. Offered to refer.', '', ''],
    ['Ben Alvarez', -35, 'Call', 'Said to check back after Thanksgiving.', 'Ask when S&T applications open.', ''], ['Megan Hart', -42, 'Call', 'Asked for a one-page stock pitch.', '', ''],
    ['Tyler Walsh', -90, 'Coffee', 'Trading floor is open to interns.', 'Ask the coordinator early about desk placement.', ''],
    ['Daniel Reyes', -3, 'Call', 'Prep call before the first round.', 'Know where the 10-year is that morning.', ''], ['Priya Nair', -8, 'Email', 'Sent a thank-you after applying.', '', ''], ['Nick Grant', -30, 'Email', 'Follow-up after the career fair.', '', ''],
  ];
  for (const [n, dd, type, talked, suggested, connect] of L) { const c = cid[n]; out.push({ col: 'logs', obj: { id: uid(), contactId: c.id, firmId: c.firmId, type, date: A(dd), talked, suggested, connect } as Log }); }
  void d; return out;
}
