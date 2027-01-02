import { readFileSync } from 'fs';
import { join } from 'path';

import { describe, expect, it, jest } from '@jest/globals';
import { JSDOM } from 'jsdom';

import type { Duel } from '@/content/duel';
import { duelCode, duelUrl, readDuel, shortName, type DuelLink } from '../duelLink';

jest.mock('../supabase', () => ({ supabase: null }));

const asked = ['dsa1', 'dsa5', 'sql6', 'oop1', 'net1'];
const host = { name: 'Asha', marks: '11010', seconds: 87 };
const link: DuelLink = { id: 'abcd2345', kind: 'mix', asked, host };
const reply: DuelLink = { ...link, friend: { name: 'Ravi', marks: '11111', seconds: 120, key: 'k23456' } };
const duel: Duel = { id: 'abcd2345', kind: 'mix', asked, picks: [0, 0, 2, 0, null], seconds: 87, at: 1, key: 'h23456', friends: [] };

const page = (hash: string) => {
  const dom = new JSDOM(readFileSync(join(__dirname, '../../../docs/challenge.html'), 'utf8'), { url: `https://example.com/challenge.html${hash}`, runScripts: 'dangerously' });
  const $ = (id: string) => dom.window.document.getElementById(id)!;
  return { title: $('title').textContent, sub: $('sub').textContent, href: $('open').getAttribute('href')!, dom };
};

describe('the challenge link', () => {
  it('carries the challenge there and the result back', () => {
    expect(readDuel(duelCode(link))).toEqual({ is: 'ok', link });
    expect(readDuel(duelCode(reply))).toEqual({ is: 'ok', link: reply });
    expect(readDuel(duelUrl(duel, 'Asha Verma'))).toEqual({ is: 'ok', link });
    const back = readDuel(duelUrl({ ...duel, picks: [0, 0, 0, 0, 0], seconds: 120, key: 'k23456', host }, 'Ravi'));
    expect(back).toEqual({ is: 'ok', link: reply });
  });

  it('is found inside a pasted WhatsApp message', () => {
    expect(readDuel(`[02/01/27, 5:40 pm] Asha: Can you beat me?\n${duelUrl(duel, 'Asha')}\nSent from my phone`)).toEqual({ is: 'ok', link });
  });

  it('is short, and only has letters that no app changes', () => {
    const url = duelUrl({ ...duel, host }, 'Priyadarshini');
    expect(url).toMatch(/^https:\/\/[\w./-]+#[\w-]+$/);
    expect(url.length).toBeLessThan(300);
  });

  it('works with names in any script', () => {
    for (const name of ['आशा', 'José', '😀Ravi', 'தமிழ்']) expect(readDuel(duelCode({ ...link, host: { ...host, name } }))).toMatchObject({ is: 'ok', link: { host: { name } } });
  });

  it('refuses links that were cut short, changed or made up', () => {
    const code = duelCode(link);
    for (const bad of ['', 'hello', 'https://example.com', code.slice(0, -1), code.slice(0, 40), code.replace(/^./, 'X'), 'a'.repeat(5000)]) expect(readDuel(bad)).toEqual({ is: 'broken' });
    for (const wrong of [{ marks: '111' }, { marks: 'abcde' }, { seconds: 0 }, { seconds: 999 }, { seconds: 1.5 }]) expect(readDuel(duelCode({ ...link, host: { ...host, ...wrong } }))).toEqual({ is: 'broken' });
    expect(readDuel(duelCode({ ...link, asked: ['dsa1', 'dsa1', 'sql6', 'oop1', 'net1'] }))).toEqual({ is: 'broken' });
    expect(readDuel(duelCode({ ...link, id: '../../x' }))).toEqual({ is: 'broken' });
  });

  it('asks for an update when this version doesn’t know a question', () => {
    expect(readDuel(duelCode({ ...link, asked: [...asked.slice(1), 'cpp99'] }))).toEqual({ is: 'update' });
  });

  it('shows only a clean first name', () => {
    expect(shortName('  Asha Verma ')).toBe('Asha');
    expect(shortName('')).toBe('Your friend');
    expect(shortName('bitch')).toBe('Your friend');
    expect(shortName('\u202eAsha')).toBe('Asha');
    expect(shortName('x'.repeat(50))).toHaveLength(20);
  });
});

describe('the page the link opens', () => {
  it('names the challenger and opens the app with the same code', () => {
    const { title, href } = page(`#${duelCode({ ...link, host: { ...host, name: 'आशा' } })}`);
    expect(title).toBe('आशा has challenged you');
    expect(href).toMatch(/^intent:\/\/challenge\?c=[\w-]+#Intent;scheme=codeyatra;package=com\.codeyatra\.app;S\.browser_fallback_url=https%3A%2F%2Fplay\.google\.com[^;]*;end$/);
    expect(readDuel(/c=([\w-]+)#/.exec(href)![1])).toMatchObject({ is: 'ok' });
  });

  it('tells the challenger that the friend has finished', () => {
    expect(page(`#${duelCode(reply)}`)).toMatchObject({ title: 'Ravi finished the challenge', sub: 'Open the app to see who won.' });
  });

  it('never runs what a link says, and offers the app without a code', () => {
    const evil = btoa(JSON.stringify([1, 'a', 'b', 'c', ['<img src=x onerror=1>', '1', 1]])).replace(/=+$/, '') + 'aaaa';
    expect(page(`#${evil}`).dom.window.document.querySelectorAll('h1 img')).toHaveLength(0);
    for (const hash of ['', '#x";alert(1)//']) expect(page(hash)).toMatchObject({ title: 'A CodeYatra challenge for you', href: expect.stringMatching(/^https:\/\/play\.google\.com/) as unknown as string });
  });
});
