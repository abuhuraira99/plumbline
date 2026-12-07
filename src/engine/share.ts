import { questions } from './bank';
import { SECTORS } from './types';
import type { Answer, Assessment, Level, OrgProfile, Sector } from './types';

/**
 * Share links carry a read-only copy of one assessment in the URL fragment
 * (#r=...). Browsers never send the fragment to the server, so the readout
 * stays private between the sender and whoever they give the link to.
 *
 * Format v1: "1." + base64url(JSON profile) + "." + one character per question
 * in bank order: "0"-"3" for a level, "u" for "Not sure", "-" for unanswered.
 */
const ENCODING_VERSION = '1';

function b64urlEncode(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(text: string): string {
  const pad = text.length % 4 === 0 ? '' : '='.repeat(4 - (text.length % 4));
  const bin = atob(text.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeAnswers(answers: Record<string, Answer>): string {
  return questions
    .map((q) => {
      const a = answers[q.id];
      if (!a) return '-';
      if (a.unsure) return 'u';
      if (a.level === null || a.level === undefined) return '-';
      return String(a.level);
    })
    .join('');
}

export function decodeAnswers(code: string): Record<string, Answer> {
  const out: Record<string, Answer> = {};
  questions.forEach((q, i) => {
    const c = code[i];
    if (c === 'u') out[q.id] = { level: null, unsure: true };
    else if (c && /[0-3]/.test(c)) out[q.id] = { level: Number(c) as Level };
  });
  return out;
}

export function encodeShare(a: Pick<Assessment, 'profile' | 'answers' | 'createdAt'>): string {
  const p = { n: a.profile.name, p: a.profile.people, s: a.profile.sector, m: a.profile.measuredBy, x: a.profile.assessor ?? '', d: a.createdAt.slice(0, 10) };
  return `${ENCODING_VERSION}.${b64urlEncode(JSON.stringify(p))}.${encodeAnswers(a.answers)}`;
}

export interface SharedReadout {
  profile: OrgProfile;
  answers: Record<string, Answer>;
  date: string;
}

export function decodeShare(token: string): SharedReadout | null {
  try {
    const [v, profile, code] = token.split('.');
    if (v !== ENCODING_VERSION || !profile || code === undefined) return null;
    if (code.length !== questions.length || !/^[0-3u-]+$/.test(code)) return null;
    const p = JSON.parse(b64urlDecode(profile)) as { n?: unknown; p?: unknown; s?: unknown; m?: unknown; x?: unknown; d?: unknown };
    const sector = (SECTORS as readonly string[]).includes(String(p.s)) ? (p.s as Sector) : 'Other';
    const people = Math.max(1, Math.min(100000, Math.round(Number(p.p) || 1)));
    return {
      profile: {
        name: String(p.n ?? '').slice(0, 120),
        people,
        sector,
        measuredBy: String(p.m ?? '').slice(0, 60),
        assessor: String(p.x ?? '').slice(0, 80) || undefined,
      },
      answers: decodeAnswers(code),
      date: /^\d{4}-\d{2}-\d{2}$/.test(String(p.d)) ? String(p.d) : '',
    };
  } catch {
    return null;
  }
}
