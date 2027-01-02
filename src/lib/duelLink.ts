// The link of a friend challenge. It carries everything, so no account, server or database is needed:
// the challenge, its question ids and the sender's result; and on the way back, the friend's result too.
// docs/challenge.html, the page the link opens, reads the same format.
import { DUEL, DUEL_SECONDS, mySide, type Duel, type DuelFriend, type DuelSide } from '@/content/duel';
import { questionsOf } from '@/content/duelPaper';
import { hasBlockedWords } from './moderation';

/** Hosted with GitHub Pages from /docs. The challenge is after the #, which browsers never send to the server. */
export const DUEL_BASE = 'https://nitishkchauhan.github.io/CodeYatra/challenge.html';

const VERSION = 1;
const NAME_MAX = 20;

export type DuelLink = { id: string; kind: string; asked: string[]; host: DuelSide; friend?: DuelFriend };
export type DuelRead = { is: 'ok'; link: DuelLink } | { is: 'broken' } | { is: 'update' };

/** The first name, short enough for a score card. Abusive names never reach a friend's screen. */
export function shortName(name: string): string {
  const first = Array.from(name.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, ' ').trim().split(/\s+/)[0]).slice(0, NAME_MAX).join('');
  return first && !hasBlockedWords(first) ? first : 'Your friend';
}

/** Catches a link that was cut short or changed by hand. It is not a lock. */
function checksum(text: string): string {
  let h = 7;
  for (const ch of text) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
  return (h % 1679616).toString(36).padStart(4, '0');
}

const pack = (data: unknown) => {
  const ascii = JSON.stringify(data).replace(/[\u0080-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
  const body = btoa(ascii).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return body + checksum(body);
};

export function duelCode({ id, kind, asked, host, friend }: DuelLink): string {
  const side = (s: DuelSide) => [shortName(s.name), s.marks, s.seconds];
  return pack([VERSION, id, kind, asked.join(' '), side(host), ...(friend ? [[...side(friend), friend.key]] : [])]);
}

/** The link this learner sends: their challenge, or their result back to the friend who sent it. */
export function duelUrl(d: Duel, name: string): string {
  const me = mySide(d, name);
  const code = duelCode({ id: d.id, kind: d.kind, asked: d.asked, host: d.host ?? me, ...(d.host ? { friend: { ...me, key: d.key } } : {}) });
  return `${DUEL_BASE}#${code}`;
}

const isKey = (x: unknown): x is string => typeof x === 'string' && /^[a-z0-9]{4,12}$/.test(x);
function readSide(x: unknown): DuelSide | null {
  if (!Array.isArray(x)) return null;
  const [name, marks, seconds] = x as unknown[];
  if (typeof name !== 'string' || typeof marks !== 'string' || !/^[01]+$/.test(marks) || marks.length !== DUEL.count) return null;
  if (!Number.isInteger(seconds) || (seconds as number) < 1 || (seconds as number) > DUEL_SECONDS) return null;
  return { name: shortName(name), marks, seconds: seconds as number };
}

/** Reads a code, a link, or a whole pasted message with a link in it. Anything can be in there, so everything is checked. */
export function readDuel(text: string): DuelRead {
  const broken: DuelRead = { is: 'broken' };
  const code = /challenge\.html#([\w-]+)/.exec(text)?.[1] ?? /^\s*([\w-]+)\s*$/.exec(text)?.[1];
  if (!code || code.length > 1000) return broken;
  const body = code.slice(0, -4);
  if (checksum(body) !== code.slice(-4)) return broken;
  try {
    const data = JSON.parse(atob(body.replace(/-/g, '+').replace(/_/g, '/'))) as unknown;
    if (!Array.isArray(data)) return broken;
    const [version, id, kind, ids, from, back] = data as unknown[];
    if (typeof version === 'number' && version > VERSION) return { is: 'update' };
    const host = readSide(from);
    if (version !== VERSION || !isKey(id) || typeof kind !== 'string' || typeof ids !== 'string' || !host) return broken;
    const asked = ids.split(' ');
    if (asked.length !== DUEL.count || new Set(asked).size !== DUEL.count) return broken;
    if (!questionsOf(asked)) return { is: 'update' };
    const link: DuelLink = { id, kind, asked, host };
    if (back === undefined) return { is: 'ok', link };
    const friend = readSide(back);
    const key = (back as unknown[])[3];
    return friend && isKey(key) ? { is: 'ok', link: { ...link, friend: { ...friend, key } } } : broken;
  } catch {
    return broken;
  }
}
