import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  latest,
  load,
  migrate,
  newAssessment,
  newWorkspace,
  sampleWorkspace,
  save,
  type Answer,
  type Assessment,
  type OrgProfile,
  type Store,
  type StoryState,
  type TeamCharter,
  type Workspace,
} from '../engine';

function storage(): Storage | undefined {
  try {
    return typeof window !== 'undefined' ? window.localStorage : undefined;
  } catch {
    return undefined;
  }
}

interface Ctx {
  store: Store;
  active: Workspace | null;
  current: Assessment | null;
  saveOk: boolean;
  createWorkspace: (p: OrgProfile) => Workspace;
  openSample: () => void;
  setActive: (id: string) => void;
  removeWorkspace: (id: string) => void;
  answer: (qid: string, a: Answer | null) => void;
  updateProfile: (p: Partial<OrgProfile>) => void;
  complete: () => void;
  remeasure: () => void;
  setStory: (id: string, s: StoryState) => void;
  setCapacity: (n: number) => void;
  setNorthStar: (ns: Workspace['northStar']) => void;
  setCharter: (c: TeamCharter) => void;
  importJson: (text: string) => { ok: boolean; message: string };
  exportJson: () => string;
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Store>(() => load(storage()));
  const [saveOk, setSaveOk] = useState(true);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setSaveOk(save(storage(), store));
  }, [store]);

  // Keep several open tabs in step.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'plumbline.store' && e.newValue) {
        try {
          setStore(migrate(JSON.parse(e.newValue)));
        } catch {
          /* ignore a half-written value */
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const active = useMemo(() => store.workspaces.find((w) => w.id === store.activeId) ?? null, [store]);
  const current = active ? latest(active) : null;

  const patchActive = useCallback((fn: (w: Workspace) => Workspace) => {
    setStore((s) => ({ ...s, workspaces: s.workspaces.map((w) => (w.id === s.activeId ? fn(w) : w)) }));
  }, []);

  const patchCurrent = useCallback(
    (fn: (a: Assessment) => Assessment) => {
      patchActive((w) => ({ ...w, assessments: [...w.assessments.slice(0, -1), fn(latest(w))] }));
    },
    [patchActive],
  );

  const value: Ctx = {
    store,
    active,
    current,
    saveOk,
    createWorkspace: (p) => {
      const ws = newWorkspace(p);
      setStore((s) => ({ ...s, activeId: ws.id, workspaces: [...s.workspaces, ws] }));
      return ws;
    },
    openSample: () => {
      // Always load a fresh copy, so a sample saved by an older version is replaced.
      setStore((s) => {
        const ws = sampleWorkspace();
        return { ...s, activeId: ws.id, workspaces: [...s.workspaces.filter((w) => !w.sample), ws] };
      });
    },
    setActive: (id) => setStore((s) => ({ ...s, activeId: id })),
    removeWorkspace: (id) =>
      setStore((s) => {
        const workspaces = s.workspaces.filter((w) => w.id !== id);
        return { ...s, workspaces, activeId: s.activeId === id ? (workspaces[0]?.id ?? null) : s.activeId };
      }),
    answer: (qid, a) =>
      patchCurrent((as) => {
        const answers = { ...as.answers };
        if (a === null) delete answers[qid];
        else answers[qid] = a;
        return { ...as, answers };
      }),
    updateProfile: (p) => patchCurrent((as) => ({ ...as, profile: { ...as.profile, ...p } })),
    complete: () => patchCurrent((as) => ({ ...as, completedAt: as.completedAt ?? new Date().toISOString() })),
    remeasure: () =>
      patchActive((w) => {
        const prev = latest(w);
        // A re-measure starts from the previous answers, so people only change what changed.
        const next = { ...newAssessment(prev.profile), answers: { ...prev.answers } };
        return { ...w, assessments: [...w.assessments, next] };
      }),
    setStory: (id, st) => patchActive((w) => ({ ...w, board: { ...w.board, [id]: st } })),
    setCapacity: (n) => patchActive((w) => ({ ...w, capacity: Math.max(1, Math.min(200, Math.round(n))) })),
    setNorthStar: (ns) => patchActive((w) => ({ ...w, northStar: ns })),
    setCharter: (c) => patchActive((w) => ({ ...w, charter: c })),
    importJson: (text) => {
      try {
        const parsed = JSON.parse(text);
        const incoming = migrate(parsed);
        if (incoming.workspaces.length === 0) return { ok: false, message: 'That file has no Plumbline workspaces in it.' };
        setStore((s) => {
          const ids = new Set(s.workspaces.map((w) => w.id));
          const add = incoming.workspaces.map((w) => (ids.has(w.id) ? { ...w, id: `${w.id}-copy` } : w));
          return { ...s, activeId: add[0]!.id, workspaces: [...s.workspaces, ...add] };
        });
        return { ok: true, message: `Imported ${incoming.workspaces.length} workspace${incoming.workspaces.length > 1 ? 's' : ''}.` };
      } catch {
        return { ok: false, message: 'That file is not valid JSON. Export a fresh copy from Plumbline and try again.' };
      }
    },
    exportJson: () => JSON.stringify({ ...store, exportedAt: new Date().toISOString(), app: 'plumbline' }, null, 2),
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore(): Ctx {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useStore outside StoreProvider');
  return c;
}

export function download(filename: string, text: string, type = 'application/json') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers and non-secure contexts.
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

export function slug(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'organisation'
  );
}
