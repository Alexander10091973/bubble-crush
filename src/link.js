// Verbindet zwei Geräte über einen Zahlencode. Die Vermittlung übernimmt der öffentliche PeerJS-Server (kostenlos, ohne Anmeldung),
// das Spiel selbst läuft danach direkt von Gerät zu Gerät (WebRTC). Klappt das nicht, hilft der Zwischenserver von PeerJS.
// Übertragen werden nur Tasten und Spielstand, keine Namen.
const BROKER = 'wss://0.peerjs.com/peerjs', PREFIX = 'bubble-crush-';
const ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }];
const SILENT = 5000, REDIAL = 9000; // so lange ohne Lebenszeichen gilt als getrennt; so lange darf ein Verbindungsversuch dauern
export const CODE_LENGTH = 5;
const word = () => Math.random().toString(36).slice(2, 12);
export const newCode = () => String(10 ** (CODE_LENGTH - 1) + Math.floor(Math.random() * 9 * 10 ** (CODE_LENGTH - 1)));
export const cleanCode = (s) => String(s).replace(/\D/g, '').slice(0, CODE_LENGTH);
export const canLink = () => typeof RTCPeerConnection === 'function' && typeof WebSocket === 'function';

const small = typeof CompressionStream === 'function' && typeof Response === 'function';
const through = (data, stream) => new Response(new Blob([data]).stream().pipeThrough(stream));

/** host: true eröffnet (code null = neuer Code), sonst Beitritt mit code.
 *  on: { code(text), open(), lost(), problem('nobody' | 'blocked' | 'offline'), say(Nachricht), sync(Nachricht) } */
export function createLink({ host, code, on }) {
  const token = word(), id = host ? null : `${PREFIX}${word()}`;
  let ws = null, pc = null, ctl = null, sync = null, peer = '', call = '', heard = 0, live = false, closed = false, dialed = 0, early = [], tries = 0, dials = 0;
  if (host) code ??= newCode();

  const post = (type, payload) => { if (ws?.readyState === 1) ws.send(JSON.stringify({ type, payload, dst: peer })); };
  function drop() { const old = pc; pc = ctl = sync = null; early = []; old?.close(); if (live) { live = false; on.lost(); } }

  function connect() { // zur Vermittlung
    if (closed) return;
    const s = ws = new WebSocket(`${BROKER}?key=peerjs&id=${host ? PREFIX + code : id}&token=${token}&version=1.5.4`);
    s.onmessage = (e) => { if (ws === s) try { signal(JSON.parse(e.data)); } catch { /* Unsinn überhören */ } };
    s.onclose = () => { if (ws !== s) return; ws = null; if (!live && !document.hidden) { if (++tries > 1) on.problem('offline'); } setTimeout(() => { if (!ws) connect(); }, 2500); };
  }
  async function signal({ type, src, payload }) {
    if (type === 'OPEN') { tries = 0; if (host) on.code(code); else dial(); }
    else if (type === 'ID-TAKEN' && host && !live) { code = newCode(); const s = ws; ws = null; s.close(); connect(); }
    else if (type === 'EXPIRE' && !host && !live && !pc?.remoteDescription) { on.problem('nobody'); dialed = Date.now() - REDIAL + 2500; } // bald wieder versuchen
    else if (type === 'OFFER' && host && !live) { peer = src; await answer(payload); }
    else if (src !== peer || payload?.connectionId !== call || !pc) return;
    else if (type === 'ANSWER') { await pc.setRemoteDescription(payload.sdp); await flush(); }
    else if (type === 'CANDIDATE') { early.push(payload.candidate); await flush(); }
  }
  async function flush() { if (pc?.remoteDescription) for (const c of early.splice(0)) await pc.addIceCandidate(c).catch(() => {}); }

  function fresh() {
    drop();
    const p = pc = new RTCPeerConnection({ iceServers: ICE });
    p.onicecandidate = (e) => { if (e.candidate && pc === p) post('CANDIDATE', { candidate: e.candidate.toJSON(), type: 'data', connectionId: call }); };
    p.onconnectionstatechange = () => { if (pc === p && p.connectionState === 'failed') drop(); };
    return p;
  }
  function wire(p, ch) {
    const main = ch.label === 'ctl';
    if (main) ctl = ch; else sync = ch;
    ch.binaryType = 'arraybuffer';
    ch.onmessage = async (e) => {
      if (pc !== p) return;
      heard = Date.now();
      if (e.data === '') return; // nur ein Lebenszeichen
      try {
        const text = typeof e.data === 'string' ? e.data : await through(e.data, new DecompressionStream('deflate-raw')).text();
        if (pc === p) on[main ? 'say' : 'sync'](JSON.parse(text));
      } catch (err) { console.warn('Zu zweit:', err); }
    };
    ch.onclose = () => { if (pc === p) drop(); };
    const ready = () => { if (pc === p && !live && ctl?.readyState === 'open' && sync?.readyState === 'open') { live = true; dials = 0; heard = Date.now(); on.open(); } };
    ch.onopen = ready; ready();
  }
  async function dial() {
    if (live || closed) return;
    dialed = Date.now(); peer = PREFIX + code; call = `dc_${word()}`;
    const p = fresh();
    wire(p, p.createDataChannel('ctl')); wire(p, p.createDataChannel('sync', { ordered: false, maxRetransmits: 0 }));
    await p.setLocalDescription(await p.createOffer());
    if (pc === p) post('OFFER', { sdp: p.localDescription, type: 'data', connectionId: call, label: call, reliable: false, serialization: 'binary' }); // der Server verlangt alle Felder
  }
  async function answer({ sdp, connectionId }) {
    const p = fresh(); call = connectionId;
    p.ondatachannel = (e) => wire(p, e.channel);
    await p.setRemoteDescription(sdp); await flush();
    await p.setLocalDescription(await p.createAnswer());
    if (pc === p) post('ANSWER', { sdp: p.localDescription, type: 'data', connectionId: call });
  }

  // Wer den Code verschickt, wechselt kurz die App. Danach ist die Leitung zur Vermittlung oft tot, ohne dass es jemand merkt: neu anmelden.
  const wake = () => { if (document.hidden || live || closed) return; const s = ws; ws = null; s?.close(); tries = 0; connect(); };
  document.addEventListener('visibilitychange', wake);
  let beat = 0;
  const timer = setInterval(() => {
    if (++beat % 5 === 0 && ws?.readyState === 1) ws.send('{"type":"HEARTBEAT"}');
    if (live) { if (sync?.readyState === 'open') sync.send(''); if (Date.now() - heard > SILENT) drop(); }
    else if (!host && ws?.readyState === 1 && Date.now() - dialed > REDIAL) { // gefunden, aber keine direkte Leitung, oder gar nicht gefunden
      if (pc?.remoteDescription) on.problem('blocked'); else if (++dials > 1) on.problem('nobody');
      dial();
    }
  }, 1000);
  connect();

  return {
    get code() { return code; },
    get live() { return live; },
    /** Kommt sicher und in der richtigen Reihenfolge an. */
    say(m) { if (live && ctl.readyState === 'open') ctl.send(JSON.stringify(m)); },
    /** Schnell, darf verloren gehen. */
    async sync(m) {
      const ch = sync, text = JSON.stringify(m);
      if (!live || ch.readyState !== 'open' || ch.bufferedAmount > 60000) return;
      const data = small && text.length > 900 ? await through(text, new CompressionStream('deflate-raw')).arrayBuffer() : text;
      if (ch.readyState === 'open') try { ch.send(data); } catch { /* zu voll: das nächste Bild kommt gleich */ }
    },
    close() { closed = true; clearInterval(timer); document.removeEventListener('visibilitychange', wake); const s = ws; ws = null; s?.close(); live = false; setTimeout(drop, 300); }, // ein letztes Wort geht noch hinaus
  };
}
