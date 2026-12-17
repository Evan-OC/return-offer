// App-wide data: signs the user in, loads their rows from Supabase, keeps a local copy for
// fast/offline starts, and writes changes back (queued and retried if the phone is offline).
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { Session } from '@supabase/supabase-js';
import { supabase, supabaseConfigured } from './supabase';
import { Collection, Data, Settings, settingsOf } from './domain';

type Op = { op: 'put'; col: Collection; id: string; data: unknown } | { op: 'del'; col: Collection; id: string } | { op: 'settings'; data: unknown };
const COLS: Collection[] = ['firms', 'contacts', 'logs', 'cards'];
const EMPTY: Data = { firms: [], contacts: [], logs: [], cards: [], settings: {} };

interface Store {
  session: Session | null; authReady: boolean; ready: boolean; configured: boolean;
  data: Data; settings: Settings; syncing: boolean; lastError: string | null;
  put: <T extends { id: string }>(col: Collection, obj: T) => void;
  putMany: (items: { col: Collection; obj: { id: string } }[]) => void;
  del: (col: Collection, id: string) => void;
  saveSettings: (patch: Partial<Settings>) => void;
  deleteAll: () => Promise<void>;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}
const Ctx = createContext<Store | null>(null);
export const useData = () => { const s = useContext(Ctx); if (!s) throw new Error('useData outside DataProvider'); return s; };

const cacheKey = (u: string) => `ro-cache-${u}`;
const queueKey = (u: string) => `ro-queue-${u}`;
const readJSON = <T,>(k: string, fallback: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; } };
const writeJSON = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full: data is still in Supabase */ } };

async function fetchAll(col: Collection) {
  const out: { id: string; data: object }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from(col).select('id,data').range(from, from + 999);
    if (error) throw error;
    out.push(...(data as { id: string; data: object }[]));
    if (!data || data.length < 1000) break;
  }
  return out.map((r) => ({ ...r.data, id: r.id }));
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<Data>(EMPTY);
  const [syncing, setSyncing] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const dataRef = useRef<Data>(EMPTY);
  const userRef = useRef<string | null>(null);
  const flushing = useRef(false);

  const commit = useCallback((next: Data) => {
    dataRef.current = next; setData(next);
    if (userRef.current) writeJSON(cacheKey(userRef.current), next);
  }, []);

  const flush = useCallback(async () => {
    const u = userRef.current; if (!u || flushing.current) return;
    flushing.current = true;
    try {
      let q = readJSON<Op[]>(queueKey(u), []);
      while (q.length) {
        const op = q[0];
        const res = op.op === 'put' ? await supabase.from(op.col).upsert({ user_id: u, id: op.id, data: op.data, updated_at: new Date().toISOString() }, { onConflict: 'user_id,id' })
          : op.op === 'del' ? await supabase.from(op.col).delete().eq('id', op.id)
          : await supabase.from('profiles').upsert({ user_id: u, data: op.data, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
        if (res.error) { setLastError(res.error.message); break; }
        q = q.slice(1); writeJSON(queueKey(u), q);
      }
      if (!q.length) setLastError(null);
    } catch (e) { setLastError(e instanceof Error ? e.message : 'Offline'); }
    finally { flushing.current = false; }
  }, []);

  const enqueue = useCallback((ops: Op[]) => {
    const u = userRef.current; if (!u) return;
    // Collapse repeated writes to the same row so the queue stays small offline.
    let q = readJSON<Op[]>(queueKey(u), []);
    for (const op of ops) {
      if (op.op === 'settings') q = q.filter((x) => x.op !== 'settings');
      else q = q.filter((x) => !(x.op !== 'settings' && x.col === op.col && x.id === op.id));
      q.push(op);
    }
    writeJSON(queueKey(u), q); void flush();
  }, [flush]);

  const load = useCallback(async (u: string) => {
    setSyncing(true);
    try {
      const [firms, contacts, logs, cards] = await Promise.all(COLS.map(fetchAll));
      const { data: prof } = await supabase.from('profiles').select('data').eq('user_id', u).maybeSingle();
      // Apply anything still queued from offline use on top of the server copy.
      const next: Data = { firms, contacts, logs, cards, settings: (prof?.data as Partial<Settings>) || {} } as Data;
      for (const op of readJSON<Op[]>(queueKey(u), [])) {
        if (op.op === 'settings') next.settings = op.data as Partial<Settings>;
        else if (op.op === 'del') (next[op.col] as { id: string }[]) = (next[op.col] as { id: string }[]).filter((x) => x.id !== op.id);
        else { const list = next[op.col] as { id: string }[]; const i = list.findIndex((x) => x.id === op.id); const row = { ...(op.data as object), id: op.id }; if (i < 0) list.push(row); else list[i] = row; }
      }
      commit(next); setLastError(null); void flush();
    } catch (e) { setLastError(e instanceof Error ? e.message : 'Could not load'); }
    finally { setSyncing(false); setReady(true); }
  }, [commit, flush]);

  useEffect(() => {
    if (!supabaseConfigured) { setAuthReady(true); return; }
    supabase.auth.getSession().then(({ data: s }) => { setSession(s.session); setAuthReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const u = session?.user.id ?? null;
    if (u === userRef.current) return;
    userRef.current = u;
    if (!u) { commit(EMPTY); setReady(false); return; }
    const cached = readJSON<Data | null>(cacheKey(u), null);
    if (cached) { commit(cached); setReady(true); }
    void load(u);
  }, [session, commit, load]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active' && userRef.current) void load(userRef.current); });
    return () => sub.remove();
  }, [load]);

  const put = useCallback(<T extends { id: string }>(col: Collection, obj: T) => {
    const cur = dataRef.current, list = cur[col] as unknown as T[];
    const i = list.findIndex((x) => x.id === obj.id);
    const nextList = i < 0 ? [...list, obj] : list.map((x) => (x.id === obj.id ? obj : x));
    commit({ ...cur, [col]: nextList });
    const { id, ...rest } = obj; enqueue([{ op: 'put', col, id, data: rest }]);
  }, [commit, enqueue]);

  const putMany = useCallback((items: { col: Collection; obj: { id: string } }[]) => {
    let cur = dataRef.current; const ops: Op[] = [];
    for (const { col, obj } of items) {
      const list = cur[col] as { id: string }[]; const i = list.findIndex((x) => x.id === obj.id);
      cur = { ...cur, [col]: i < 0 ? [...list, obj] : list.map((x) => (x.id === obj.id ? obj : x)) };
      const { id, ...rest } = obj; ops.push({ op: 'put', col, id, data: rest });
    }
    commit(cur); enqueue(ops);
  }, [commit, enqueue]);

  const del = useCallback((col: Collection, id: string) => {
    const cur = dataRef.current;
    commit({ ...cur, [col]: (cur[col] as { id: string }[]).filter((x) => x.id !== id) });
    enqueue([{ op: 'del', col, id }]);
  }, [commit, enqueue]);

  const saveSettings = useCallback((patch: Partial<Settings>) => {
    const cur = dataRef.current; const settings = { ...cur.settings, ...patch };
    commit({ ...cur, settings }); enqueue([{ op: 'settings', data: settings }]);
  }, [commit, enqueue]);

  const deleteAll = useCallback(async () => {
    const u = userRef.current; if (!u) return;
    const look = dataRef.current.settings.look;
    writeJSON(queueKey(u), []);
    for (const col of COLS) await supabase.from(col).delete().eq('user_id', u);
    const settings = { look, onboarded: false };
    await supabase.from('profiles').upsert({ user_id: u, data: settings, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
    commit({ ...EMPTY, settings });
  }, [commit]);

  const value = useMemo<Store>(() => ({
    session, authReady, ready, configured: supabaseConfigured, data, settings: settingsOf(data), syncing, lastError,
    put, putMany, del, saveSettings, deleteAll,
    refresh: async () => { if (userRef.current) await load(userRef.current); },
    signOut: async () => { await supabase.auth.signOut(); },
  }), [session, authReady, ready, data, syncing, lastError, put, putMany, del, saveSettings, deleteAll, load]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
