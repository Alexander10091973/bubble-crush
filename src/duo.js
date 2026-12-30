// Zu zweit auf zwei Geräten: hält beide Spiele gleich. Kennt kein Netz, nur Nachrichten.
//
// Der Gastgeber rechnet, was gilt. Der Gast schickt seine Tasten und bekommt etwa 20-mal pro Sekunde den ganzen Zustand.
// Damit seine Figur trotzdem sofort reagiert, rechnet er selbst voraus: Zustand übernehmen, die eigenen Tasten,
// die der Gastgeber noch nicht kannte, noch einmal darauf anwenden. Das geht, weil step() bei gleichen Eingaben immer dasselbe tut.
import { step } from './game.js';
import { CHOICES } from './powers.js';

const HELD = ['left', 'right', 'jump', 'blow', 'auto'], EDGES = ['jumpEdge', 'blowEdge', 'powerEdge'];
const HELD_BITS = (1 << HELD.length) - 1;
/** Eingabe als Zahl und zurück; pick = ausgesuchte Kraft. */
export const pack = (input) => [...HELD, ...EDGES].reduce((n, k, i) => n | (input[k] ? 1 << i : 0), 0) | (CHOICES.indexOf(input.pick) + 1) << 8;
export function unpack(n) {
  const out = {};
  [...HELD, ...EDGES].forEach((k, i) => { out[k] = !!(n & (1 << i)); });
  if (n >> 8) out.pick = CHOICES[(n >> 8) - 1];
  return out;
}
/** Zwei Eingaben in einem Schritt: gehalten gilt die neuere, ein Tastendruck geht nicht verloren. */
const merge = (old, now) => (now & HELD_BITS) | ((old | now) & ~HELD_BITS & 0xff) | ((now >> 8 || old >> 8) << 8);

const SNAP_EVERY = 3, RESEND = 12, AHEAD = 45, CHECK = 45, NEAR = 15;

/** Beim Gastgeber. send(Nachricht) darf Nachrichten verlieren. */
export function createHost(send) {
  let queue = new Map(), ack = 0, last = 0, steps = 0, sent = 0, least = Infinity, news = [];
  const take = () => { const n = Math.min(...queue.keys()), bits = queue.get(n); queue.delete(n); ack = n; return bits; };
  /** Tasten des Gasts für diesen Schritt. Fehlen sie, bleibt gedrückt, was gedrückt war. */
  function next() {
    least = Math.min(least, queue.size);
    if (!queue.size) return (last &= HELD_BITS);
    last = take();
    if (steps % CHECK === 0) { // staut sich dauerhaft etwas, aufholen, sonst reagiert die Figur immer später
      for (let i = least; i > 2 && queue.size; i--) last = merge(last, take());
      least = Infinity;
    }
    return last;
  }
  return {
    receive({ from, keys }) { keys.forEach((bits, i) => { if (from + i > ack) queue.set(from + i, bits); }); },
    step(g, input) {
      steps++;
      const mine = pack(input);
      step(g, input, unpack(next()));
      for (const e of g.events) news.push({ ...e, at: g.tick });
      news = news.filter((e) => g.tick - e.at < 20 && e.at <= g.tick);
      if (steps % SNAP_EVERY === 0) send({ n: ++sent, ack, keys: mine & HELD_BITS, news, g: { ...g, events: [] } });
      return g;
    },
  };
}

/** Beim Gast. first ist der Zustand, mit dem es losgeht. */
export function createGuest(send, first) {
  let g = first, seq = 0, seen = 0, pending = [], hostKeys = 0, shown = [], extra = [];
  const ease = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
  // Raumwechsel nie voraussagen: Der nächste Raum kommt immer vom Gastgeber.
  const ahead = (bits) => { if (!(g.phase === 'clear' && g.timer <= 1)) step(g, unpack(hostKeys), unpack(bits)); else g.events = []; };
  const spots = () => [g.player, g.mate].map((p, i) => ({ x: p.x + ease[i].x, y: p.y + ease[i].y }));
  return {
    /** Zuletzt vom Gastgeber bestätigt; Ende und Auswahl gelten erst dann. */
    sure: { phase: first.phase, choosing: first.choosing },
    /** So weit liegen die gezeigten Figuren noch neben der berechneten Stelle, damit Korrekturen nicht ruckeln. */
    ease,
    receive(m) {
      if (m.n <= seen) return; // überholt
      seen = m.n;
      const was = spots(), room = `${g.room} ${g.bonus}`;
      g = m.g; hostKeys = m.keys;
      Object.assign(this.sure, { phase: g.phase, choosing: g.choosing });
      pending = pending.filter((q) => q.seq > m.ack);
      for (const q of pending) ahead(q.bits);
      for (const e of m.news) { // was hier noch nicht zu sehen war, nachreichen
        if (shown.some((s) => s.host && s.type === e.type && s.at === e.at)) continue;
        const twin = shown.find((s) => !s.host && !s.used && s.type === e.type && Math.abs(s.at - e.at) <= NEAR);
        if (twin) twin.used = true; else extra.push(e);
        shown.push({ type: e.type, at: e.at, host: true });
      }
      const now = [g.player, g.mate];
      was.forEach((p, i) => {
        const x = p.x - now[i].x, y = p.y - now[i].y, far = room !== `${g.room} ${g.bonus}` || Math.hypot(x, y) > 48;
        Object.assign(ease[i], far ? { x: 0, y: 0 } : { x, y });
      });
    },
    /** Ein Schritt mit den eigenen Tasten; gibt den Zustand zurück, neue Ereignisse stehen in g.events. */
    step(input) {
      for (const e of ease) { e.x *= 0.82; e.y *= 0.82; }
      if (pending.length < AHEAD) {
        pending.push({ seq: ++seq, bits: pack(input) });
        ahead(pending.at(-1).bits);
        for (const e of g.events) shown.push({ type: e.type, at: g.tick });
      } else g.events = []; // der Gastgeber antwortet gerade nicht: warten
      if (shown.length > 80) shown = shown.slice(-60);
      const late = pending.slice(-RESEND);
      if (late.length) send({ from: late[0].seq, keys: late.map((q) => q.bits) });
      g.events.push(...extra); extra = [];
      return g;
    },
  };
}
