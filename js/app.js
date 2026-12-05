/* Periodic Quest: views and router. */
(function () {
  'use strict';
  const PQ = window.PQ;
  const { h, ELEMENTS, CATEGORIES, STATE_COLORS } = PQ;
  const app = document.getElementById('app');

  /* ---------- Home ---------- */
  function homeView() {
    const li = PQ.levelInfo();
    const mastered = PQ.masteredCount();

    const stat = (value, label) => h('div', { class: 'stat' }, h('b', { text: value }), h('span', { text: label }));

    const gameCards = PQ.GAMES.map((g) => {
      const best = PQ.state.best[g.id];
      return h('a', { class: 'game-card', href: '#/play/' + g.id, style: { '--c': g.color } },
        h('div', { class: 'game-icon', text: g.icon }),
        h('h3', { text: g.title }),
        h('p', { text: g.desc }),
        h('div', { class: 'game-best', text: best ? 'Best: ' + best : 'Not played yet' }));
    });

    const table = PQ.buildTable({ onSelect: () => { location.hash = '#/explore'; } });
    table.setDim((el) => PQ.isMastered(el.z));

    const badges = Object.entries(PQ.BADGES).map(([id, b]) => {
      const got = !!PQ.state.badges[id];
      return h('div', { class: 'badge' + (got ? ' got' : ''), title: b.desc },
        h('div', { class: 'badge-icon', text: got ? b.icon : '🔒' }),
        h('strong', { text: b.name }),
        h('span', { text: b.desc }));
    });

    app.replaceChildren(
      h('section', { class: 'hero' },
        h('h1', {}, 'Learn the periodic table ', h('span', { class: 'grad', text: 'by playing' })),
        h('p', { text: 'Six quick games and one explorable table. Earn XP, unlock badges and light up all 118 elements.' }),
        h('div', { class: 'hero-actions' },
          h('a', { class: 'btn primary big', href: '#/play/sprint', text: '⚡ Start playing' }),
          h('a', { class: 'btn ghost big', href: '#/explore', text: '🔭 Explore the table' }))),
      h('section', { class: 'stats' },
        stat('Lv ' + li.lvl, li.title), stat(PQ.state.xp, 'XP earned'),
        stat(mastered + ' / 118', 'Elements mastered'), stat(PQ.state.bestStreak, 'Best streak'),
        stat(PQ.state.played, 'Games played')),
      h('section', {},
        h('h2', { text: 'Choose a game' }),
        h('div', { class: 'game-grid' }, gameCards)),
      h('section', {},
        h('h2', { text: 'Your table' }),
        h('p', { class: 'sub', text: 'Answer an element correctly three times to master it and light it up. Tap any box to explore.' }),
        table.wrap),
      h('section', {},
        h('h2', { text: 'Badges' }),
        h('div', { class: 'badge-grid' }, badges)),
      h('section', { class: 'reset-row' },
        h('button', {
          class: 'btn ghost small', type: 'button', text: 'Reset my progress',
          onClick: () => { if (confirm('Erase your XP, badges and mastered elements on this device?')) { PQ.resetProgress(); homeView(); } }
        }))
    );
  }

  /* ---------- Explore ---------- */
  function exploreView() {
    let mode = 'family';
    let filter = null;
    let query = '';

    const table = PQ.buildTable({ onSelect: (el) => showDetail(el.z) });
    const legend = h('div', { class: 'legend', role: 'group', 'aria-label': 'Filter by colour' });
    const search = h('input', {
      class: 'search', type: 'search', placeholder: 'Search by name, symbol or number', 'aria-label': 'Search elements',
      onInput: (e) => { query = e.target.value.trim().toLowerCase(); refresh(); }
    });
    const modeBtns = ['family', 'state'].map((m) => h('button', {
      class: 'seg', type: 'button', 'data-m': m, text: m === 'family' ? 'Colour by family' : 'Colour by state',
      onClick: () => { mode = m; filter = null; refresh(); }
    }));

    const keyOf = (el) => (mode === 'family' ? el.category : el.state);
    function matchesQuery(el) {
      if (!query) return true;
      return el.name.toLowerCase().includes(query) || el.symbol.toLowerCase() === query ||
        el.symbol.toLowerCase().startsWith(query) || String(el.z) === query;
    }
    function refresh() {
      table.colorize(mode);
      table.setDim((el) => (!filter || keyOf(el) === filter) && matchesQuery(el));
      table.markMastered();
      modeBtns.forEach((b) => b.classList.toggle('on', b.dataset.m === mode));
      const defs = mode === 'family'
        ? Object.entries(CATEGORIES).map(([k, c]) => [k, c.label, c.color])
        : Object.entries(STATE_COLORS).map(([k, s]) => [k, s.label, s.color]);
      legend.replaceChildren(...defs.map(([k, label, color]) =>
        h('button', {
          class: 'chip' + (filter === k ? ' on' : ''), type: 'button', style: { '--c': color },
          'aria-pressed': String(filter === k),
          onClick: () => { filter = filter === k ? null : k; PQ.play('click'); refresh(); }
        }, h('i', { class: 'dot' }), label)));
    }

    /* detail dialog */
    const overlay = h('div', { class: 'overlay', hidden: true, onClick: (e) => { if (e.target === overlay) closeDetail(); } });
    document.body.append(overlay);
    let current = null;

    function showDetail(z) {
      current = z;
      const el = PQ.byZ(z);
      const cat = CATEGORIES[el.category];
      if (!PQ.state.explored[z]) {
        PQ.state.explored[z] = 1;
        PQ.save();
        if (Object.keys(PQ.state.explored).length >= 30) PQ.award('explorer');
      }
      const mass = Number.isInteger(el.mass) ? '(' + el.mass + ')' : String(el.mass);
      const row = (k, v) => [h('dt', { text: k }), h('dd', { text: v })];
      PQ.play('click');
      overlay.hidden = false;
      overlay.replaceChildren(h('div', { class: 'detail', role: 'dialog', 'aria-modal': 'true', 'aria-label': el.name + ' details' },
        h('button', { class: 'close', type: 'button', 'aria-label': 'Close', onClick: closeDetail, text: '✕' }),
        h('div', { class: 'detail-tile', style: { '--c': cat.color } },
          h('span', { class: 'z', text: el.z }), h('span', { class: 's', text: el.symbol }),
          h('span', { class: 'n', text: el.name }), h('span', { class: 'm', text: mass })),
        h('dl', { class: 'detail-facts' },
          row('Family', cat.label),
          row('Group', el.group ? String(el.group) : 'None (bottom rows)'),
          row('Period', String(el.period)),
          row('Atomic mass', mass),
          row('At room temp.', el.state === 'unknown' ? 'Unknown' : el.state[0].toUpperCase() + el.state.slice(1)),
          row('Found', el.natural ? 'In nature' : 'Made in labs')),
        h('p', { class: 'detail-fact', text: '💡 ' + (el.fact || cat.blurb) }),
        h('div', { class: 'detail-nav' },
          h('button', { class: 'btn ghost small', type: 'button', text: '◀ Previous', onClick: () => step(-1) }),
          h('button', { class: 'btn ghost small', type: 'button', text: 'Next ▶', onClick: () => step(1) }))));
      overlay.querySelector('.close').focus({ preventScroll: true });
    }
    function step(d) {
      showDetail(((current - 1 + d + ELEMENTS.length) % ELEMENTS.length) + 1);
    }
    function closeDetail() {
      overlay.hidden = true;
      if (current && table.cells[current]) table.cells[current].focus({ preventScroll: true });
    }
    const onKey = (e) => {
      if (overlay.hidden) return;
      if (e.key === 'Escape') closeDetail();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    document.addEventListener('keydown', onKey);
    PQ.onLeave(() => { document.removeEventListener('keydown', onKey); overlay.remove(); });

    app.replaceChildren(
      h('section', { class: 'page-head' },
        h('h1', { text: 'Explore the table' }),
        h('p', { class: 'sub', text: 'Rows are periods (1–7). Columns are groups (1–18). Elements in the same group behave alike. Tap a box for details; ★ marks elements you have mastered.' })),
      h('div', { class: 'toolbar' }, search, h('div', { class: 'segs' }, modeBtns)),
      legend, table.wrap);
    refresh();
  }

  /* ---------- Play ---------- */
  function playView(game) {
    const stage = h('div', { class: 'game-stage' });
    app.replaceChildren(h('section', { class: 'game' + (game.wide ? ' wide' : '') },
      h('div', { class: 'game-top' },
        h('a', { class: 'btn ghost small', href: '#/', text: '← All games' }),
        h('h1', {}, game.icon + ' ' + game.title)),
      stage));
    game.start(stage);
  }

  /* ---------- router ---------- */
  function route() {
    PQ.runCleanups();
    const parts = location.hash.replace(/^#\/?/, '').split('/');
    const name = parts[0];
    window.scrollTo(0, 0);
    if (name === 'explore') exploreView();
    else if (name === 'play' && PQ.GAMES.some((g) => g.id === parts[1])) playView(PQ.GAMES.find((g) => g.id === parts[1]));
    else homeView();
    document.querySelectorAll('[data-route]').forEach((a) => {
      const on = a.dataset.route === (name === 'explore' ? 'explore' : 'home');
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    const main = document.getElementById('app');
    main.focus({ preventScroll: true });
  }

  window.addEventListener('hashchange', route);
  document.getElementById('sound-btn').addEventListener('click', () => {
    PQ.state.sound = !PQ.state.sound;
    PQ.save();
    PQ.renderHud();
    PQ.play('good');
  });
  PQ.renderHud();
  route();
})();
