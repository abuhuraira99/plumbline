import { questions } from './bank';
import { SECTORS } from './types';
import type { Answer, Assessment, OrgProfile, Store, Workspace } from './types';

export const STORE_KEY = 'plumbline.store';
export const STORE_VERSION = 1;

export function emptyStore(): Store {
  return { version: STORE_VERSION, activeId: null, workspaces: [] };
}

export function uid(prefix = ''): string {
  const c = globalThis.crypto;
  const rand = c && 'randomUUID' in c ? c.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
  return `${prefix}${rand}`;
}

export function newAssessment(profile: OrgProfile, now = new Date()): Assessment {
  return { id: uid('a-'), createdAt: now.toISOString(), profile, answers: {} };
}

export function newWorkspace(profile: OrgProfile, now = new Date()): Workspace {
  return { id: uid('w-'), createdAt: now.toISOString(), assessments: [newAssessment(profile, now)], board: {} };
}

const validIds = new Set(questions.map((q) => q.id));

function cleanAnswers(raw: unknown): Record<string, Answer> {
  const out: Record<string, Answer> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!validIds.has(k) || !v || typeof v !== 'object') continue;
    const a = v as Record<string, unknown>;
    const level = typeof a.level === 'number' && [0, 1, 2, 3].includes(a.level) ? (a.level as Answer['level']) : null;
    const unsure = a.unsure === true;
    if (level === null && !unsure) continue;
    out[k] = { level: unsure ? null : level, unsure: unsure || undefined, note: typeof a.note === 'string' ? a.note.slice(0, 2000) : undefined };
  }
  return out;
}

function cleanProfile(raw: unknown): OrgProfile {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const sector = (SECTORS as readonly string[]).includes(String(p.sector)) ? (p.sector as OrgProfile['sector']) : 'Other';
  return {
    name: String(p.name ?? '').slice(0, 120),
    people: Math.max(1, Math.min(100000, Math.round(Number(p.people) || 1))),
    sector,
    measuredBy: String(p.measuredBy ?? '').slice(0, 60),
    assessor: typeof p.assessor === 'string' && p.assessor ? p.assessor.slice(0, 80) : undefined,
  };
}

/**
 * Validates and migrates anything read from storage or an imported file.
 * Unknown fields are dropped; bad values fall back to safe defaults, so a
 * corrupted or hand-edited file can never crash the app.
 */
export function migrate(raw: unknown): Store {
  if (!raw || typeof raw !== 'object') return emptyStore();
  const r = raw as Record<string, unknown>;
  const workspaces: Workspace[] = Array.isArray(r.workspaces)
    ? (r.workspaces as unknown[]).flatMap((w): Workspace[] => {
        if (!w || typeof w !== 'object') return [];
        const ws = w as Record<string, unknown>;
        const assessments: Assessment[] = Array.isArray(ws.assessments)
          ? (ws.assessments as unknown[]).flatMap((a): Assessment[] => {
              if (!a || typeof a !== 'object') return [];
              const as = a as Record<string, unknown>;
              return [
                {
                  id: typeof as.id === 'string' ? as.id : uid('a-'),
                  createdAt: typeof as.createdAt === 'string' && !Number.isNaN(Date.parse(as.createdAt)) ? as.createdAt : new Date().toISOString(),
                  completedAt: typeof as.completedAt === 'string' ? as.completedAt : undefined,
                  profile: cleanProfile(as.profile),
                  answers: cleanAnswers(as.answers),
                },
              ];
            })
          : [];
        if (assessments.length === 0) return [];
        const board: Workspace['board'] = {};
        if (ws.board && typeof ws.board === 'object') {
          for (const [k, v] of Object.entries(ws.board as Record<string, unknown>)) {
            if (validIds.has(k) && (v === 'todo' || v === 'doing' || v === 'done')) board[k] = v;
          }
        }
        const cap = Number(ws.capacity);
        const ns = ws.northStar as Record<string, unknown> | undefined;
        const ch = ws.charter as Record<string, unknown> | undefined;
        return [
          {
            id: typeof ws.id === 'string' ? ws.id : uid('w-'),
            createdAt: typeof ws.createdAt === 'string' ? ws.createdAt : new Date().toISOString(),
            assessments,
            board,
            capacity: Number.isFinite(cap) && cap >= 1 && cap <= 200 ? Math.round(cap) : undefined,
            northStar: ns && typeof ns.name === 'string' ? { name: String(ns.name).slice(0, 160), definition: String(ns.definition ?? '').slice(0, 400), target: String(ns.target ?? '').slice(0, 160) } : undefined,
            charter:
              ch && typeof ch.purpose === 'string'
                ? {
                    purpose: String(ch.purpose).slice(0, 600),
                    norms: Array.isArray(ch.norms) ? (ch.norms as unknown[]).map((n) => String(n).slice(0, 240)).slice(0, 12) : [],
                    decisions: String(ch.decisions ?? '').slice(0, 600),
                    cadence: String(ch.cadence ?? '').slice(0, 600),
                  }
                : undefined,
            sample: ws.sample === true || undefined,
          },
        ];
      })
    : [];
  const activeId = typeof r.activeId === 'string' && workspaces.some((w) => w.id === r.activeId) ? r.activeId : (workspaces[0]?.id ?? null);
  return { version: STORE_VERSION, activeId, workspaces };
}

export interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

export function load(storage: StorageLike | undefined): Store {
  if (!storage) return emptyStore();
  try {
    const text = storage.getItem(STORE_KEY);
    return text ? migrate(JSON.parse(text)) : emptyStore();
  } catch {
    return emptyStore();
  }
}

/** Returns false when storage is full or blocked (private mode), so the UI can warn instead of crashing. */
export function save(storage: StorageLike | undefined, store: Store): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function latest(ws: Workspace): Assessment {
  return ws.assessments[ws.assessments.length - 1]!;
}
