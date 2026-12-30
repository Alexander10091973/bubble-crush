import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { APP_VERSION, apkUrl, chromeLink, isSamsung, findUpdate, isNewer, platform } from '../src/install.js';

const answer = (version) => async () => ({ json: async () => ({ version }) });

test('Die Version der App stimmt mit package.json überein', () => {
  assert.equal(JSON.parse(readFileSync(new URL('../package.json', import.meta.url))).version, APP_VERSION);
  assert.ok(apkUrl().endsWith(`bubble-crush.apk?v=${APP_VERSION}`));
});

test('Die APK gibt es nur für Android', () => {
  assert.equal(platform({ hostname: 'bubblecrush.invalid', ua: 'Android' }), 'app');
  assert.equal(platform({ ua: 'Mozilla/5.0 (Linux; Android 15)' }), 'android');
  assert.equal(platform({ ua: 'X11; Linux x86_64', touch: 5 }), 'android');
  assert.equal(platform({ ua: 'X11; Linux x86_64' }), null);
  assert.equal(platform({ ua: 'iPhone', touch: 5 }), null);
});

test('Updates: nur neuere Versionen, ohne Netz kein Fehler', async () => {
  assert.ok(isNewer('0.10.0', '0.9.9'));
  assert.ok(!isNewer('1.0.0', '1.0.0'));
  assert.equal(await findUpdate(answer('99.0.0')), '99.0.0');
  assert.equal(await findUpdate(answer(APP_VERSION)), null);
  assert.equal(await findUpdate(answer('<b>9</b>')), null);
  assert.equal(await findUpdate(async () => { throw new Error('offline'); }), null);
});

test('Im Samsung-Browser führt der Weg über Chrome und nimmt die erreichte Welt mit', () => {
  assert.ok(isSamsung('Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36'));
  assert.ok(!isSamsung('Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'));
  assert.match(chromeLink(3), /^intent:\/\/alexander10091973\.github\.io\/bubble-crush\/\?install=3#Intent;scheme=https;package=com\.android\.chrome;/);
});
