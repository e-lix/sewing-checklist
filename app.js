import { PHASES, FABRICS, PROJECTS, SOURCES, fabricOf, projectOf, sourceOf, clash, buildSteps } from './rules.js';
import { seamRoutine } from './sewing.js';

const KEY = 'before-you-sew';
const app = document.getElementById('app');
const live = document.getElementById('live');
let saveFailed = false;

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && Array.isArray(d.projects)) {
      const known = d.projects.filter((p) => p && fabricOf(p) && projectOf(p));
      return { projects: known, always: Array.isArray(d.always) ? d.always : [] };
    }
  } catch { /* start fresh */ }
  return { projects: [], always: [] };
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); saveFailed = false; } catch { saveFailed = true; }
}

let db = load();
let ui = { open: null, asking: null, adding: null };   // reset on every page change
let draft = null;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const find = (id) => db.projects.find((p) => p.id === id);
const nameOf = (p) => p.name || `${projectOf(p).name} in ${p.fabric === 'unsure' ? 'mystery fabric' : fabricOf(p).name.toLowerCase()}`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function progress(p) {
  const steps = buildSteps(p);
  const state = (s) => p.steps[s.key];
  const phases = PHASES
    .map((ph) => {
      const own = steps.filter((s) => s.phase === ph.id);
      return { ...ph, steps: own, left: own.filter((s) => !state(s)).length };
    })
    .filter((ph) => ph.steps.length);
  const now = phases.findIndex((ph) => ph.left);
  return {
    steps, phases, state,
    now: now === -1 ? phases.length : now,
    total: steps.length,
    done: steps.filter((s) => state(s) === 'done').length,
    skipped: steps.filter((s) => state(s) === 'skip'),
    left: steps.filter((s) => !state(s)).length,
  };
}

/* ---------- Pages ---------- */

const swatch = (id, cls = '') => `<span class="swatch sw-${id} ${cls}" aria-hidden="true"></span>`;

function tape(g) {
  const pct = Math.round(((g.total - g.left) / g.total) * 100);
  return `<div class="tape" role="progressbar" aria-label="Steps handled" aria-valuemin="0" aria-valuemax="${g.total}" aria-valuenow="${g.total - g.left}"><span style="width:${pct}%"></span></div>`;
}

function homePage() {
  const cards = db.projects.map((p) => {
    const g = progress(p);
    const status = g.left ? `${g.phases[g.now].name}, ${plural(g.left, 'step')} left` : g.skipped.length ? `Finished, ${g.skipped.length} skipped` : 'Finished, nothing skipped';
    return `<li><a class="card" href="#/p/${p.id}">
      ${swatch(p.fabric)}
      <span class="card-main"><strong>${esc(nameOf(p))}</strong><span>${esc(status)}</span></span>
      ${tape(g)}</a></li>`;
  }).join('');
  return `<header class="mat"><div class="wrap">
      <h1>Before You Sew</h1>
      <p>Pick what you are making and the fabric. You get the steps in order, and the next stage stays locked until this one is handled.</p>
      <a class="btn main" href="#/new">Start a project</a>
    </div></header>
    <main class="wrap">
      ${cards ? `<h2>Your projects</h2><ul class="cards">${cards}</ul>` : '<p class="empty">No projects yet. Your first checklist will show up here.</p>'}
      <p class="fine">Projects are saved in this browser, on this device only.</p>
    </main>`;
}

function choice(name, item, picked, extra = '') {
  return `<label class="pick">
    <input type="radio" name="${name}" value="${item.id}" ${picked === item.id ? 'checked' : ''} required>
    ${extra}<span><strong>${esc(item.name)}</strong><small>${esc(item.hint)}</small></span></label>`;
}

function formPage(p) {
  const d = draft;
  const check = (name, title, text) => `<label class="option"><input type="checkbox" name="${name}" ${d[name] ? 'checked' : ''}><span><strong>${title}</strong><small>${text}</small></span></label>`;
  return `<header class="mat slim"><div class="wrap">
      <a class="back" href="${p ? `#/p/${p.id}` : '#/'}">${p ? 'Back to the checklist' : 'All projects'}</a>
      <h1>${p ? 'Change the details' : 'New project'}</h1>
    </div></header>
    <main class="wrap"><form id="form">
      <fieldset><legend>What are you making?</legend><div class="picks">${PROJECTS.map((m) => choice('make', m, d.make)).join('')}</div></fieldset>
      <fieldset id="source"><legend>Where does the pattern come from?</legend><div class="picks">${SOURCES.map((s) => choice('source', s, d.source)).join('')}</div></fieldset>
      <fieldset><legend>Which fabric?</legend><div class="picks">${FABRICS.map((f) => choice('fabric', f, d.fabric, swatch(f.id))).join('')}</div></fieldset>
      <div id="clash" aria-live="polite">${clashBox(d)}</div>
      <fieldset id="extras"><legend>Anything special?</legend>
        ${check('print', 'Stripes, checks or a print with a direction', 'Adds the steps for matching and for keeping it the right way up')}
        <div id="opt-first">${check('first', 'First time with this pattern', 'Adds a test version in cheap fabric')}</div>
        <div id="opt-lined">${check('lined', 'It has a lining', 'Adds washing, cutting and pressing for the lining')}</div>
      </fieldset>
      <label class="field"><span>Name (optional)</span><input type="text" name="name" maxlength="60" value="${esc(d.name)}" placeholder="Blue summer skirt" autocomplete="off"></label>
      ${p ? '<p class="fine">If you change the fabric or where the pattern comes from, the steps that depend on it lose their tick.</p>' : ''}
      <button class="btn main" type="submit">${p ? 'Save changes' : 'Make my checklist'}</button>
    </form></main>`;
}
const clashBox = (d) => {
  const text = clash(d.make, d.fabric, d.source);
  return text ? `<p class="warn"><strong>Check this first.</strong> ${esc(text)}</p>` : '';
};
function syncForm() {
  const m = PROJECTS.find((x) => x.id === draft.make);
  document.getElementById('clash').innerHTML = clashBox(draft);
  document.getElementById('source').hidden = !m?.garment;
  document.getElementById('opt-first').hidden = !(m?.fitted && draft.source === 'bought');
  document.getElementById('opt-lined').hidden = !m?.canLine;
  document.getElementById('extras').hidden = !!m?.small;
}

function stepRow(p, s, g, locked, n) {
  const st = g.state(s);
  const id = `s-${s.key.replace(/[^\w-]/g, '_')}`;
  const asking = ui.asking === s.key && !st && !locked;
  let action = '';
  if (!locked) {
    if (s.own) action = `<button class="link" data-do="remove" data-key="${esc(s.key)}">Remove</button>`;
    else if (st === 'skip') action = `<button class="link" data-do="unskip" data-key="${esc(s.key)}">Undo skip</button>`;
    else if (!st && !asking) action = `<button class="link" data-do="ask" data-key="${esc(s.key)}" aria-label="Skip: ${esc(s.title)}">Skip</button>`;
  }
  return `<li class="step ${st || ''}">
    <div class="step-row">
      <input type="checkbox" id="${id}" data-key="${esc(s.key)}" ${st === 'done' ? 'checked' : ''} ${locked ? 'disabled' : ''}>
      <label for="${id}"><strong>${n ? `${n}. ` : ''}${esc(s.title)}</strong>
        ${s.detail ? `<span>${esc(s.detail)}</span>` : ''}
        ${s.list ? `<span class="tools">${s.list.map((t) => `<span>${esc(t)}</span>`).join('')}</span>` : ''}
        ${s.why && !asking && st !== 'done' ? `<span class="why">${st === 'skip' ? 'Skipped' : 'If you skip it'}: ${esc(s.why)}</span>` : ''}
      </label>${action}
    </div>
    ${asking ? `<div class="confirm"><p>${esc(s.why)}</p><div class="row">
      <button class="btn small main" data-do="keep" data-key="${esc(s.key)}">I will do it</button>
      <button class="btn small quiet" data-do="skip" data-key="${esc(s.key)}">Skip anyway</button></div></div>` : ''}
  </li>`;
}

function phaseBlock(p, ph, i, g) {
  const locked = i > g.now;
  const open = ui.open === ph.id;
  const skipped = ph.steps.filter((s) => g.state(s) === 'skip').length;
  const note = locked ? 'Locked' : ph.left ? `${ph.left} left` : skipped ? `Done, ${skipped} skipped` : 'Done';
  return `<section class="phase ${locked ? 'locked' : ph.left ? 'current' : 'complete'}" id="ph-${ph.id}">
    <h2><button data-do="toggle" data-phase="${ph.id}" aria-expanded="${open}"><span>${ph.name}</span><span class="note">${note}</span></button></h2>
    ${open ? `${locked ? `<p class="lock">Finish "${esc(g.phases[g.now].name)}" first. You can read ahead here.</p>` : ''}
      ${ph.id === 'sew' ? `<div class="routine"><h3>Every seam, every time</h3><ol>${seamRoutine(fabricOf(p)).map((t) => `<li>${esc(t)}</li>`).join('')}</ol></div>` : ''}
      <ul class="steps">${ph.steps.map((s, k) => stepRow(p, s, g, locked, ph.id === 'sew' ? k + 1 : 0)).join('')}</ul>
      ${ui.adding === ph.id ? `<form class="add" data-phase="${ph.id}">
          <label class="field"><span>Your step</span><input type="text" name="text" maxlength="140" required autocomplete="off" placeholder="Check the bobbin tension"></label>
          <label class="option"><input type="checkbox" name="always"><span>Add it to every new project too</span></label>
          <div class="row"><button class="btn small main" type="submit">Add step</button><button class="btn small quiet" type="button" data-do="cancel-add">Cancel</button></div>
        </form>` : `<button class="link add-link" data-do="add" data-phase="${ph.id}">Add your own step</button>`}` : ''}
  </section>`;
}

function projectPage(p) {
  const f = fabricOf(p);
  const m = projectOf(p);
  const g = progress(p);
  if (ui.open === null) ui.open = g.phases[g.now]?.id ?? '';
  const warning = clash(p.make, p.fabric, sourceOf(p));
  const settings = [['Needle', f.needle], ['Stitch', f.stitch], ['Iron', f.iron], ['Thread', f.thread], ['Raw edges', f.edge]];
  return `<header class="mat slim"><div class="wrap">
      <a class="back" href="#/">All projects</a>
      <div class="title">${swatch(p.fabric, 'big')}<div><h1>${esc(nameOf(p))}</h1>${p.name ? `<p>${esc(m.name)}, ${esc(f.name.toLowerCase())}</p>` : ''}</div></div>
    </div></header>
    <div class="bar"><div class="wrap">${tape(g)}<span>${g.left ? `${g.total - g.left} of ${g.total}` : 'All handled'}</span></div></div>
    <main class="wrap">
      ${saveFailed ? '<p class="warn"><strong>Not saved.</strong> This browser is blocking storage, so your ticks will be gone when you close the page.</p>' : ''}
      ${warning ? `<p class="warn"><strong>Fabric and project do not match well.</strong> ${esc(warning)}</p>` : ''}
      <div class="layout">
        <aside><h2>Settings for ${esc(f.name.toLowerCase())}</h2><dl>${settings.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></aside>
        <div class="phases">
          ${g.left ? '' : donePanel(g)}
          ${g.phases.map((ph, i) => phaseBlock(p, ph, i, g)).join('')}
          <label class="field notes"><span>Notes for next time</span><textarea id="notes" rows="4" placeholder="What went wrong, what worked, which settings you used">${esc(p.notes)}</textarea></label>
          <div class="row foot"><a class="link" href="#/p/${p.id}/edit">Change fabric or details</a><button class="link red" data-do="delete">Delete project</button></div>
        </div>
      </div>
    </main>`;
}

function donePanel(g) {
  if (!g.skipped.length) return '<div class="panel" id="finished" tabindex="-1"><h2>Finished, with nothing skipped</h2><p>Write down what worked while you still remember it.</p></div>';
  return `<div class="panel" id="finished" tabindex="-1"><h2>Finished, with ${plural(g.skipped.length, 'step')} skipped</h2>
    <p>If something looks off, start with these:</p>
    <ul>${g.skipped.map((s) => `<li><strong>${esc(s.title)}</strong> ${esc(s.why)}</li>`).join('')}</ul></div>`;
}

/* ---------- Routing and drawing ---------- */

function route() {
  const [, a, id, b] = location.hash.split('/');
  if (a === 'new') return { page: 'form' };
  if (a === 'p' && find(id)) return { page: b === 'edit' ? 'form' : 'project', p: find(id) };
  return { page: 'home' };
}

function draw() {
  const r = route();
  app.innerHTML = r.page === 'home' ? homePage() : r.page === 'form' ? formPage(r.p) : projectPage(r.p);
  if (r.page === 'form') syncForm();
  document.title = r.page === 'project' ? `${nameOf(r.p)} · Before You Sew` : 'Before You Sew';
}

function go() {
  ui = { open: null, asking: null, adding: null };
  const r = route();
  if (r.page === 'form') {
    draft = r.p
      ? { make: r.p.make, source: sourceOf(r.p), fabric: r.p.fabric, print: r.p.print, first: r.p.first, lined: r.p.lined, name: r.p.name }
      : { make: '', source: db.projects.length ? sourceOf(db.projects[0]) : 'copy', fabric: '', print: false, first: false, lined: false, name: '' };
  }
  draw();
  scrollTo(0, 0);
}

const focusOn = (sel) => app.querySelector(sel)?.focus({ preventScroll: true });
const byKey = (key, what = 'input') => `${what}[data-key="${CSS.escape(key)}"]`;

// Records a tick or a skip, then moves on to the next stage when this one is handled.
function mark(p, key, value) {
  const before = progress(p);
  if (value) p.steps[key] = value; else delete p.steps[key];
  ui.asking = null;
  save();
  const after = progress(p);
  const movedOn = after.now > before.now;
  if (movedOn) ui.open = after.phases[after.now]?.id ?? '';
  draw();
  if (!movedOn) return focusOn(byKey(key));
  const target = after.left ? document.getElementById(`ph-${ui.open}`) : document.getElementById('finished');
  (after.left ? target.querySelector('button') : target).focus({ preventScroll: true });
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  live.textContent = after.left ? `Stage handled. Next: ${after.phases[after.now].name}.` : 'All steps handled.';
}

function ask(title, text, yes) {
  const box = document.getElementById('ask');
  document.getElementById('ask-title').textContent = title;
  document.getElementById('ask-text').textContent = text;
  document.getElementById('ask-yes').textContent = yes;
  box.returnValue = 'no';
  box.showModal();
  return new Promise((ok) => box.addEventListener('close', () => ok(box.returnValue === 'yes'), { once: true }));
}

app.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-do]');
  if (!el) return;
  const { p } = route();
  const { key, phase } = el.dataset;
  switch (el.dataset.do) {
    case 'toggle': ui.open = ui.open === phase ? '' : phase; ui.asking = ui.adding = null; draw(); focusOn(`[data-phase="${phase}"]`); break;
    case 'ask': ui.asking = key; draw(); focusOn(byKey(key, '[data-do="keep"]')); break;
    case 'keep': ui.asking = null; draw(); focusOn(byKey(key)); break;
    case 'skip': mark(p, key, 'skip'); break;
    case 'unskip': mark(p, key, null); break;
    case 'add': ui.adding = phase; draw(); focusOn('.add input[name=text]'); break;
    case 'cancel-add': { const ph = ui.adding; ui.adding = null; draw(); focusOn(`.add-link[data-phase="${ph}"]`); break; }
    case 'remove': {
      const s = p.own.find((x) => x.id === key);
      const always = db.always.some((x) => x.id === s.from);
      if (!await ask('Remove this step?', always ? `"${s.text}" will also stop being added to new projects.` : `"${s.text}"`, 'Remove')) break;
      p.own = p.own.filter((x) => x.id !== key);
      if (always) db.always = db.always.filter((x) => x.id !== s.from);
      mark(p, key, null);
      break;
    }
    case 'delete':
      if (!await ask('Delete this project?', `"${nameOf(p)}", its ticks and its notes will be gone for good.`, 'Delete')) break;
      db.projects = db.projects.filter((x) => x !== p);
      save();
      location.hash = '#/';
      break;
  }
});

app.addEventListener('change', (e) => {
  if (e.target.closest('#form')) {
    const t = e.target;
    draft[t.name] = t.type === 'checkbox' ? t.checked : t.value;
    syncForm();
  } else if (e.target.matches('.step input[type=checkbox]')) {
    mark(route().p, e.target.dataset.key, e.target.checked ? 'done' : null);
  }
});

app.addEventListener('input', (e) => {
  if (e.target.id === 'notes') { route().p.notes = e.target.value; save(); }
  if (e.target.name === 'name' && draft) draft.name = e.target.value;
});

app.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.id === 'form') {
    const m = PROJECTS.find((x) => x.id === draft.make);
    const clean = {
      ...draft,
      name: draft.name.trim(),
      print: draft.print && !m.small,
      first: draft.first && !!m.fitted && draft.source === 'bought',
      lined: draft.lined && !!m.canLine,
    };
    let { p } = route();
    if (p) Object.assign(p, clean);
    else {
      p = { id: uid(), ...clean, steps: {}, notes: '', own: db.always.map((s) => ({ id: uid(), from: s.id, phase: s.phase, text: s.text })) };
      db.projects.unshift(p);
    }
    save();
    location.hash = `#/p/${p.id}`;
  } else if (e.target.matches('.add')) {
    const { p } = route();
    const text = e.target.elements.text.value.trim();
    if (!text) return;
    const step = { id: uid(), phase: e.target.dataset.phase, text };
    if (e.target.elements.always.checked) {
      step.from = uid();
      db.always.push({ id: step.from, phase: step.phase, text });
    }
    p.own.push(step);
    ui.adding = null;
    save();
    draw();
    focusOn(byKey(step.id));
  }
});

// Keep two open tabs in step with each other.
addEventListener('storage', (e) => { if (e.key === KEY) { db = load(); if (route().page !== 'form') draw(); } });
addEventListener('hashchange', go);

// Cut every swatch with zigzag edges, like pinking shears.
(() => {
  const n = 7, d = 7, pts = [];
  const side = (at) => { for (let i = 0; i < n; i++) pts.push(at(i / n, 0), at((i + 0.5) / n, d)); };
  const q = (x, y) => `${x.toFixed(1)}% ${y.toFixed(1)}%`;
  const span = (t) => t * 100;
  side((t, k) => q(span(t), k));
  side((t, k) => q(100 - k, span(t)));
  side((t, k) => q(100 - span(t), 100 - k));
  side((t, k) => q(k, 100 - span(t)));
  document.documentElement.style.setProperty('--pinked', `polygon(${pts.join(',')})`);
})();

go();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
