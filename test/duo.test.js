import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, step, starts, NO_INPUT, HEARTS, HURRY, START_GAP } from '../src/game.js';
import { createHost, createGuest, pack, unpack } from '../src/duo.js';
import { botInput } from '../src/bot.js';
import { KINDS, crumb } from '../src/enemies.js';
import { ROOMS, BONUS, find, useRoom, H, W } from '../src/level.js';

const pair = (from = {}) => newGame(3, { pair: true, ...from });
const quiet = (g) => { g.enemies = [{ ...crumb(99, 160, 1), wait: 1e9 }]; g.bosses = []; g.giftIn = g.specialIn = 1e9; return g; };
/** Monster auf einen Otter setzen, bis er ein Herz verliert. */
const hit = (g, p) => { p.safe = 0; g.enemies.push({ ...crumb(500 + g.tick, p.x, 1), y: p.y, wait: 0 }); step(g); g.enemies = g.enemies.filter((e) => e.id < 500); };

test('In jedem Raum gibt es links und rechts einen sicheren Startplatz', () => {
  [...ROOMS, BONUS].forEach((r, i) => {
    useRoom(r);
    const [a, b] = starts(r), foes = Object.values(KINDS).flatMap((k) => find(r, k.letter));
    assert.ok(a && b && a.x < W / 2 && b.x > W / 2, `Raum ${i + 1}`);
    for (const p of [a, b]) for (const f of foes) assert.ok(Math.hypot(f.x - p.x, f.y - p.y) >= START_GAP, `Raum ${i + 1}`);
  });
});

test('Beide stehen beim Start still auf festem Boden', () => {
  ROOMS.forEach((r, i) => {
    const g = pair({ room: i }), at = [g.player.y, g.mate.y];
    for (let k = 0; k < 20; k++) step(g);
    assert.deepEqual([g.player.y, g.mate.y], at, `Raum ${i + 1}`);
  });
});

test('Jeder hat eigene Herzen; Schluss ist erst, wenn beide raus sind', () => {
  const g = quiet(pair({ room: 1 }));
  hit(g, g.mate);
  assert.deepEqual([g.player.hearts, g.mate.hearts], [HEARTS, HEARTS - 1]);
  g.player.hearts = 1; hit(g, g.player);
  assert.equal(g.phase, 'play'); assert.ok(g.events.some((e) => e.type === 'down' && !e.mate));
  const { x } = g.player;
  for (let i = 0; i < 30; i++) step(g, { ...NO_INPUT, right: true });
  assert.equal(g.player.x, x, 'wer raus ist, läuft nicht mehr');
  g.mate.hearts = 1; hit(g, g.mate);
  assert.equal(g.phase, 'over');
});

test('Ein Extraherz holt den Partner zurück, sonst kommt er im nächsten Raum mit einem Herz wieder', () => {
  const g = quiet(pair({ room: 1 }));
  g.mate.hearts = 0;
  g.gifts = [{ id: 7, kind: 'heart', x: g.player.x, y: g.player.y, life: 9 }];
  step(g);
  assert.deepEqual([g.player.hearts, g.mate.hearts], [HEARTS, 1]); assert.ok(g.mate.safe > 100);
  g.mate.hearts = 0; g.enemies = [];
  for (let i = 0; i < 400 && g.room === 1; i++) step(g);
  assert.deepEqual([g.room, g.mate.hearts], [2, 1]);
});

test('Ist die Verbindung weg, spielt einer allein weiter', () => {
  const g = quiet(pair({ room: 1 }));
  g.mate.gone = true;
  hit(g, g.mate); assert.equal(g.mate.hearts, HEARTS);
  g.player.hearts = 1; hit(g, g.player);
  assert.equal(g.phase, 'over');
});

test('Zwei Testspieler schaffen Räume und Bosskämpfe', () => {
  for (const room of [0, 4, 11, 18, 24, 9, 29, 49]) {
    const g = pair({ room, god: true });
    for (let i = 0; i < 40000 && g.room === room && g.phase !== 'won'; i++) step(g, botInput(g), botInput(g, g.mate));
    assert.ok(g.room !== room || g.phase === 'won', `Raum ${room + 1}`);
  }
});

test('Tasten überstehen den Weg als Zahl', () => {
  for (const q of [{ left: true, jump: true, blowEdge: true }, { right: true, blow: true, powerEdge: true, auto: true }, { pick: 'fire' }]) {
    const back = unpack(pack(q));
    for (const k of Object.keys({ ...NO_INPUT, ...q })) assert.equal(back[k] || false, q[k] || false, k);
  }
});

/** Zwei Geräte an einer schlechten Leitung: delay und jitter in Schritten, loss = Anteil verlorener Nachrichten. */
function play({ delay, jitter, loss, steps, room = 1, seed = 1 }) {
  let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const wire = [], post = (to) => (m) => { if (rnd() >= loss) wire.push({ at: now + delay + Math.floor(rnd() * jitter), to, m: JSON.parse(JSON.stringify(m)) }); };
  let now = 0;
  const h = pair({ room, god: true });
  const host = createHost(post('guest')), guest = createGuest(post('host'), JSON.parse(JSON.stringify(h)));
  let g = null, off = 0, jumps = 0, wasX = null; const seen = { host: {}, guest: {} };
  for (; now < steps; now++) {
    for (const q of wire.filter((w) => w.at <= now)) (q.to === 'host' ? host : guest).receive(q.m);
    wire.splice(0, wire.length, ...wire.filter((w) => w.at > now));
    host.step(h, botInput(h));
    for (const e of h.events) seen.host[e.type] = (seen.host[e.type] ?? 0) + 1;
    g = guest.step(g ? botInput(g, g.mate) : NO_INPUT);
    for (const e of g.events) seen.guest[e.type] = (seen.guest[e.type] ?? 0) + 1;
    if (g.room === h.room && g.mate.hearts > 0) off += Math.hypot(g.mate.x - h.mate.x, g.mate.y - h.mate.y) > 60 ? 1 : 0;
    const x = g.mate.x + guest.ease[1].x;
    if (wasX !== null && g.room === h.room && g.time > 5 && Math.abs(x - wasX) > 12) jumps++;
    wasX = x;
  }
  return { h, g, off: off / steps, jumps, seen };
}

test('Zwei Geräte bleiben gleich, auch wenn Nachrichten spät kommen oder verloren gehen', () => {
  for (const net of [{ delay: 1, jitter: 1, loss: 0 }, { delay: 4, jitter: 4, loss: 0.05 }, { delay: 8, jitter: 6, loss: 0.15 }]) {
    const { h, g, off, jumps, seen } = play({ ...net, steps: 6000 });
    const note = JSON.stringify({ net, off, jumps, seen });
    assert.ok(h.room > 2, note); assert.ok(Math.abs(h.room - g.room) <= 1, note);
    assert.ok(off < 0.05, note); assert.ok(jumps < 40, note);
    for (const k of ['pop', 'room', 'clear']) assert.ok(Math.abs((seen.host[k] ?? 0) - (seen.guest[k] ?? 0)) <= Math.max(2, seen.host[k] * 0.2), `${k} ${note}`);
  }
});
