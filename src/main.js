// Bildschirm, Menüs und Spieltakt.
import { newGame, step, fireLine, howClose, HURRY, lifeAt, W, H, HEARTS, NO_INPUT, VERSION } from './game.js';
import { ROOMS, WORLDS, PER_WORLD, roomOf } from './level.js';
import { POWERS, CHOICES, CHEST_FIRE } from './powers.js';
import { KINDS, make } from './enemies.js';
import { createInput, placePads, placeBar } from './input.js';
import { botInput } from './bot.js';
import * as art from './art.js';
import * as bossArt from './bossart.js';
import * as audio from './audio.js';
import { setMusic, tempo } from './music.js';
import { keepGame, keptGame, reach, reachedWorld } from './save.js';
import * as online from './online.js';
import { LANGS, current, num, pickLang, setLang, t, translatePage } from './lang.js';
import { createHost, createGuest } from './duo.js';
import { createLink, canLink, cleanCode, CODE_LENGTH } from './link.js';
import { platform, findUpdate, apkUrl, isSamsung, chromeLink, inviteLink, APP_VERSION } from './install.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage'), ctx = stage.getContext('2d', { alpha: false });
const KEY = 'seifenwerk'; // alter Arbeitstitel; bleibt, damit gespeicherte Fortschritte erhalten sind
const store = { size: 100, swap: false, sound: true, music: true, vib: true, spring: false, design: '', lang: '', best: 0, tips: 0, god: true };
try { Object.assign(store, JSON.parse(localStorage.getItem(KEY)) ?? {}); } catch { /* kein Speicher: Startwerte */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* geht auch ohne */ } };
setLang(pickLang(store.lang, navigator.language)); translatePage(document);

const demo = () => { const g = newGame(Date.now(), { room: Math.floor(Math.random() * 9) }); g.player.hearts = 99; return g; };
let game = demo(), mode = 'title', device = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys';
let view = { s: 1, x: 0, y: 0, dpr: 1 }, room = null, sparks = art.createSparks(), pads = null, back = 'title', endWait = 0, painted = null, slide = null; // slide: laufender Raumwechsel
/* Zu zweit: net = { host, link, side, running, pick }; side gleicht die Geräte ab (duo.js). Der Gastgeber steuert game.player, der Gast game.mate. */
let net = null, local = false; // local: zu zweit an diesem Gerät, mit Tastatur oder Gamepads
const setLocal = (v) => { local = v; input.setPair(v); };
const me = () => (net && !net.host && game.mate) || game.player;
const otters = () => (game.mate ? [game.player, game.mate] : [game.player]);
const eased = (p, i) => { const e = !net?.host && net?.side?.ease[i]; return e ? { ...p, x: p.x + e.x, y: p.y + e.y } : p; };
const CROP = 9; // so viel der Seitenwände bleibt unsichtbar, dafür ist auf dem Handy alles größer

const input = createInput({
  layer: $('touch'),
  onDevice(d) { if (d !== device) { device = d; layout(); if (mode === 'duo') duoText(); } },
  onMenu(k) { if (mode === 'pick') nav(k === 'jump' ? 0 : k === 'left' ? -1 : 1); },
  onPause() { if (mode === 'play') openPause(); else if (mode === 'pause') resume(); },
});

/* ---- Aufgehobene Kraft: aussuchen und auslösen ---- */
const KRAFT = { ...POWERS, fire: { name: 'Feuer', text: '{0} Feuerkugeln, treffen Endgegner besonders stark' } };
const kraft = (kind) => t(KRAFT[kind].name);
const icon = (cv, kind) => { cv.width = cv.height = 88; const g = cv.getContext('2d'); g.scale(4, 4); art.badge(g, kind, 11, 10.6, 10); };
const showPower = () => !!game.held && mode === 'play' && !game.bonus;
let powerShown = '';
function powerButton() {
  const b = $('powerBtn'), key = showPower() ? game.held : '';
  b.classList.toggle('glow', game.bosses.length > 0);
  if (key + current() === powerShown) return;
  powerShown = key + current(); b.hidden = !key;
  if (key) { icon(b.querySelector('canvas'), key); b.title = b.ariaLabel = t('Kraft auslösen: {0}', kraft(key)); }
  layout();
}
$('powerBtn').onclick = () => { input.power(); $('powerBtn').blur(); };
let pickAt = 0;
for (const kind of CHOICES) {
  const b = document.createElement('button'), cv = document.createElement('canvas'), name = document.createElement('b'), text = document.createElement('small');
  icon(cv, kind); b.dataset.kind = kind;
  b.append(cv, name, text);
  b.onclick = () => {
    if (mode !== 'pick' || performance.now() - pickAt < 600) return; // der Daumen war noch beim Spielen
    if (net) { net.pick = kind; return; } // gilt, sobald der Gastgeber es bestätigt
    step(game, { ...NO_INPUT, pick: kind });
    setMode('play'); game.events.forEach(react); autosave();
  };
  $('choices').append(b);
}
function openPick() {
  pickAt = performance.now();
  $('pickNote').textContent = game.held ? t('Du hast noch: {0}. Eine neue Kraft ersetzt sie.', kraft(game.held)) : '';
  for (const b of $('choices').children) {
    const { kind } = b.dataset;
    b.classList.toggle('on', kind === game.held);
    b.querySelector('b').textContent = kraft(kind); b.querySelector('small').textContent = t(KRAFT[kind].text, CHEST_FIRE);
  }
  setMode('pick'); keepNow();
}
/** Auswahl mit Pfeiltasten oder Gamepad; 0 = nehmen. */
function nav(d) {
  const list = [...$('choices').children], i = list.indexOf(document.activeElement);
  if (d) list[i < 0 ? 0 : (i + d + list.length) % list.length].focus(); else list[i]?.click();
}
addEventListener('keydown', (e) => {
  if (mode !== 'pick' || e.repeat && (e.preventDefault(), true)) return; // gehaltene Tasten vom Spielen wählen nichts aus
  const d = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -1, ArrowDown: 1 }[e.code];
  if (d) { e.preventDefault(); nav(d); }
});

/* ---- Aufteilung: Spielfeld immer ganz sichtbar, Finger daneben oder darunter ---- */
const BAR = 40; // so hoch ist der Streifen für die Farbreihenfolge, wenn sonst nirgends Platz ist
function layout(strip = 0) {
  const w = innerWidth, h = innerHeight, touch = device === 'touch', k = store.size / 100;
  const css = getComputedStyle(document.documentElement), inset = (v) => parseFloat(css.getPropertyValue(v)) || 0;
  const probe = $('hud'); // sichere Ränder lassen sich nur über ein Element messen
  probe.className = 'side';
  const top = Math.max(0, parseFloat(getComputedStyle(probe).top) - 12 || inset('--t'));
  const portrait = touch && h > w * 1.05;
  let s, x, y;
  if (portrait) {
    const strip = 52 + top;
    s = Math.min(w / (W - 2 * CROP), (h - strip - 190 * k) / H);
    x = (w - W * s) / 2; y = strip;
  } else {
    s = Math.min(w / W, h / H);
    const sides = (w - W * s) / 2 >= 100;
    if (!sides || strip) s = Math.min(w / W, (h - 54 - top - strip) / H);
    x = (w - W * s) / 2; y = sides && !strip ? (h - H * s) / 2 : 54 + top;
  }
  const side = !portrait && x >= 100 && !strip;
  probe.className = side ? 'side' : 'top';
  const dpr = Math.min(devicePixelRatio || 1, 2.5);
  stage.width = Math.round(w * dpr); stage.height = Math.round(h * dpr);
  const under = y + H * s;
  view = { s, x, y, dpr, w, h };

  const at = placePads({ w, h, k, portrait, under: under + (portrait ? strip : 0), side: portrait ? 0 : x, swap: store.swap, top });
  pads = { ...at, power: showPower() ? at.power : null };
  const power = touch ? at.power : { x: w - 40, y: 96 + top }; // ohne Touch unter der Pausentaste
  $('powerBtn').style.left = `${power.x}px`; $('powerBtn').style.top = `${power.y}px`; $('powerBtn').style.pointerEvents = touch ? 'none' : '';
  $('powerBtn').querySelector('span').textContent = touch ? t('Kraft') : 'E';
  if (game.order && mode !== 'title') { // die Farbreihenfolge steht außerhalb des Spielfelds
    const taken = [...(touch ? [at.jump, at.blow, at.stick] : []), ...(showPower() ? [{ ...power, r: 29 * (touch ? at.k : k) + 6 }] : [])];
    view.bar = strip ? { x: w / 2, y: under + strip / 2, k: 1.2 } : placeBar({ w, h, portrait, under, side: x, top, ...art.orderSize(game.order), pads: taken });
    if (!view.bar) { layout(BAR); return; }
  }
  document.documentElement.style.setProperty('--k', touch ? at.k : k);
  $('touch').hidden = !(touch && mode === 'play');
  input.setPads(pads, store.swap);
  $('keys').textContent = touch
    ? t('Links ziehen zum Laufen, rechts springen und pusten.')
    : t('Laufen: A/D oder Pfeile. Springen: W oder Pfeil hoch. Pusten: Leertaste oder Enter. Kraft: E.');

  paint();
}

/** Raumbild neu zeichnen, wenn sich Raum oder Größe ändert. */
function paint() {
  const px = view.s * view.dpr;
  painted = roomOf(game);
  document.documentElement.style.setProperty('--deep', art.lookOf(painted).side);
  room = document.createElement('canvas');
  room.width = Math.ceil(W * px); room.height = Math.ceil(H * px);
  const g = room.getContext('2d', { alpha: false });
  g.scale(px, px); art.paintRoom(g, painted);
}

/** Farbreihenfolge und Touch-Knöpfe über alles malen, auch neben das Spielfeld. */
function controls() {
  const { s, x, y, dpr } = view;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (game.order && view.bar && mode !== 'title' && !slide) art.orderBar(ctx, game.order, game.tick - game.order.since, game.tick, { x: x + W / 2 * s, y: y + 104 * s, k: 2 * s }, view.bar);
  if ($('touch').hidden || !input.shown()) return;
  art.drawPads(ctx, pads, input.shown(), [t('Pusten'), t('Springen')]);
}

const you = () => t('Du'); // in draw() heißt t die Zeit
function draw() {
  const { s, x, y, dpr } = view, t = game.tick;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (roomOf(game) !== painted) layout(); // malt auch das Raumbild
  ctx.fillStyle = art.lookOf(painted).side; ctx.fillRect(0, 0, stage.width, stage.height);
  ctx.save();
  ctx.setTransform(dpr * s, 0, 0, dpr * s, x * dpr, y * dpr);
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  if (slide) { // alter Raum wandert nach oben hinaus, der neue rückt nach, der Otter schwebt in einer Blase mit
    const q = slide.t / SLIDE, k = q * q * (3 - 2 * q), rise = Math.sin(q * Math.PI) * 30;
    ctx.drawImage(slide.old, 0, -H * k, W, H);
    ctx.drawImage(room, 0, H * (1 - k), W, H);
    otters().forEach((p, i) => {
      if (p.gone) return;
      const from = slide.at[i] ?? p, x1 = from.x + (p.x - from.x) * k, y1 = from.y + (p.y - from.y) * k - rise;
      art.otter(ctx, { ...p, x: x1, y: y1, vy: 0, safe: 0, ground: false }, slide.t, art.COATS[i]);
      art.film(ctx, x1, y1 - 14, 23, slide.t, false, 1);
    });
    ctx.restore();
    return;
  }
  ctx.drawImage(room, 0, 0, W, H);
  if (game.tub) art.drawTub(ctx, roomOf(game).tub, game.tub, t);
  for (const it of game.items) art.item(ctx, it, t);
  for (const it of game.gifts) art.gift(ctx, it, t);
  for (const f of game.flames) art.drawFlame(ctx, f, t);
  for (const e of game.enemies) if (e.wait < 1e4) art.drawBeing(ctx, e, t, 0, !!game.powers.frost);
  for (const b of game.bosses) bossArt.drawBoss(ctx, b, t, !!game.powers.frost);
  for (const q of game.balls ?? []) art.drawBall(ctx, q, t);
  for (const d of game.drops) art.drawDrop(ctx, d);
  otters().forEach((q, i) => {
    if (game.mate && (q.gone || q.hearts <= 0)) return;
    const p = eased(q, i);
    art.otter(ctx, p, t, art.COATS[i]); if (p.fire) art.drawFires(ctx, p, t, fireLine(game, p));
    if (local && mode === 'play' && game.time < 150) art.tag(ctx, p, `${i + 1}`, art.COATS[i].scarf);
    if (net && q === me() && game.time < 150) art.tag(ctx, p, you(), art.COATS[i].scarf);
  });
  for (const b of game.bubbles) art.drawBubble(ctx, b, t);
  for (const q of game.shots) art.drawShot(ctx, q, t);
  bossArt.drawAttacks(ctx, game, t);
  art.drawWater(ctx, game.level, t);
  art.powerBar(ctx, game.powers, POWERS);
  if (game.order) art.orderMarks(ctx, game, t);
  if (mode !== 'title' && !game.bonus) art.wordBar(ctx, game.letters);
  sparks.draw(ctx);
  ctx.restore();
}

/* ---- Anzeige ---- */
const HEART = (on, color = '#ff3d64') => `<svg viewBox="0 0 24 24"><path d="M12 21C5 15.500 2 12 2 8.200A5.200 5.200 0 0 1 12 6a5.200 5.200 0 0 1 10 2.200C22 12 19 15.500 12 21Z" fill="${on ? color : '#2b164566'}" stroke="#fff6df" stroke-width="2"/></svg>`;
let shown = '', design = false; // design: Räume testen, ohne Fortschritt und Rekord zu ändern
function hud() {
  const { hearts } = me(), pal = game.mate && (me() === game.mate ? game.player : game.mate);
  const key = `${hearts}|${pal?.hearts}|${pal?.gone}|${game.score}|${game.room}|${game.bonus}|${game.lives}|${design}`;
  if (key === shown) return;
  shown = key;
  $('hearts').innerHTML = Array.from({ length: Math.max(HEARTS, hearts) }, (_, i) => HEART(i < hearts)).join('');
  $('hearts').ariaLabel = t('{0} Herzen', hearts);
  $('pal').hidden = !pal || !!pal.gone; $('hud').toggleAttribute('data-duo', !$('pal').hidden);
  if (pal) { $('pal').innerHTML = `${HEART(pal.hearts > 0, art.COATS[pal === game.mate ? 1 : 0].scarf)}<span>${pal.hearts}</span>`; $('pal').title = local ? t('Herzen von Otter 2') : t('Herzen deines Mitspielers'); }
  $('score').textContent = num(game.score);
  $('life').innerHTML = `${HEART(true)}<span>${t('bei {0}', num(lifeAt(game.lives ?? 0)))}</span>`;
  $('round').textContent = (design ? `${t('Test:')} ` : '') + (game.bonus ? t('Geheimraum') : t('Raum {0}/{1}', game.room + 1, ROOMS.length));
}

const buzz = (ms) => { if (store.vib && device === 'touch') try { navigator.vibrate?.(ms); } catch { /* nicht erlaubt */ } };
function react(ev) {
  const real = mode === 'play';
  if (real) audio.play(ev);
  const shine = ['#ffffff', '#ff9be0', '#6fd8ff', '#fff27a'];
  if (ev.type === 'burst') sparks.burst(ev.x, ev.y, 7, ev.r, shine);
  if (ev.type === 'pop') {
    sparks.burst(ev.x, ev.y, 10 + ev.n * 5, ev.r, [...shine, '#ffd766']);
    if (ev.points) sparks.text(ev.x, ev.y, num(ev.points), ev.n > 1);
    if (real) buzz(15 + ev.n * 12);
  }
  if (ev.type === 'merge') sparks.text(ev.x, ev.y - 22, t('{0} in einer Blase', ev.n), false);
  if (ev.type === 'power') { sparks.text(W / 2, 100, `${t(POWERS[ev.kind].name)}!`, true); sparks.text(W / 2, 114, t(POWERS[ev.kind].text), false); sparks.burst(ev.x, ev.y, 16, 8, ['#ffd766', '#fff3d9']); if (real) buzz(40); }
  if (ev.type === 'sweep') { sparks.burst(ev.x, ev.y, 12, 6, [...shine, '#ffd766']); if (ev.points) sparks.text(ev.x, ev.y - 8, `${ev.points}`, false); }
  if (ev.type === 'hop' && real && store.tips < 3) { store.tips++; save(); sparks.text(ev.x, ev.y - 34, t('Springen halten: weiter hüpfen'), false); }
  if (ev.type === 'item') sparks.text(ev.x, ev.y - 6, `${ev.points}`, false);
  if (ev.type === 'escape') sparks.burst(ev.x, ev.y, 12, 12, ['#ff6f59', '#ffffff']);
  if (ev.type === 'hurt') { sparks.burst(ev.x, ev.y, 12, 6, ['#ff6f59', '#fff3d9']); if (real && !!ev.mate === (me() === game.mate)) buzz(80); }
  if (ev.type === 'down') { const mine = !!ev.mate === (me() === game.mate); sparks.burst(ev.x, ev.y, 24, 12, ['#ffffff', '#b9f1ff', '#ffd93b']); sparks.text(W / 2, 92, local ? t('Ein Otter ist raus!') : mine ? t('Du bist raus!') : t('Dein Mitspieler ist raus!'), true, 150); sparks.text(W / 2, 110, mine && !local ? t('Ein Extraherz bringt dich zurück') : t('Ein Extraherz bringt ihn zurück'), false, 150); }
  if (ev.type === 'back') { sparks.text(ev.x, ev.y - 22, t('Wieder da!'), true, 90); sparks.burst(ev.x, ev.y, 20, 12, ['#ffffff', '#6fd8ff', '#ff9be0']); }
  if (ev.type === 'room') {
    if (real && !design) reach(game.room); // jede betretene Welt bleibt ein Startpunkt, egal wie man hineinkam
    sparks = art.createSparks();
    if (real) {
      const y = game.order ? 142 : 92; // bei einer Farbaufgabe steht darüber groß die Reihenfolge
      sparks.text(W / 2, y, ev.bonus ? t('Geheimraum!') : t('Raum {0}', ev.n), true, 130); sparks.text(W / 2, y + 18, t(ev.name), false, 130);
      if (!ev.bonus && roomOf(game).climb) { sparks.text(W / 2, 126, t('Spring an der Wand und halte Pusten:'), false, 240); sparks.text(W / 2, 139, t('Blasen tragen dich hinauf'), false, 240); }
      if (!ev.bonus && roomOf(game).tub) { sparks.text(W / 2, 150, t('Puste nicht zu viel,'), false, 240); sparks.text(W / 2, 163, t('sonst läuft der Zuber über'), false, 240); }
    }
  }
  if (ev.type === 'lastOne') { sparks.text(ev.x, ev.y - 22, t('Grrr!'), true, 70); sparks.burst(ev.x, ev.y - 8, 12, 9, ['#ff2f45', '#ffffff']); if (real) buzz(40); }
  if (ev.type === 'hurry') { sparks.text(W / 2, 92, t('Beeil dich!'), true, 130); sparks.text(W / 2, 110, t('Alle sind jetzt wütend und schneller'), false, 130); if (real) buzz(120); }
  if (ev.type === 'crack') { sparks.burst(ev.x, ev.y, 12, 8, ['#1fd0c8', '#b4fff4', '#ffd93b']); sparks.text(ev.x, ev.y - 14, t('Knack!'), false); if (real) buzz(25); }
  if (ev.type === 'letter') sparks.text(ev.x, ev.y - 12, ev.letter, true);
  if (ev.type === 'word') { sparks.text(W / 2, 92, 'SAUBER!', true, 110); sparks.text(W / 2, 110, t('Extraherz und {0} Punkte', num(ev.points)), false, 110); }
  if (ev.type === 'life') { sparks.text(W / 2, 140, t('Extraherz!'), true, 110); sparks.text(W / 2, 156, t('für {0} Punkte', num(ev.points)), false, 110); sparks.burst(me().x, me().y - 14, 16, 10, ['#ff3d64', '#ffffff', '#ffd93b']); if (real) buzz(60); }
  if (ev.type === 'rainAll') { sparks.text(W / 2, 92, t('Alles gesammelt!'), true); sparks.text(W / 2, 110, t('{0} extra', num(ev.points)), false); }
  if (ev.type === 'orderStep' && ev.n < game.order.kinds.length) { sparks.text(W / 2, 60, t('Super! Jetzt die nächste Farbe'), false, 110); if (real) buzz(40); }
  if (ev.type === 'orderFail') sparks.text(W / 2, 60, t('Das war die falsche Farbe'), false, 110);
  if (ev.type === 'chest') { sparks.text(W / 2, 122, t('Hol dir die Truhe!'), false, 150); sparks.burst(ev.x, ev.y, 20, 12, ['#ffd93b', '#ffffff', '#ff9be0']); }
  if (ev.type === 'chestOpen') { sparks.text(W / 2, 92, t('Schatz!'), true, 110); sparks.text(W / 2, 110, t('{0} Punkte und eine Kraft', num(ev.points)), false, 110); sparks.burst(ev.x, ev.y, 34, 12, ['#ffd93b', '#ff3d64', '#ffffff', '#35b6ff']); if (real) buzz(120); }
  if (ev.type === 'chain') { sparks.text(ev.x, ev.y - 20, t('Kette {0}', ev.n), ev.n > 4); if (real) buzz(20 + ev.n * 6); }
  if (ev.type === 'freed') { sparks.burst(ev.x, ev.y, 14, ev.r, ['#ff2f45', '#ffffff']); sparks.text(ev.x, ev.y - 22, t('Noch nicht dran!'), false, 90); if (real) buzz(60); }
  if (ev.type === 'overflow') { sparks.text(ev.x, ev.y - 26, t('Übergelaufen!'), false, 100); sparks.burst(ev.x, ev.y, 26, 14, ['#ffffff', '#b9f1ff', '#ffc4ec']); if (real) buzz(80); }
  if (ev.type === 'tubClean') sparks.text(W / 2, 128, t('Sparsam gepustet: {0} extra', num(ev.points)), false, 150);
  if (ev.type === 'picked') sparks.text(W / 2, 128, t('{0} aufgehoben', kraft(ev.kind)), false, 130);
  if (ev.type === 'unleash') { sparks.text(W / 2, 92, `${kraft(ev.kind)}!`, true, 110); sparks.text(W / 2, 110, ev.kind === 'fire' ? t('Pusten schießt Feuer') : t('Gilt für den ganzen Raum'), false, 110); sparks.burst(ev.x, ev.y, 34, 14, ['#ffd93b', '#8a4dff', '#ffffff']); if (real) buzz(100); }
  if (ev.type === 'strike') for (let i = 0; i < 4; i++) sparks.burst(ev.x, ev.y - i * 14, 5, 3, ['#ffe600', '#ffffff']);
  if (ev.type === 'clink') sparks.burst(ev.x, ev.y, 5, 6, ['#ffd93b', '#ffffff']);
  if (ev.type === 'fizzle') sparks.burst(ev.x, ev.y, 8, 10, ['#ff9a2e', '#b9a7a0']);
  if (ev.type === 'foam') sparks.burst(ev.x, ev.y, 6, 20, ['#ffffff', '#b9f1ff']);
  if (ev.type === 'fires') { sparks.text(W / 2, 100, t('Feuer!'), true); sparks.text(W / 2, 114, t('Pusten schießt auf den Endgegner'), false); sparks.burst(ev.x, ev.y, 16, 8, ['#ff4a2e', '#ffd93b']); if (real) buzz(40); }
  if (ev.type === 'vanish') sparks.burst(ev.x, ev.y, 18, 18, ['#ffffff', '#cfc4ff']);
  if (ev.type === 'bossHeld') { sparks.text(W / 2, 92, t('Eingeschäumt!'), true, 90); sparks.text(W / 2, 110, t('Spring hinein!'), false, 90); }
  if (ev.type === 'bossPop') { sparks.burst(ev.x, ev.y, 34, ev.r, ['#ff3b5c', '#ffd93b', '#4fd35f', '#35b6ff', '#ffffff']); sparks.text(ev.x, ev.y, num(ev.points), true); if (real) buzz(150); }
  if (ev.type === 'clear' && real && !design && ev.world && reach(game.room + 1)) sparks.text(W / 2, 120, t('Neuer Startpunkt: Raum {0}', game.room + 2), false, 200);
  if (ev.type === 'clear') sparks.text(W / 2, 100, ev.world ? t('Welt {0} geschafft!', ev.world) : game.skip ? t('Hui!') : game.bonus ? t('Weiter geht es!') : t('Sauber!'), true);
}

/* ---- Menüs ---- */
let askedFresh = false; // „Neues Spiel“ fragt erst nach
function titleText() {
  const kept = keptGame();
  $('start').textContent = kept ? t('Weiter in Raum {0}', kept.room + 1) : t('Spielen');
  $('fresh').hidden = !kept; $('fresh').textContent = t('Neues Spiel'); askedFresh = false;
}
function setMode(m) {
  mode = m;
  for (const id of ['title', 'pick', 'pause', 'end', 'help', 'design', 'apk', 'top', 'duo']) $(id).hidden = id !== m;
  $('hud').hidden = m === 'title' || (m === 'duo' && !net?.running); $('pauseBtn').hidden = m !== 'play';
  input.setActive(m === 'play');
  document.activeElement?.blur?.();
  setMusic(store.music && m === 'play');
  if (m === 'title') titleText();
  layout();
  shown = ''; hud();
}
/** Partie g beginnen oder fortsetzen. Zu zweit gibt der Gastgeber sie an den Gast weiter. */
function start(g) {
  if (net) {
    net.running = true; net.pick = '';
    if (net.host && !net.link.live) g.mate.gone = true; // der andere kommt später mit dem Code dazu
    if (net.host) { net.side = createHost(net.link.sync); net.link.say({ type: 'go', g }); } else net.side = createGuest(net.link.sync, g);
  }
  audio.unlock(); sparks = art.createSparks();
  slide = null; game = g; endWait = 0;
  setMode('play');
  game.events.forEach(react);
  autosave();
}
/** Laufende Partie sichern, damit man jederzeit aufhören kann. Der Design-Modus lässt den Spielstand in Ruhe. */
function autosave() { if (mode === 'play' || mode === 'pick' || (mode === 'pause' && back === 'play')) keepNow(); }
function keepNow() { if (!design && (!net || net.host)) keepGame(game); }
/** Neue Partie, zu zweit mit zweitem Otter. */
const fresh = (from = {}) => newGame(Date.now(), { ...from, pair: !!net || local });
const worldStart = () => (game.phase === 'won' ? 0 : game.room - (game.room % PER_WORLD));
/** Neu am Anfang der Welt, in der es zu Ende ging, ohne Punkte und mit drei Herzen; im Design-Modus wieder im selben Raum. */
const again = () => start(fresh(design ? (game.phase !== 'won' ? { ...game.entry, god: game.god } : { god: game.god }) : { room: worldStart() }));
/** Startpunkt wählen: der Anfang jeder erreichten Welt. */
function openWorlds(note = t('Du beginnst mit drei Herzen und null Punkten.')) {
  $('worldNote').textContent = note;
  $('worldList').replaceChildren(...WORLDS.slice(0, reachedWorld() + 1).map((title, i) => {
    const b = document.createElement('button'), name = document.createElement('span'), at = document.createElement('small');
    name.textContent = t('Welt {0}: {1}', i + 1, t(title)); at.textContent = t('ab Raum {0}', i * PER_WORLD + 1);
    b.classList.toggle('on', i === reachedWorld());
    b.append(name, at);
    b.onclick = () => { $('worlds').hidden = true; design = false; start(fresh({ room: i * PER_WORLD })); };
    return b;
  }));
  $('worlds').hidden = false;
}
$('closeWorlds').onclick = () => { $('worlds').hidden = true; };
$('other').onclick = () => openWorlds();
/** Design-Modus: beliebigen Raum testen. */
function test(room) { design = true; start(newGame(Date.now(), { room, god: store.god })); }
const pauseText = () => { $('pause').querySelector('h2').textContent = back === 'title' ? t('Einstellungen') : t('Pause'); $('resume').textContent = back === 'title' ? t('Fertig') : t('Weiter'); };
function openPause(told) {
  if (net && told !== true) net.link.say({ type: 'pause' });
  $('designBox').hidden = !design || mode === 'title'; back = mode; $('restart').hidden = !design || mode === 'title'; $('leave').hidden = mode === 'title'; $('kept').hidden = design || mode === 'title' || (net && !net.host); pauseText(); $('pauseCode').hidden = !net?.host || mode === 'title'; if (net?.host) $('pauseCode').textContent = t('Code für deinen Mitspieler: {0}', net.link.code); setMode('pause'); autosave(); }
function resume(told) { if (net && told !== true) net.link.say({ type: 'resume' }); audio.unlock(); setMode(back); }
/** Rekord merken und in die Bestenliste schicken, auch wenn jemand mitten im Spiel aufhört. */
function keepScore() {
  if (game.mate) return false; // die Bestenliste gehört denen, die allein spielen
  const record = !design && game.score > store.best;
  if (!design && game.score > 0) online.submit(game.score, game.room + 1);
  if (record) { store.best = game.score; save(); }
  return record;
}
const CHEERS = [["Versuch's nochmal!", 'Nicht aufgeben!', "Gleich nochmal, du schaffst das!"], ['Das war knapp!', 'Da hat nicht viel gefehlt!'], ['Fast geschafft!', 'So nah dran!']];
/** Aufmunterung nach einer Niederlage, passend dazu, wie knapp es war; nie zweimal hintereinander dieselbe. */
let cheered = '';
function cheer() {
  const list = CHEERS[howClose(game)].filter((c) => c !== cheered);
  return (cheered = list[Math.floor(Math.random() * list.length)]);
}
function finish() {
  const won = game.phase === 'won', record = keepScore();
  $('endHead').textContent = won ? t('Die Seifenfabrik ist sauber!') : t(cheer());
  $('endText').textContent = `${t('{0} Punkte.', num(game.score))} ` +
    (game.mate ? '' : `${record ? t('Das ist dein neuer Rekord.') : t('Dein Rekord: {0}.', num(store.best))} `) +
    (game.best ? t('Vollste Blase: {0}.', game.best) : t('Tipp: Spring in die vollen Blasen.'));
  $('again').textContent = design && !won ? t('Raum {0} nochmal', game.room + 1) : t('Nochmal ab Raum {0}', worldStart() + 1);
  const guest = net && !net.host;
  if (guest) $('endText').textContent += ` ${t('Dein Mitspieler startet die nächste Runde.')}`;
  $('again').hidden = guest; $('other').hidden = design || !reachedWorld() || guest;
  setMode('end');
}
$('start').onclick = () => {
  const kept = keptGame();
  if (!kept && reachedWorld()) { openWorlds(); return; }
  design = false;
  if (kept) kept.player.safe = Math.max(kept.player.safe, 120); // kurz geschützt, bis man sich zurechtfindet
  start(kept ?? newGame(Date.now()));
};
$('fresh').onclick = () => { // erst nachfragen, denn der alte Spielstand geht verloren
  if (reachedWorld()) { openWorlds(t('Du beginnst mit drei Herzen und null Punkten. Dein Spiel in Raum {0} geht dabei verloren.', keptGame().room + 1)); return; }
  if (!askedFresh) { askedFresh = true; $('fresh').textContent = t('Wirklich neu anfangen?'); return; }
  design = false; start(newGame(Date.now()));
};
$('again').onclick = $('restart').onclick = again;

/* ---- Zu zweit: eröffnen, beitreten, verlieren, wiederfinden ---- */
let duoState = 'choose', duoHint = '';
const DUO = { // welche Teile zu sehen sind und was darüber steht
  choose: { show: ['duoHost', 'duoJoin', 'duoKeys'], text: () => t('Ihr braucht zwei Geräte. Auf dem einen tippst du auf Spiel eröffnen, auf dem anderen tippt dein Mitspieler auf Mitspielen.') },
  keys: { show: ['duoHow', 'duoGo', 'duoFresh'], text: () => t('Ihr sitzt zusammen an einer Tastatur:') },
  wait: { show: ['duoCode', 'duoSteps', 'duoSend', 'duoGo', 'duoFresh'], text: () => t('Warte auf deinen Mitspieler …') },
  enter: { show: ['duoForm'], text: () => t('Gib den Code ein, der auf dem anderen Gerät steht.') },
  seek: { show: ['duoForm'], text: () => t('Ich finde das Spiel {0} noch nicht. Ist auf dem anderen Gerät das Fenster mit dem Code offen? Ich suche weiter …', net?.link.code) },
  blocked: { show: ['duoForm'], text: () => t('Das Spiel ist gefunden, aber die Geräte kommen nicht zueinander. Geht am besten beide ins selbe WLAN. Ich versuche es weiter …') },
  link: { show: [], text: () => t('Verbinde …') },
  joined: { show: [], text: () => t('Verbunden! Dein Mitspieler startet gleich das Spiel.') },
  ready: { show: ['duoGo', 'duoFresh'], text: () => t('Verbunden! Es kann losgehen.') },
  lost: { show: ['duoAlone'], text: () => (net.host ? t('Die Verbindung ist weg. Dein Mitspieler kann mit dem Code {0} wieder dazukommen.', net.link.code) : t('Die Verbindung ist weg. Ich versuche es weiter …')) },
  left: { show: ['duoAlone'], text: () => t('Dein Mitspieler hat aufgehört.') },
};
function duoText() {
  const { show, text } = DUO[duoState], kept = keptGame(true);
  for (const id of ['duoCode', 'duoForm', 'duoHost', 'duoJoin', 'duoGo', 'duoFresh', 'duoAlone', 'duoKeys', 'duoHow', 'duoSteps', 'duoSend']) $(id).hidden = !show.includes(id);
  if (net && !net.host) $('duoAlone').hidden = true;
  if (device === 'touch') $('duoKeys').hidden = true; // ohne Tastatur zu eng
  $('duoFresh').hidden ||= !kept;
  $('duoGo').textContent = kept ? t('Weiter in Raum {0}', kept.room + 1) : t('Spielen');
  $('duoClose').textContent = net?.running ? t('Titelbild') : t('Zurück');
  $('duoNote').textContent = [duoHint && t(duoHint), text()].filter(Boolean).join(' ');
}
function showDuo(state, hint = '') { duoState = state; duoHint = hint; if (mode !== 'duo') setMode('duo'); duoText(); }
/** Verbindung beenden, dem anderen Bescheid sagen. */
function hangUp() { setLocal(false); const { link } = net ?? {}; net = null; link?.say({ type: 'bye' }); link?.close(); }
let ownCode = ''; // zuletzt hier eröffnet
function call(host, code) {
  hangUp();
  const mine = net = { host, running: false, side: null, pick: '' }, only = (fn) => (...a) => { if (net === mine) fn(...a); };
  mine.link = createLink({ host, code, on: {
    code: only((c) => { $('duoCode').textContent = ownCode = c; }),
    open: only(() => mine.link.say({ type: 'hello', version: APP_VERSION })),
    lost: only(() => { if (mode === 'duo' && duoState === 'left') return; if (mine.running) { autosave(); showDuo('lost'); } else showDuo(host ? 'wait' : 'link'); }),
    problem: only((why) => {
      if (mine.running) return; // im Spiel wird einfach weiter versucht
      if (why === 'offline') { showDuo(duoState, 'Keine Verbindung. Bist du online?'); return; }
      if (['link', 'seek', 'blocked'].includes(duoState)) showDuo(why === 'blocked' ? 'blocked' : 'seek'); // weitersuchen, vielleicht verschickt der andere gerade noch den Code
    }),
    say: only(hear),
    sync: only((m) => mine.side?.receive(m)),
  } });
}
function hear(m) {
  if (m.type === 'hello') {
    if (m.version !== APP_VERSION) { hangUp(); game = demo(); showDuo('choose', 'Ihr habt verschiedene Versionen des Spiels. Aktualisiert es auf beiden Geräten.'); return; }
    if (!net.host) { if (!net.running) showDuo('joined'); return; }
    if (!net.running || game.phase === 'over' || game.phase === 'won') { net.running = false; showDuo('ready'); return; }
    // mitten im Spiel zurück: beide kurz geschützt, der andere steht wieder neben einem
    if (game.mate.gone) Object.assign(game.mate, { gone: false, x: game.player.x, y: game.player.y, vx: 0, vy: 0 });
    for (const p of otters()) p.safe = Math.max(p.safe, 150);
    game.events = []; start(game);
    sparks.text(W / 2, 92, t('Dein Mitspieler ist da!'), true, 110);
  } else if (m.type === 'go' && !net.host) { design = false; $('worlds').hidden = $('help').hidden = true; start(m.g); }
  else if (m.type === 'pause' && (mode === 'play' || mode === 'pick')) openPause(true);
  else if (m.type === 'resume' && mode === 'pause') resume(true);
  else if (m.type === 'bye') {
    if (net.running && net.host) { $('worlds').hidden = true; autosave(); showDuo('left'); } else { hangUp(); game = demo(); slide = null; showDuo('choose', 'Dein Mitspieler hat aufgehört.'); }
  }
}
$('openDuo').hidden = !canLink();
$('openDuo').onclick = () => showDuo('choose');
$('duoHost').onclick = () => { audio.unlock(); ownCode = ''; $('duoCode').textContent = '…'; call(true); showDuo('wait'); };
$('duoKeys').onclick = () => { hangUp(); setLocal(true); showDuo('keys'); $('duoGo').focus(); };
$('duoJoin').onclick = () => { showDuo('enter'); $('duoIn').focus(); };
$('duoForm').onsubmit = (e) => {
  e.preventDefault();
  const code = cleanCode($('duoIn').value);
  if (code.length !== CODE_LENGTH) return;
  audio.unlock(); $('duoIn').blur();
  if (code === ownCode) { call(true, code); $('duoCode').textContent = code; showDuo('wait', 'Diesen Code hast du selbst eröffnet. Er gehört auf das andere Gerät.'); return; }
  call(false, code); showDuo('link');
};
$('duoSend').onclick = async () => {
  const url = inviteLink(ownCode), text = t('Spiel mit mir Bubble Crush! Code: {0}', ownCode);
  if (!ownCode) return;
  try {
    if (navigator.share) await navigator.share({ text, url });
    else { await navigator.clipboard.writeText(`${text} ${url}`); showDuo('wait', 'Die Einladung ist kopiert. Füge sie in eine Nachricht ein.'); }
  } catch (e) { if (e.name !== 'AbortError') showDuo('wait', 'Das Teilen geht hier nicht. Sag deinem Mitspieler einfach den Code.'); }
};
$('duoGo').onclick = () => { design = false; const kept = keptGame(true); if (kept) { for (const p of [kept.player, kept.mate]) p.safe = Math.max(p.safe, 120); kept.events = []; start(kept); } else if (reachedWorld()) openWorlds(); else start(fresh()); };
$('duoFresh').onclick = () => { if (reachedWorld()) openWorlds(); else { design = false; start(fresh()); } };
$('duoAlone').onclick = () => { if (game.phase === 'over' || game.phase === 'won') { $('toTitle').onclick(); return; } game.mate.gone = true; if (game.player.hearts <= 0) game.player.hearts = 1; slide = null; setMode('play'); };
$('duoClose').onclick = () => {
  const inGame = net?.running, first = duoState === 'choose' || inGame;
  hangUp(); slide = null;
  if (inGame) game = demo();
  if (first) setMode('title'); else showDuo('choose');
};

$('leave').onclick = () => { keepScore(); autosave(); hangUp(); slide = null; game = demo(); setMode('title'); };
$('openDesign').onclick = () => {
  if (!$('designList').children.length) ROOMS.forEach((r, i) => { // Vorschaubilder mit allen Wesen
    if (i % PER_WORLD === 0) { const h = document.createElement('h3'); h.textContent = t('Welt {0}: {1}', i / PER_WORLD + 1, t(WORLDS[i / PER_WORLD])); $('designList').append(h); }
    const b = document.createElement('button'), cv = document.createElement('canvas'), g = cv.getContext('2d'), name = document.createElement('span');
    cv.width = W; cv.height = H; art.paintRoom(g, r);
    const s = newGame(1, { room: i });
    s.player.safe = 0;
    for (const e of s.enemies) art.drawBeing(g, { ...e, wait: 0 }, 9);
    for (const q of s.bosses) bossArt.drawBoss(g, q, 9);
    art.otter(g, s.player, 9);
    name.textContent = `${i + 1} ${t(r.name)}`;
    b.append(cv, name); b.onclick = () => test(i);
    $('designList').append(b);
  });
  $('design').hidden = false;
};
// Der Design-Modus ist nur zum Testen da: siebenmal schnell auf den Titel tippen zeigt oder versteckt den Knopf auf diesem Gerät.
let taps = 0, lastTap = 0;
// Gemerkt wird die Version, in der er eingeschaltet wurde: Nach jedem Update ist er wieder aus.
const designOn = () => store.design === APP_VERSION;
$('openDesign').hidden = !designOn();
$('title').querySelector('h1').onclick = (e) => {
  taps = e.timeStamp - lastTap < 1200 ? taps + 1 : 1; lastTap = e.timeStamp;
  if (taps < 7) return;
  taps = 0; store.design = designOn() ? '' : APP_VERSION; save();
  $('openDesign').hidden = !designOn();
};
$('closeDesign').onclick = () => { $('design').hidden = true; };
$('nextRoom').onclick = () => test((game.room + 1) % ROOMS.length);
$('prevRoom').onclick = () => test((game.room + ROOMS.length - 1) % ROOMS.length);
for (const id of ['god', 'god2']) { $(id).checked = store.god; $(id).onchange = () => { store.god = $(id).checked; $('god').checked = $('god2').checked = store.god; if (design) game.god = store.god; save(); }; }
for (const [kind, p] of Object.entries(POWERS)) { // im Test jedes Werkzeug sofort holen
  const b = document.createElement('button'), cv = document.createElement('canvas');
  cv.width = cv.height = 88; const g = cv.getContext('2d'); g.scale(4, 4); art.badge(g, kind, 11, 10.6, 10);
  b.dataset.kind = kind; b.append(cv);
  b.onclick = () => { game.gifts.push({ id: game.nextId++, kind, x: game.player.x, y: game.player.y, life: 60 }); resume(); };
  $('getPower').append(b);
}
/* Bestenliste: wer einen Spitznamen einträgt, macht mit seinem besten Ergebnis mit. */
const li = (e, place) => {
  const row = document.createElement('li'), cell = (tag, cls, text) => { const c = document.createElement(tag); c.className = cls; c.textContent = text; row.append(c); };
  row.classList.toggle('me', e.me);
  cell('span', 'place', place); cell('span', 'who', e.name); cell('span', 'points', num(e.score)); cell('small', '', t('Raum {0}', e.room));
  return row;
};
let asked = 0;
async function showTop(note = '') {
  const mine = online.me(), turn = ++asked;
  $('top').hidden = false;
  $('joinForm').hidden = !!mine.name; $('rename').hidden = $('leaveTop').hidden = !mine.name; $('joinBtn').textContent = t('Mitmachen');
  $('topNote').textContent = note || t('Wird geladen …');
  try {
    await online.flush();
    const list = await online.top();
    if (turn !== asked) return; // inzwischen neu geöffnet
    $('topList').replaceChildren(...list.map((e, i) => li(e, i + 1)));
    $('topNote').textContent = note || (!list.length ? t('Noch ist niemand eingetragen.')
      : mine.name && !mine.score ? t('Du bist dabei. Dein Eintrag erscheint nach deinem nächsten Spiel.')
        : online.me().open && mine.name ? t('Dein letztes Ergebnis ist noch nicht hochgeladen. Es wird später noch einmal versucht.') : '');
  } catch { if (turn === asked) $('topNote').textContent = t('Die Bestenliste ist gerade nicht erreichbar. Bist du online?'); }
}
for (const b of document.querySelectorAll('.openTop')) { b.hidden = !online.enabled(); b.onclick = () => showTop(); }
$('closeTop').onclick = () => { asked++; $('top').hidden = true; };
$('rename').onclick = () => { $('nick').value = online.me().name ?? ''; $('joinForm').hidden = false; $('rename').hidden = true; $('joinBtn').textContent = t('Speichern'); $('nick').focus(); };
$('joinForm').onsubmit = async (e) => {
  e.preventDefault();
  if (!online.cleanName($('nick').value)) return;
  $('nick').blur();
  if (!online.me().score && store.best) online.submit(store.best, store.open ?? 1); // Rekord aus der Zeit vor der Bestenliste
  await online.join($('nick').value);
  showTop();
};
let sure = 0;
$('leaveTop').onclick = async () => { // zweimal tippen, damit es nicht aus Versehen passiert
  if (Date.now() - sure > 4000) { sure = Date.now(); $('topNote').textContent = t('Tippe noch einmal auf "Eintrag löschen", um deinen Namen und dein Ergebnis zu entfernen.'); return; }
  sure = 0;
  try { await online.leave(); $('nick').value = ''; showTop(); } catch { $('topNote').textContent = t('Das hat nicht geklappt. Bist du online?'); }
};
reach(Math.max(keptGame()?.room ?? 0, (online.me().room ?? 1) - 1, (store.open ?? 1) - 1)); // wie weit man vor den Startpunkten schon war
if (online.enabled()) { online.flush(); addEventListener('online', () => online.flush()); }
$('resume').onclick = () => resume(); $('openSet').onclick = $('pauseBtn').onclick = () => openPause();
for (const id of ['openHelp', 'pauseHelp']) $(id).onclick = () => { $('help').hidden = false; $('help').scrollTop = 0; };
$('closeHelp').onclick = () => { $('help').hidden = true; };
$('toTitle').onclick = () => { hangUp(); slide = null; game = demo(); setMode('title'); };
for (const id of ['spring', 'swap', 'sound', 'music', 'vib']) { $(id).checked = store[id]; $(id).onchange = () => { store[id] = $(id).checked; audio.setSound(store.sound); save(); layout(); }; }
$('size').value = store.size; $('size').oninput = () => { store.size = +$('size').value; save(); layout(); };
audio.setSound(store.sound);
const helpTexts = [];
for (const [kind, p] of Object.entries(POWERS)) { // Liste der Werkzeuge in der Hilfe
  const li = document.createElement('li'), cv = document.createElement('canvas'), name = document.createElement('b'), g = cv.getContext('2d');
  cv.width = cv.height = 88; g.scale(4, 4); art.badge(g, kind, 11, 10.6, 10);
  li.append(cv, name, '');
  helpTexts.push(() => { name.textContent = t(p.name); li.lastChild.data = ` ${t(p.text)}${p.from === Infinity ? t(', nur aus der Schatztruhe') : p.ticks ? t(', {0} Sekunden', p.ticks / 60) : ''}.`; });
  $('powers').append(li);
}
for (const [kind, k] of Object.entries(KINDS)) { // und der Monster
  const li = document.createElement('li'), cv = document.createElement('canvas'), name = document.createElement('b'), g = cv.getContext('2d');
  cv.width = cv.height = 88; g.scale(2.7, 2.7); art.drawBeing(g, { ...make(kind, 1, 15, 1), y: 30, ground: true }, 9);
  li.append(cv, name, '');
  helpTexts.push(() => { name.textContent = t(k.name); li.lastChild.data = ` ${t(k.text)}.`; });
  $('monsters').append(li);
}
/* ---- Sprache: gilt sofort, auch mitten im Spiel ---- */
let update = null; // Nummer einer neueren App-Version
function updateText() {
  if (!update) return;
  $('install').textContent = $('apkHead').textContent = t('Update auf {0}', update);
  $('apkNote').textContent = t('Dein Fortschritt bleibt erhalten.');
}
function speak() {
  translatePage(document);
  for (const f of helpTexts) f();
  for (const b of $('getPower').children) b.title = b.ariaLabel = t(POWERS[b.dataset.kind].name);
  $('designList').replaceChildren(); // wird beim nächsten Öffnen neu beschriftet
  const other = current() === 'de' ? 'ko' : 'de';
  $('otherLang').textContent = LANGS[other]; $('otherLang').lang = other; $('otherLang').dataset.to = other;
  $('lang').value = current();
  if (current() === 'ko') document.fonts?.load('20px Jua', '가'); // Schrift holen, bevor der erste Text im Raum steht
  pauseText(); updateText(); shown = ''; hud(); layout();
  if (mode === 'title') titleText();
  if (mode === 'duo') duoText();
}
function choose(l) { store.lang = l; save(); setLang(l); speak(); }
for (const [l, name] of Object.entries(LANGS)) { const o = new Option(name, l); o.lang = l; $('lang').append(o); }
$('lang').onchange = () => choose($('lang').value);
$('otherLang').onclick = () => choose($('otherLang').dataset.to);

addEventListener('resize', () => layout());
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') openPause(); });
addEventListener('pagehide', autosave);

/* ---- Takt: fest 60 Schritte pro Sekunde, egal wie schnell der Bildschirm ist ---- */
const STEP = 1000 / 60, SLIDE = 70;
let last = 0, rest = 0;
function advance() {
  const guest = net && !net.host && net.side, { phase, choosing } = guest ? net.side.sure : game; // beim Gast gilt, was der Gastgeber bestätigt hat
  const dead = phase === 'over' || phase === 'won';
  if (dead && mode === 'title') game = demo();
  if (slide) { if (++slide.t >= SLIDE) slide = null; input.read(); input.read2(); return; }
  if (choosing && mode === 'play') { openPick(); if (!net) return; }
  if (net && mode === 'pick' && !choosing) setMode('play');
  const at = otters().map(({ x, y }) => ({ x, y })), before = painted;
  if (net?.side && mode !== 'title') {
    const keys = mode === 'pick' ? { ...NO_INPUT, pick: net.pick } : dead ? NO_INPUT : { ...input.read(), auto: store.spring };
    net.pick = '';
    game = net.side.step(...(net.host ? [game, keys] : [keys]));
  } else step(game, mode === 'title' ? botInput(game) : dead ? NO_INPUT : { ...input.read(), auto: store.spring }, local && !dead ? { ...input.read2(), auto: store.spring } : NO_INPUT);
  if ((guest || game.events.some((e) => e.type === 'room')) && roomOf(game) !== before) slide = { t: 0, old: room, at };
  game.events.forEach(react);
  if (game.events.some((e) => ['room', 'hurt', 'unleash', 'over', 'won'].includes(e.type))) autosave(); // ein verlorenes Herz lässt sich nicht durch Schließen zurückholen
  sparks.step();
  // die Musik zieht an, sobald jemand wütend ist, und noch mehr, wenn die Zeit drängt
  if (mode === 'play') tempo(game.time > HURRY ? 1.4 : game.bosses.length || game.enemies.some((e) => e.angry) ? 1.22 : 1);
  if (dead && mode === 'play' && ++endWait > 50) finish();
}
function frame(now) {
  requestAnimationFrame(frame);
  rest = Math.min(rest + (now - last), STEP * 5); last = now;
  input.poll();
  const runs = () => mode === 'play' || mode === 'title' || (net && mode === 'pick');
  if (runs()) while (rest >= STEP && runs()) { rest -= STEP; advance(); }
  else rest = 0;
  draw(); controls(); hud(); powerButton();
}

/* ---- Als App installieren und offline spielen; nur auf der eigenen Webseite möglich ---- */
const where = platform({ hostname: location.hostname, ua: navigator.userAgent, touch: navigator.maxTouchPoints });
const page = window.top === window && !window.claude; // eigene Webseite oder APK, nicht eingebettet
let offer = null; // Angebot des Browsers, das Spiel als Web-App einzurichten
/** Der beste Weg steht oben: Update als APK, bei Samsung über Chrome, sonst direkt über den Browser. */
function showInstall() {
  const samsung = where === 'android' && isSamsung(navigator.userAgent), direct = !samsung && !!offer;
  $('viaChrome').hidden = !samsung; $('viaPrompt').hidden = !direct; $('viaMenu').hidden = where !== 'android' || samsung || direct;
  $('toChrome').href = chromeLink(reachedWorld());
  $('viaFile').hidden = !where; $('viaFile').open = where === 'app';
  $('viaFile').querySelector('summary').hidden = where === 'app';
  $('apk').hidden = false;
}
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; $('install').hidden = false; if (!$('apk').hidden) showInstall(); });
addEventListener('appinstalled', () => { offer = null; $('install').hidden = $('apk').hidden = true; });
$('pwa').onclick = async () => {
  const e = offer; offer = null; // jedes Angebot gilt nur einmal
  try { await e.prompt(); if ((await e.userChoice).outcome === 'accepted') { $('apk').hidden = $('install').hidden = true; return; } } catch { /* dann über das Menü oder die Datei */ }
  showInstall();
};
$('install').onclick = showInstall;
$('closeApk').onclick = () => { $('apk').hidden = true; };
$('getApk').href = apkUrl();
if (page && where === 'android' && !matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) $('install').hidden = false;
let invited = false;
const joinCode = cleanCode(new URLSearchParams(location.search).get('code') ?? ''); // Einladung zu zweit
if (joinCode) history.replaceState(null, '', location.pathname);
const sent = new URLSearchParams(location.search).get('install'); // aus dem Samsung-Browser hierher geschickt
if (page && sent !== null) {
  if (/^[0-4]$/.test(sent)) reach(sent * PER_WORLD);
  history.replaceState(null, '', location.pathname);
  invited = where === 'android' && !$('install').hidden;
}
if (where === 'app') findUpdate().then((v) => {
  if (!v) return;
  update = v; updateText();
  $('getApk').href = apkUrl(v); $('install').hidden = false;
});
// Zurück-Taste der Android-App: true heißt erledigt, false schließt die App
window.gameBack = () => {
  const open = ['help', 'design', 'apk', 'top', 'worlds'].find((id) => !$(id).hidden);
  if (open) $(open).hidden = true;
  else if (mode === 'play') openPause();
  else if (mode === 'pause') resume();
  else if (mode === 'pick') return true; // erst aussuchen
  else if (mode === 'end') $('toTitle').onclick();
  else if (mode === 'duo') $('duoClose').onclick();
  else return false;
  return true;
};
if (page && where !== 'app') try { navigator.serviceWorker?.register('sw.js').catch(() => {}); } catch { /* dann eben nur online */ }

// Beim Neuladen durch eine neue Version geht die laufende Partie pausiert weiter.
const hot = window.claude?.hot;
function boot(saved) {
  speak();
  if (saved?.running && saved.game?.v === VERSION) { game = saved.game; design = !!saved.design; back = 'play'; openPause(); back = 'play'; $('leave').hidden = false; $('restart').hidden = !design; $('kept').hidden = design; $('designBox').hidden = !design; pauseText(); }
  else { setMode('title'); if (invited) showInstall(); if (joinCode.length === CODE_LENGTH && canLink()) { $('duoIn').value = joinCode; call(false, joinCode); showDuo('link'); } }
  requestAnimationFrame((t) => { last = t; frame(t); });
}
hot?.snapshot?.(() => ({ game, design, running: mode === 'play' || (mode === 'pause' && back === 'play') }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
