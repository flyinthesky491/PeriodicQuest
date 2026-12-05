/* Periodic Quest: shared engine (state, XP, badges, sound, table renderer). */
(function () {
  'use strict';
  const { ELEMENTS, CATEGORIES } = window.PQ_DATA;
  const byZ = (z) => ELEMENTS[z - 1];

  /* ---------- tiny DOM helper ---------- */
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'style' && typeof v === 'object') {
        for (const [sk, sv] of Object.entries(v)) {
          if (sk.startsWith('--')) e.style.setProperty(sk, sv); else e.style[sk] = sv;
        }
      }
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      e.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return e;
  }

  /* ---------- random helpers ---------- */
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const sample = (arr, n) => shuffle(arr).slice(0, n);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const article = (word) => (/^[aeiou]/i.test(word) ? 'an' : 'a');

  /* ---------- saved progress ---------- */
  const KEY = 'periodic-quest-v1';
  const defaultState = () => ({ xp: 0, sound: true, badges: {}, best: {}, seen: {}, explored: {}, played: 0, bestStreak: 0 });
  const state = defaultState();
  try {
    Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch (e) { /* private mode or bad data: start fresh */ }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
  function resetProgress() {
    Object.keys(state).forEach((k) => delete state[k]);
    Object.assign(state, defaultState());
    save();
    renderHud();
  }

  /* ---------- sound ---------- */
  let ac = null;
  function tone(freq, dur, type, vol, when) {
    const ctx = ac || (ac = new (window.AudioContext || window.webkitAudioContext)());
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + (when || 0);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.07, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  const SFX = {
    good() { tone(660, 0.1); tone(880, 0.14, 'sine', 0.07, 0.09); },
    bad() { tone(190, 0.22, 'sawtooth', 0.05); },
    click() { tone(480, 0.05, 'square', 0.025); },
    flip() { tone(520, 0.06, 'triangle', 0.05); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.07, i * 0.1)); }
  };
  function play(name) {
    if (!state.sound) return;
    try { SFX[name](); } catch (e) { /* audio blocked: ignore */ }
  }

  /* ---------- toasts, confetti ---------- */
  function toast(msg, kind) {
    const box = document.getElementById('toasts');
    if (!box) return;
    const t = h('div', { class: 'toast ' + (kind || '') , text: msg });
    box.append(t);
    setTimeout(() => t.classList.add('out'), 3200);
    setTimeout(() => t.remove(), 3700);
  }
  function confetti(n) {
    const bits = ['⚛️', '✨', '🧪', '⭐', '🔬', '🎉', '💥'];
    const box = h('div', { class: 'confetti', 'aria-hidden': 'true' });
    for (let i = 0; i < (n || 36); i++) {
      box.append(h('span', {
        style: {
          left: Math.random() * 100 + '%',
          animationDelay: Math.random() * 0.6 + 's',
          animationDuration: 1.6 + Math.random() * 1.6 + 's',
          fontSize: 14 + Math.random() * 18 + 'px'
        },
        text: pick(bits)
      }));
    }
    document.body.append(box);
    setTimeout(() => box.remove(), 4000);
  }

  /* ---------- levels, XP, badges ---------- */
  const TITLES = ['Atom Rookie', 'Proton Pal', 'Electron Explorer', 'Neutron Ninja', 'Bond Builder',
    'Reaction Racer', 'Lab Legend', 'Element Expert', 'Table Titan', 'Mendeleev Master'];
  function levelInfo() {
    const lvl = Math.floor(state.xp / 100) + 1;
    return { lvl, into: state.xp % 100, title: TITLES[Math.min(lvl - 1, TITLES.length - 1)] };
  }
  function renderHud() {
    const li = levelInfo();
    const set = (id, fn) => { const n = document.getElementById(id); if (n) fn(n); };
    set('hud-level', (n) => { n.textContent = 'Lv ' + li.lvl + ' · ' + li.title; });
    set('hud-fill', (n) => { n.style.width = li.into + '%'; });
    set('hud-xp', (n) => { n.textContent = state.xp + ' XP'; });
    set('sound-btn', (n) => {
      n.textContent = state.sound ? '🔊' : '🔇';
      n.setAttribute('aria-pressed', String(state.sound));
      n.setAttribute('aria-label', state.sound ? 'Sound on. Click to mute.' : 'Sound off. Click to unmute.');
    });
  }
  function addXP(n) {
    const before = levelInfo().lvl;
    state.xp += Math.max(0, Math.round(n));
    const after = levelInfo();
    save();
    renderHud();
    if (after.lvl > before) {
      toast('⬆️ Level ' + after.lvl + ': ' + after.title + '!', 'level');
      play('win');
      if (after.lvl >= 5) award('level5');
    }
  }

  const BADGES = {
    first:     { icon: '🚀', name: 'Lift-off',        desc: 'Finish your first game' },
    sprint:    { icon: '⚡', name: 'Speedster',       desc: 'Score 150+ in Symbol Sprint' },
    builder:   { icon: '🧱', name: 'Table Architect', desc: 'Finish Table Builder without losing a heart' },
    memory:    { icon: '🧠', name: 'Memory Ace',      desc: 'Finish Memory Match in very few moves' },
    family:    { icon: '🌈', name: 'Family Expert',   desc: 'Get 10 out of 10 in Family Sort' },
    detective: { icon: '🔍', name: 'Sherlock',        desc: 'Solve a mystery with two clues or fewer' },
    order:     { icon: '🔢', name: 'Number Ninja',    desc: 'Finish Order Up with no mistakes' },
    streak:    { icon: '🔥', name: 'On Fire',         desc: 'Answer 10 in a row correctly' },
    explorer:  { icon: '🧭', name: 'Explorer',        desc: 'Open 30 different elements in Explore' },
    collector: { icon: '🧪', name: 'Collector',       desc: 'Master 20 elements' },
    level5:    { icon: '⭐', name: 'Rising Star',     desc: 'Reach level 5' }
  };
  function award(id) {
    if (state.badges[id] || !BADGES[id]) return;
    state.badges[id] = Date.now();
    save();
    toast(BADGES[id].icon + ' Badge unlocked: ' + BADGES[id].name, 'badge');
    play('win');
  }

  /* ---------- answer tracking ---------- */
  let run = 0;
  function streak(ok) {
    if (ok) {
      run++;
      if (run > state.bestStreak) { state.bestStreak = run; save(); }
      if (run >= 10) award('streak');
    } else {
      run = 0;
    }
    return run;
  }
  const isMastered = (z) => { const s = state.seen[z]; return !!s && s.r >= 3 && s.r > s.w; };
  const masteredCount = () => ELEMENTS.filter((e) => isMastered(e.z)).length;
  function recordAnswer(z, ok) {
    const s = state.seen[z] || (state.seen[z] = { r: 0, w: 0 });
    if (ok) s.r++; else s.w++;
    streak(ok);
    save();
    if (ok && masteredCount() >= 20) award('collector');
  }

  /* ---------- cleanup hooks for the router ---------- */
  const cleanups = [];
  const onLeave = (fn) => cleanups.push(fn);
  function runCleanups() {
    while (cleanups.length) { try { cleanups.pop()(); } catch (e) { /* ignore */ } }
  }

  /* ---------- the periodic table ---------- */
  const STATE_COLORS = {
    solid:   { label: 'Solid',   color: '#ced4da' },
    liquid:  { label: 'Liquid',  color: '#74c0fc' },
    gas:     { label: 'Gas',     color: '#ffa8a8' },
    unknown: { label: 'Unknown (too unstable to see)', color: '#e9ecef' }
  };

  /* Builds the 18-column grid. Row 1 and column 1 hold the group and period numbers. */
  function buildTable(opts) {
    opts = opts || {};
    const grid = h('div', { class: 'pt-grid', role: 'group', 'aria-label': 'Periodic table' });
    const cells = {};

    for (let g = 1; g <= 18; g++) grid.append(h('div', { class: 'pt-axis', style: { gridRow: '1', gridColumn: String(g + 1) }, text: g, title: 'Group ' + g }));
    for (let p = 1; p <= 7; p++) grid.append(h('div', { class: 'pt-axis', style: { gridRow: String(p + 1), gridColumn: '1' }, text: p, title: 'Period ' + p }));
    grid.append(h('div', { class: 'pt-flabel', style: { gridRow: '10', gridColumn: '2 / 4' }, text: 'Lanthanides' }));
    grid.append(h('div', { class: 'pt-flabel', style: { gridRow: '11', gridColumn: '2 / 4' }, text: 'Actinides' }));

    function pulseRow(first, last) {
      for (let z = first; z <= last; z++) {
        const c = cells[z];
        c.classList.add('pulse');
        setTimeout(() => c.classList.remove('pulse'), 1400);
      }
    }
    const placeholders = [
      { row: 7, text: '57–71', color: CATEGORIES.lanthanide.color, first: 57, last: 71 },
      { row: 8, text: '89–103', color: CATEGORIES.actinide.color, first: 89, last: 103 }
    ].map((p) => {
      const b = h('button', {
        class: 'pt-ph', type: 'button',
        style: { gridRow: String(p.row), gridColumn: '4', '--c': p.color },
        'aria-label': 'Elements ' + p.text + ' are shown in the rows below the table',
        onClick: () => { if (opts.onPlaceholder) opts.onPlaceholder(p); else pulseRow(p.first, p.last); }
      }, p.text);
      grid.append(b);
      return b;
    });

    ELEMENTS.forEach((el) => {
      const c = h('button', {
        class: 'pt-cell', type: 'button', 'data-z': el.z,
        'aria-label': el.name + ', atomic number ' + el.z,
        style: { gridRow: String(el.row + 1), gridColumn: String(el.col + 1) },
        onClick: () => { if (opts.onSelect) opts.onSelect(el, c); }
      }, h('span', { class: 'z', text: el.z }), h('span', { class: 's', text: el.symbol }), h('span', { class: 'n', text: el.name }));
      cells[el.z] = c;
      grid.append(c);
    });

    const api = {
      wrap: h('div', { class: 'pt-scroll' }, grid),
      grid, cells, placeholders,
      colorize(mode) {
        ELEMENTS.forEach((el) => {
          const col = mode === 'state' ? STATE_COLORS[el.state].color : CATEGORIES[el.category].color;
          cells[el.z].style.setProperty('--c', col);
        });
      },
      setDim(pred) {
        ELEMENTS.forEach((el) => cells[el.z].classList.toggle('dim', !pred(el)));
      },
      markMastered() {
        ELEMENTS.forEach((el) => cells[el.z].classList.toggle('mastered', isMastered(el.z)));
      },
      blank(el) {
        const c = cells[el.z];
        c.classList.add('blank');
        c.setAttribute('aria-label', 'Empty box in period ' + el.period + (el.group ? ', group ' + el.group : ', bottom rows'));
      },
      reveal(el) {
        const c = cells[el.z];
        c.classList.remove('blank');
        c.classList.add('filled', 'pop');
        c.setAttribute('aria-label', el.name + ', atomic number ' + el.z);
      }
    };
    api.colorize('family');
    return api;
  }

  window.PQ = {
    ELEMENTS, CATEGORIES, STATE_COLORS, BADGES, byZ, h, shuffle, sample, pick, article,
    state, save, resetProgress, play, toast, confetti, levelInfo, renderHud, addXP, award,
    streak, recordAnswer, isMastered, masteredCount, onLeave, runCleanups, buildTable
  };
})();
