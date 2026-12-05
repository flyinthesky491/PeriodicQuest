/* Periodic Quest: the six games. */
(function () {
  'use strict';
  const PQ = window.PQ;
  const { h, shuffle, sample, pick, article, ELEMENTS, CATEGORIES } = PQ;

  const GAMES = [];
  PQ.GAMES = GAMES;
  const register = (g) => GAMES.push(g);
  const upTo = (n) => ELEMENTS.filter((e) => e.z <= n);
  const hearts = (n, max) => '❤️'.repeat(Math.max(0, n)) + '🖤'.repeat(Math.max(0, max - n));

  /* ---------- shared screens ---------- */
  function pickLevel(stage, intro, levels, onPick) {
    stage.replaceChildren(
      h('p', { class: 'game-intro', text: intro }),
      h('div', { class: 'level-grid' }, levels.map((l) =>
        h('button', { class: 'level-card', type: 'button', onClick: () => { PQ.play('click'); onPick(l); } },
          h('strong', { text: l.label }), h('span', { text: l.desc }))))
    );
  }

  function finish(stage, game, r) {
    const prev = PQ.state.best[game.id] || 0;
    const isBest = r.score > prev;
    if (isBest) PQ.state.best[game.id] = r.score;
    PQ.state.played++;
    PQ.save();
    PQ.award('first');
    PQ.addXP(r.xp);
    if (r.good || (isBest && r.score > 0)) { PQ.confetti(); PQ.play('win'); }
    stage.replaceChildren(h('div', { class: 'result' },
      h('div', { class: 'result-emoji', text: r.emoji || '🎉' }),
      h('h3', { text: r.headline }),
      h('div', { class: 'result-score' }, h('span', { text: r.score }), h('small', { text: 'points' })),
      isBest && r.score > 0
        ? h('div', { class: 'pill good', text: '🏆 New personal best!' })
        : h('div', { class: 'pill', text: 'Best: ' + Math.max(prev, r.score) }),
      h('ul', { class: 'result-lines' }, r.lines.map((l) => h('li', { text: l }))),
      h('div', { class: 'pill xp', text: '+' + Math.round(r.xp) + ' XP' }),
      h('div', { class: 'result-actions' },
        h('button', { class: 'btn primary', type: 'button', onClick: r.again, text: 'Play again' }),
        h('a', { class: 'btn ghost', href: '#/', text: 'All games' }))
    ));
  }

  /* =====================================================
     1. SYMBOL SPRINT
     ===================================================== */
  register({
    id: 'sprint', icon: '⚡', title: 'Symbol Sprint', color: '#ffd43b',
    desc: '60 seconds on the clock. Match element names and symbols as fast as you can.',
    start(stage) {
      const game = this;
      pickLevel(stage, 'How many can you match in 60 seconds? A wrong answer costs 2 seconds. Tip: keys 1 to 4 work too.', [
        { label: 'Starter', desc: 'Elements 1–20', pool: upTo(20) },
        { label: 'Explorer', desc: 'Elements 1–54', pool: upTo(54) },
        { label: 'Master', desc: 'All 118 elements', pool: ELEMENTS }
      ], (lvl) => run(lvl.pool));

      function run(pool) {
        let timeMs = 60000, score = 0, right = 0, wrong = 0, streak = 0, bestStreak = 0;
        let last = null, locked = false, over = false, q = null;

        const scoreB = h('b', { text: '0' });
        const streakB = h('b', { text: '0' });
        const timeB = h('b', { text: '60' });
        const fill = h('div', { class: 'timebar-fill' });
        const prompt = h('div', { class: 'prompt-card' });
        const optsEl = h('div', { class: 'options' });
        const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });

        stage.replaceChildren(
          h('div', { class: 'hud' },
            h('span', { class: 'hud-item' }, 'Score ', scoreB),
            h('span', { class: 'hud-item' }, 'Streak 🔥 ', streakB),
            h('span', { class: 'hud-item' }, '⏱ ', timeB, 's')),
          h('div', { class: 'timebar' }, fill), prompt, optsEl, fb);

        function paint() {
          scoreB.textContent = score;
          streakB.textContent = streak;
          timeB.textContent = Math.ceil(timeMs / 1000);
          fill.style.width = (timeMs / 600) + '%';
          fill.classList.toggle('low', timeMs < 10000);
        }

        function nextQ() {
          locked = false;
          fb.textContent = '';
          fb.className = 'feedback';
          let el;
          do { el = pick(pool); } while (el === last && pool.length > 1);
          last = el;
          const flip = Math.random() < 0.4;
          const opts = shuffle([el, ...sample(pool.filter((e) => e !== el), 3)]);
          q = { el, flip };
          prompt.replaceChildren(
            h('div', { class: flip ? 'big-symbol' : 'big-name', text: flip ? el.symbol : el.name }),
            h('small', { text: flip ? 'Which element has this symbol?' : 'What is its symbol?' }));
          optsEl.replaceChildren(...opts.map((o, i) => {
            const b = h('button', { class: 'opt', type: 'button', 'data-z': o.z, onClick: () => answer(o, b) },
              h('kbd', { text: i + 1 }), flip ? o.name : o.symbol);
            return b;
          }));
        }

        function answer(o, b) {
          if (locked || over) return;
          locked = true;
          const ok = o.z === q.el.z;
          PQ.recordAnswer(q.el.z, ok);
          if (ok) {
            streak++; right++;
            bestStreak = Math.max(bestStreak, streak);
            const pts = 10 + Math.min(streak - 1, 5) * 2;
            score += pts;
            b.classList.add('right');
            PQ.play('good');
            fb.textContent = '+' + pts;
            fb.className = 'feedback good';
            setTimeout(() => { if (!over) nextQ(); }, 250);
          } else {
            streak = 0; wrong++;
            timeMs = Math.max(0, timeMs - 2000);
            b.classList.add('wrong');
            const good = optsEl.querySelector('[data-z="' + q.el.z + '"]');
            if (good) good.classList.add('right');
            PQ.play('bad');
            fb.textContent = q.el.name + ' is ' + q.el.symbol + '. (−2 seconds)';
            fb.className = 'feedback bad';
            setTimeout(() => { if (!over) nextQ(); }, 900);
          }
          paint();
        }

        const timer = setInterval(() => {
          if (over) return;
          timeMs = Math.max(0, timeMs - 100);
          paint();
          if (timeMs <= 0) end();
        }, 100);
        const onKey = (e) => {
          if (e.key >= '1' && e.key <= '4' && optsEl.children[e.key - 1]) optsEl.children[e.key - 1].click();
        };
        document.addEventListener('keydown', onKey);
        PQ.onLeave(() => { clearInterval(timer); document.removeEventListener('keydown', onKey); });

        function end() {
          over = true;
          clearInterval(timer);
          document.removeEventListener('keydown', onKey);
          if (score >= 150) PQ.award('sprint');
          setTimeout(() => finish(stage, game, {
            score, xp: score / 5 + 5, emoji: score >= 150 ? '⚡' : '⏱️',
            headline: score >= 150 ? 'Lightning fast!' : "Time's up!",
            good: score >= 150,
            lines: [right + ' correct', wrong + ' missed', 'Best streak: ' + bestStreak],
            again: () => game.start(stage)
          }), 350);
        }

        paint();
        nextQ();
      }
    }
  });

  /* =====================================================
     2. TABLE BUILDER
     ===================================================== */
  register({
    id: 'builder', icon: '🧱', title: 'Table Builder', color: '#4dabf7', wide: true,
    desc: 'The table is empty. Drop each element into its correct box. Rows are periods, columns are groups.',
    start(stage) {
      const game = this;
      pickLevel(stage, 'You get 10 elements and 5 hearts. A wrong box costs a heart, but it tells you which way to go.', [
        { label: 'Periods 1–3', desc: 'The first 18 elements', pool: upTo(18) },
        { label: 'Periods 1–4', desc: 'The first 36 elements', pool: upTo(36) },
        { label: 'Full table', desc: 'All 118, including the bottom rows', pool: ELEMENTS }
      ], (lvl) => run(lvl.pool));

      function run(pool) {
        const MAXH = 5;
        const queue = sample(pool, Math.min(10, pool.length));
        const inPool = new Set(pool.map((e) => e.z));
        let idx = 0, lives = MAXH, score = 0, hintUsed = false, misses = 0, over = false;

        const progress = h('span', { class: 'hud-item' });
        const heartsEl = h('span', { class: 'hud-item' });
        const scoreB = h('b', { text: '0' });
        const target = h('div', { class: 'target-card' });
        const hintEl = h('div', { class: 'target-hint' });
        const msg = h('div', { class: 'feedback', 'aria-live': 'polite' });
        const hintBtn = h('button', { class: 'btn ghost small', type: 'button', onClick: giveHint, text: '💡 Hint (−5 points)' });

        const table = PQ.buildTable({
          onSelect: onPick,
          onPlaceholder: () => {
            msg.textContent = 'Those two boxes only point to the rows below. The lanthanides and actinides live in the two bottom rows.';
            msg.className = 'feedback';
          }
        });
        ELEMENTS.forEach((el) => {
          table.blank(el);
          if (!inPool.has(el.z)) { table.cells[el.z].classList.add('off'); table.cells[el.z].disabled = true; }
        });

        stage.replaceChildren(
          h('div', { class: 'hud' }, progress, heartsEl, h('span', { class: 'hud-item' }, 'Score ', scoreB)),
          h('div', { class: 'builder-top' }, target, h('div', { class: 'builder-side' }, hintEl, hintBtn, msg)),
          table.wrap);

        function paint() {
          progress.textContent = 'Element ' + Math.min(idx + 1, queue.length) + ' of ' + queue.length;
          heartsEl.textContent = hearts(lives, MAXH);
          scoreB.textContent = score;
        }

        function showTarget() {
          const el = queue[idx];
          hintUsed = false; misses = 0;
          hintBtn.disabled = false;
          hintEl.textContent = '';
          target.replaceChildren(
            h('div', { class: 'target-sym', text: el.symbol }),
            h('div', { class: 'target-name', text: el.name }));
          paint();
        }

        function giveHint() {
          if (hintUsed || over) return;
          hintUsed = true;
          hintBtn.disabled = true;
          const el = queue[idx];
          hintEl.textContent = 'Atomic number ' + el.z + '. ' + (el.row >= 9
            ? 'It lives in the bottom rows (' + CATEGORIES[el.category].label.toLowerCase() + 's).'
            : 'Look along period ' + el.period + '.');
        }

        function onPick(el, cell) {
          if (over || cell.classList.contains('filled')) return;
          const t = queue[idx];
          if (el.z === t.z) {
            score += Math.max(5, 15 - (hintUsed ? 5 : 0) - misses * 5);
            if (misses === 0) PQ.recordAnswer(t.z, true);
            table.reveal(t);
            PQ.play('good');
            msg.textContent = '✅ ' + t.name + ' is in group ' + (t.group || 'bottom row') + ', period ' + t.period + '.';
            msg.className = 'feedback good';
            idx++;
            if (idx >= queue.length) { paint(); end(true); } else showTarget();
          } else {
            lives--; misses++;
            if (misses === 1) PQ.recordAnswer(t.z, false);
            cell.classList.add('shake');
            setTimeout(() => cell.classList.remove('shake'), 450);
            const parts = [];
            if (t.row < el.row) parts.push('higher up');
            if (t.row > el.row) parts.push('lower down');
            if (t.col < el.col) parts.push('further left');
            if (t.col > el.col) parts.push('further right');
            msg.textContent = 'That box belongs to ' + el.name + '. Try ' + (parts.join(' and ') || 'nearby') + '.';
            msg.className = 'feedback bad';
            PQ.play('bad');
            paint();
            if (lives <= 0) end(false);
          }
        }

        function end(done) {
          over = true;
          if (done && lives === MAXH) PQ.award('builder');
          setTimeout(() => finish(stage, game, {
            score, xp: score / 3 + (done ? 10 : 0), emoji: done ? '🧱' : '💔',
            headline: done ? 'Table complete!' : 'Out of hearts',
            good: done,
            lines: [idx + ' of ' + queue.length + ' placed', 'Hearts left: ' + Math.max(0, lives)],
            again: () => game.start(stage)
          }), done ? 900 : 700);
        }

        showTarget();
      }
    }
  });

  /* =====================================================
     3. MEMORY MATCH
     ===================================================== */
  register({
    id: 'memory', icon: '🧠', title: 'Memory Match', color: '#f783ac',
    desc: 'Flip cards to pair each symbol with its element name. Fewer moves, higher score.',
    start(stage) {
      const game = this;
      pickLevel(stage, 'Find the symbol card and the name card that belong together.', [
        { label: 'Easy', desc: '6 pairs · elements 1–20', pairs: 6, pool: upTo(20) },
        { label: 'Medium', desc: '8 pairs · elements 1–54', pairs: 8, pool: upTo(54) },
        { label: 'Hard', desc: '10 pairs · all elements', pairs: 10, pool: ELEMENTS }
      ], (lvl) => run(lvl.pairs, lvl.pool));

      function run(pairs, pool) {
        const chosen = sample(pool, pairs);
        const cards = shuffle(chosen.flatMap((el) => [{ el, kind: 'sym' }, { el, kind: 'name' }]));
        let first = null, lock = false, moves = 0, matched = 0, elapsed = 0, timer = null, over = false;

        const movesB = h('b', { text: '0' });
        const pairsB = h('b', { text: '0' });
        const timeB = h('b', { text: '0' });
        const fb = h('div', { class: 'feedback', 'aria-live': 'polite', text: 'Flip any card to start.' });
        const grid = h('div', { class: 'memory-grid ' + (cards.length === 20 ? 'cols-5' : 'cols-4') });

        cards.forEach((c) => {
          const node = h('button', { class: 'mcard', type: 'button', 'aria-label': 'Hidden card', onClick: () => flip(c, node) },
            h('div', { class: 'inner' },
              h('div', { class: 'face front', text: '?' }),
              h('div', { class: 'face back ' + c.kind, style: { '--c': CATEGORIES[c.el.category].color }, text: c.kind === 'sym' ? c.el.symbol : c.el.name })));
          grid.append(node);
        });

        stage.replaceChildren(
          h('div', { class: 'hud' },
            h('span', { class: 'hud-item' }, 'Moves ', movesB),
            h('span', { class: 'hud-item' }, 'Pairs ', pairsB, ' / ' + pairs),
            h('span', { class: 'hud-item' }, '⏱ ', timeB, 's')),
          grid, fb);

        PQ.onLeave(() => clearInterval(timer));

        function flip(c, node) {
          if (lock || over || node.classList.contains('flipped') || node.classList.contains('matched')) return;
          if (!timer) {
            timer = setInterval(() => { elapsed++; timeB.textContent = elapsed; }, 1000);
          }
          node.classList.add('flipped');
          node.setAttribute('aria-label', c.kind === 'sym' ? 'Symbol ' + c.el.symbol : c.el.name);
          PQ.play('flip');
          if (!first) { first = { c, node }; return; }
          moves++;
          movesB.textContent = moves;
          const a = first;
          first = null;
          if (a.c.el === c.el) {
            matched++;
            pairsB.textContent = matched;
            a.node.classList.add('matched');
            node.classList.add('matched');
            PQ.recordAnswer(c.el.z, true);
            PQ.play('good');
            fb.textContent = c.el.symbol + ' = ' + c.el.name + ' · ' + CATEGORIES[c.el.category].label;
            fb.className = 'feedback good';
            if (matched === pairs) end();
          } else {
            lock = true;
            PQ.play('bad');
            fb.textContent = 'Not a pair. Remember where they are!';
            fb.className = 'feedback';
            setTimeout(() => {
              a.node.classList.remove('flipped');
              node.classList.remove('flipped');
              a.node.setAttribute('aria-label', 'Hidden card');
              node.setAttribute('aria-label', 'Hidden card');
              lock = false;
            }, 900);
          }
        }

        function end() {
          over = true;
          clearInterval(timer);
          const great = moves <= Math.floor(pairs * 1.5);
          if (great) PQ.award('memory');
          const score = Math.max(20, pairs * 25 - Math.max(0, moves - pairs) * 5 - Math.floor(elapsed / 6));
          setTimeout(() => finish(stage, game, {
            score, xp: score / 4 + 5, emoji: '🧠',
            headline: great ? 'Photographic memory!' : 'All pairs found!',
            good: great,
            lines: [moves + ' moves', elapsed + ' seconds', pairs + ' pairs matched'],
            again: () => game.start(stage)
          }), 900);
        }
      }
    }
  });

  /* =====================================================
     4. FAMILY SORT
     ===================================================== */
  register({
    id: 'family', icon: '🌈', title: 'Family Sort', color: '#69db7c',
    desc: 'Which family does each element belong to? Alkali metals, noble gases, halogens and more.',
    start(stage) {
      const game = this;
      pickLevel(stage, 'Ten elements. Pick the right family for each one. Streaks earn bonus points.', [
        { label: 'Starter', desc: 'Elements 1–36', pool: upTo(36) },
        { label: 'Explorer', desc: 'Elements 1–86', pool: upTo(86) },
        { label: 'Master', desc: 'All 118 elements', pool: ELEMENTS }
      ], (lvl) => run(lvl.pool));

      function run(pool) {
        const queue = sample(pool, 10);
        let idx = 0, score = 0, right = 0, streak = 0, locked = false;
        const keys = Object.keys(CATEGORIES);

        const progress = h('span', { class: 'hud-item' });
        const scoreB = h('b', { text: '0' });
        const tile = h('div', { class: 'family-tile' });
        const optsEl = h('div', { class: 'options family-options' });
        const explain = h('div', { class: 'explain', 'aria-live': 'polite' });

        stage.replaceChildren(
          h('div', { class: 'hud' }, progress, h('span', { class: 'hud-item' }, 'Score ', scoreB)),
          tile, h('p', { class: 'question', text: 'Which family does it belong to?' }), optsEl, explain);

        function nextQ() {
          locked = false;
          explain.replaceChildren();
          const el = queue[idx];
          progress.textContent = 'Element ' + (idx + 1) + ' of ' + queue.length;
          scoreB.textContent = score;
          tile.style.removeProperty('--c');
          tile.replaceChildren(h('span', { class: 'z', text: el.z }), h('span', { class: 's', text: el.symbol }), h('span', { class: 'n', text: el.name }));
          const opts = shuffle([el.category, ...sample(keys.filter((k) => k !== el.category), 3)]);
          optsEl.replaceChildren(...opts.map((k) => {
            const b = h('button', { class: 'opt fam', type: 'button', 'data-k': k, style: { '--c': CATEGORIES[k].color }, onClick: () => answer(k, b) },
              h('i', { class: 'dot' }), CATEGORIES[k].label);
            return b;
          }));
        }

        function answer(k, b) {
          if (locked) return;
          locked = true;
          const el = queue[idx];
          const ok = k === el.category;
          PQ.recordAnswer(el.z, ok);
          const cat = CATEGORIES[el.category];
          tile.style.setProperty('--c', cat.color);
          if (ok) {
            right++; streak++;
            const pts = 10 + Math.min(streak - 1, 4) * 2;
            score += pts;
            b.classList.add('right');
            PQ.play('good');
          } else {
            streak = 0;
            b.classList.add('wrong');
            const good = optsEl.querySelector('[data-k="' + el.category + '"]');
            if (good) good.classList.add('right');
            PQ.play('bad');
          }
          scoreB.textContent = score;
          const last = idx === queue.length - 1;
          explain.replaceChildren(
            h('p', {},
              h('strong', { text: ok ? 'Correct! ' : 'Not quite. ' }),
              el.name + ' is ' + article(cat.label) + ' ' + cat.label.toLowerCase() + (el.group ? ' (group ' + el.group + ', period ' + el.period + ')' : ' (bottom rows, period ' + el.period + ')') + '. ' + cat.blurb),
            h('button', { class: 'btn primary', type: 'button', text: last ? 'See results' : 'Next →', onClick: () => { idx++; if (last) end(); else nextQ(); } }));
          const nb = explain.querySelector('button');
          if (nb) nb.focus({ preventScroll: true });
        }

        function end() {
          const perfect = right === queue.length;
          if (perfect) PQ.award('family');
          finish(stage, game, {
            score, xp: score / 4 + 5, emoji: perfect ? '🌈' : '🧪',
            headline: perfect ? 'Perfect sort!' : 'Round complete',
            good: perfect,
            lines: [right + ' of ' + queue.length + ' correct'],
            again: () => game.start(stage)
          });
        }
        nextQ();
      }
    }
  });

  /* =====================================================
     5. ELEMENT DETECTIVE
     ===================================================== */
  const ALIASES = { aluminum: 13, cesium: 55, sulphur: 16 };
  function cluesFor(el) {
    const lo = Math.floor((el.z - 1) / 10) * 10 + 1;
    const hi = Math.min(118, lo + 9);
    const fam = CATEGORIES[el.category];
    const where = el.state === 'unknown'
      ? 'Only a few atoms of it have ever been made. It sits in period ' + el.period + '.'
      : 'At room temperature it is a ' + el.state + '. It sits in period ' + el.period + (el.group ? ', group ' + el.group : '') + '.';
    return [
      'Its atomic number is between ' + lo + ' and ' + hi + '.',
      'It is ' + article(fam.label) + ' ' + fam.label.toLowerCase() + '.',
      where,
      el.fact ? 'Fun fact: ' + el.fact : 'Its atomic mass is about ' + Math.round(el.mass) + '.',
      'Its symbol starts with “' + el.symbol[0] + '” and has ' + el.symbol.length + ' letter' + (el.symbol.length > 1 ? 's' : '') + '.'
    ];
  }

  register({
    id: 'detective', icon: '🔍', title: 'Element Detective', color: '#b197fc',
    desc: 'Mystery element! Reveal clues one at a time and guess it. Fewer clues, more points.',
    start(stage) {
      const game = this;
      pickLevel(stage, 'Six mysteries. Type a name or a symbol. Each extra clue lowers the prize.', [
        { label: 'Famous elements', desc: 'Everyday elements with fun facts', pool: ELEMENTS.filter((e) => e.fact) },
        { label: 'Natural elements', desc: 'Everything found in nature', pool: ELEMENTS.filter((e) => e.natural) }
      ], (lvl) => run(lvl.pool));

      function run(pool) {
        const queue = sample(pool, 6);
        const PRIZE = [50, 40, 30, 20, 10];
        let idx = 0, score = 0, solved = 0, shown = 1, clues = [], over = false, quick = false;

        const progress = h('span', { class: 'hud-item' });
        const scoreB = h('b', { text: '0' });
        const worth = h('span', { class: 'hud-item' });
        const list = h('ol', { class: 'clues' });
        const input = h('input', { class: 'guess', type: 'text', placeholder: 'Type a name or symbol', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Your guess' });
        const form = h('form', { class: 'guess-row', onSubmit: (e) => { e.preventDefault(); guess(); } },
          input, h('button', { class: 'btn primary', type: 'submit', text: 'Guess' }));
        const moreBtn = h('button', { class: 'btn ghost small', type: 'button', onClick: () => reveal(false), text: '🔎 Next clue' });
        const giveUp = h('button', { class: 'btn ghost small', type: 'button', onClick: () => resolve(false), text: '🏳️ Give up' });
        const tools = h('div', { class: 'detective-tools' }, moreBtn, giveUp);
        const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
        const reveal_ = h('div', { class: 'explain' });

        stage.replaceChildren(
          h('div', { class: 'hud' }, progress, worth, h('span', { class: 'hud-item' }, 'Score ', scoreB)),
          h('div', { class: 'case-card' }, h('div', { class: 'case-title', text: '🕵️ Who am I?' }), list),
          form, tools, fb, reveal_);

        function paint() {
          progress.textContent = 'Mystery ' + (idx + 1) + ' of ' + queue.length;
          scoreB.textContent = score;
          worth.textContent = 'Worth ' + PRIZE[shown - 1] + ' points';
          list.replaceChildren(...clues.slice(0, shown).map((c) => h('li', { text: c })));
          moreBtn.disabled = shown >= clues.length;
        }

        function newCase() {
          const el = queue[idx];
          clues = cluesFor(el);
          shown = 1;
          input.value = '';
          input.disabled = false;
          form.querySelector('button').disabled = false;
          moreBtn.hidden = false; giveUp.hidden = false;
          fb.textContent = ''; fb.className = 'feedback';
          reveal_.replaceChildren();
          paint();
          input.focus({ preventScroll: true });
        }

        function reveal(auto) {
          if (shown >= clues.length) return;
          shown++;
          PQ.play('click');
          paint();
          if (!auto) input.focus({ preventScroll: true });
        }

        function matches(el, g) {
          const t = g.trim().toLowerCase();
          return t === el.name.toLowerCase() || t === el.symbol.toLowerCase() || ALIASES[t] === el.z;
        }

        function guess() {
          if (over) return;
          const el = queue[idx];
          const g = input.value;
          if (!g.trim()) return;
          if (matches(el, g)) { resolve(true); return; }
          PQ.play('bad');
          input.classList.add('shake');
          setTimeout(() => input.classList.remove('shake'), 450);
          input.select();
          if (shown < clues.length) {
            fb.textContent = 'Not ' + g.trim() + '. Here is another clue.';
            fb.className = 'feedback bad';
            reveal(true);
          } else {
            resolve(false);
          }
        }

        function resolve(ok) {
          const el = queue[idx];
          const pts = ok ? PRIZE[shown - 1] : 0;
          PQ.recordAnswer(el.z, ok);
          if (ok) { score += pts; solved++; if (shown <= 2) quick = true; PQ.play('good'); } else { PQ.play('bad'); }
          input.disabled = true;
          form.querySelector('button').disabled = true;
          moreBtn.hidden = true; giveUp.hidden = true;
          const last = idx === queue.length - 1;
          fb.textContent = ok ? '🎉 Yes! +' + pts + ' points' : 'It was ' + el.name + '.';
          fb.className = 'feedback ' + (ok ? 'good' : 'bad');
          scoreB.textContent = score;
          reveal_.replaceChildren(
            h('div', { class: 'family-tile small', style: { '--c': CATEGORIES[el.category].color } },
              h('span', { class: 'z', text: el.z }), h('span', { class: 's', text: el.symbol }), h('span', { class: 'n', text: el.name })),
            h('button', { class: 'btn primary', type: 'button', text: last ? 'See results' : 'Next mystery →', onClick: () => { idx++; if (last) end(); else newCase(); } }));
          reveal_.querySelector('button').focus({ preventScroll: true });
        }

        function end() {
          over = true;
          if (quick) PQ.award('detective');
          finish(stage, game, {
            score, xp: score / 4 + 5, emoji: '🔍',
            headline: solved >= 5 ? 'Master detective!' : 'Case closed',
            good: solved >= 5,
            lines: [solved + ' of ' + queue.length + ' mysteries solved'],
            again: () => game.start(stage)
          });
        }

        newCase();
      }
    }
  });

  /* =====================================================
     6. ORDER UP
     ===================================================== */
  register({
    id: 'order', icon: '🔢', title: 'Order Up', color: '#ffa94d',
    desc: 'The table is ordered by atomic number. Tap the elements from lowest to highest.',
    start(stage) {
      const game = this;
      pickLevel(stage, 'Five rounds, three hearts. If you pick wrong, the tile shows its atomic number so you can learn it.', [
        { label: 'Easy', desc: '4 elements · up to 36', n: 4, pool: upTo(36) },
        { label: 'Medium', desc: '5 elements · up to 86', n: 5, pool: upTo(86) },
        { label: 'Hard', desc: '6 elements · all 118', n: 6, pool: ELEMENTS }
      ], (lvl) => run(lvl.n, lvl.pool));

      function run(n, pool) {
        const ROUNDS = 5, MAXH = 3;
        let round = 0, lives = MAXH, score = 0, k = 0, sorted = [], over = false, mistakes = 0;

        const progress = h('span', { class: 'hud-item' });
        const heartsEl = h('span', { class: 'hud-item' });
        const scoreB = h('b', { text: '0' });
        const tilesEl = h('div', { class: 'tiles' });
        const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });

        stage.replaceChildren(
          h('div', { class: 'hud' }, progress, heartsEl, h('span', { class: 'hud-item' }, 'Score ', scoreB)),
          h('p', { class: 'question', text: 'Tap from the smallest to the largest atomic number ➜' }),
          tilesEl, fb);

        function paint() {
          progress.textContent = 'Round ' + (round + 1) + ' of ' + ROUNDS;
          heartsEl.textContent = hearts(lives, MAXH);
          scoreB.textContent = score;
        }

        function newRound() {
          const set = sample(pool, n);
          sorted = set.slice().sort((a, b) => a.z - b.z);
          k = 0;
          fb.textContent = '';
          fb.className = 'feedback';
          tilesEl.replaceChildren(...set.map((el) => {
            const b = h('button', { class: 'tile', type: 'button', style: { '--c': CATEGORIES[el.category].color }, onClick: () => tap(el, b) },
              h('span', { class: 'z', text: '?' }), h('span', { class: 's', text: el.symbol }), h('span', { class: 'n', text: el.name }));
            return b;
          }));
          paint();
        }

        function tap(el, b) {
          if (over || b.classList.contains('done')) return;
          if (el === sorted[k]) {
            k++;
            score += 10;
            b.classList.add('done');
            b.querySelector('.z').textContent = el.z;
            PQ.streak(true);
            PQ.play('good');
            if (k === sorted.length) {
              score += 5;
              fb.textContent = '✅ Round complete! +5 bonus';
              fb.className = 'feedback good';
              paint();
              round++;
              if (round >= ROUNDS) setTimeout(() => end(true), 800);
              else setTimeout(newRound, 1000);
            } else paint();
          } else {
            lives--; mistakes++;
            PQ.streak(false);
            b.classList.add('shake', 'peek');
            b.querySelector('.z').textContent = el.z;
            setTimeout(() => b.classList.remove('shake'), 450);
            fb.textContent = el.name + ' is number ' + el.z + '. Something else is lower.';
            fb.className = 'feedback bad';
            PQ.play('bad');
            paint();
            if (lives <= 0) { over = true; setTimeout(() => end(false), 900); }
          }
        }

        function end(done) {
          over = true;
          const perfect = done && mistakes === 0;
          if (perfect) PQ.award('order');
          finish(stage, game, {
            score, xp: score / 4 + 5, emoji: done ? '🔢' : '💔',
            headline: perfect ? 'Flawless!' : done ? 'All rounds done!' : 'Out of hearts',
            good: done,
            lines: [Math.min(round, ROUNDS) + ' of ' + ROUNDS + ' rounds finished', mistakes + ' mistake' + (mistakes === 1 ? '' : 's')],
            again: () => game.start(stage)
          });
        }

        newRound();
      }
    }
  });
})();
