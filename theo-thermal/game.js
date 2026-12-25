/* Theo Thermal: arcade drilling. World units: 360 wide, 26 per metre, y = 0 at the surface. */
{
const $ = i => document.getElementById(i), W = 360, PM = 26, END = 600, KEY = 'theo-thermal-v1', TAU = Math.PI * 2;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], cl = (v, a, b) => Math.max(a, Math.min(b, v));
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

const LAY = [ // real order of rocks near Stuttgart, thicknesses squeezed for fun
  { d: 0,   n: 'Loess and gravel',   s: 'Soft, dusty, and the mole lives here', c: '#d9a45b', k: '#c48c44', h: '#e8bd7c' },
  { d: 14,  n: 'Gipskeuper',         s: 'Red marl with anhydrite. Stay dry!',   c: '#b4483c', k: '#96352f', h: '#8fa08a' },
  { d: 110, n: 'Lettenkeuper',       s: 'Old swamp. Very big salamanders',      c: '#8a7c43', k: '#6f6333', h: '#b3a45e' },
  { d: 150, n: 'Upper Muschelkalk',  s: 'Caves and mineral water. Hold on!',    c: '#6f8fa3', k: '#58778b', h: '#9fbac9' },
  { d: 250, n: 'Middle Muschelkalk', s: 'Rock salt. Bring a pretzel',           c: '#d98a94', k: '#c06f7c', h: '#f7d3d6' },
  { d: 330, n: 'Buntsandstein',      s: 'Desert sandstone. Watch the hardness', c: '#a63a24', k: '#87290f', h: '#d06a45' },
  { d: 460, n: 'Basement',           s: 'Granite and gneiss. It smells of smoke', c: '#4a3550', k: '#38263e', h: '#7a5a80' }
];
const layerAt = m => { let i = LAY.length - 1; while (i && m < LAY[i].d) i--; return i; };
const FIND = [
  { id: 'mam', l: 0, n: 'Mammoth tooth', t: 'Ice Age river gravels around Stuttgart really do hold these.' },
  { id: 'gyp', l: 1, n: 'Gypsum crystal', t: 'Anhydrite plus water makes gypsum, and up to about 60% more volume.' },
  { id: 'mas', l: 2, n: 'Mastodonsaurus skull', t: 'An amphibian several metres long. A famous skeleton came from Kupferzell.' },
  { id: 'cer', l: 3, n: 'Ceratite', t: 'An ammonoid with wavy sutures, used to date the Upper Muschelkalk.' },
  { id: 'enc', l: 3, n: 'Sea lily', t: 'Encrinus liliiformis. An animal related to starfish, dressed as a flower.' },
  { id: 'sal', l: 4, n: 'Salt cube', t: 'Rock salt from this layer is mined near Heilbronn.' },
  { id: 'chi', l: 5, n: 'Chirotherium track', t: 'A “hand beast” footprint. The thumb is really the outer toe.' },
  { id: 'gar', l: 6, n: 'Garnet', t: 'Grew deep in the crust, in rock far hotter than any borehole here.' },
  { id: 'dra', l: 9, n: 'Dragon scale', t: 'Explains the geothermal gradient. Peer review pending.' }
];
const UP = [
  { k: 'tank', n: 'Bigger mud tank', t: '+4 seconds of drilling', c: [90, 180, 320, 520] },
  { k: 'bit', n: 'Tougher bit', t: '+1 heart', c: [120, 260, 480, 800] },
  { k: 'mag', n: 'Ember magnet', t: 'Pulls embers from further away', c: [80, 170, 300, 500] },
  { k: 'ham', n: 'Hammer', t: 'Longer hammer, fills faster', c: [100, 220, 380, 600] }
];
const MIS = [
  { t: 'Reach 100 m', r: 60, f: g => g.max >= 100 }, { t: 'Smash 4 boulders with the hammer', r: 80, f: g => g.smash >= 4 },
  { t: 'Reach 120 m without a scratch', r: 100, f: g => g.clean >= 120 }, { t: 'Get a 20 ember streak', r: 100, f: g => g.best >= 20 },
  { t: 'Pass 3 anhydrite lenses dry', r: 120, f: g => g.dry >= 3 }, { t: 'Reach 250 m', r: 140, f: g => g.max >= 250 },
  { t: 'Seal 2 artesian springs with the hammer', r: 150, f: g => g.seal >= 2 }, { t: 'Bring home 3 finds in one hole', r: 160, f: g => g.finds.length >= 3 },
  { t: 'Reach 400 m', r: 220, f: g => g.max >= 400 }, { t: 'Meet whoever lives at 600 m', r: 400, f: g => g.max >= END }
];
const HB = 'Frau Häberle', SAY = {
  start: [[HB, 'Drilling before eight? I am writing this down.'], ['Theo', 'Glück auf! Going down.'], [HB, 'My cat is looking at you. She is not impressed.'], ['Theo', 'Forward flow, return flow, here we go!']],
  rock: [['Theo', 'That was a boulder. It was not in the report.'], ['Theo', 'Ow. The bit! The good bit!'], ['Theo', 'The core log said “soft clay”!']],
  water: [['Theo', 'Artesian! Everybody up!'], [HB, 'There is a fountain in my begonias.'], ['Theo', 'Free shower. Now stay off the anhydrite!']],
  boom: [[HB, 'The church just went up twelve centimetres.'], [HB, 'My soup is sliding off the table, Theo.'], ['Theo', 'Water plus anhydrite. Nobody tell the insurer.']],
  dry: [['Theo', 'Dry as a permit application.'], ['Theo', 'Anhydrite passed. Nobody breathe out.']],
  ham: [['Theo', 'Hammer time! Literally, it is a down-the-hole hammer.'], ['Theo', 'Out of the way, Trias!'], [HB, 'What is that NOISE?']],
  cave: [['Theo', 'Karst! Wheee!'], ['Theo', 'Who left a cave here?']],
  mud: [['Theo', 'Mud is low! I need a barrel!']],
  tipW: [['Theo', 'Blue means artesian water. Go around it, or hammer it!']], tipA: [['Theo', 'White is anhydrite. Fine when dry. Never touch it wet!']], tipH: [['Theo', 'The hammer is full. Tap it!']]
};

/* ---------- save ---------- */
let sv = { coin: 0, heat: 0, up: { tank: 0, bit: 0, mag: 0, ham: 0 }, finds: [], mis: 0, best: 0, runs: 0, mute: false, won: 0 };
const num = v => Number.isFinite(v) && v >= 0 ? v : 0;
function load(o) { if (!o) return; for (const k of ['coin', 'heat', 'mis', 'best', 'runs', 'won']) sv[k] = num(o[k]); sv.mute = !!o.mute; for (const k in sv.up) sv.up[k] = Math.min(4, num(o.up && o.up[k])); sv.finds = FIND.map(f => f.id).filter(i => Array.isArray(o.finds) && o.finds.includes(i)); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch (e) {} };
const need = i => 80 + i * 26, HOMES = 20;                       // heat needed for house i
const warm = h => { let i = 0; while (i < HOMES && h >= need(i)) h -= need(i++); return i; };

/* ---------- sound ---------- */
let ac, master, nextNote = 0, step = 0, noiseBuf;
function audio() {
  if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ac = new A(); } catch (e) { return; } master = ac.createGain(); master.gain.value = sv.mute ? 0 : .5; master.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * .6, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
}
function tone(f, len, type, vol, to, at) { if (!ac || sv.mute) return; const t = at || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(master); o.start(t); o.stop(t + len + .02); }
function hiss(len, vol, f, at) { if (!ac || sv.mute) return; const t = at || ac.currentTime, s = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(); s.buffer = noiseBuf; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = .7; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(b).connect(g).connect(master); s.start(t); s.stop(t + len); }
const PENT = [0, 2, 4, 7, 9], hz = n => 261.6 * Math.pow(2, n / 12), scale = i => PENT[i % 5] + 12 * Math.floor(i / 5);
const BASS = [0, 0, 7, 0, -3, -3, 4, -3, -7, -7, 0, -7, -5, -5, 2, 5], LEAD = [0, 4, 7, 9, 7, 4, 2, 4, 0, 4, 9, 12, 9, 7, 4, 2];
function music() { // small polka-ish loop that speeds up with depth
  if (!ac || sv.mute || mode !== 'play' || paused) { nextNote = 0; return; }
  const dt = 60 / (118 + G.m * .08) / 2; if (nextNote < ac.currentTime) nextNote = ac.currentTime + .03;
  while (nextNote < ac.currentTime + .15) { const b = BASS[(step >> 1) % 16], tr = G.li % 3 * 2 - 2;
    if (step % 2 === 0) tone(hz(b + tr - 24), .16, 'triangle', .2, 0, nextNote); else hiss(.04, .05, 6000, nextNote);
    if (step % 8 < 6 && (step >> 5) % 2 === 1 || G.ham > 0) tone(hz(LEAD[step % 16] + tr), .1, 'square', .028, 0, nextNote);
    step++; nextNote += dt / (G.ham > 0 ? 1.5 : 1); }
}

/* ---------- run state ---------- */
let mode = 'home', G = null, paused = false, cam = -300, VH = 640, SC = 1, T = 0, shake = 0, stop = 0, parts = [], pops = [], lit = 0, spring = 0;
const cv = $('c'), keys = {}; let c = cv.getContext('2d');
const withCtx = (x, f) => { const k = c; c = x; f(); c = k; };
function fresh() { const u = sv.up; return { x: 180, y: -8, tx: 180, vx: 0, m: 0, max: 0, clean: 0, li: -1, hp: 3 + u.bit, hpM: 3 + u.bit, mud: 20 + 4 * u.tank, mudM: 20 + 4 * u.tank, heat: 0, chain: 0, best: 0, ch: 0, ham: 0, inv: 0, gey: 0, wet: 0, slow: 0, cave: 0, smash: 0, seal: 0, dry: 0, boom: 0, finds: [], ents: [], gen: 9 * PM, lastMud: 0, lastFind: 0, lastPat: '', trail: [[180, -20]], t: 0, warn: 0, talkT: 0, noHit: true }; }

/* ---------- world generation ---------- */
const add = (t, x, y, o) => { const e = Object.assign({ t, x, y, r: 12, s: Math.random() * 9 }, o); G.ents.push(e); return e; };
function rock(x, y, r) { add('rock', x, y, { r: r || rnd(17, 25) }); }
function pattern() {
  const y = G.gen, m = y / PM, L = layerAt(m), hard = m / END;
  if (y / PM - G.lastMud > 62) { G.lastMud = m; const x = rnd(60, 300); add('mud', x, y, { r: 17 }); if (m > 60) rock(x + (x > 180 ? -58 : 58), y + 8); G.gen += 90; return; }
  if (m - G.lastFind > 42 && m > 6) { G.lastFind = m; const o = FIND.filter(f => f.l === L), miss = o.filter(f => !sv.finds.includes(f.id)), f = pick(miss.length ? miss : o); if (f) { const x = pick([46, 314]); add('find', x, y + 60, { r: 20, f }); rock(x + (x < 180 ? 62 : -62), y + 62, 18); G.gen += 150; return; } }
  const o = ['snake', 'snake', 'gate', 'zig'];
  if (m > 24) o.push('scatter', 'gate'); if (L === 1) o.push('anhy', 'anhy', 'trap', 'water'); if (L === 2) o.push('water', 'scatter'); if (L === 3) o.push('cave', 'cave', 'water', 'water'); if (L === 4) o.push('anhy', 'trap', 'pillars', 'pillars'); if (L >= 5) o.push('scatter', 'pillars', 'water'); if (m < 9) { o.length = 0; o.push('snake'); }
  let p = pick(o); if (p === G.lastPat) p = pick(o); G.lastPat = p;
  const em = (x, yy) => add('ember', cl(x, 24, 336), yy, { r: 11 });
  if (p === 'snake') { const a = rnd(50, 110), ph = rnd(0, TAU), n = 8 + (hard * 5 | 0); for (let i = 0; i < n; i++) em(180 + Math.sin(ph + i * .5) * a, y + i * 34); G.gen += n * 34 + 40; }
  else if (p === 'zig') { let x = pick([70, 290]); for (let k = 0; k < 2; k++) { const to = 360 - x; for (let i = 0; i < 5; i++) em(x + (to - x) * i / 5, y + k * 190 + i * 38); if (m > 40) rock(x, y + k * 190 + 110); x = to; } G.gen += 410; }
  else if (p === 'gate') { const gap = 128 - hard * 34, gx = rnd(80, 280); for (let x = 14; x < 350; x += 42) if (Math.abs(x - gx) > gap / 2 + 14) rock(x + rnd(-4, 4), y + 30 + rnd(-6, 6), 20); for (let i = 0; i < 4; i++) em(gx, y - 34 + i * 38); G.gen += 190; }
  else if (p === 'scatter') { let px = 180; for (let i = 0; i < 4; i++) { let x = rnd(40, 320); if (Math.abs(x - px) < 60) x = (x + 150) % 320 + 20; rock(x, y + i * 88, rnd(17, 27)); em(x + (x > 180 ? -64 : 64), y + i * 88); px = x; } G.gen += 390; }
  else if (p === 'pillars') { const s = pick([0, 1]); for (let k = 0; k < 3; k++) { const lf = (k + s) % 2; for (let i = 0; i < 4; i++) rock(lf ? 24 + i * 44 : 336 - i * 44, y + k * 165, 21); em(lf ? 285 : 75, y + k * 165); em(lf ? 285 : 75, y + k * 165 + 36); } G.gen += 500; }
  else if (p === 'water') { const x = rnd(80, 280); add('water', x, y + 40, { r: 0, a: rnd(52, 74), b: 24 }); const s = x > 180 ? -1 : 1; for (let i = 0; i < 4; i++) em(x + s * 108, y + i * 34); G.gen += 200; }
  else if (p === 'anhy') { add('anhy', rnd(80, 280), y + 40, { r: 0, a: rnd(70, 100), b: 26, g: 0 }); for (let i = 0; i < 4; i++) em(rnd(60, 300), y + 100 + i * 32); G.gen += 260; }
  else if (p === 'trap') { const x = rnd(90, 270); add('water', x, y + 30, { r: 0, a: 66, b: 24 }); em(x - 96, y + 30); em(x + 96, y + 30); add('anhy', 360 - x, y + 215, { r: 0, a: 96, b: 26, g: 0 }); G.gen += 350; }
  else if (p === 'cave') { add('cave', 180, y + 150, { r: 0, a: 165, b: 150 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) em(100 + i * 53 + (j % 2) * 20, y + 80 + j * 60); G.gen += 370; }
}

/* ---------- effects ---------- */
function burst(x, y, col, n, v, g) { if (parts.length > 260) return; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(.3, 1) * v; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: rnd(.3, .8), c: col, r: rnd(2, 5), g: g == null ? 300 : g }); } }
const pop = (x, y, t, col, s) => pops.push({ x, y, t, c: col || '#fff', l: 1, s: s || 20 });
const kick = (a, h) => { if (!calm) { shake = Math.max(shake, a); stop = Math.max(stop, h || 0); } };
let talkEnd = 0, banEnd = 0;
function talk(k, force) { if (!force && G.t < G.talkT) return; G.talkT = G.t + 5; const [w, t] = pick(SAY[k]); $('talk').innerHTML = ''; const b = document.createElement('b'); b.textContent = w + ': '; $('talk').append(b, t); $('talk').classList.add('on'); talkEnd = G.t + 3.4; }
function banner(a, b) { $('ban').children[0].textContent = a; $('ban').children[1].textContent = b; $('ban').classList.add('on'); banEnd = G.t + 2.2; }

function hurt(why) { if (G.inv > 0 || G.ham > 0) return; G.hp--; G.inv = 1.3; G.chain = 0; if (G.noHit) { G.clean = G.m; G.noHit = false; } kick(12, .07); hiss(.35, .5, 300); tone(160, .3, 'sawtooth', .2, 50); talk(why, why === 'boom'); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {} if (G.hp <= 0) finish('bit'); }
function hammer() { if (mode !== 'play' || paused || G.ch < 1 || G.gey > 0) return; G.ch = 0; G.ham = 2.6 + .5 * sv.up.ham; kick(8, .05); banner('Hammer!', 'Smash everything'); talk('ham'); tone(90, .5, 'sawtooth', .25, 500); hiss(.5, .4, 900); }

/* ---------- step ---------- */
function update(dt) {
  const g = G; g.t += dt;
  if (keys.l) g.tx -= 400 * dt; if (keys.r) g.tx += 400 * dt; g.tx = cl(g.tx, 18, 342);
  const ox = g.x; g.x += cl((g.tx - g.x) * Math.min(1, dt * 11), -520 * dt, 520 * dt); g.vx += ((g.x - ox) / dt - g.vx) * Math.min(1, dt * 10);
  let v = 185 + 150 * cl(g.m / END, 0, 1); if (g.slow > 0) { v *= .6; g.slow -= dt; } if (g.cave) v *= 1.55; if (g.ham > 0) { v *= 1.9; g.ham -= dt; if (Math.random() < .5) kick(3); burst(g.x + rnd(-14, 14), g.y + 16, pick(['#ffd23f', '#ff6a2b']), 2, 160); }
  if (g.gey > 0) { v = -330 * g.gey; g.gey -= dt; burst(g.x + rnd(-20, 20), g.y + 26, '#8fe3ff', 3, 220); }
  g.y += v * dt; g.y = Math.max(g.y, -8); g.m = Math.max(0, g.y / PM); g.max = Math.max(g.max, g.m); if (g.noHit) g.clean = g.m;
  g.inv -= dt; g.wet -= dt; if (g.wet > 0 && Math.random() < .3) parts.push({ x: g.x + rnd(-12, 12), y: g.y - 10, vx: 0, vy: 0, l: .5, c: '#8fe3ff', r: 3, g: 300 });
  g.mud -= dt; if (g.mud < 5 && !g.warn) { g.warn = 1; talk('mud', true); } if (g.mud > 8) g.warn = 0;
  const lt = g.trail[g.trail.length - 1]; if (g.gey <= 0 && g.y - lt[1] > 9) g.trail.push([g.x, g.y]);
  const L = layerAt(g.m); if (L > g.li) { g.li = L; banner(LAY[L].n, LAY[L].s); if (L) { tone(hz(scale(L + 3)), .3, 'triangle', .2); tone(hz(scale(L + 5)), .4, 'triangle', .2, 0, ac && ac.currentTime + .12); } }
  if (Math.random() < .4) burst(g.x + rnd(-10, 10), g.y + 14, LAY[L].h, 1, 120);
  while (g.gen < g.y + VH + 200 && g.gen < (END - 14) * PM) pattern();
  g.cave = 0;
  if (sv.runs < 3 && g.t > 3.5) { if (g.ch >= 1 && !g.tipH) { g.tipH = 1; talk('tipH', true); } for (const e of g.ents) if (!e.in && e.y > g.y + 60 && e.y < g.y + 420) { if (e.t === 'water' && !g.tipW) { g.tipW = 1; talk('tipW', true); } if (e.t === 'anhy' && !g.tipA) { g.tipA = 1; talk('tipA', true); } } }
  const mr = 40 + sv.up.mag * 26 + (g.ham > 0 ? 40 : 0);
  for (const e of g.ents) {
    if (e.dead) continue; const dx = e.x - g.x, dy = e.y - g.y, d = Math.hypot(dx, dy);
    if (e.t === 'anhy' && e.g > 0 && e.g < 1) e.g = Math.min(1, e.g + dt * 2.5);
    if (Math.abs(dy) > 220) continue;
    if (e.t === 'ember' || e.t === 'mud' || e.t === 'find') {
      if (e.t === 'ember' && d < mr + 14 && d > 1) { e.x -= dx / d * 420 * dt; e.y -= dy / d * 420 * dt; }
      if (d < e.r + 19) { e.dead = 1;
        if (e.t === 'ember') { g.chain++; g.best = Math.max(g.best, g.chain); const mul = 1 + Math.min(4, Math.floor(g.chain / 8)); g.heat += mul; if (g.ham <= 0) g.ch = Math.min(1, g.ch + 1 / (24 - sv.up.ham * 2)); tone(hz(scale(Math.min(16, g.chain % 24))), .13, 'square', .07); burst(e.x, e.y, '#ffb52e', 5, 130, 0); if (g.chain % 8 === 0 && g.chain <= 32) { pop(g.x, g.y - 46, '×' + (1 + g.chain / 8) + ' streak!', '#ffe27a', 26); tone(hz(24), .25, 'triangle', .15); } }
        else if (e.t === 'mud') { g.mud = Math.min(g.mudM, g.mud + 7); pop(e.x, e.y - 24, 'Mud!', '#bdeeff', 24); tone(130, .2, 'sine', .4, 330); burst(e.x, e.y, '#7a5230', 12, 180); }
        else { g.finds.push(e.f.id); const isNew = !sv.finds.includes(e.f.id) && g.finds.indexOf(e.f.id) === g.finds.length - 1; g.heat += isNew ? 25 : 12; pop(180, g.y - 60, (isNew ? 'New find: ' : '') + e.f.n + '!', '#fff', isNew ? 20 : 22); [0, 4, 7, 12].forEach((n, i) => tone(hz(n + 12), .2, 'triangle', .16, 0, ac && ac.currentTime + i * .07)); burst(e.x, e.y, '#fff4dc', 16, 200); }
      } else if (e.t === 'ember' && dy < -70 && !e.miss && g.gey <= 0) { e.miss = 1; if (Math.abs(dx) < 130) g.chain = Math.max(0, g.chain - 1); }
    } else if (e.t === 'rock') {
      if (d < e.r + 11) { if (g.ham > 0) { e.dead = 1; g.smash++; g.heat += 5; kick(7, .025); hiss(.18, .4, 500); tone(110, .15, 'square', .15, 50); burst(e.x, e.y, LAY[L].h, 14, 280); pop(e.x, e.y, '+5', '#ffe27a'); } else if (g.inv <= 0 && g.gey <= 0) { e.dead = 1; burst(e.x, e.y, LAY[L].k, 14, 240); hurt('rock'); if (mode !== 'play') return; } }
      else if (!e.near && dy < 0 && dy > -30 && Math.abs(dx) < e.r + 22 && g.ham <= 0 && g.inv <= 0) { e.near = 1; g.heat += 2; pop(g.x, g.y - 34, 'Close!', '#fff', 18); tone(900, .08, 'sine', .08, 1400); }
    } else { const q = Math.hypot(dx / (e.a + 6), dy / (e.b * (1 + (e.g || 0)) + 8));
      if (q < 1) {
        if (e.t === 'cave') { g.cave = 1; if (!e.in) { e.in = 1; talk('cave'); tone(500, .7, 'sine', .15, 120); } }
        else if (e.in) continue;
        else if (e.t === 'water') { e.in = 1; if (g.ham > 0) { g.seal++; e.sealed = 1; g.heat += 12; pop(e.x, e.y, 'Sealed! +12', '#bdeeff'); tone(300, .2, 'triangle', .2, 600); } else if (g.gey <= 0) { g.gey = 1; g.wet = 6; g.mud = Math.max(1, g.mud - 1.5); g.chain = 0; pop(g.x, g.y - 50, 'Artesian spring!', '#bdeeff', 26); kick(9, .06); hiss(.9, .5, 1500); tone(200, .8, 'sine', .25, 700); talk('water', true); } }
        else if (e.t === 'anhy') { e.in = 1; if (g.ham > 0) { e.dead = 1; g.heat += 12; pop(e.x, e.y, 'Crushed! +12', '#fff'); burst(e.x, e.y, '#fff', 24, 280); kick(7); hiss(.25, .4, 700); }
          else if (g.wet > 0) { e.g = .01; g.boom++; pop(180, g.y - 60, 'It swells!', '#fff', 32); burst(e.x, e.y, '#fff', 26, 320); g.slow = .8; hurt('boom'); if (mode !== 'play') return; }
          else { g.dry++; g.slow = .45; g.heat += 8; pop(g.x, g.y - 40, 'Kept it dry +8', '#fff', 19); talk('dry'); tone(700, .12, 'triangle', .12); } }
      } }
  }
  if (g.ents.length > 90) g.ents = g.ents.filter(e => !e.dead && e.y > g.y - 700);
  if (g.m >= END) return finish('dragon');
  if (g.mud <= 0) finish('mud');
}
function finish(why) {
  if (mode !== 'play') return; const g = G; if (why === 'dragon') { g.heat += 300; g.finds.push('dra'); }
  g.depthHeat = Math.round(g.max * .35); g.why = why; g.total = Math.round(g.heat + g.depthHeat - g.boom * 6); g.trail.push([g.x, g.y]);
  const M = sv.mis < MIS.length ? MIS[sv.mis] : null; g.misOk = M && M.f(g) ? M : null; if (g.misOk) { sv.mis++; g.total += M.r; }
  g.total = Math.max(5, g.total); g.w0 = warm(sv.heat); g.newF = [...new Set(g.finds)].filter(f => !sv.finds.includes(f)); g.rec = g.max > sv.best + 1 && sv.runs > 0;
  sv.heat += g.total; sv.coin += g.total; sv.runs++; sv.best = Math.max(sv.best, Math.floor(g.max)); sv.finds.push(...g.newF); g.w1 = warm(sv.heat); lit = g.w0; g.win = g.w1 >= HOMES && !sv.won; if (g.win) sv.won = sv.runs; save();
  mode = why === 'dragon' ? 'dragon' : 'stuck'; g.et = 0; g.ham = 0; $('ham').hidden = $('pau').hidden = true; $('talk').classList.remove('on');
  banner(why === 'dragon' ? 'You found the heat source!' : why === 'mud' ? 'Out of mud' : 'The bit is gone', why === 'dragon' ? 'So that is where the gradient comes from' : 'Pipes in. Heat up!');
  [7, 4, 0].forEach((n, i) => tone(hz(why === 'dragon' ? 12 - n : n), .3, 'triangle', .2, 0, ac && ac.currentTime + i * .13)); if (why === 'dragon') hiss(1.2, .4, 200);
}
function ending(dt) { // camera follows the heat up the borehole, then houses light up
  const g = G; g.et += dt; const hold = mode === 'dragon' ? 3 : 1.1;
  if (mode === 'stuck' || mode === 'dragon') { if (g.et > hold) { mode = 'rise'; g.et = 0; g.c0 = cam; $('hud').hidden = true; $('ban').classList.remove('on'); hiss(1.6, .25, 500); tone(110, 1.8, 'sine', .25, 660); } }
  else if (mode === 'rise') { const D = calm ? .4 : 1.9, k = Math.min(1, g.et / D), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; cam = g.c0 + (homeCam() - g.c0) * e; if (k >= 1) { mode = 'light'; g.et = 0; } }
  else if (mode === 'light') { if (lit < g.w1 && g.et > .28) { g.et = 0; const p = HP[lit]; burst(p.x, p.y - 22, '#ffd23f', 14, 140, 60); tone(hz(scale(lit % 12) + 12), .25, 'triangle', .2); lit++; } if (lit >= g.w1 && g.et > (g.win ? 2.6 : .7)) { mode = 'home'; results(); } if (g.win && Math.random() < .3) burst(rnd(30, 330), rnd(-330, -170), pick(['#ff6a2b', '#ffd23f', '#fff', '#e84a7a']), 12, 170, 60); }
}

/* ---------- drawing ---------- */
const el = (x, y, a, b, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
const poly = (p, col) => { c.fillStyle = col; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); };
const HP = Array.from({ length: HOMES }, (_, i) => { const r = i / 5 | 0, k = i % 5; return { x: [38, 104, 176, 250, 318][k] + (r % 2 ? 16 : -4) + (hash(i, 3) - .5) * 12, y: [-128, -88, -48, -10][r], s: [.62, .74, .86, 1][r], i }; });
const HC = ['#e84a5f', '#f2a03d', '#2a9d8f', '#e76f51', '#4a78c2', '#d1699b', '#8ab045'];
const homeCam = () => -VH * .6;
function village() {
  const sp = spring, mixc = (a, b) => sp > .5 ? b : a;
  const g = c.createLinearGradient(0, -VH * .8, 0, -120); g.addColorStop(0, mixc('#4fb3bf', '#3aa7e0')); g.addColorStop(1, mixc('#ffe3c2', '#dff5ff')); c.fillStyle = g; c.fillRect(0, -1400, W, 1400);
  el(288, -300, 30, 30, mixc('#fff3d1', '#ffd23f'));
  c.fillStyle = mixc('#a9d3d6', '#7cc27a'); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -218); c.bezierCurveTo(60, -272, 120, -250, 170, -204); c.bezierCurveTo(230, -262, 310, -256, 360, -212); c.lineTo(360, 0); c.fill();
  // vineyard terraces on the far hill, castle-free on purpose
  c.strokeStyle = mixc('#8fc0c4', '#5fa85f'); c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(216 + i * 6, -206 + i * 9); c.quadraticCurveTo(290, -244 + i * 12, 360, -196 + i * 11); c.stroke(); }
  c.fillStyle = mixc('#e2f1ee', '#9bd06f'); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -160); c.bezierCurveTo(90, -196, 190, -160, 360, -178); c.lineTo(360, 0); c.fill();
  c.fillStyle = mixc('#fdfcf5', '#7fc158'); c.beginPath(); c.moveTo(0, 2); c.lineTo(0, -96); c.bezierCurveTo(120, -118, 230, -84, 360, -108); c.lineTo(360, 2); c.fill();
  // church
  const hv = G && G.boom ? Math.min(12, G.boom * 5) : 0; c.save(); c.translate(206, -132 - hv); c.rotate(hv * .008); c.fillStyle = '#f6ead2'; c.fillRect(-11, -46, 22, 50); c.fillStyle = '#d9c7a5'; c.fillRect(3, -46, 8, 50); poly([[-14, -46], [0, -92], [14, -46]], '#b4483c'); poly([[2, -46], [0, -92], [14, -46]], '#8c2f2a'); el(0, -34, 6, 6, '#fff'); c.strokeStyle = '#2b1a24'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -38); c.lineTo(0, -34); c.lineTo(3, -33); c.stroke(); c.restore();
  for (const p of HP) house(p, p.i < lit);
  // rig
  c.save(); c.translate(180, 2); c.strokeStyle = '#2b1a24'; c.lineWidth = 4; c.beginPath(); c.moveTo(-22, 0); c.lineTo(-5, -84); c.lineTo(5, -84); c.lineTo(22, 0); c.moveTo(-17, -24); c.lineTo(12, -50); c.moveTo(17, -24); c.lineTo(-12, -50); c.stroke(); c.fillStyle = '#ff6a2b'; c.fillRect(-9, -92, 18, 10); c.restore();
  if (sp < .5) { c.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const s = 14 + hash(i, 1) * 22, y = -VH * .72 + ((hash(i, 2) * 700 + T * s) % 700); if (y < 0) { c.beginPath(); c.arc((hash(i, 5) * 400 + Math.sin(T + i) * 12) % 370, y, 1.4 + hash(i, 4) * 1.8, 0, TAU); c.fill(); } } }
  else for (let i = 0; i < 40; i++) el(hash(i, 1) * 360, -96 + hash(i, 2) * 94, 2.4, 2.4, HC[i % 7]);
}
function house(p, on) {
  c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s); const w = 40, h = 26, col = on ? HC[p.i % 7] : '#a9bcc6', t = (p.i * 7) % 3;
  c.fillStyle = 'rgba(43,60,90,.14)'; c.beginPath(); c.ellipse(8, 1, 30, 5, 0, 0, TAU); c.fill();
  c.fillStyle = col; c.fillRect(-w / 2, -h, w, h); c.fillStyle = 'rgba(43,26,36,.17)'; c.fillRect(w * .16, -h, w * .34, h);
  if (t) { c.strokeStyle = on ? '#5b2a1b' : '#8297a3'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2, -h / 2); c.moveTo(-w / 2, 0); c.lineTo(-w / 6, -h); c.moveTo(w / 2, 0); c.lineTo(w / 6, -h); c.stroke(); }
  poly([[-w / 2 - 5, -h], [0, -h - 24], [w / 2 + 5, -h]], on ? '#8c3b22' : '#8195a1'); poly([[4, -h], [0, -h - 24], [w / 2 + 5, -h]], on ? '#6d2b18' : '#6f838f');
  if (spring < .5) { if (!on) poly([[-w / 2 - 6, -h], [0, -h - 27], [w / 2 + 6, -h], [w / 2 - 2, -h - 3], [6, -h - 14], [-4, -h - 9], [-14, -h - 4]], '#fff'); else poly([[-9, -h - 17], [0, -h - 27], [9, -h - 17], [0, -h - 19]], '#fff'); }
  c.fillStyle = on ? '#6d2b18' : '#6f838f'; c.fillRect(9, -h - 24, 6, 13); c.fillStyle = on ? '#ffe27a' : '#5f7480'; c.fillRect(-13, -h + 6, 9, 9); c.fillRect(5, -h + 6, 9, 9); c.fillStyle = on ? '#5b2a1b' : '#6a7e8a'; c.fillRect(-4, -11, 8, 11);
  if (on) { c.globalAlpha = .75; for (let i = 0; i < 3; i++) { const k = (T * .5 + i / 3 + p.i * .13) % 1; c.globalAlpha = .7 * (1 - k); el(12 + k * 10, -h - 28 - k * 24, 3 + k * 5, 3 + k * 5, '#fff'); } }
  c.restore();
}
function ground(y0, y1) {
  for (let i = 0; i < LAY.length; i++) { const L = LAY[i], a = L.d * PM, b = i + 1 < LAY.length ? LAY[i + 1].d * PM : 1e6; if (b < y0 - 40 || a > y1 + 40) continue;
    c.fillStyle = L.c; c.beginPath(); const s = Math.max(a, y0 - 40), e = Math.min(b + 30, y1 + 40);
    if (a > y0 - 40 && i) { c.moveTo(0, a + Math.sin(i) * 9); for (let x = 0; x <= W; x += 20) c.lineTo(x, a + Math.sin(x * .025 + i * 2) * 10); } else { c.moveTo(0, s); c.lineTo(W, s); } c.lineTo(W, e); c.lineTo(0, e); c.fill();
  }
  // texture, fixed to the rock
  for (let r = Math.floor(y0 / 54) - 1; r < y1 / 54 + 1; r++) { if (r < 0) continue; const li = layerAt(r * 54 / PM), L = LAY[li], y = r * 54;
    if (li === 1 || li === 5) { c.strokeStyle = r % 5 === 0 ? L.h : L.k; c.globalAlpha = r % 5 === 0 ? .55 : .4; c.lineWidth = r % 5 === 0 ? 10 : 4; c.beginPath(); for (let x = -10; x <= 370; x += 38) { const yy = y + Math.sin(x * .02 + r) * 7 + (li === 5 ? x * .05 : 0); x < 0 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); c.globalAlpha = 1; }
    for (let k = 0; k < 4; k++) { const x = hash(k, r) * 380 - 10, yy = y + hash(r, k + 9) * 54, z = hash(k + 3, r + 5), col = z > .5 ? L.k : L.h; c.globalAlpha = .5; c.fillStyle = col;
      if (li === 3) { c.fillRect(x - 24, yy, 40 + z * 26, 3); c.fillRect(x, yy, 3, 15); } else if (li === 4) { c.save(); c.translate(x, yy); c.rotate(z * 1.2); c.fillRect(-6 - z * 6, -6 - z * 6, 12 + z * 12, 12 + z * 12); c.restore(); } else if (li === 6) { el(x, yy, 3 + z * 6, 2 + z * 3, col); } else if (li === 2) { c.beginPath(); c.arc(x, yy, 9 + z * 7, .2, 2.6); c.strokeStyle = col; c.lineWidth = 3; c.stroke(); } else el(x, yy, 3 + z * 6, 3 + z * 4, col); c.globalAlpha = 1; } }
  if (y0 < 30) { c.fillStyle = spring > .5 ? '#5da53f' : '#fff'; c.beginPath(); c.moveTo(0, -3); for (let x = 0; x <= W; x += 30) c.quadraticCurveTo(x + 15, 13, x + 30, 5); c.lineTo(W, -3); c.fill(); }
  const heat = cl((y1 / PM - 420) / 200, 0, 1); if (heat > 0) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(255,90,30,0)'); g.addColorStop(1, `rgba(255,90,30,${heat * .5})`); c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0); }
}
function findArt(id, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 3; c.lineCap = 'round';
  if (id === 'mam') { c.fillStyle = '#c79a62'; c.beginPath(); c.moveTo(-18, -8); c.quadraticCurveTo(0, -20, 18, -8); c.lineTo(14, 13); c.quadraticCurveTo(0, 18, -13, 13); c.fill(); c.strokeStyle = '#fff4dc'; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(i * 6.5, -10); c.lineTo(i * 5.5, 11); c.stroke(); } }
  else if (id === 'gyp') { poly([[-6, 17], [-16, -6], [-7, -19], [2, -4]], '#e8fbff'); poly([[-4, 17], [2, -9], [13, -16], [17, 2]], '#bfe9f2'); poly([[-4, 17], [6, -2], [17, 2]], '#8fcbd9'); }
  else if (id === 'mas') { c.fillStyle = '#fff4dc'; c.beginPath(); c.moveTo(-20, 9); c.quadraticCurveTo(-13, -17, 0, -18); c.quadraticCurveTo(13, -17, 20, 9); c.quadraticCurveTo(0, 17, -20, 9); c.fill(); el(-7, -5, 3.5, 5, '#5a3a2a'); el(7, -5, 3.5, 5, '#5a3a2a'); for (let i = -3; i < 4; i++) poly([[i * 5 - 2, 11], [i * 5 + 2, 11], [i * 5, 18]], '#fff'); }
  else if (id === 'cer') { el(0, 0, 18, 18, '#b98952'); el(3, 3, 14, 14, '#9b6c3a'); c.strokeStyle = '#ffe0ae'; c.beginPath(); for (let a = 0; a < 15; a += .25) { const r = 17 - a * 1.05; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); c.lineWidth = 1.6; for (let a = 0; a < 6.2; a += .52) { c.beginPath(); c.moveTo(Math.cos(a) * 11, Math.sin(a) * 11); c.lineTo(Math.cos(a) * 17, Math.sin(a) * 17); c.stroke(); } }
  else if (id === 'enc') { c.strokeStyle = '#f7dcb0'; c.lineWidth = 4; c.beginPath(); c.moveTo(-5, 19); c.quadraticCurveTo(5, 9, 0, 0); c.stroke(); c.fillStyle = '#f7dcb0'; c.beginPath(); c.moveTo(0, 3); c.bezierCurveTo(-17, -2, -12, -15, -8, -20); c.lineTo(8, -20); c.bezierCurveTo(12, -15, 17, -2, 0, 3); c.fill(); c.strokeStyle = '#b98952'; c.lineWidth = 1.7; for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(i * 2, 0); c.lineTo(i * 5, -19); c.stroke(); } }
  else if (id === 'sal') { poly([[-15, -7], [0, -16], [15, -7], [0, 1]], '#fff'); poly([[-15, -7], [0, 1], [0, 18], [-15, 9]], '#ffe1e6'); poly([[15, -7], [0, 1], [0, 18], [15, 9]], '#eeb3bd'); }
  else if (id === 'chi') { poly([[-20, -14], [16, -18], [20, 13], [-14, 18]], '#d9875f'); el(0, 6, 7, 8, '#6d2412'); for (const [a, b] of [[-8, -7], [-2.5, -11], [3, -10], [8, -5]]) el(a, b, 2.6, 5, '#6d2412'); el(12, 6, 5, 2.6, '#6d2412'); }
  else if (id === 'gar') { const p = []; for (let i = 0; i < 6; i++) p.push([Math.cos(i * TAU / 6) * 17, Math.sin(i * TAU / 6) * 17]); poly(p, '#c2183c'); poly([p[3], p[4], p[5], [0, 0]], '#ef4b6c'); poly([p[0], p[1], [0, 0]], '#86102a'); }
  else { poly([[0, 19], [-15, -3], [-10, -16], [0, -19], [10, -16], [15, -3]], '#1fa58a'); poly([[0, 19], [0, -19], [10, -16], [15, -3]], '#13806b'); el(-5, -8, 3, 5, '#7ff0d0'); }
  c.restore(); }
function ent(e) {
  const x = e.x, y = e.y;
  if (e.t === 'ember') { const f = 1 + Math.sin(T * 9 + e.s) * .12; c.globalAlpha = .28; el(x, y, 17 * f, 17 * f, '#ffd23f'); c.globalAlpha = 1; c.fillStyle = '#ff6a2b'; c.beginPath(); c.moveTo(x, y - 14 * f); c.quadraticCurveTo(x + 13, y - 1, x + 8, y + 7); c.quadraticCurveTo(x, y + 13, x - 8, y + 7); c.quadraticCurveTo(x - 13, y - 1, x, y - 14 * f); c.fill(); el(x, y + 3, 5, 6, '#ffe27a'); }
  else if (e.t === 'rock') { const p = [], n = 8; for (let i = 0; i < n; i++) { const a = i / n * TAU + e.s, r = e.r * (.86 + hash(i, e.s) * .26); p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } poly(p.map(q => [q[0] + 2, q[1] + 4]), 'rgba(43,26,36,.4)'); poly(p, '#5c5560'); c.save(); c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.clip(); el(x - e.r * .3, y - e.r * .38, e.r * .85, e.r * .7, '#857d8a'); el(x - e.r * .4, y - e.r * .55, e.r * .4, e.r * .25, '#b3abb8'); c.restore(); }
  else if (e.t === 'mud') { c.fillStyle = '#1f7fae'; c.beginPath(); c.roundRect(x - 13, y - 17, 26, 34, 5); c.fill(); c.fillStyle = '#6fd3ff'; c.fillRect(x - 13, y - 9, 26, 4); c.fillRect(x - 13, y + 6, 26, 4); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - 9, y - 15, 4, 30); el(x, y - 17, 10, 3, '#7a5230'); }
  else if (e.t === 'find') { c.globalAlpha = .3; el(x, y, 27 + Math.sin(T * 4) * 3, 27 + Math.sin(T * 4) * 3, '#fff'); c.globalAlpha = 1; findArt(e.f.id, x, y, 1.05); }
  else if (e.t === 'cave') { c.save(); c.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, r = .93 + hash(i % 24, e.s) * .12; c.lineTo(x + Math.cos(a) * e.a * r, y + Math.sin(a) * e.b * r); } c.fillStyle = '#26343f'; c.fill(); c.clip(); for (let i = 0; i < 11; i++) { const q = i * 34 + 6, l = 26 + hash(i, e.s + 2) * 46; poly([[q - 12, y - e.b - 5], [q + 12, y - e.b - 5], [q, y - e.b + l + 24]], '#58778b'); poly([[q - 10, y + e.b + 5], [q + 10, y + e.b + 5], [q, y + e.b - l]], '#466173'); } c.restore(); }
  else if (e.t === 'water') { el(x, y + 3, e.a + 6, e.b + 6, '#14506e'); el(x, y, e.a, e.b, e.sealed ? '#9aa3a8' : '#2fa8dc'); if (!e.sealed) { c.save(); c.beginPath(); c.ellipse(x, y, e.a, e.b, 0, 0, TAU); c.clip(); for (let i = 0; i < 6; i++) { const k = (T * .8 + i / 6) % 1; el(x - e.a * .7 + i * e.a * .28, y + e.b - k * e.b * 2, 3, 3, '#d5f6ff'); } c.restore(); c.fillStyle = '#d5f6ff'; for (const s of [-1, 0, 1]) { const b = Math.sin(T * 6) * 3; poly([[x + s * 26 - 7, y - e.b - 10 + b], [x + s * 26, y - e.b - 20 + b], [x + s * 26 + 7, y - e.b - 10 + b]], '#d5f6ff'); } } }
  else { const k = 1 + e.g * .5, a = e.a * (1 + e.g * .25), b = e.b * k; el(x, y + 4, a + 3, b + 3, 'rgba(43,26,36,.35)'); el(x, y, a, b, '#f4efe9'); el(x - a * .2, y - b * .3, a * .62, b * .42, '#fff'); c.strokeStyle = '#cdbfc4'; c.lineWidth = 2; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(x + i * a * .3 - 8, y + 9 * k); c.quadraticCurveTo(x + i * a * .3, y + 2, x + i * a * .3 + 8, y + 9 * k); c.stroke(); } const wide = e.g > 0 || (G.wet > 0 && y > G.y), q = wide ? 5.5 : 3.6; if (wide || !e.in) { el(x - 13, y - 4, q, q, '#2b1a24'); el(x + 13, y - 4, q, q, '#2b1a24'); c.strokeStyle = '#2b1a24'; c.lineWidth = 2.5; c.beginPath(); if (wide) c.arc(x, y + 9, 5, 0, TAU); else { c.moveTo(x - 6, y + 7); c.lineTo(x + 6, y + 7); } c.stroke(); } }
}
function trail(pipes) { const p = G.trail; if (p.length < 2) return; const path = () => { c.beginPath(); p.forEach((q, i) => { if (!i) c.moveTo(q[0], q[1]); else c.lineTo(q[0], q[1]); }); if (!pipes) c.lineTo(G.x, G.y); };
  c.lineJoin = c.lineCap = 'round'; path(); c.strokeStyle = 'rgba(43,26,36,.75)'; c.lineWidth = 30; c.stroke(); path(); c.strokeStyle = pipes ? '#b7a99a' : '#3c2630'; c.lineWidth = 22; c.stroke();
  if (pipes) for (const [o, col] of [[-5, '#2f8fe0'], [5, '#ff4a2b']]) { c.save(); c.translate(o, 0); path(); c.strokeStyle = col; c.lineWidth = 6; c.stroke(); path(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.setLineDash([10, 26]); c.lineDashOffset = (o > 0 ? 1 : -1) * T * 260; c.stroke(); c.restore(); } }
function theo() { const g = G; if (g.inv > 0 && mode === 'play' && Math.floor(T * 14) % 2) return; c.save(); c.translate(g.x, g.y); c.rotate(cl(-g.vx / 900, -.45, .45)); const j = g.ham > 0 ? rnd(-2, 2) : Math.sin(T * 40) * .8; c.translate(j, 0);
  const up = cl((g.gey > 0 ? -.4 : 1), -1, 1);
  if (g.ham > 0) { c.globalAlpha = .5; poly([[-20, 6], [0, -90 - rnd(0, 26)], [20, 6]], '#ff6a2b'); c.globalAlpha = 1; poly([[-12, 4], [0, -62 - rnd(0, 20)], [12, 4]], '#ffd23f'); }
  // drill cone
  poly([[-15, 2], [15, 2], [0, 31]], '#c9ced6'); poly([[3, 2], [15, 2], [0, 31]], '#8d95a3'); c.strokeStyle = '#4c5160'; c.lineWidth = 2.6; for (let i = 0; i < 3; i++) { const k = (i / 3 + T * 3) % 1, y = 2 + k * 27, w = 15 * (1 - k); c.beginPath(); c.moveTo(-w, y); c.lineTo(w, y + 5 * (1 - k)); c.stroke(); }
  // cab
  c.fillStyle = '#ff6a2b'; c.beginPath(); c.roundRect(-18, -13, 36, 17, 6); c.fill(); c.fillStyle = '#c94712'; c.fillRect(4, -13, 10, 17); el(-10, -4, 3, 3, '#ffe27a');
  // beard, face, helmet
  const b = Math.sin(T * 14) * 3; c.fillStyle = '#d9501e'; c.beginPath(); c.moveTo(-13, -21); c.quadraticCurveTo(-20 - b, -21 - 14 * up, -12 - b, -31 - 8 * up); c.quadraticCurveTo(-4, -12, 0, -9); c.quadraticCurveTo(4, -12, 12 + b, -31 - 8 * up); c.quadraticCurveTo(20 + b, -21 - 14 * up, 13, -21); c.quadraticCurveTo(0, 0, -13, -21); c.fill();
  el(0, -23, 11, 10, '#f7c49b'); c.fillStyle = '#d9501e'; c.beginPath(); c.moveTo(-11, -20); c.quadraticCurveTo(0, -23, 11, -20); c.quadraticCurveTo(8, -8, 0, -7); c.quadraticCurveTo(-8, -8, -11, -20); c.fill(); el(0, -20, 4, 3.4, '#ee9f77');
  const sc = g.inv > .6 || g.gey > 0; for (const s of [-4.6, 4.6]) { el(s, -25, sc ? 3.4 : 2.6, sc ? 3.8 : 2.8, '#fff'); el(s + cl(g.vx / 300, -1, 1), -24.6, 1.5, 1.7, '#2b1a24'); }
  c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(0, -28, 12.5, Math.PI, 0); c.fill(); c.fillStyle = '#e0a91c'; c.beginPath(); c.arc(0, -28, 12.5, -1, 0); c.lineTo(3, -28); c.fill(); c.fillStyle = '#ffd23f'; c.fillRect(-15, -30, 30, 4); el(0, -34, 4, 4, '#fff');
  if (g.wet > 0) { c.fillStyle = '#6fd3ff'; for (const s of [-19, 20]) { c.beginPath(); c.arc(s, -12, 3.4, 0, TAU); c.fill(); } }
  c.restore();
  if (g.wet > 0 && mode === 'play') { c.font = '16px "Lilita One",Impact'; c.textAlign = 'center'; c.fillStyle = '#d5f6ff'; c.fillText('Wet ' + Math.ceil(g.wet), g.x, g.y - 52); } }
function dragon() { const y = END * PM + 150, b = Math.sin(T * 1.6) * 4, wake = mode === 'dragon' || (G && G.why === 'dragon');
  el(180, y + 10, 230, 190, '#7a1f12'); el(180, y + 40, 200, 140, '#ff6a2b'); el(180, y + 90, 210, 90, '#ffd23f');
  c.fillStyle = '#13806b'; c.beginPath(); c.moveTo(40, y + 78); c.bezierCurveTo(20, y - 60 - b, 210, y - 90 - b, 250, y + 20); c.bezierCurveTo(300, y + 60, 340, y + 20, 322, y - 16); c.bezierCurveTo(352, y + 40, 330, y + 96, 250, y + 88); c.fill();
  for (let i = 0; i < 6; i++) { const x = 84 + i * 27; poly([[x - 11, y - 30 - Math.sin(i * .6) * 14 - b], [x + 11, y - 30 - Math.sin(i * .6) * 14 - b], [x + 4, y - 58 - Math.sin(i * .6) * 14 - b]], '#ffb52e'); }
  c.fillStyle = '#1fa58a'; c.beginPath(); c.ellipse(96, y + 46, 58, 36, -.1, 0, TAU); c.fill(); el(60, y + 58, 34, 22, '#2fc4a5'); el(44, y + 50, 3, 4, '#0c5144'); el(62, y + 47, 3, 4, '#0c5144'); poly([[118, y + 18], [136, y - 16], [138, y + 26]], '#fff4dc'); poly([[92, y + 13], [102, y - 18], [112, y + 14]], '#fff4dc');
  if (wake) { el(98, y + 32, 11, 12, '#fff'); el(95, y + 30, 5, 7, '#2b1a24'); c.strokeStyle = '#0c5144'; c.lineWidth = 3; c.beginPath(); c.arc(66, y + 60, 18, .3, 1.8); c.stroke(); } else { c.strokeStyle = '#0c5144'; c.lineWidth = 3; c.beginPath(); c.arc(98, y + 28, 10, .3, 2.8); c.stroke(); c.font = '24px "Lilita One",Impact'; c.fillStyle = '#fff'; c.fillText('z', 40 + b, y - 10); c.fillText('Z', 24, y - 34 + b); } }
function draw() {
  c.setTransform(SC, 0, 0, SC, 0, 0); let sx = 0, sy = 0; if (shake > .3) { sx = rnd(-shake, shake) * .6; sy = rnd(-shake, shake) * .6; } c.translate(sx, sy - cam);
  const y0 = cam - 12, y1 = cam + VH + 12; if (y0 < 0) village(); if (y1 > -10) { c.save(); c.beginPath(); c.rect(-20, 0, 400, y1 + 40); c.clip(); ground(Math.max(0, y0), y1); c.restore(); }
  if (G) { const vis = e => !e.dead && e.y > y0 - 180 && e.y < y1 + 180; for (const e of G.ents) if (e.t === 'cave' && vis(e)) ent(e); if (y1 > (END - 12) * PM) dragon(); trail(mode !== 'play' && mode !== 'stuck' && mode !== 'dragon'); for (const e of G.ents) if (e.t !== 'cave' && vis(e)) ent(e); if (mode === 'play' || mode === 'stuck' || mode === 'dragon') theo(); }
  else mole();
  for (const p of parts) { c.globalAlpha = cl(p.l * 2, 0, 1); c.fillStyle = p.c; c.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); } c.globalAlpha = 1;
  c.textAlign = 'center'; c.lineJoin = 'round'; for (const p of pops) { c.globalAlpha = cl(p.l * 2, 0, 1); c.font = p.s + 'px "Lilita One",Impact,sans-serif'; const w = c.measureText(p.t).width / 2 + 6, x = w > 176 ? 180 : cl(p.x, w, 360 - w); c.strokeStyle = '#2b1a24'; c.lineWidth = 5; c.strokeText(p.t, x, p.y); c.fillStyle = p.c; c.fillText(p.t, x, p.y); } c.globalAlpha = 1;
}
function mole() { const y = 56 + Math.sin(T * 1.4) * 2; el(268, y + 8, 46, 30, '#8a5f2c'); el(268, y, 22, 24, '#4a3a4a'); el(262, y + 6, 6, 5, '#ff9fae'); el(258, y - 5, 2, 2, '#fff'); el(269, y - 5, 2, 2, '#fff'); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(268, y - 12, 17, Math.PI, 0); c.fill(); c.fillRect(248, y - 14, 40, 4); el(250, y + 18, 9, 5, '#ff9fae'); el(286, y + 18, 9, 5, '#ff9fae'); for (let i = 0; i < 5; i++) ent({ t: 'ember', x: 60 + i * 34, y: 58 + Math.sin(i) * 14, s: i }); }

/* ---------- loop ---------- */
function hud() { const g = G; $('dep').textContent = Math.floor(g.m) + ' m'; $('ht').textContent = Math.round(g.heat) + ' heat'; const h = '♥'.repeat(Math.max(0, g.hp)) + '♡'.repeat(Math.max(0, g.hpM - g.hp)); if ($('hp').textContent !== h) $('hp').textContent = h; const b = $('mud').children[0]; b.style.width = cl(g.mud / g.mudM * 100, 0, 100) + '%'; b.style.background = g.mud < 5 ? '#ff4a5a' : '#6fd3ff'; $('ham').style.setProperty('--p', g.ham > 0 ? 100 : g.ch * 100); $('ham').classList.toggle('r', g.ch >= 1); if (g.t > talkEnd) $('talk').classList.remove('on'); if (g.t > banEnd && mode === 'play') $('ban').classList.remove('on'); }
function tick(dt) {
  T += dt; shake *= Math.pow(.002, dt);
  if (stop > 0) { stop -= dt; return; }
  if (mode === 'play') { update(dt); const lead = VH * (G.gey > 0 ? .5 : .34); cam += (G.y - lead - cam) * Math.min(1, dt * 9); hud(); }
  else if (mode !== 'home') { ending(dt); if (mode === 'stuck' || mode === 'dragon') { const ty = mode === 'dragon' ? END * PM + 120 - VH * .55 : G.y - VH * .34; cam += (ty - cam) * Math.min(1, dt * 4); } }
  else cam += (homeCam() - cam) * Math.min(1, dt * 6);
  spring += ((lit >= HOMES ? 1 : 0) - spring) * Math.min(1, dt * 1.5);
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.l -= dt; } parts = parts.filter(p => p.l > 0); for (const p of pops) { p.y -= (mode === 'play' && G.gey <= 0 ? -120 : 30) * dt; p.l -= dt * .9; } pops = pops.filter(p => p.l > 0);
}
let last = 0; function frame(t) { const dt = Math.min(.034, (t - last) / 1000 || 0); last = t; if (!paused) tick(dt); music(); draw(); requestAnimationFrame(frame); }
function fit() { const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || !h) return; cv.width = w * d; cv.height = h * d; SC = w * d / W; VH = h / w * W; if (mode === 'home') cam = homeCam(); }
const ro = new ResizeObserver(fit); ro.observe(cv);

/* ---------- screens ---------- */
function home() { mode = 'home'; $('home').hidden = false; $('hud').hidden = $('pau').hidden = true; const w = warm(sv.heat); lit = w; let s = sv.heat; for (let i = 0; i < w; i++) s -= need(i);
  $('hs').textContent = w >= HOMES ? `All 20 homes are warm. It took ${sv.won || sv.runs} boreholes, and spring came early.` : sv.runs ? `${w} of 20 homes are warm. The next one needs ${need(w) - Math.floor(s)} more heat.` : 'It is freezing up here. Drill for heat and warm all 20 homes.';
  $('ms').textContent = (sv.mis < MIS.length ? `Job: ${MIS[sv.mis].t} (+${MIS[sv.mis].r})` : 'Every job is done. Now drill for fun.') + (sv.best ? ` · Deepest: ${sv.best} m` : ' · Drag to steer'); $('sh').textContent = sv.coin ? `Workshop: ${sv.coin}` : 'Workshop'; }
// The phone's back button pauses a run instead of closing the app.
const guardBack = () => { try { if (history.state !== 'run') history.pushState('run', ''); } catch (e) {} };
addEventListener('popstate', () => { if (!paused) pauseMenu(); });
function start() { guardBack(); audio(); $('pan').hidden = true; $('home').hidden = true; $('hud').hidden = false; $('ham').hidden = $('pau').hidden = false; G = fresh(); parts = []; pops = []; mode = 'play'; paused = false; $('ban').classList.remove('on'); hud(); talk('start', true); if (sv.runs === 0) { G.li = 0; banner('Drag to steer', 'Catch embers, dodge boulders'); banEnd = 3; } tone(196, .5, 'sawtooth', .15, 392); }
function shopHTML() { return UP.map((u, i) => { const l = sv.up[u.k], max = l >= 4; return `<button data-u="${i}" ${max || sv.coin < u.c[l] ? 'disabled' : ''}><b>${u.n}</b>${u.t}<br><em>${max ? 'Fully upgraded' : u.c[l] + ' coins'}</em> · level ${l}/4</button>`; }).join(''); }
const sheet = h => { $('pb').innerHTML = h; $('pan').hidden = false; const b = $('pb').querySelector('.b'); b && b.focus({ preventScroll: true }); $('pb').scrollTop = 0; };
let ctxFn = null;
function shop() { ctxFn = shop; sheet(`<h2>Workshop</h2><p>You have <b>${sv.coin} coins</b>. Every bit of heat you deliver pays one.</p><div class="up">${shopHTML()}</div><div class="r"><button class="b" data-a="go">Drill</button><button class="b s" data-a="x">Close</button></div>`); }
function results() { home(); ctxFn = results; const g = G, nw = g.w1 - g.w0; sheet(`<h2>${g.win ? 'The whole village is warm!' : g.why === 'dragon' ? 'You petted the dragon' : nw ? `${nw} more ${nw > 1 ? 'homes are' : 'home is'} warm` : 'Good hole!'}</h2>${g.win ? `<p>All 20 homes in ${sv.runs} boreholes. Frau Häberle has withdrawn her complaint.</p>` : ''}<div class="sum"><div><b>${Math.floor(g.max)} m</b><span>${g.rec ? 'New record!' : 'deep'}</span></div><div><b>+${g.total}</b><span>heat and coins</span></div><div><b>${g.best}</b><span>best streak</span></div></div>${g.misOk ? `<p>Job done: ${g.misOk.t}, +${g.misOk.r}.</p>` : ''}${g.boom ? `<p>The church rose ${g.boom * 12} cm. Repairs cost ${g.boom * 6}.</p>` : ''}${g.newF.length ? `<p>New in your collection: ${g.newF.map(i => FIND.find(f => f.id === i).n).join(', ')}.</p>` : ''}<h3 style="margin-top:14px;font-size:20px">Workshop: ${sv.coin} coins</h3><div class="up">${shopHTML()}</div><div class="r"><button class="b" data-a="go">Drill again</button><button class="b s" data-a="x">Village</button></div>`); }
function finds() { ctxFn = finds; sheet(`<h2>Finds: ${sv.finds.length} of ${FIND.length}</h2><div class="fi">${FIND.map(f => { const h = sv.finds.includes(f.id); return `<div><canvas width="140" height="120" data-f="${h ? f.id : ''}"></canvas><b>${h ? f.n : 'Not found yet'}</b>${h ? f.t : f.l > 8 ? 'Look very, very deep' : 'Look in the ' + LAY[f.l].n}</div>`; }).join('')}</div><p>Wet anhydrite is no joke. In Staufen im Breisgau, geothermal drilling in 2007 let water reach it, and parts of the old town rose by tens of centimetres.</p><div class="r"><button class="b" data-a="x">Close</button></div>`);
  for (const q of $('pb').querySelectorAll('canvas')) { const x = q.getContext('2d'); if (q.dataset.f) withCtx(x, () => findArt(q.dataset.f, 70, 60, 2.5)); else { x.fillStyle = '#dcc79c'; x.font = '64px "Lilita One",Impact'; x.textAlign = 'center'; x.fillText('?', 70, 82); } } }
function pauseMenu() { if (mode !== 'play') return; paused = true; ctxFn = null; sheet(`<h2>Paused</h2><p>${sv.mis < MIS.length ? 'Job: ' + MIS[sv.mis].t : ''}</p><p><b>Blue lens:</b> artesian water. It throws you up and leaves you wet for 6 seconds.<br><b>White lens with a face:</b> anhydrite. Harmless when dry, terrible when wet.<br><b>Hammer:</b> fills with embers. Smashes boulders and seals water.</p><p>Arrow keys and space work too.</p><div class="r"><button class="b" data-a="res">Keep drilling</button></div>`); }
$('go').onclick = start; $('sh').onclick = () => { audio(); shop(); }; $('mu').onclick = () => { audio(); finds(); }; $('pau').onclick = pauseMenu;
$('ham').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); hammer(); });
$('pb').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.u) { const u = UP[b.dataset.u], l = sv.up[u.k]; if (l < 4 && sv.coin >= u.c[l]) { sv.coin -= u.c[l]; sv.up[u.k]++; save(); [0, 7, 12].forEach((n, i) => tone(hz(n), .15, 'square', .08, 0, ac && ac.currentTime + i * .06)); home(); ctxFn && ctxFn(); } } else if (b.dataset.a === 'go') start(); else if (b.dataset.a === 'res') { guardBack(); $('pan').hidden = true; paused = false; } else { $('pan').hidden = true; G = null; home(); } });
const mute = () => { $('wv').style.display = sv.mute ? 'none' : ''; if (master) master.gain.value = sv.mute ? 0 : .5; }; $('snd').onclick = () => { sv.mute = !sv.mute; audio(); mute(); save(); };
let drag = null; const sx = e => (e.clientX - cv.getBoundingClientRect().left) / cv.clientWidth * W;
cv.addEventListener('pointerdown', e => { if (mode !== 'play') return; drag = { id: e.pointerId, x: sx(e), t: G.tx }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
cv.addEventListener('pointermove', e => { if (mode !== 'play' || paused) return; if (e.pointerType === 'mouse') { G.tx = cl(sx(e), 18, 342); return; } if (drag && drag.id === e.pointerId) { const n = drag.t + (sx(e) - drag.x) * 1.35; G.tx = cl(n, 18, 342); if (n !== G.tx) { drag.t = G.tx; drag.x = sx(e); } } });
const up = e => { if (drag && drag.id === e.pointerId) drag = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = 1; else if (e.key === 'ArrowRight' || e.key === 'd') keys.r = 1; else if (e.key === ' ' && mode === 'play') { e.preventDefault(); if (!e.repeat) hammer(); } else if ((e.key === 'Escape' || e.key === 'p') && mode === 'play') { if (paused) { $('pan').hidden = true; paused = false; } else pauseMenu(); } else return; });
addEventListener('keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = 0; if (e.key === 'ArrowRight' || e.key === 'd') keys.r = 0; });
document.addEventListener('visibilitychange', () => { if (document.hidden && !paused) pauseMenu(); });
const boot = d => { if (d && d.sv) load(d.sv); else try { load(JSON.parse(localStorage.getItem(KEY))); } catch (e) {} mute(); home(); fit(); requestAnimationFrame(frame); };
window.theoTest = { get G() { return G; }, get mode() { return mode; }, sv, start, tick, hammer, home, UP, warm }; // used by the balance test
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ sv })); hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
}
