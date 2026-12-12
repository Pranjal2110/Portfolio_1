// The construction crew: seven voxel agents assemble the home page as the visitor scrolls, and a tiny Pranjal checks every finished element. Design and rules: docs/design/construction-crew.
// Everything here is decoration over a page that is already whole. Unbuilt is one class (.crew-wait: opacity only), work runs on the real elements with no fill left behind, and removing .crew-on from <html> shows everything.
// The crew works down the page in order, one section at a time, and only ever ahead of the visitor: nothing they can already see is hidden, and whatever they have passed is finished. The one exception is the switch: Build takes the whole page down, and what was above the window stays down until the visitor comes back to it.
// They stay on screen until the whole page is done: at work in the yard, which scrolls with the page, or waiting on the rail, which stays with the window.
const root = document.documentElement, head = document.querySelector('header'), sign = document.querySelector('.px-sign');
const gate = matchMedia(window.__crewGate), wide = matchMedia('(min-width: 1440px)');   // who gets the crew is decided once, in the head (site/folio.mjs): 1024 px and wider, never a phone or tablet
const token = new URL(import.meta.url).search, MODE = 'sh-crew', DONE = 'sh-crew-built';
const WAVE = 1100;   // ms: the line that crosses the window when the mode changes, and the bar crosses with it
const LANDED = 1900, LIE = 5000;   // ms: the last piece has landed after a press of Build, and how long the pieces then lie there
const FRAME = 64, K = FRAME / 64, SPACE = 40 * K, PACE = .5, ROPE = .9, HEAD = 44 * K, CLIMB = 160, BITS = 200;   // px a sprite frame, px between figures on the rail, px per ms on foot and on a line, a figure's height to where a line ties on, the rise worth a line, the room a tag needs ahead of it
const TEAM = ['survey', 'set', 'edit', 'rig', 'mason', 'paint', 'fit'], ROW = Object.fromEntries([...TEAM, 'supervisor'].map((r, i) => [r, i]));
const ROLE_NAME = { survey: 'Surveyor', set: 'Setter', edit: 'Editor', rig: 'Rigger', mason: 'Mason', paint: 'Painter', fit: 'Fitter', supervisor: 'Supervisor' };
const NAME = { survey: 'Najm', set: 'Moon', edit: 'Neem', rig: 'Shams', mason: 'Badr', paint: 'Hilal', fit: 'Sama', supervisor: 'Pranjal' };
const THING = { headline: 'headline', heading: 'heading', prose: 'paragraph', fit: 'control', plate: 'panel', carry: 'item', paint: 'picture', portrait: 'portrait', wall: 'card', plug: 'step', belt: 'project', hoist: 'card', pump: 'quote', plant: 'pin', road: 'stop', chalk: 'role', hang: 'certificate', panel: 'panel', sky: 'sky' };
const POSE = { walk: [0, 4, 200], idle: [4, 2, 1400], work: [6, 2, 220], carry: [8, 2, 200], cheer: [10, 1, 1], rest: [11, 1, 1] };
const SKIP = 'dialog, script, style, noscript, .px-sr', rate = window.__crewTempo || 1, HASTE = 2;   // never built, never counted: what is closed or not on the page. HASTE: the crew's working pace; every step scales with it, so the order and the proportions stay

// Writing is off the page until its articles are out (site/pages/index.json writing.hidden); its line was ['#writing', 'Writing', [['.px-part-head h2', 'heading'], ['.px-part-head .px-lede', 'prose'], ['.px-perch', 'paint'], ['.px-stack', 'wall']]], after '#people', before '#ai'.
// The page, section by section, in order: [section, its name, [what, how it is built, parts inside it that wait for their own moment]]. Anything not listed simply stays built.
const sectionJobs = (id,name,jobs) => ['#'+id,name,[['.heading h2','heading'],['.heading p','prose'],...jobs]];
const SITES = [
  ['header, #top','Home',[['.brand,nav,.tools','fit'],['h1','headline'],['.intro','prose'],['.actions > *','fit'],['.hero-art','paint']]],
  ['#proof','Proof',[['.stats > div','plate'],['h2','heading'],['.chip','carry']]],
  sectionJobs('work','Work',[['.project-card','wall'],['.button','fit']]),
  sectionJobs('why','Why me',[['.tile','hoist']]),
  sectionJobs('people','People',[['.tile','pump'],['.placeholder','prose']]),
  sectionJobs('ai','How I work',[['.process-steps li','plug'],['.contact-box','panel'],['#built-with-ai','heading'],['#built-with-ai + p a','belt']]),
  sectionJobs('experience','Experience',[['.entry','chalk'],['.text-link','fit']]),
  sectionJobs('skills','Tools',[['.tile:first-child','carry'],['.tile:not(:first-child)','hang']]),
  sectionJobs('story','Story',[['.story-scenes > *','road'],['.tile','prose'],['[data-portrait]','paint']]),
  sectionJobs('world','Outside work',[['.tile','plate'],['#house','panel']]),
  sectionJobs('mentorship','Mentorship',[['.vignette','paint'],['.placeholder','prose'],['.button','fit']]),
  sectionJobs('contact','Contact',[['#resume','panel']]),
  ['footer','Footer',[['.wrap > h3,.wrap > p','carry'],['nav a','fit']]]
];
// Additional evidence, room links and process details are independently inspected.
for(const [section,,jobs] of SITES){
  const kinds=new Set()
  for(const root of document.querySelectorAll(section))
    root.querySelectorAll('[data-build-job]').forEach(el=>kinds.add(el.dataset.buildJob))
  for(const kind of kinds)jobs.push(['[data-build-job="'+kind+'"]',kind])
}
SITES[0][0]+=', body > #open-search'
SITES[0][2].push(['#open-search b','fit'])
const ROLES = { headline: ['set', 'edit'], heading: ['set', 'edit'], prose: ['edit', 'set'], fit: ['fit', 'rig', 'mason'], plate: ['rig', 'mason', 'fit'], carry: ['rig', 'fit', 'mason'], paint: ['paint', 'edit'], portrait: ['paint', 'edit'], wall: ['mason', 'rig'], plug: ['fit', 'rig'], belt: ['rig', 'mason'], hoist: ['rig', 'mason'], pump: ['rig', 'fit'], plant: ['survey', 'fit'], road: ['mason', 'rig'], chalk: ['paint', 'edit'], hang: ['fit', 'rig'], panel: ['mason', 'rig'], sky: ['paint', 'edit'] };

let gear = 1, mode = 'build', over = false, reviewing = false, shift = 0, finished = false, checking = false, saveT = 0, awayT = 0, rollT = 0, shown = 0, actual = 0, total = 0, reachIO = null, tearing = false, turn = 0, glide = null;   // tearing: a press of Build is taking the page down, and nobody builds until it is at 0%. glide: the bar on its way to where a press sent it
const jobs = new Set(), running = new Set(), queue = [], units = [], byEl = new Map(), sites = [], team = [];
let patch = [];
const trail = [];   // what the crew did, in order: read by the tests through __crew()
let boss = null, crew = [];
const make = (tag, cls) => Object.assign(document.createElement(tag), { className: cls });

// ----- the crew, heard: each worker's tool, from the site's sounds (assets/folio/sfx.js) -----
const TRADE = { survey: 'measure', set: 'type', edit: 'pencil', rig: 'winch', mason: 'trowel', paint: 'brush', fit: 'screw', supervisor: 'stamp' }, JOB = { headline: 'type', heading: 'type', prose: 'type', chalk: 'chalk', hang: 'hammer', plant: 'hammer', plug: 'plug', pump: 'pump', belt: 'belt', hoist: 'winch', road: 'trowel', paint: 'brush', portrait: 'brush', sky: 'brush' };   // a worker's own tool, unless the job calls for another
const toolOf = (b) => /sketch|block/i.test(b.said) ? 'pencil' : /paint|draw|fill|tuning/i.test(b.said) ? 'brush' : /gap|padding|columns|^\d+ ×/i.test(b.said) ? 'measure' : JOB[b.task?.kind] || TRADE[b.role];   // what the worker's tag says it is doing comes first
const hear = (...a) => window.pxSound?.(...a);
// a tool comes down on the second of a worker's two working frames, half a cycle in. Read from the running animation, not assumed: work begins partway through a cycle, the event that announces a cycle comes late on a busy page, and headphones that lag need the sound sent for a later stroke
const strike = (b, sprite) => { const y = b.inYard ? b.y - scrollY : b.y, a = sprite.getAnimations()[0], d = a?.effect.getComputedTiming().duration; if (!d || y <= 0 || y >= innerHeight + FRAME) return; let wait = (d * 1.5 - a.currentTime % d) % d; while (wait < (window.pxSound?.lag?.() || 0) * 1000) wait += d; hear(toolOf(b), b.x, b.role, wait / 1000); };
const landing = (ms, name, x, ok) => { const ahead = Math.min(150, ms); setTimeout(() => { if (ok()) hear(name, x, '', ahead / 1000); }, ms - ahead); };   // sent a little ahead, so a late timer costs nothing and the audio clock places it
const nowTurn = () => turn;
const yard = make('div', 'crew-yard ph-no-capture'), rail = make('div', 'crew-rail ph-no-capture'), plank = make('i', 'crew-prop crew-plank'), scrap = make('div', 'crew-scrap');

// ----- a job: its animations can all be finished at once, and once finished everything it asks for afterwards happens instantly, so one path serves playing, fast-forwarding and cancelling -----
class Job {
  constructor(own) { this.ff = false; this.anims = new Set(); if (!own) jobs.add(this); }   // own: a figure's trip home, which outlives the work
  play(el, frames, ms, opts) {
    if (this.ff) return Promise.resolve();
    const a = el.animate(frames, { duration: Math.max(1, ms), ...opts }); a.playbackRate = rate * HASTE * gear; this.anims.add(a); running.add(a);
    return a.finished.catch(() => {}).finally(() => { this.anims.delete(a); running.delete(a); }); }
  wait(ms) { return this.play(yard, [], ms); }   // a pause that a fast-forward also ends
  stop() { this.ff = true; this.anims.forEach(a => a.finish()); }
  end() { jobs.delete(this); }
}

// ----- geometry: page coordinates, read when a job starts -----
const box = (el) => { const r = el.getBoundingClientRect(), x = r.left + scrollX, y = r.top + scrollY; return { x, y, w: r.width, h: r.height, x2: x + r.width, y2: y + r.height, cx: x + r.width / 2, cy: y + r.height / 2 }; };
const onScreen = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function rowsOf(el) {   // every word's place, grouped into lines
  const rows = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
  while ((n = walk.nextNode())) for (const m of n.textContent.matchAll(/\S+/g)) { const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); const r = rg.getClientRects()[0]; if (!r || !r.width) continue;
    const y = r.top + scrollY, row = rows.find(l => Math.abs(l.y - y) < r.height / 2), w = { x: r.left + scrollX, x2: r.right + scrollX, y, h: r.height, t: m[0], of: n.parentElement }; if (row) { row.words.push(w); row.y2 = Math.max(row.y2, y + r.height); } else rows.push({ y, y2: y + r.height, words: [w] }); }
  rows.sort((a, b) => a.y - b.y); rows.forEach(r => { r.words.sort((a, b) => a.x - b.x); r.x = r.words[0].x; r.x2 = r.words[r.words.length - 1].x2; }); return rows; }
const wordCount = (el) => { let c = 0, n; const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while ((n = walk.nextNode())) if (!n.parentElement.closest(SKIP)) c += (n.textContent.match(/\S+/g) || []).length; return c; };
const layersIn = (el) => [el, ...el.querySelectorAll('*')].filter(e => !e.closest(SKIP)).length + wordCount(el);   // a layer is a real thing on the page: an element, or a word of text

// ----- the crew -----
let gutter = 0;
const spot = (i) => i < TEAM.length ? [gutter + 24 * K + i * SPACE, innerHeight] : [gutter + 24 * K + 3 * SPACE, innerHeight - FRAME * .86];   // the agents on the rail, Pranjal on his plank
function figure(role, i) {
  const el = make('i', 'crew-bot'), sprite = make('b', 'crew-sprite'); el.append(sprite); rail.append(el);
  const b = { role, i, el, sprite, x: spot(i)[0], y: spot(i)[1], inYard: false, state: 'free', docked: true, gone: false, tag: null, homing: null,
    at() { el.style.transform = `translate(${Math.round(b.x - FRAME / 2)}px, ${Math.round(b.y - FRAME)}px)`; },
    pose(name, f) { const was = b.doing; b.doing = f == null ? name : ''; const [s, n, ms] = POSE[name], row = ROW[role] * 12; sprite.style.setProperty('--crew-f', row + s + (f || 0)); sprite.style.setProperty('--crew-n', f == null ? n : 1); sprite.style.setProperty('--crew-ms', ms / HASTE + 'ms'); sprite.classList.toggle('is-still', f != null || n === 1); if (b.doing !== was && (b.doing === 'work' || b.doing === 'carry' && b.task?.kind === 'hoist')) strike(b, sprite); },
    face(left) { el.classList.toggle('is-left', left); },
    toYard() { if (b.inYard) return; b.y += scrollY; b.inYard = true; b.park(false); yard.append(el); b.at(); },
    toRail() { if (!b.inYard) return; b.y = clamp(b.y - scrollY, -FRAME, innerHeight + FRAME); b.inYard = false; rail.append(el); b.at(); },
    async walk(j, tx, ty, { ms, pose = 'walk' } = {}) { const d = Math.hypot(tx - b.x, ty - b.y); if (d < 2) return; const from = el.style.transform; if (Math.abs(tx - b.x) > 2) b.face(tx < b.x); b.pose(pose); b.x = tx; b.y = ty; b.at();
      await j.play(el, [{ transform: from }, { transform: el.style.transform }], ms ?? d / PACE, { easing: `steps(${Math.max(1, Math.round(d / 8))})` }); b.pose('idle'); b.clear(); },
    // up and down the page on a line from the top of the window
    async ride(j, ty, { ms, pose = 'carry' } = {}) { const d = Math.abs(ty - b.y); if (d < 2) return; const top = (b.inYard ? scrollY : 0) + Math.max(0, head.getBoundingClientRect().bottom), len = (y) => Math.max(0, y - HEAD - top), L = Math.max(len(ty), len(b.y), 1), line = make('i', 'crew-prop crew-line'), from = el.style.transform, s0 = len(b.y) / L; line.style.translate = `${Math.round(b.x - 1)}px ${Math.round(top)}px`; line.style.height = Math.round(L) + 'px'; el.before(line);
      b.pose(pose, pose === 'carry' ? 0 : undefined); b.y = ty; b.at(); const t = ms ?? 60 + d / ROPE, e = { easing: `steps(${Math.max(2, Math.round(d / 12))})` }; j.play(line, [{ transform: `scaleY(${s0})` }, { transform: `scaleY(${len(ty) / L})` }], t, e); await j.play(el, [{ transform: from }, { transform: el.style.transform }], t, e); line.remove(); b.pose('idle'); b.clear(); },
    async travel(j, x, y0) { b.toYard(); b.docked = false; const y = Math.min(y0, scrollY + innerHeight - 2); if (Math.abs(y - b.y) < CLIMB) return b.walk(j, x, y); await b.walk(j, x, b.y); await b.ride(j, y); },
    say(text, state) { b.said = text; if (!text) { b.tag?.remove(); b.tag = null; return; } if (!b.tag) { b.tag = make('span', 'crew-tag'); b.tag.dataset.role = role; const who = make('b', ''); who.textContent = NAME[role]; b.tag.append(who, make('span', ''), make('i', '')); el.append(b.tag); }
      b.tag.children[1].textContent = text; b.tag.className = 'crew-tag' + (state ? ' is-' + state : ''); const u = b.task, p = u ? Math.min(.95, ++u.step / u.steps) : 0; b.tag.children[2].style.transform = `scaleX(${state === 'done' ? 1 : p})`; b.clear(); },
    // a label never covers another one: it steps up a row until it is clear
    clear() { const t = b.tag; if (!t) return; keep();
      const others = [...document.querySelectorAll('.crew-tag')].filter(o => o !== t && o.offsetParent).map(o => o.getBoundingClientRect()); t.style.removeProperty('--up'); for (let k = 1; k < 4; k++) { const r = t.getBoundingClientRect(); if (!others.some(o => o.left < r.right && r.left < o.right && o.top < r.bottom && r.top < o.bottom)) return; t.style.setProperty('--up', -k * (r.height + 4) + 'px'); } },   // the CSS turns this into a translate, not a margin: a label stepping up must not count as the page moving
    park(on) { el.classList.toggle('is-parked', on); },
    hop() { sprite.animate([{ translate: '0 0' }, { translate: '0 -8px' }, { translate: '0 0' }], { duration: 180, easing: 'steps(3)' }); },
    // back to the rail: nothing else to do within reach
    home() { if (b.homing) return b.homing; if (b.docked) return Promise.resolve(); b.state = 'homing'; if (b === boss) b.say('Supervising'); else b.say(''); b.toRail(); const j = new Job(true), [hx, hy] = spot(i);
      return b.homing = (async () => { await b.ride(j, hy); await b.walk(j, hx, hy, b === boss ? { ms: Math.min(520, Math.abs(hx - b.x) / PACE) } : {}); b.docked = true; b.state = 'free'; b.homing = null; b.park(true); b.face(false); b.pose(mode === 'live' ? 'rest' : 'idle'); if (b === boss && mode === 'build') b.say('Supervising'); dispatch(); })(); } };
  el.addEventListener('pointerenter', () => { if (!el.classList.contains('is-parked')) return; const c = make('span', 'crew-card'), now = b.tag?.children[1]?.textContent || (mode === 'live' ? 'Off duty' : 'Waiting for the next task'); c.innerHTML = `<b></b> <span></span><small></small>`; c.children[0].textContent = NAME[role]; c.children[1].textContent = ROLE_NAME[role]; c.children[2].textContent = now; c.dataset.role = role; el.append(c); b.hop(); });
  el.addEventListener('pointerleave', () => el.querySelectorAll('.crew-card').forEach(c => c.remove()));
  sprite.addEventListener('animationiteration', () => { if (b.doing === 'work' || b.doing === 'carry' && b.task?.kind === 'hoist') strike(b, sprite); });
  b.at(); b.pose('idle'); b.park(true); return b;
}
// the way an agent works: it takes the task, thinks, goes, does it, reports
const think = (j, b, text = 'Thinking') => { b.say(text, 'thinking'); return j.wait(260); };
const pick = (kind) => { for (const r of ROLES[kind]) { const b = team.find(k => k.role === r && k.state === 'free'); if (b) return b; } return team.find(k => k !== team[0] && k.state === 'free') || null; };   // the right hands first, then any free agent but the surveyor, who keeps plotting ahead
const inks = new Map(), inked = (p, el) => { const sec = el.closest('section, header, footer') || document.body, key = (sec.id || sec.tagName) + root.dataset.theme; if (!inks.has(key)) inks.set(key, getComputedStyle(sec.querySelector('h1, h2') || sec).color); p.style.setProperty('--crew-ink', inks.get(key)); return p; };   // chalk on the board, ink on paper: whatever the section's heading is written in
const prop = (cls, x, y, w, h) => { const p = make('i', 'crew-prop ' + cls); p.style.translate = `${Math.round(x)}px ${Math.round(y)}px`; if (w != null) p.style.width = Math.round(w) + 'px'; if (h != null) p.style.height = Math.round(h) + 'px'; yard.append(p); return p; };
const thud = (j, x, y) => { hear('thud', x); for (const dir of [-1, 1]) { const d = prop('crew-dust', x + dir * 20, y - 8); j.play(d, [{ transform: 'none', opacity: 1 }, { transform: `translate(${dir * 24}px, -12px)`, opacity: 0 }], 260, { easing: 'steps(4)' }).then(() => d.remove()); } team.forEach(b => { if (b.inYard && Math.abs(b.y - y) < 80 && Math.abs(b.x - x) < 200) b.hop(); }); };

// ----- the work: the page is built as a design file is. Plotted, greeked, then every atom in turn: its surface filled, edged and spaced, its text set and tuned, its pictures painted, its icons placed. The values on the labels are read from the page itself -----
const showSelf = (el) => el.classList.remove('crew-wait');
const tally = (u, n) => { u.counted = Math.min(u.layers, u.counted + n); progress(); };
const hex = (c) => { const m = c.match(/[\d.]+/g); return !m || m[3] === '0' ? '' : '#' + m.slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join(''); };
const face = (cs) => cs.fontFamily.split(',')[0].replace(/["']/g, '').split(' ')[0];
const skin = (cs) => cs.boxShadow !== 'none' || cs.backgroundImage !== 'none' || !!hex(cs.backgroundColor) || parseFloat(cs.borderTopWidth) > 0;
const ownText = (el) => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
// every atom inside a component, in reading order: surfaces before what stands on them. What is hidden on purpose (a hover layer, a blink) is left alone
function atomsOf(root) { const out = [], go = (n) => { for (const el of n.children) { if (el.closest(SKIP) || el.matches('.sarv-cloud, .sarv-cloud *')) continue; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
    if (el.matches('img, canvas, .px-cal-grid')) out.push({ el, type: 'picture' }); else if (el.matches('svg')) out.push({ el, type: 'icon' }); else if (ownText(el)) { out.push({ el, type: skin(cs) ? 'label' : 'text' }); el.querySelectorAll('svg').forEach(i => out.push({ el: i, type: 'icon' })); } else { if (skin(cs)) out.push({ el, type: 'surface' }); go(el); } } }; go(root); return out; }
const seal = (u, atoms) => { u.steps += atoms.length * 2; u.atoms = atoms.map(a => a.el); u.atoms.forEach(el => { if (el.getBoundingClientRect().bottom >= 0) el.classList.add('crew-wait'); }); return atoms; };   // what the visitor has already passed is finished
const redline = (j, el, x, y, w, h, label) => { const r = inked(prop('crew-red', x, y, w, h), el); r.textContent = label; j.play(r, [{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], 620, { easing: 'steps(3)' }).then(() => r.remove()); };
// a helper for one atom, when the right agent is free; otherwise the lead does it
const borrow = (u, roles, lead) => { for (const r of roles) { const k = team.find(t => t.role === r && t.state === 'free'); if (k) { k.state = 'busy'; k.task = u; u.crew.push(k); return k; } } return lead; };
const giveBack = (u, k, lead) => { if (k === lead) return; k.say(''); k.task = null; u.crew = u.crew.filter(t => t !== k); k.state = 'free'; dispatch(); };
// words go in one at a time, the worker walking the line ahead of them; a heading's words are pressed as solid blocks first, and then the type is tuned
async function setWords(j, u, b, el, { per, blocks, tune }) {
  const o = box(el), rows = (el === u.el && u.rows) || rowsOf(el), pad = 8, W = o.w + pad, cs = getComputedStyle(el); if (!rows.length) return showSelf(el);
  const shape = (row, x) => `polygon(${-pad}px ${-pad}px, ${W}px ${-pad}px, ${W}px ${row.y - o.y}px, ${x}px ${row.y - o.y}px, ${x}px ${row.y2 - o.y + pad}px, ${-pad}px ${row.y2 - o.y + pad}px)`;
  const bars = el === u.el && u.bars.length ? u.bars : rows.map(r => greek(r, el)); await b.travel(j, rows[0].x, rows[0].y2); b.say(`${face(cs)} ${parseFloat(cs.fontSize)}/${parseFloat(cs.lineHeight) || ''}`); await j.wait(blocks ? 260 : 120);
  const n = rows.reduce((a, r) => a + r.words.length, 0), frames = [{ clipPath: shape(rows[0], rows[0].x - o.x - 1), offset: 0, easing: 'steps(1, end)' }]; let k = 0;
  rows.forEach(r => r.words.forEach(w => { k++; frames.push({ clipPath: shape(r, w.x2 - o.x + 3), offset: k / n, easing: 'steps(1, end)' }); }));
  showSelf(el); const words = j.play(el, frames, n * per); k = 0;
  if (blocks) rows.forEach(r => r.words.forEach(w => { const p = prop('crew-block', w.x, w.y, w.x2 - w.x, w.h), delay = k++ * per; j.play(p, [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], per * 2, { delay, easing: 'steps(3)', fill: 'both' }).then(() => p.remove()); }));
  for (const [i, r] of rows.entries()) { if (i) await b.walk(j, r.x, r.y2, { ms: 0 }); bars[i]?.remove(); await b.walk(j, r.x2 + 24, r.y2, { ms: r.words.length * per, pose: 'work' }); tally(u, r.words.length); }
  await words; bars.forEach(x => x.remove()); if (el === u.el) u.bars = [];
  if (tune) { const next = el.nextElementSibling, gap = next ? Math.round(next.getBoundingClientRect().top - el.getBoundingClientRect().bottom) : 0; b.say(`Tuning ${hex(cs.color)}`); b.pose('work'); await j.play(el, [{ transform: 'scale(.96)', transformOrigin: '0 50%', opacity: .55 }, { transform: 'none', transformOrigin: '0 50%', opacity: 1 }], 360, { easing: 'steps(5)' }); if (gap > 0 && gap < 200) { b.say(`Gap ${gap}`); redline(j, el, o.x, o.y2, 2, gap, String(gap)); await j.wait(360); } } }
const greek = (r, el) => inked(prop('crew-bar', r.x, r.y + (r.y2 - r.y) * .3, r.x2 - r.x, (r.y2 - r.y) * .4), el);
// a surface: filled, then edged, then spaced, with the worker walking its bottom edge
async function tune(j, b, el, quick) { const r = box(el), cs = getComputedStyle(el), edge = Math.max(0, ...[...cs.boxShadow.matchAll(/0px (\d+)px 0px 0px/g)].map(m => +m[1])), fill = hex(cs.backgroundColor), padX = Math.round(parseFloat(cs.paddingLeft)), t = quick ? .5 : 1;
  el.dataset.crew = 2; await b.travel(j, r.x + 10, r.y2); b.say(fill ? `Fill ${fill}` : 'Fill surface'); b.walk(j, r.x2 - 10, r.y2, { ms: 340 * t, pose: 'work' }); await j.play(el, [{ clipPath: 'inset(-4px 100% -4px -4px)' }, { clipPath: 'inset(-4px -4px -4px -4px)' }], 340 * t, { easing: 'steps(8)' });
  if (cs.boxShadow !== 'none') { el.dataset.crew = 3; b.say(edge ? `Edge ${edge}px` : 'Edge'); b.pose('work'); await j.play(el, [{ transform: 'translateY(-3px)' }, { transform: 'none' }], 220 * t, { easing: 'steps(3)' }); }
  if (padX > 0 && !quick) { b.say(`Padding ${padX}`); redline(j, el, r.x, r.y + r.h / 2, padX, 2, String(padX)); await j.wait(300); } }
// a component with a label of its own: plate, fill, edge, then the words
async function fitted(j, u, b, el) { const cs = getComputedStyle(el), color = cs.color; el.dataset.crew = 1; showSelf(el); await tune(j, b, el, true); el.removeAttribute('data-crew'); b.say(`Label ${parseFloat(cs.fontSize)}px`); await j.play(el, [{ color: 'transparent' }, { color }], 200, { easing: 'steps(4)' }); tally(u, 3); }
// a picture goes on in rows from the top, the worker coming down its line beside the brush
async function brush(j, w, el, { at = .5, ms, rows, side = 0, say }) { const r = box(el); await w.travel(j, r.x + r.w * at, r.y); w.say(say); showSelf(el); w.ride(j, r.y2, { ms, pose: 'work' }); await j.play(el, [{ clipPath: `inset(-24px ${-side}px ${r.h}px ${-side}px)` }, { clipPath: `inset(-24px ${-side}px 0px ${-side}px)` }], ms, { easing: `steps(${rows})` }); }
async function atom(j, u, w, a) { if (a.swap) return override(j, u, w, a); const el = a.el;
  if (a.type === 'text' || a.type === 'head') await setWords(j, u, w, el, { per: a.type === 'head' ? 80 : 30, blocks: a.type === 'head', tune: a.type === 'head' });
  else if (a.type === 'picture') { const r = box(el), rows = Math.max(8, Math.round(r.h / 12)); await brush(j, w, el, { ms: Math.min(900, rows * 34), rows, say: el.matches('.px-cal-grid') ? 'Drawing the calendar' : `Painting ${el.naturalWidth || Math.round(r.w)}×${el.naturalHeight || Math.round(r.h)}` }); tally(u, 1); }
  else if (a.type === 'icon') { const r = box(el); await w.travel(j, r.cx, r.y2 + 4); w.say('Placing icon'); w.pose('work'); showSelf(el); await j.play(el, [{ transform: 'scale(0)' }, { transform: 'scale(1.3)', offset: .7 }, { transform: 'none' }], 200, { easing: 'steps(4)' }); tally(u, 2); }
  else if (a.type === 'label') await fitted(j, u, w, el);
  else { el.dataset.crew = 1; showSelf(el); await tune(j, w, el, true); el.removeAttribute('data-crew'); tally(u, 1); } }
const LANES = [['head', ['set', 'edit']], ['text', ['edit', 'set']], ['picture', ['paint']], ['icon', ['fit']], ['label', ['fit', 'rig']]];
async function detail(j, u, lead) {
  const todo = (u.todo || []).map(a => a.type === 'text' && (/^H[1-6]$/.test(a.el.tagName) || parseFloat(getComputedStyle(a.el).fontSize) > 22) ? { ...a, type: 'head' } : a);
  const first = (a) => a.type === 'surface' || a.el.matches('.px-cal-grid');   // surfaces before what stands on them, and a calendar in its reading place, before the form beside it
  for (const a of todo.filter(first)) { if (j.ff) return; await atom(j, u, lead, a); }
  const mine = [], lanes = LANES.map(([type, roles]) => { const list = todo.filter(a => a.type === type && !first(a)); if (!list.length) return null; const w = borrow(u, roles, lead); if (w === lead) { mine.push(...list); return null; }
    return (async () => { for (const a of list) { if (j.ff) break; await atom(j, u, w, a); } giveBack(u, w, lead); })(); });
  for (const a of todo.filter(a => mine.includes(a))) { if (j.ff) break; await atom(j, u, lead, a); }   // what no helper took, the lead does, in reading order
  await Promise.all(lanes); }
// a wall rises in courses with a worker on top of it, laying each one
// the generic move: go to the spot, bring the real thing in as a bare plate, tune its surface, then work through what is inside it
async function place(j, u, b, { at, frames, ms, pose = 'work', say, easing = 'steps(6)', land, atoms = true, gag }) {
  const sketch = atoms && !gag; if (sketch) { at = (q) => [q.x + 8, q.y2]; frames = WIPE; ms = 260; pose = 'work'; say = `Sketching the ${THING[u.kind]}`; easing = 'steps(10)'; land = false; }   // a surface is drawn where it will stand; only the best of the old gags are still delivered
  const r = box(u.el), [x, y] = at(r); if (atoms) u.todo = seal(u, atomsOf(u.el)); const plated = atoms && skin(getComputedStyle(u.el)); await b.travel(j, x, y); b.say(say); b.pose(pose); if (plated) u.el.dataset.crew = 1; showSelf(u.el); if (sketch) b.walk(j, r.x2 - 8, r.y2, { ms, pose }); await j.play(u.el, frames, ms, { easing }); if (land) thud(j, x, r.y2); if (plated) { await tune(j, b, u.el); u.el.removeAttribute('data-crew'); } await detail(j, u, b); }
const arrive = (from, at = .2) => [{ transform: from, opacity: 0, offset: 0 }, { opacity: 1, offset: at }, { transform: 'none', opacity: 1, offset: 1 }];
const WIPE = [{ clipPath: 'inset(-8px 100% -16px -8px)' }, { clipPath: 'inset(-8px -8px -16px -8px)' }];
const POP = [{ transform: 'scale(0)' }, { transform: 'scale(1.3)', offset: .7 }, { transform: 'none' }], FADE = [{ opacity: 0 }, { opacity: 1 }], ASSEMBLE = [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }];

const WORK = {
  headline: (j, u, b) => setWords(j, u, b, u.el, { per: 120, blocks: true, tune: true }),
  heading: (j, u, b) => setWords(j, u, b, u.el, { per: 90, blocks: true, tune: true }),
  prose: (j, u, b) => setWords(j, u, b, u.el, { per: 34 }),
  async fit(j, u, b) { const r = box(u.el); await b.travel(j, r.x + 8, r.y2 + 8); if (skin(getComputedStyle(u.el)) && ownText(u.el)) { await fitted(j, u, b, u.el); u.el.querySelectorAll('svg').forEach(showSelf); } else { await place(j, u, b, { at: () => [r.x + 8, r.y2 + 8], frames: WIPE, ms: 240, say: 'Fitting it' }); } b.say('Press test'); b.pose('work'); await j.play(u.el, [{ transform: 'none' }, { transform: 'translateY(2px)' }, { transform: 'none' }], 180, { easing: 'steps(2)', iterations: 2 }); },
  plate: (j, u, b) => place(j, u, b, { at: (r) => [r.x + 16, r.y2], frames: arrive(`translateY(${-Math.min(u.el.offsetHeight, 120) - 24}px)`, .25), ms: 320, say: 'Lowering it in', land: true }),
  plant: (j, u, b) => place(j, u, b, { at: (r) => [r.x + 24, r.y2], frames: POP, ms: 240, say: 'Placing a pin', easing: 'steps(4)', land: false, atoms: false }),
  plug: (j, u, b) => place(j, u, b, { at: (r) => [r.x - 12, r.y2], frames: FADE, ms: 120, say: 'Plugging it in', easing: 'steps(3)' }),
  belt: (j, u, b) => place(j, u, b, { at: (r) => [r.x + 24, r.y2 + 8], frames: arrive('translateX(-140px)'), ms: 420, say: 'On the belt', easing: 'steps(10)' }),
  hoist: (j, u, b) => place(j, u, b, { at: (r) => [r.cx, r.y], frames: arrive('translateY(200px)'), ms: 520, pose: 'carry', say: 'Hoisting it up', easing: 'steps(12)', land: true }),
  chalk: (j, u, b) => place(j, u, b, { at: (r) => [r.x - 10, r.y + 24], frames: FADE, ms: 120, say: 'Chalking it up', easing: 'steps(3)' }),   // a timeline row is never moved: home.js reads where it stands
  hang: (j, u, b) => place(j, u, b, { at: (r) => [r.x + 16, r.y], frames: [{ transformOrigin: '50% 0', transform: 'translateY(-24px) rotate(-12deg)', opacity: 0, offset: 0 }, { transformOrigin: '50% 0', transform: 'rotate(5deg)', opacity: 1, offset: .4 }, { transformOrigin: '50% 0', transform: 'rotate(-2deg)', offset: .75 }, { transformOrigin: '50% 0', transform: 'none', offset: 1 }], ms: 520, say: 'Hanging it', easing: 'steps(3)', gag: true }),
  road: (j, u, b) => place(j, u, b, { at: (r) => [r.x, r.y2], frames: [{ transform: 'translateX(-24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], ms: 300, say: 'Laying the road' }),
  async carry(j, u, b) { const r = box(u.el), dx = -72; await b.travel(j, r.cx + dx, r.y2 + 8); b.say('Placing it'); showSelf(u.el); b.walk(j, r.cx, r.y2 + 8, { ms: 300, pose: 'carry' }); await j.play(u.el, [{ transform: `translate(${dx}px, -32px)` }, { transform: 'none' }], 300, { easing: 'steps(6)' }); },
  async pump(j, u, b) { const [cloud] = u.parts, c = cloud ? box(cloud) : box(u.el); u.todo = seal(u, atomsOf(u.el).filter(a => a.el !== cloud)); await b.travel(j, c.x + 24, c.y2 + 8); b.say('Pumping it up'); b.pose('work'); showSelf(u.el); if (cloud) { showSelf(cloud); await j.play(cloud, [{ transformOrigin: '38px 100%', transform: 'scale(.1)' }, { transformOrigin: '38px 100%', transform: 'scale(1.05)', offset: .85 }, { transformOrigin: '38px 100%', transform: 'none' }], 620, { easing: 'steps(10)' }); } await detail(j, u, b); },
  paint(j, u, b) { const rows = Math.max(10, Math.round(u.el.offsetHeight / 12)); return brush(j, b, u.el, { at: .3, ms: rows * 44, rows, side: 24, say: 'Painting it' }); },
  portrait(j, u, b) { const img = u.el.querySelector('img'); return brush(j, b, u.el, { at: .35, ms: 2400, rows: 60, side: 300, say: `Painting ${img?.naturalWidth || u.el.dataset.w}×${img?.naturalHeight || u.el.dataset.h}` }); },   // a picture, or a scene laid as a background (its size in data-w, data-h)
  sky: (j, u, b) => place(j, u, b, { at: (r) => [clamp(r.cx, 60, innerWidth - 60), r.y + 40], frames: WIPE, ms: 360, say: 'Painting the sky', easing: 'steps(6)', atoms: false }),
  async panel(j, u, b) { for (let n = 0; n < 12 && !j.ff && u.el.querySelector('[aria-busy="true"]'); n++) { b.say('Waiting for the calendar', 'thinking'); await j.wait(300); } return WORK.wall(j, u, b); },   // it builds what is really there: the calendar, the times and the form, once they have arrived
  wall: (j, u, b) => place(j, u, b, {}),
};

// ----- how a designer works, on anything wider than a phone (2026-11-09): block the section out, craft the first of each thing, copy it and change only what differs, then a critique with Pranjal. All of it is markup or copies in the yard: the page's own content is never touched -----
const page = document.body;
const rub = (els) => els?.forEach(x => x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160 / rate, easing: 'steps(3)' }).finished.catch(() => {}).finally(() => x.remove()));
const tick = (j, r) => { hear('stamp', r.x2); const t = prop('crew-check', r.x2 - 8, r.y - 8); t.innerHTML = `<svg class="px-icon" aria-hidden="true"><use href="${icons}#i-check"/></svg>`; j.play(t, [{ opacity: 1 }, { opacity: 1, offset: .6 }, { opacity: 0 }], 380, { easing: 'steps(3)' }).then(() => t.remove()); };
const contentBox = (el) => { const r = box(el), cs = getComputedStyle(el), l = parseFloat(cs.paddingLeft) || 0, t = parseFloat(cs.paddingTop) || 0, w = r.w - l - (parseFloat(cs.paddingRight) || 0), h = r.h - t - (parseFloat(cs.paddingBottom) || 0); return { x: r.x + l, y: r.y + t, w, h, x2: r.x + l + w, y2: r.y + t + h }; };
// crop marks and a sticky note open the section; pencil lines rule its real columns, then the surveyor blocks out what goes where
async function blockOut(j, b, site) { if (site.blocked || !site.units.length) return; site.blocked = true; trail.push('block:' + site.name);
  const u = site.units.find(v => v.near && v.el.closest('section')) || site.units.find(v => v.near) || site.units[0], sec = u.el.closest('section, header, footer') || document.body, wrap = sec.querySelector(':scope > .wrap') || sec, c = contentBox(wrap), m = 16, mark = (list, cls, ...a) => { const p = inked(prop(cls, ...a), wrap); list.push(p); return p; };
  const marks = site.marks = [], rules = site.rules = [], crop = mark(marks, 'crew-crop', c.x - m, c.y - m, c.w + m * 2, c.h + m * 2), note = mark(marks, 'crew-note', c.x, c.y - 28); note.textContent = site.name; crop.style.opacity = note.style.opacity = 0;
  const y = clamp(c.y, scrollY + 96, scrollY + innerHeight - 8); await b.travel(j, c.x + 12, y); if (site.marks !== marks) return;   // closed while the surveyor walked over: Live, or already passed
  b.say('Blocking out'); b.pose('work'); crop.style.opacity = note.style.opacity = '';
  const grid = site.units.find(v => v.master)?.el.parentElement, gs = grid && getComputedStyle(grid), cols = gs?.display === 'grid' ? gs.gridTemplateColumns.split(' ').map(parseFloat).filter(Boolean) : [];
  if (cols.length > 1) { const g = contentBox(grid), gap = parseFloat(gs.columnGap) || 0; let x = g.x; cols.forEach(w => { for (const at of [x, x + w]) j.play(mark(rules, 'crew-rule', at, g.y, null, g.h), [{ transform: 'scaleY(0)' }, { transform: 'none' }], 240, { easing: 'steps(6)' }); x += w + gap; }); b.say(`Columns ${Math.round(cols[0])}`); }
  b.walk(j, c.x2 - 12, y, { ms: 260, pose: 'work' }); await j.play(crop, [{ clipPath: 'inset(-2px 100% -2px -2px)' }, { clipPath: 'inset(-2px -2px -2px -2px)' }], 260, { easing: 'steps(8)' }); }
const closeSite = (site) => { site.critiqued = true; rub(site.rules); rub(site.marks); site.rules = site.marks = null; };
// a copy for the yard, styled exactly as the real thing is: it stands inside a chain of the real ancestors, which take no room
const clean = (c) => { [c, ...c.querySelectorAll('*')].forEach(n => { n.removeAttribute('id'); n.classList.remove('crew-wait', 'crew-hold'); n.removeAttribute('data-crew'); n.removeAttribute('loading'); }); return c; };
const tracksOf = (el) => { const cs = getComputedStyle(el), own = cs.gridTemplateRows; if (!own.startsWith('subgrid')) return own.split(' ').map(parseFloat).filter(n => !Number.isNaN(n)); const p = el.parentElement, ps = getComputedStyle(p), q = el.getBoundingClientRect(), gap = parseFloat(ps.rowGap) || 0, top = q.top - p.getBoundingClientRect().top - (parseFloat(ps.paddingTop) || 0); let y = 0; return tracksOf(p).filter(t => { const on = y >= top - 2 && y < top + q.height - 2; y += t + gap; return on; }); };
const pin = (a, b) => { const cs = getComputedStyle(a); if (!cs.display.includes('grid')) return; b.style.gridTemplateRows = cs.gridTemplateRows.startsWith('subgrid') ? tracksOf(a).map(t => t + 'px').join(' ') : cs.gridTemplateRows; if (!cs.gridTemplateColumns.startsWith('subgrid')) b.style.gridTemplateColumns = cs.gridTemplateColumns; };   // a card can take its rows from the grid around it (subgrid); the copy has no such grid, so it is given the tracks themselves
function copyOf(el, r, target) { const c = clean(el.cloneNode(true)), to = [...c.querySelectorAll('*')]; c.inert = true; [...el.querySelectorAll('*')].forEach((n, i) => pin(n, to[i])); pin(target, c); Object.assign(c.style, { position: 'absolute', inset: '0 auto auto 0', margin: 0, boxSizing: 'border-box', width: r.w + 'px', height: r.h + 'px', translate: `${r.x}px ${r.y}px` }); let out = c; for (let p = el.parentElement; p && p !== page; p = p.parentElement) { const s = p.cloneNode(false); s.removeAttribute('id'); s.classList.remove('crew-wait', 'crew-hold'); s.style.display = 'contents'; s.append(out); out = s; } yard.append(out); return { c, out }; }
const differs = (a, g) => a.el.matches('img') ? a.el.getAttribute('src') !== g.el.getAttribute('src') : a.el.matches('svg') ? a.el.innerHTML !== g.el.innerHTML : a.type !== 'surface' && !a.el.matches('canvas') && a.el.textContent.trim() !== g.el.textContent.trim();
// the next of a repeating thing: copied from the last one, in one hop, and then only its own words and picture change
async function instance(j, u, b) { const from = u.prev && isDone(u.prev) ? u.prev : u.master, s = box(from.el), r = box(u.el); trail.push(`copy:${u.id}<${from.id}`); if (u.claim) u.claim.hidden = true;
  await b.travel(j, clamp(s.x + 8, 40, innerWidth - 40), s.y2); b.say(`Copying the ${THING[u.kind]}`); const { c, out } = copyOf(from.el, r, u.el); u.copy = out;
  b.walk(j, clamp(r.x + 8, 40, innerWidth - 40), r.y2, { ms: 240, pose: 'carry' }); await j.play(c, [{ translate: `${s.x}px ${s.y}px` }, { translate: `${r.x}px ${r.y}px` }], 240, { easing: 'steps(8)' }); if (u.claim) u.claim.hidden = false; tally(u, Math.ceil(u.layers * .6));
  const gapX = Math.round(r.x - s.x2), gapY = Math.round(r.y - s.y2); if (gapX > 0 && gapX < 200) redline(j, u.el, s.x2, r.y + r.h / 2, gapX, 2, String(gapX)); else if (gapY > 0 && gapY < 200) redline(j, u.el, r.x + r.w / 2, s.y2, 2, gapY, String(gapY));
  const real = atomsOf(u.el), made = atomsOf(c), same = real.length === made.length && real.every((a, i) => a.el.tagName === made[i].el.tagName);
  u.todo = same ? real.map((a, i) => ({ a, g: made[i] })).filter(({ a, g }) => differs(a, g)).map(({ a, g }) => ({ ...a, swap: () => { const n = clean(a.el.cloneNode(true)); g.el.replaceWith(n); return n; } })) : [{ el: u.el, type: 'label', swap: () => { c.replaceChildren(...clean(u.el.cloneNode(true)).childNodes); return c; } }];
  u.steps += u.todo.length; trail.push(`change:${u.id}:${u.todo.length}`); await detail(j, u, b); }
// one difference, changed by the agent who owns that kind of thing, standing beside it. What is already right is not touched
async function override(j, u, w, a) { const r = box(a.el), ms = a.type === 'picture' ? 220 : 160; await w.travel(j, clamp(r.x + 8, 40, innerWidth - 40), r.y2 + 4); const text = a.el.textContent.trim().replace(/\s+/g, ' '); w.say(a.type === 'picture' ? 'New picture' : a.type === 'icon' ? 'New icon' : `“${text.length > 22 ? text.slice(0, 21) + '…' : text}”`); w.pose('work'); const fresh = a.swap(); w.walk(j, clamp(r.x2 - 8, 40, innerWidth - 40), r.y2 + 4, { ms, pose: 'work' }); await j.play(fresh, WIPE, ms, { easing: 'steps(6)' }); tally(u, 2); }
// the critique: Pranjal points at one real thing in the section, the agent it belongs to fixes it, he approves. A different kind of note from one section to the next
const nudge = (j, el, from) => j.play(el, [{ transform: from }, { transform: 'none' }], 220, { easing: 'steps(3)' });
const NOTES = [
  (seen) => { const m = seen.find(u => u.master)?.master; if (!m || m.kind === 'chalk') return null; const set = seen.filter(u => u === m || u.master === m); return set.length < 2 ? null : { els: set.map(u => u.el), role: 'survey', says: 'line these up', async fix(j, w) { const a = box(set[0].el), z = box(set[1].el), across = z.x - a.x2 > 0, gap = Math.round(across ? z.x - a.x2 : z.y - a.y2); w.say(`Gap ${gap}`); w.pose('work'); if (gap > 0 && gap < 200) redline(j, set[0].el, across ? a.x2 : a.x + a.w / 2, across ? a.y + a.h / 2 : a.y2, across ? gap : 2, across ? 2 : gap, String(gap)); await Promise.all(set.map((u, i) => nudge(j, u.el, `translateY(${i % 2 ? 3 : -3}px)`))); } }; },
  (seen) => { const u = seen.find(v => v.kind === 'heading' || v.kind === 'headline'); return !u ? null : { els: [u.el], role: 'set', says: 'more air under this', async fix(j, w) { const r = box(u.el), n = u.el.nextElementSibling, gap = n ? Math.round(n.getBoundingClientRect().top - u.el.getBoundingClientRect().bottom) : 0; w.say(gap > 0 ? `Gap ${gap}` : 'Spacing'); w.pose('work'); await nudge(j, u.el, 'translateY(4px)'); if (gap > 0 && gap < 200) { redline(j, u.el, r.x, r.y2, 2, gap, String(gap)); await j.wait(120); } } }; },
  (seen) => { const img = seen.map(u => u.el.matches('img') ? u.el : u.el.querySelector('img')).find(i => i?.offsetParent); return !img ? null : { els: [img], role: 'paint', says: 'tighten this crop', async fix(j, w) { w.say('Recropping'); w.pose('work'); await nudge(j, img, 'scale(1.03)'); } }; },
  (seen) => { const btn = seen.map(u => u.el.matches('a, button') ? u.el : u.el.querySelector('.px-btn, a, button')).find(e => e?.offsetParent); return !btn ? null : { els: [btn], role: 'fit', says: 'does this press?', async fix(j, w) { w.say('Press test'); w.pose('work'); await j.play(btn, [{ transform: 'none' }, { transform: 'translateY(2px)' }, { transform: 'none' }], 180, { easing: 'steps(2)', iterations: 2 }); } }; },
];
function noteFor(site) { const seen = site.units.filter(u => onScreen(u.el)), k = sites.indexOf(site); for (let i = 0; i < NOTES.length; i++) { const n = NOTES[(k + i) % NOTES.length](seen); if (n) return n; } return null; }
async function critique(site) { const n = noteFor(site), w = n && (team.find(t => t.role === n.role && t.state === 'free') || team.find(t => t.state === 'free')); if (!n) return closeSite(site); if (!w) return; site.critiqued = true; trail.push('critique:' + site.name);
  const j = new Job(), rs = n.els.map(box), r = { x: Math.min(...rs.map(q => q.x)), y: Math.min(...rs.map(q => q.y)), x2: Math.max(...rs.map(q => q.x2)), y2: Math.max(...rs.map(q => q.y2)) }; w.state = 'busy'; boss.state = 'busy'; boss.task = null;
  const x = clamp(r.x2 + 24, 40, innerWidth - 40), y = clamp(r.y2, scrollY + 120, floor(x)); boss.toYard(); boss.docked = false; boss.say('Reviewing', 'thinking'); await boss.walk(j, x, y, { ms: Math.min(520, Math.hypot(x - boss.x, y - boss.y) / (PACE * 3)) }); boss.say(`${NAME[w.role]}, ${n.says}`, 'thinking'); boss.pose('work'); boss.face(true); const ring = inked(prop('crew-ring', r.x - 6, r.y - 6, r.x2 - r.x + 12, r.y2 - r.y + 12), n.els[0]); await j.wait(560);
  await w.travel(j, clamp(r.x + 8, 40, innerWidth - 40), r.y2); await n.fix(j, w); ring.remove(); w.say('Done', 'done'); boss.say('Approved', 'done'); boss.pose('work', 1); tick(j, { x2: r.x2, y: r.y }); await j.wait(440);
  w.say(''); w.state = 'free'; boss.pose('idle'); boss.state = 'free'; j.end(); closeSite(site); dispatch(); }

// ----- plots: the surveyor walks the section and marks where every element will stand, with its real size; words start as greeked bars -----
const TEXT = new Set(['headline', 'heading', 'prose']);
async function survey(list) {
  const b = team[0], j = new Job(), site = list[0].site; b.state = 'busy'; await blockOut(j, b, site);
  for (const u of list) { if (u.state !== 'pending' || !u.near) continue; const r = box(u.el); if (!u.master) { await (b.docked ? b.travel(j, r.x + 12, r.y2) : b.walk(j, r.x + 12, r.y2, { ms: 130 })); b.pose('work', 1); b.say(`${Math.round(r.w)} × ${Math.round(r.h)}`); } u.plotted = true; if (u.state === 'pending') { if (TEXT.has(u.kind)) { u.rows = rowsOf(u.el); u.bars = u.rows.map(row => greek(row, u.el)); } else u.plot = inked(prop('crew-plot', r.x, r.y, r.w, r.h), u.el); } tally(u, 1); dispatch(); if (!u.master) await j.wait(40); }   // a repeat is blocked in one go: its place follows from the first
  rub(site.rules); site.rules = null; b.say(''); b.state = 'free'; j.end(); dispatch(); }

// ----- one unit, from waiting to built -----
const hide = (u) => { u.el.classList.add('crew-wait', 'crew-hold'); u.parts.forEach(p => p.classList.add('crew-wait')); };
const show = (u) => { u.el.classList.remove('crew-hold'); [u.el, ...u.parts, ...u.atoms].forEach(el => { el.classList.remove('crew-wait'); el.removeAttribute('data-crew'); }); u.atoms = []; u.todo = null; };
const clearPlot = (u) => { u.copy?.remove(); u.copy = null; u.plot?.remove(); u.plot = null; u.claim?.remove(); u.claim = null; u.bars.forEach(x => x.remove()); u.bars = []; };
const isDone = (u) => u.state === 'built' || u.state === 'settled';
const settle = (u, state) => { show(u); clearPlot(u); u.counted = u.layers; u.state = state; };
async function run(u, b) {
  const j = u.job = new Job(), r = box(u.el); u.state = 'building'; u.step = 0; u.steps = 5; b.state = 'busy'; b.task = u; u.crew = [b]; away();
  u.claim = prop('crew-claim', r.x, r.y, r.w, r.h); u.claim.dataset.role = b.role; supervise(); const repeat = u.master && isDone(u.master); if (!repeat) { trail.push('make:' + u.id); await b.travel(j, clamp(r.x + 12, 40, innerWidth - 40), r.y2); await think(j, b, `Reading the ${THING[u.kind]}`); }   // it reads its element up close: on the bar the labels would cover one another
  try { await (repeat ? instance(j, u, b) : WORK[u.kind](j, u, b)); } catch (e) { fail(e); }
  if (!j.ff) { b.say('Done', 'done'); b.pose('work', 1); await j.wait(200); }
  u.job = null; j.end(); const by = mode === 'build'; settle(u, by ? 'built' : 'settled'); u.crew.forEach(k => { k.state = 'free'; k.task = null; k.say(''); }); u.crew = []; progress(); if (by && !j.ff) { queue.push(u); patch.push(u); supervise(); } dispatch(); }
function setGear(g) { if (g === gear) return; gear = g; running.forEach(a => { a.playbackRate = rate * HASTE * g; }); }   // the same work at the visitor's pace: every step under way changes speed with the scroll
// passed by, or a visitor reaching for it: done at once
const finish = (u) => { if (u.job) u.job.stop(); else if (u.state === 'pending') { settle(u, 'built'); progress(); } };

// Pranjal supervises as the crew works: he goes to whatever is under way in the window and watches it, confirms each finished element with a quick look and a tick, and when nothing in view is left he gives one last confirm and parks on top of the agents
const floor = () => scrollY + innerHeight - 8;   // the bottom of the window, where he stops
// Earliest inspection beats, in milliseconds from entering the section.
const checkBeats = {
  'Proof':[900,1550,3690], 'Work':[130], 'Why me':[1160,1750],
  'People':[1130,1840,2730], 'How I work':[680,1470,2560,3490],
  'Experience':[2920], 'Tools':[1210,2100], 'Story':[1340,2910,3500],
  'Outside work':[1550,2800], 'Mentorship':[860,1440],
  'Contact':[2200,2980,13950], 'Footer':[1020,2130,2900]
};
let currentVisit;
function updateVisit(){
  const band=[...document.querySelectorAll('main > section,footer')].find(el=>{
    const rect=el.getBoundingClientRect();
    return rect.top<=innerHeight*.23 && rect.bottom>innerHeight*.23;
  });
  if(band!==currentVisit?.band) currentVisit={band,start:performance.now(),checks:0};
}
addEventListener('scroll',updateVisit,{passive:true});
async function waitForCheck(unit){
  updateVisit();
  const visit=currentVisit;
  const beats=checkBeats[unit.site.name];
  if(!beats || !visit?.band?.contains(unit.el))return;
  const due=visit.start+(beats[visit.checks++]??0);
  if(due-performance.now()>160){
    const worker=team.find(member=>member.task?.site===unit.site && member.inYard);
    boss.say(worker?'Watching '+NAME[worker.role]:'Inspecting the '+THING[unit.kind],'thinking');
    boss.pose('idle');
  }
  while(mode==='build' && !over && currentVisit===visit && onScreen(unit.el)){
    const remaining=due-performance.now();
    if(remaining<=0)return;
    await new Promise(resolve=>setTimeout(resolve,Math.min(remaining,80)));
  }
}
async function supervise() {
  if (checking) return; checking = true; const j = new Job(true), run = { step: 0, steps: 1 }; boss.state = 'busy';
  while (!over && mode === 'build') { await boss.homing;
    if (queue.length) { const u = queue.shift(); if (!u || !onScreen(u.el)) continue; const checkShift=shift; await waitForCheck(u); if(checkShift!==shift || over || mode!=='build' || !onScreen(u.el)) continue; const r = box(u.el), rush = 1 + queue.length * .5, x = clamp(r.x2 - 16, r.x + 8, innerWidth - 40), y = Math.min(r.y2, floor(x)); boss.toYard(); boss.docked = false; run.steps = run.step + queue.length + 2; boss.task = run; boss.say('Confirming');
      await boss.walk(j, x, y, { ms: Math.min(150, Math.hypot(x - boss.x, y - boss.y) / (PACE * 3)) / rush }); boss.pose('work'); tick(j, r); await j.wait(Math.max(30, 80 / rush)); continue; }
    const mid = scrollY + innerHeight / 2, open = units.filter(u => u.state === 'building' && onScreen(u.el)); if (!open.length) break;
    const live = open.filter(u => u.crew[0]?.inYard).sort((a, b) => Math.abs(box(a.el).cy - mid) - Math.abs(box(b.el).cy - mid))[0]; if (!live) { await j.wait(250); continue; }   // its agent is still reading on the rail: he waits for it to reach the work
    const who = live.crew[0], side = who.el.classList.contains('is-tag-back') ? 1 : -1; let x = who.x + side * 72, y = who.y - 8;   // a step higher, so his label clears the agent's
    if (x < 40 || x > innerWidth - 40) { x = who.x; y += FRAME + 8; } y = clamp(y, scrollY + 120, floor(x)); boss.toYard(); boss.docked = false; boss.task = null;   // he stands beside the agent he is watching
    if (Math.hypot(x - boss.x, y - boss.y) > 60) { boss.say(`Watching ${NAME[who.role]}`, 'thinking'); await boss.walk(j, x, y, { ms: Math.min(700, Math.hypot(x - boss.x, y - boss.y) / (PACE * 2)) }); } boss.face(who.x < boss.x); boss.pose('idle'); await j.wait(500); }
  boss.pose('idle'); boss.task = null; boss.state = 'free'; checking = false; j.end(); if (mode === 'build') boss.say('Supervising'); dispatch(); }

// ----- the order of work: one section at a time, down the page -----
const nearest = (list) => list.map(u => [Math.abs(u.el.getBoundingClientRect().top - innerHeight / 2), u]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
function dispatch() {
  if (over || finished || tearing || mode !== 'build') return; let held = reviewing, busy = false;
  for (const site of held ? [] : sites) { const open = site.units.filter(u => u.near && !isDone(u)), fresh = open.filter(u => u.state === 'pending' && !u.plotted), s = team[0];
    if (fresh.length && s.state === 'free') survey(fresh).catch(fail);
    for (const u of gear > 1 ? nearest(open) : open) if (u.state === 'pending' && (u.plotted || gear > 1) && !(u.master && !isDone(u.master) && u.master.near)) { const b = pick(u.kind); if (b) run(u, b); }   // the first of a pattern is finished before anyone copies it
    if (open.length) { busy = true; if (gear === 1) break; }
    else if (site.marks && !site.critiqued) { const all = site.units.every(isDone), seen = site.units.some(u => onScreen(u.el)); if (gear > 1 || !seen || !(all || site.units.filter(u => u.near).length >= Math.min(3, site.units.length))) { if (all) closeSite(site); } else { busy = true; if (!checking && !queue.length && boss.state === 'free') critique(site).catch(fail); break; } } }   // what is in view is finished: the critique, once a section, then the next one   // while the visitor scrolls the work nearest the middle of the view goes first, and free hands go on to whatever else is in view
  if (!held && !busy) { patch = patch.filter(u => onScreen(u.el)); if (patch.length) { held = true; if (!queue.length && !checking && !jobs.size) signOff(); } else if (!checking && boss.state === 'free' && !boss.docked) boss.home(); }   // nothing new to approve: he goes back to his place   // the whole view is finished: one last confirm
  if (gear === 1) team.forEach(b => { if (b.state === 'free' && !b.docked) b.home(); });   // while the visitor scrolls they stay on site, ready for what comes into view
  away(); nextUp(); if (!held && !busy && units.every(isDone) && !queue.length && !checking && !jobs.size) clockOff('cheer'); }
// One last confirm for everything in view, light and brief, then he goes back to his place on top of the agents
async function signOff() { reviewing = true; patch = []; const g = shift, j = new Job(true); await boss.homing; if (g !== shift) return; boss.state = 'busy'; boss.task = null; boss.pose('cheer'); boss.hop(); boss.say('Approved', 'done'); await j.wait(640); boss.say('Supervising'); boss.pose('idle'); boss.state = 'free'; if (g !== shift) return; reviewing = false; await boss.home(); dispatch(); }
// while they wait, Pranjal says what is next, on his own label above the row
function nextUp() {
  // Keep the supervisor at the Contact rail through the final review beat.
  if(currentVisit?.band?.id==='contact' && performance.now()-currentVisit.start<15168){
    if(!currentVisit.handoffTimer){
      const visit=currentVisit;
      visit.handoffTimer=setTimeout(()=>{if(currentVisit===visit)nextUp()},Math.ceil(15168-performance.now()+visit.start));
    }
    return;
  }
  if (mode !== 'build' || finished || !boss.docked || boss.state !== 'free' || reviewing) return; const site = team.every(b => b.docked) && sites.find(s => s.units.some(u => !isDone(u))), text = site ? 'Next: ' + site.name : 'Supervising'; if (boss.tag?.children[1].textContent !== text) { boss.task = null; boss.say(text, site ? 'thinking' : ''); } }
// the whole page is done: only now may they go
async function clockOff(pose) {
  const g = ++shift; finished = true; team.forEach(b => b.say('')); await Promise.all(crew.map(b => b.docked ? null : b.home())); if (g !== shift) return;
  const j = new Job(true); crew.forEach(b => { b.face(false); b.pose(pose); }); if (pose === 'cheer') { boss.say('Approved'); hear('cheer'); } await j.wait(pose === 'cheer' ? 900 : 320); boss.say(''); if (g !== shift) return j.end();
  await Promise.all(crew.map((b, i) => b.walk(j, -FRAME - (crew.length - i) * SPACE, innerHeight))); j.end(); if (g !== shift) return; crew.forEach(b => { b.say(''); b.el.hidden = true; b.gone = true; b.state = 'away'; }); plank.hidden = true; away(); }
function crewBack() { ++shift; finished = false; reviewing = false; plank.hidden = false; crew.forEach(b => { b.el.hidden = false; if (b.gone || b.x < 0) { b.gone = false; b.toRail(); b.x = -FRAME; b.y = innerHeight; b.at(); b.docked = false; b.state = 'free'; } b.home(); }); }

// ----- the visitor comes first -----
const unitOf = (el) => { if (el?.closest?.('#ias-chatbot')) return units.find(u => u.el.matches('[data-chat-dock]') && !isDone(u)); const hit = el?.closest?.('.crew-wait'); return hit ? units.find(u => u.el === hit || u.el.contains(hit)) : units.find(u => u.state === 'building' && u.el.contains(el)); };
// a component going up is clipped, so a press can land on the page behind it: it is finished at once and the click goes to what is really there
const underPointer = (e) => units.find(u => { if (u.state !== 'building') return false; const r = u.el.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
const reach = (e) => { if (over) return; const u = unitOf(e.target); if (u) return finish(u); if (e.type !== 'pointerdown') return; const hit = underPointer(e); if (!hit) return; finish(hit); addEventListener('click', (c) => { const t = document.elementFromPoint(c.clientX, c.clientY)?.closest('a, button'); if (t && !t.contains(c.target)) t.click(); }, { once: true, capture: true }); };
function sweep() { if (over || finished || tearing || mode === 'live') return; units.forEach(u => { if (u.state === 'building') u.atoms.forEach(el => { if (el.classList.contains('crew-wait') && el.getBoundingClientRect().bottom < 0) showSelf(el); }); }); units.filter(u => { if (isDone(u) || u.state === 'falling' || u.torn) return false; const r = u.el.getBoundingClientRect(); return r.bottom < 0 || (!r.width && !r.height) || (u.state === 'building' && (r.top > innerHeight || (r.bottom < 80 && !head.contains(u.el)))); }).forEach(finish); dispatch(); }

// ----- Build and Live -----
function setMode(next) {
  if (next === mode || over) return; mode = next; const press = ++turn; ++shift; reviewing = false; patch = []; tearing = false; glide = { from: shown, t0: performance.now(), ms: WAVE / rate }; try { next === 'live' ? localStorage.setItem(MODE, 'live') : localStorage.removeItem(MODE); } catch (_) { /* private mode: it holds for this page */ }
  sites.forEach(closeSite); sites.forEach(s => { s.blocked = false; s.critiqued = false; }); if (next === 'live') { const left = units.filter(u => !isDone(u) && onScreen(u.el)), j = new Job(true); jobs.forEach(k => k.stop()); queue.length = 0; fallen.forEach(x => x.remove()); fallen = []; units.forEach(u => { u.torn = false; if (u.state === 'pending') settle(u, 'settled'); }); say('Live mode. The site is complete.'); scan(1, 'Finishing the site');   /* the whole page is finished; only what is in view has anything to show for it */ left.forEach((u, i) => { const delay = i * Math.min(40, 700 / left.length); j.play(u.el, u.kind === 'chalk' ? FADE : ASSEMBLE, 300, { delay, easing: 'steps(4)', fill: 'backwards' }); landing((delay + 300) / rate, i === left.length - 1 ? 'cheer' : 'fall', box(u.el).x, () => press === turn); }); setTimeout(() => { if (mode === 'live') clockOff('rest'); }); }   // the next task, not now: stopped jobs must finish unwinding before anyone heads home
  else { crewBack(); tearing = true; hear('rubble'); const stays = (u) => u.el.contains(document.activeElement), seen = units.filter(u => isDone(u) && onScreen(u.el) && !stays(u));   // what holds the focus stays whole: the visitor is in it
    units.forEach(u => { if (!isDone(u) || seen.includes(u) || stays(u)) return; u.torn = u.el.getBoundingClientRect().bottom < 0; hide(u); u.counted = 0; u.state = 'pending'; u.plotted = false; });   /* out of sight it comes down with no show. What is above the window is not 'passed' until the visitor has come back to it, or it would finish itself and the bar would never reach 0 */
    pile = new Map(); bitsLeft = BITS; scan(-1, 'Taking it apart'); seen.forEach((u, i) => scatter(u, i, seen.length)); say('Build mode. The crew is rebuilding the site.'); setTimeout(() => { if (press !== turn || over) return; tearing = false; sweep(); }, WAVE / rate); setTimeout(() => clearScrap(press), LANDED / rate + LIE); }   // at 0%, the crew starts again
  paint(); progress(); dispatch(); }
// Live to Build: construction run backwards, down to the atoms. Last in, first out: every word, picture, icon and surface comes loose as a piece of its own and drops to the bottom edge of the window, where it lies until an agent takes that element on. The real elements are only hidden: what falls are copies, in a layer nothing can touch
let pile = new Map(), bitsLeft = 0, fallen = [];   // fallen: what is lying on the bottom edge. It stays its five seconds whatever the crew rebuilds meanwhile
function bit(node, r, cs) { if (cs) Object.assign(node.style, { fontFamily: cs.fontFamily, fontSize: cs.fontSize, fontWeight: cs.fontWeight, lineHeight: r.height + 'px', color: cs.color, letterSpacing: cs.letterSpacing }); node.classList.add('crew-bit'); Object.assign(node.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); scrap.append(node);
  const lane = Math.floor(r.left / (innerWidth / 14)), heap = pile.get(lane) || 0, rest = Math.max(0, innerHeight - r.top - Math.min(r.height, 72) - heap), v = ((r.left | 0) * 7 + (r.top | 0) * 3) % 5 - 2, dx = v * 14, turn = v * (r.height > 120 ? 2 : 11); pile.set(lane, Math.min(innerHeight * .34, heap + Math.min(r.height, 64) * .5)); bitsLeft--;
  const frames = Array.from({ length: 11 }, (_, i) => { const k = i / 10; return { transform: `translate(${Math.round(dx * k)}px, ${Math.round(rest * k * k)}px) rotate(${(turn * k).toFixed(1)}deg)`, easing: 'steps(1)' }; }); frames.push({ transform: `translate(${dx}px, ${Math.round(rest - 12)}px) rotate(${turn * .8}deg)`, easing: 'steps(1)' }, { transform: `translate(${dx}px, ${Math.round(rest)}px) rotate(${turn}deg)` });
  const ms = (420 + Math.sqrt(rest) * 16) / rate, press = nowTurn(); node.animate(frames, { duration: ms, fill: 'forwards' }); landing(ms * 10 / 12, r.height > 72 ? 'thud' : 'fall', r.left + dx, () => press === nowTurn()); return node; }
function shatter(u) { const out = [], root = u.el, rs = getComputedStyle(root), list = ownText(root) ? [{ el: root, type: skin(rs) ? 'label' : 'text' }] : [...(skin(rs) ? [{ el: root, type: 'surface' }] : []), ...atomsOf(root)];
  if (u.kind === 'pump' && u.parts[0]) { const r = u.parts[0].getBoundingClientRect(), n = make('i', 'crew-cloud'); out.push(bit(n, r)); }
  for (const a of list) { const el = a.el, cs = getComputedStyle(el), r = el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
    if (a.type === 'text') { const rows = rowsOf(el), fine = bitsLeft > rows.length * 8 && (/^H[1-6]$/.test(el.tagName) || rows.length < 3); for (const row of rows) for (const w of fine ? row.words : [{ ...row, t: row.words.map(k => k.t).join(' '), h: row.y2 - row.y, of: row.words[0].of }]) { const n = make('span', ''); n.textContent = w.t; out.push(bit(n, { left: w.x - scrollX, top: w.y - scrollY, width: w.x2 - w.x, height: w.h, bottom: w.y + w.h - scrollY }, getComputedStyle(w.of))); } }
    else if (a.type === 'surface') { const n = make('i', 'crew-plate'); n.style.background = hex(cs.backgroundColor) || 'var(--site-card)'; out.push(bit(n, r)); }
    else if (el.matches('canvas')) continue;
    else { const n = el.cloneNode(true); n.removeAttribute('id'); n.classList.remove('crew-wait', 'is-live'); n.removeAttribute('loading'); out.push(bit(n, r, cs)); } }
  return out; }
// what came down lies along the bottom edge for five seconds once it has landed, then goes, one piece after another, the top of the pile first. A press of Live takes the lot
function clearScrap(press) { if (press !== turn || over) return; const all = fallen.map(x => ({ x, y: x.getBoundingClientRect().top })).sort((a, b) => a.y - b.y), gap = Math.min(90, 4000 / all.length);
  all.forEach(({ x }, i) => setTimeout(() => { if (press !== turn) return; fallen = fallen.filter(y => y !== x); x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240 / rate, easing: 'steps(3)', fill: 'forwards' }).finished.catch(() => {}).finally(() => x.remove()); }, i * gap)); }
async function scatter(u, i, n) { const j = u.job = new Job(); u.state = 'falling'; await j.wait((n - 1 - i) * Math.min(36, 900 / n)); u.job = null; j.end();
  if (mode !== 'build') { settle(u, 'settled'); return progress(); } fallen.push(...shatter(u)); hide(u); u.counted = 0; u.state = 'pending'; u.plotted = false; u.near = true; progress(); dispatch(); }
// the line that crosses the window as the mode changes, saying what is happening
function scan(dir, label) { rail.querySelector('.crew-scan')?.remove(); const line = make('i', 'crew-scan'), t = make('span', 'crew-tag'), h = innerHeight; t.textContent = label; line.append(t); rail.append(line); line.animate([{ transform: `translateY(${dir > 0 ? 0 : h}px)` }, { transform: `translateY(${dir > 0 ? h : 0}px)` }], { duration: WAVE / rate, easing: 'steps(40)' }).finished.catch(() => {}).finally(() => line.remove()); }

// ----- the sign -----
const $ = (s) => sign.querySelector(s), sw = $('[data-crew-switch]'), bar = $('[role="progressbar"]'), fill = $('.px-progress > span'), pct = $('[data-crew-pct]'), count = $('[data-crew-count]'), status = document.querySelector('[data-crew-say]');
const icons = document.querySelector('.px-icon use')?.getAttribute('href').split('#')[0] || '/assets/crew-icons.svg', num = (n) => n.toLocaleString('en');
const say = (t) => { status.textContent = t; };
function paint() { const on = mode === 'build'; sw.setAttribute('aria-checked', String(on)); sign.dataset.tip = !on ? 'Watch it being built' : actual < total ? 'See the finished site\n' + (units.some(u => u.torn) ? 'Scroll up and down to load all' : 'Scroll to the bottom to load all') : 'See the finished site'; }   // the tip says what pressing does, and while work is left how to get the rest: the sign already says where things stand
function progress() { clearTimeout(saveT); saveT = setTimeout(save, 200); actual = units.reduce((a, u) => a + u.counted, 0); paint(); if (!rollT) rollT = requestAnimationFrame(roll); }
let drawn = -1;
function roll() { rollT = 0; if (glide) { const k = Math.min(1, (performance.now() - glide.t0) / glide.ms); shown = Math.round(glide.from + (actual - glide.from) * k); if (k === 1) glide = null; } else { const d = actual - shown; shown = Math.abs(d) < 3 ? actual : shown + Math.sign(d) * Math.ceil(Math.abs(d) / 5); } const left = total - shown, n = left ? Math.min(99, Math.floor(shown / total * 100)) : 100;   // the number catches up with the work in a few frames
  if (n !== drawn) { drawn = n; fill.style.width = n + '%'; pct.textContent = n + '%'; } count.textContent = `${num(shown)} built / ${num(left)} ${wide.matches ? 'remaining' : 'left'}`;
  if (glide || shown !== actual) rollT = requestAnimationFrame(roll); else { bar.setAttribute('aria-valuenow', n); bar.setAttribute('aria-valuetext', `${n} percent. ${num(shown)} layers built, ${num(left)} remaining.`); } }
function save() { try { sessionStorage.setItem(DONE, JSON.stringify(units.filter(u => u.state === 'built').map(u => u.id))); } catch (_) { /* private mode: a reload starts over anyway */ } }
// the sign stays while the crew works, and otherwise goes with the header
function away() { clearTimeout(awayT); if (jobs.size || checking || !head.classList.contains('is-hidden')) sign.classList.remove('is-away'); else awayT = setTimeout(() => sign.classList.add('is-away'), 400); }
function align() { gutter = document.querySelector('header .brand').getBoundingClientRect().left; Object.assign(plank.style, { translate: `${Math.round(spot(0)[0] - FRAME / 3)}px ${Math.round(innerHeight - FRAME * .86)}px`, width: Math.round(SPACE * (TEAM.length - 1) + FRAME * .66) + 'px' }); const tools = document.querySelector('header .tools').getBoundingClientRect(); root.style.setProperty('--crew-sign-end', Math.round(root.clientWidth - tools.left + 12) + 'px'); crew.forEach(b => { if (b.docked && !b.inYard) { [b.x, b.y] = spot(b.i); b.at(); } }); }

// ----- starting, and stopping for good -----
function observe() { reachIO?.disconnect(); reachIO = new IntersectionObserver((es) => { for (const e of es) { const u = byEl.get(e.target); u.near = e.isIntersecting; if (e.isIntersecting) u.torn = false; } sweep(); }, { rootMargin: '0px' }); units.forEach(u => reachIO.observe(u.el)); }
// labels stay inside the window while their figures move: an agent's label takes the side with more room, and any label still sticking out is nudged in. Reads first, then writes
const NIB = 8;   // --sarv-s2: how far a label tucks under its figure
function keep() { if (over || document.hidden) return; const W = innerWidth - 4, rows = crew.filter(b => b.tag).map(b => [b, b.el.getBoundingClientRect(), b.tag.offsetWidth]);
  for (const [b, f, w] of rows) { let back = b.el.classList.contains('is-tag-back'), lo;
    if (b === boss) lo = f.left + f.width / 2 - w * (back ? .8 : .5);
    else { const r = Math.max(0, f.right - NIB + w - W), l = Math.max(0, 4 - (f.left + NIB - w)); if (r !== l) back = l < r; b.el.classList.toggle('is-tag-back', back); lo = back ? f.left + NIB - w : f.right - NIB; }
    const dx = lo < 4 ? 4 - lo : lo + w > W ? W - lo - w : 0; b.tag.style.transform = dx ? `translateX(${Math.round(dx)}px)` : ''; } }
function fail(e) { console.warn('The crew stopped', e); if (over) return; over = true; root.classList.remove('crew-on'); jobs.forEach(j => j.stop()); units.forEach(show); yard.remove(); rail.remove(); reachIO?.disconnect(); sign.hidden = true; }

async function start() {
  const sheet = make('link', ''); sheet.rel = 'stylesheet'; sheet.href = '/crew.css' + token;
  await new Promise((ok, no) => { sheet.onload = ok; sheet.onerror = no; document.head.append(sheet); });
  const art = '/assets/voxel/crew.webp' + token; await new Promise((ok, no) => { const i = new Image(); i.onload = ok; i.onerror = no; i.src = art; }); root.style.setProperty('--crew-sheet', `url(${art})`);   // load, not decode(): decode can stall on a page in the background, and nothing would ever say so
  // A refresh starts the whole thing over, from the top, in Build: only moving between pages keeps what was built
  const fresh = performance.getEntriesByType('navigation')[0]?.type === 'reload', toTop = () => scrollTo({ top: 0, behavior: 'instant' });
  if (fresh) { try { sessionStorage.removeItem(DONE); localStorage.removeItem(MODE); } catch (_) { /* nothing to clear */ } history.replaceState(history.state, '', location.pathname + location.search); toTop(); if (document.readyState !== 'complete') addEventListener('load', () => { if (scrollY < 64) toTop(); }, { once: true }); }   // at load, only the few pixels a browser can leave: by then a visitor may be reading   // the head turned the browser's own restoring off for this load (site/folio.mjs); leaving turns it back on, so Back still lands where it should
  let saved = []; try { saved = JSON.parse(sessionStorage.getItem(DONE) || '[]'); } catch (_) { /* start over */ }
  try { mode = localStorage.getItem(MODE) === 'live' ? 'live' : 'build'; } catch (_) { /* stays build */ }
  let covered = !!document.querySelector('.px-t') || root.classList.contains('px-in');
  for (const [sec, name, list] of SITES) { const roots = [...document.querySelectorAll(sec)], site = { name, units: [] }; sites.push(site);
    for (const el of roots) for (const [sel, kind, parts = []] of list) { const seen = new Map(); for (const t of el.querySelectorAll(sel)) { if (t.closest(SKIP)) continue; const u = { id: units.length, site, el: t, kind, step: 0, steps: 5, claim: null, parts: parts.map(p => t.querySelector(p)).filter(Boolean), state: 'built', near: false, job: null, plot: null, bars: [], atoms: [], todo: null, plotted: false, crew: [], layers: layersIn(t), counted: 0, master: null, prev: null, copy: null }; if (!TEXT.has(kind)) { const sig = t.tagName + t.className + [...t.children].map(c => c.tagName), last = seen.get(sig); if (last) { u.prev = last; u.master = last.master || last; } seen.set(sig, u); } units.push(u); byEl.set(t, u); site.units.push(u); } }
    site.units.sort((a, b) => a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1); const rest = roots.reduce((a, el) => a + layersIn(el), 0) - site.units.reduce((a, u) => a + u.layers, 0); if (site.units[0] && rest > 0) site.units[0].layers += rest; }   // the section's own frames go up with its first element
  total = units.reduce((a, u) => a + u.layers, 0);
  yard.setAttribute('aria-hidden', 'true'); rail.setAttribute('aria-hidden', 'true'); scrap.inert = true; rail.append(scrap);   // the falling copies cannot be reached; the parked crew can be pointed at
  rail.addEventListener('click', (e) => { const f = e.target.closest('.crew-bot'); if (!f) return; f.style.pointerEvents = 'none'; const under = document.elementFromPoint(e.clientX, e.clientY); f.style.pointerEvents = ''; under?.click(); });   // a click goes through to the page
  document.body.append(yard); document.body.append(rail);
  root.style.setProperty('--crew-frame', FRAME + 'px'); align(); rail.append(plank); TEAM.forEach((r, i) => team.push(figure(r, i))); boss = figure('supervisor', TEAM.length); crew = [...team, boss];
  root.classList.add('crew-on'); setInterval(keep, 100); const vh = innerHeight, late = !covered;
  for (const u of units) { if (saved.includes(u.id) || mode === 'live') { u.state = mode === 'live' ? 'settled' : 'built'; u.counted = u.layers; continue; } const r = u.el.getBoundingClientRect(); if (r.bottom < 0 || (late && r.top < vh)) { u.counted = u.layers; continue; } if (u.kind === 'portrait' && u.el.querySelector('img') && !u.el.querySelector('img').complete) { u.counted = u.layers; continue; } u.state = 'pending'; hide(u); }   // a portrait still loading stays as it is: holding it back would hold back the largest paint
  sign.hidden = false; paint(); progress(); away(); if (mode === 'build') boss.say('Supervising');
  if (units.every(isDone)) { finished = true; plank.hidden = true; crew.forEach(b => { b.el.hidden = true; b.gone = true; b.state = 'away'; }); }
  sign.addEventListener('click', () => setMode(mode === 'build' ? 'live' : 'build'));   // the whole sign is the switch; the switch inside it carries the keyboard and the state for assistive tech, and its click arrives here too
  new MutationObserver(away).observe(head, { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', align); wide.addEventListener('change', progress);
  gate.addEventListener('change', () => { if (!gate.matches) fail('below the gate'); });
  document.addEventListener('focusin', reach); document.addEventListener('pointerdown', reach);
  document.addEventListener('pointerover', (e) => { if ((e.movementX || e.movementY) && e.target.closest?.('a, button')) reach(e); }, { passive: true });
  let sweepT = 0, calmT = 0, lastY = scrollY, lastT = 0, flow = 0;
  const calm = () => { clearTimeout(calmT); flow = 0; setGear(1); dispatch(); };   // the scroll has stopped: back to the normal pace at once
  addEventListener('scroll', () => { const now = performance.now(), dt = now - lastT > 200 ? 16 : Math.max(1, now - lastT); flow = flow * .5 + Math.abs(scrollY - lastY) / dt * .5; lastY = scrollY; lastT = now; if (mode === 'build' && !finished) setGear(flow < .1 ? 1 : Math.min(12, Math.round(1 + flow * 1.5)));
    clearTimeout(calmT); calmT = setTimeout(calm, 120); sweepT = sweepT || setTimeout(() => { sweepT = 0; sweep(); }, 90); }, { passive: true });   // read during a long scroll too, so the crew keeps up with the visitor
  const go = () => { covered = false; if (fresh) toTop(); observe(); };   // the top again as the cover lifts: unseen, and whatever the browser did under it is undone
  if (covered && !window.__pxLifted) { document.addEventListener('px-lift', go, { once: true }); setTimeout(() => { if (covered) go(); }, 3000); } else go();
  window.__crew = () => ({ trail: trail.slice(), repeats: units.filter(u => u.master).length, marks: document.querySelectorAll('.crew-crop, .crew-note, .crew-rule, .crew-ring').length, mode, total, built: actual, units: units.length, done: units.filter(isDone).length, waiting: document.querySelectorAll('.crew-wait').length, figures: crew.filter(b => !b.el.hidden).length, onScreen: crew.filter(b => !b.el.hidden && onScreen(b.el)).length, inYard: crew.filter(b => b.inYard).length, queue: queue.length, reviewing, boss: { inYard: boss.inYard, docked: boss.docked, onScreen: onScreen(boss.el), x: Math.round(boss.x), y: Math.round(boss.inYard ? boss.y - scrollY : boss.y) }, states: units.map(u => u.state) });
}
export const ready = start().catch(fail);
