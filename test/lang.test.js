import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KO, num, pickLang, setLang, t } from '../src/lang.js';
import { NAME } from '../src/name.js';
import { POWERS } from '../src/powers.js';
import { KINDS } from '../src/enemies.js';
import { BONUS, ROOMS, WORLDS } from '../src/level.js';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const main = read('src/main.js');
const unquote = (s) => s.slice(1, -1).replace(/\\(.)/g, '$1');

/** Alle deutschen Texte des Spiels, aus der Seite, den Aufrufen von t() und den Tabellen. */
function german() {
  const body = read('index.html').split('<body>')[1].replace(/<script.*/s, '');
  const page = [...body.matchAll(/>([^<]+)</g)].map((m) => m[1].trim());
  const attrs = [...body.matchAll(/(?:title|aria-label)="([^"]+)"/g)].map((m) => m[1]);
  const calls = [...main.matchAll(/\bt\(('(?:[^'\\]|\\.)*')/g)].map((m) => unquote(m[1]));
  calls.push(...[...main.matchAll(/showDuo\([^,()]+, ('[^']*')\)/g)].map((m) => unquote(m[1])));
  const cheers = [...main.match(/const CHEERS = (.*);/)[1].matchAll(/'[^']*'|"[^"]*"/g)].map((m) => unquote(m[0]));
  const fire = main.match(/fire: \{ name: ('[^']*'), text: ('[^']*')/).slice(1).map(unquote);
  const tables = [...Object.values(POWERS), ...Object.values(KINDS)].flatMap((p) => [p.name, p.text]);
  return new Set([...page, ...attrs, ...calls, ...cheers, ...fire, ...tables, ...WORLDS, ...ROOMS.map((r) => r.name), BONUS.name]
    .filter((s) => /\p{L}/u.test(s) && s !== NAME));
}

test('Jeder deutsche Text hat eine koreanische Fassung mit denselben Platzhaltern', () => {
  const all = german(), holes = (s) => (s.match(/\{\d\}/g) ?? []).sort().join();
  assert.ok(all.size > 250);
  assert.deepEqual([...all].filter((s) => !KO[s]), [], 'ohne Übersetzung');
  assert.deepEqual(Object.keys(KO).filter((s) => !all.has(s)), [], 'Übersetzung ohne Text');
  for (const [de, ko] of Object.entries(KO)) { assert.equal(holes(ko), holes(de), de); assert.match(ko, /\p{Script=Hangul}/u); }
});

test('Die koreanische Schrift enthält alle benutzten Zeichen', () => {
  const have = read('fonts/jua-zeichen.txt');
  assert.deepEqual([...new Set(read('src/lang.js').match(/\p{Script=Hangul}/gu))].filter((c) => !have.includes(c)), [], 'tools/korean-font.sh laufen lassen');
});

test('Die Sprache folgt der Wahl, sonst dem Gerät; ohne Koreanisch bleibt alles Deutsch', () => {
  assert.deepEqual([pickLang('', 'de-DE'), pickLang('', 'ko-KR'), pickLang('', 'kok'), pickLang('', undefined), pickLang('de', 'ko'), pickLang('ko', 'de'), pickLang('xx', 'en')],
    ['de', 'ko', 'de', 'de', 'de', 'ko', 'de']);
  assert.equal(t('Raum {0}/{1}', 3, 50), 'Raum 3/50'); assert.equal(num(12345), '12.345');
  setLang('ko');
  assert.equal(t('Raum {0}/{1}', 3, 50), '방 3/50'); assert.equal(num(12345), '12,345');
  setLang('de');
});

test('Die koreanische Hilfe verrät keine Geheimnisse', () => {
  const secret = KO['In manchen Räumen steht ein Waschzuber. Jede Blase, die du pustest, macht ihn voller. Behalte ihn im Auge!'];
  assert.doesNotMatch(secret, /넘치|보너스/);
  assert.doesNotMatch(KO['Mehrere Monster auf einmal bringen einen Buchstaben. Was passiert wohl, wenn das Wort fertig ist?'], /하트|2,000/);
});
