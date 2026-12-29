// The two playable lessons, on the game's own table. The numbers and the texts of the cards are the real ones.
const Table = (() => {
  const $ = s => document.querySelector(s), img = s => `img/${s}.webp`, wait = ms => new Promise(r => setTimeout(r, ms));
  let g, uid = 0, done, shake = 0;
  const unit = (id, ready) => { const c = CARDS[id]; return { u: ++uid, id, a: c.a, h: c.h, up: 0, pen: /Penetration/.test(c.x), ready }; };
  const LESSONS = {
    first: { foe: 'Stray Whelp', face: 'foe-ember-whelp', life: 2, energy: 1, turn: 2, mine: ['ember-whelp'], theirs: [], hand: ['ember-element', 'basalt-golem'], guided: true, goal: 'Follow the steps',
      steps: [['card:ember-element', 'Play an Element first. It gives you 1 Energy.'], ['card:basalt-golem', 'Spend that Energy. Play Basalt Golem.'], ['mine:0', 'New units rest for a turn. Attack with Ember Whelp.'], ['end', 'Nobody can block. Attack!']] },
    break: { foe: 'The Shell Gate', face: 'foe-giant-armadillo', life: 9, energy: 7, turn: 7, mine: ['ember-whelp', 'signal-salamander'], theirs: ['old-stump', 'guardian-badger'], hand: ['blazing-gryphon', 'magma-jet', 'volcanos-fury'], goal: 'Win this turn',
      hint: 'You need every attacker. Which card can bring one more?', 
      steps: [['card:blazing-gryphon', 'Rush lets it attack at once. Play it first.'], ['card:volcanos-fury', 'Now all three units get +2 attack and Penetration.'], ['mine:0', 'Send everyone.'], ['mine:1', 'Send everyone.'], ['mine:2', 'Send everyone.'], ['end', 'Damage beyond the blocker goes through.']] }
  };
  function start(key, over, show) {
    const l = LESSONS[key], mine = l.mine.map(i => unit(i, true));
    g = { key, l, foe: l.life, me: 25, energy: l.energy, max: l.energy, mine, theirs: l.theirs.map(i => unit(i, true)), hand: l.hand.map(id => ({ id, u: ++uid })), go: new Set(), aim: null, step: l.guided || show ? 0 : -1, say: '', fury: 0, el: 0, hint: false, lit: new Set() };
    done = over; $('#duel').hidden = false; draw();
  }
  const why = c => { const d = CARDS[c.id]; return g.busy ? 'Wait.' : d.c > g.energy ? `Not enough Energy. ${d.n} costs ${d.c}.` : ''; };
  const at = u => u.a + u.up;
  const target = () => g.step < 0 ? null : g.l.steps[g.step]?.[0];
  // Guided moves accept only the step on screen.
  function allowed(what) { if (g.step < 0) return true; if (what === target()) { g.step++; return true; } shake = 1; draw(); return false; }
  function play(i) {
    const c = g.hand[i], d = CARDS[c.id], no = why(c); if (g.busy) return; if (no) { g.say = no; shake = 1; return draw(); }
    if (d.n === 'Magma Jet') { if (!allowed('card:' + c.id)) return; g.aim = g.aim === c ? null : c; g.say = g.aim ? 'Choose a unit for Magma Jet.' : ''; return draw(); }
    if (!allowed('card:' + c.id)) return;
    g.aim = null; g.hand.splice(i, 1); g.energy -= d.c;
    if (d.t === 'Spring') { g.energy++; g.max++; g.el++; g.say = '+1 Ember, +1 Energy.'; }
    else if (d.t === 'Unit') { g.mine.push(unit(c.id, /Rush/.test(d.x))); g.say = /Rush/.test(d.x) ? `${d.n} can attack this turn.` : `${d.n} is ready next turn.`; }
    else { for (const u of g.mine.slice(0, 3)) { u.up += 2; u.pen = true; } g.say = 'Your units get +2 attack and Penetration.'; }
    draw();
  }
  function jet(u) { g.hand.splice(g.hand.indexOf(g.aim), 1); g.aim = null; g.energy -= 2; u.h -= 4; g.say = `4 damage to ${CARDS[u.id].n}.`; for (const l of ['mine', 'theirs']) g[l] = g[l].filter(x => x.h > 0); g.go.delete(u.u); draw(); }
  function mine(i) { const u = g.mine[i]; if (g.busy || !u) return; if (g.aim) return jet(u); if (!u.ready) { g.say = `${CARDS[u.id].n} can't attack yet.`; shake = 1; return draw(); } if (!allowed('mine:' + i)) return; g.go.has(u.u) ? g.go.delete(u.u) : g.go.add(u.u); g.say = ''; draw(); }
  // The enemy blocks where it stops the most damage, one unit for each attacker.
  function blocks(att, def) {
    let best = { dmg: Infinity, map: [] };
    (function go(k, used, map) {
      if (k === def.length) { const dmg = att.reduce((s, a, i) => { const b = map.find(m => m[1] === i); return s + (b ? (a.pen ? Math.max(0, at(a) - def[b[0]].h) : 0) : at(a)); }, 0); if (dmg < best.dmg) best = { dmg, map: map.slice() }; return; }
      go(k + 1, used, map); att.forEach((_, i) => { if (!used.has(i)) go(k + 1, new Set([...used, i]), [...map, [k, i]]); });
    })(0, new Set(), []);
    return best;
  }
  async function end() {
    if (g.busy) return; if (!allowed('end')) return; const now = g, att = g.mine.filter(u => g.go.has(u.u)), b = blocks(att, g.theirs); g.busy = true; g.aim = null;
    if (att.length) {
      if (b.map.length) { for (const [d, a] of b.map) { g.lit.add(g.theirs[d].u); } g.say = b.map.map(([d, a]) => `${CARDS[g.theirs[d].id].n} blocks ${CARDS[att[a].id].n}.`).join(' '); draw(); await wait(1900); if (now !== g) return; }
      g.foe -= b.dmg; g.say = `${b.dmg} damage.`; draw(); await wait(1000); if (now !== g) return;
    }
    const over = done; stop(); over({ won: now.foe <= 0, dmg: att.length ? b.dmg : 0, need: now.l.life, hint: now.l.hint });
  }
  function stop() { g = null; $('#duel').hidden = true; $('#tip').hidden = true; }
  const face = (id, big) => { const c = CARDS[id]; return `<span class="art ${c.f ? 'full' : ''}"><img src="${img(id)}" alt=""></span><img class="fr" src="${img((big ? 'frame-' : 'unit-') + c.k)}" alt="">`; };
  function card(id, cls = '', tag = 'span', data = '') {
    const c = CARDS[id], el = c.t === 'Spring';
    return `<${tag} class="card ${c.k} ${el ? 'el' : ''} ${cls}" ${data}>${el ? `<span class="art full"><img src="${img(id)}" alt=""></span><img class="fr" src="${img('element-ember')}" alt="">` : face(id, true)}<em class="nm" ${c.n.length > 13 ? 'style="font-size:8.4cqw"' : ''}>${c.n}</em>${el ? '<em class="kind">Element</em>' : `<em class="co">${c.c}</em>`}<em class="tx"><span ${c.x.length > 44 ? 'style="font-size:7.4cqw"' : ''}>${c.x}</span></em>${c.a != null ? `<em class="at">${c.a}</em><em class="hp">${c.h}</em>` : ''}</${tag}>`;
  }
  function draw() {
    const hint = target(), l = g.l, sel = g.go.size, SL = [2, 3, 1, 4, 0, 5];
    const row = (list, make) => { const s = Array(6).fill(''); list.forEach((u, i) => s[SL[i]] = make(u, i)); return s.map(x => `<div class="slot ${x ? 'full' : ''}">${x}</div>`).join(''); };
    const one = (u, i, my) => { const c = CARDS[u.id], w = [my && !u.ready && 'Resting', /Rush/.test(c.x) && 'Rush', u.pen && 'Penetration'].filter(Boolean).join(', '), cls = [c.k, my && !u.ready ? 'tired' : '', my && g.go.has(u.u) ? 'sel' : my && u.ready && !g.aim ? 'ready' : '', g.aim || g.lit.has(u.u) ? 'aim' : '', my && hint === 'mine:' + i ? 'hint' : ''].join(' '); return `<button class="unit ${cls}" data-${my ? 'mine' : 'their'}="${i}" aria-label="${c.n}, attack ${at(u)}, life ${u.h}">${face(u.id)}${w ? `<em class="kw">${w}</em>` : ''}<em class="nm">${c.n}</em><b class="at ${u.up ? 'up' : ''}">${at(u)}</b><b class="hp ${u.h < c.h ? 'down' : ''}">${u.h}</b></button>`; };
    const crystals = n => Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? 'on' : i < g.max ? 'spent' : ''}">${i + 1}</i>`).join('');
    const pile = (d, k) => `<div><span class="arch"></span>Graveyard (${d})</div><div><span class="deck"></span>Deck (${k})</div>`;
    $('#duel').className = g.step >= 0 ? 'guided' : '';
    $('#phases').innerHTML = ['Element', 'Play', 'Combat', 'End'].map((p, i) => `<span class="${i === (sel || g.busy ? 2 : g.key === 'first' && !g.el ? 0 : 1) ? 'on' : ''}">${p}</span>`).join(''); $('#turnno').textContent = 'Your turn ' + l.turn;
    $('#foe').innerHTML = `<div class="nums"><h3>${l.foe}</h3></div><img class="face" src="${img(l.face)}" alt=""><b class="life">${Math.max(0, g.foe)}</b>`;
    $('#me').innerHTML = `<img class="face" src="${img('face-mono-forja')}" alt=""><b class="life">${g.me}</b><div class="nums"><span class="aff"><img src="${img('sign-ember')}" alt="Ember">${l.energy + g.el}</span></div>`;
    $('#foetray').innerHTML = Array.from({ length: 10 }, (_, i) => `<i>${i + 1}</i>`).join(''); $('#metray').innerHTML = crystals(g.energy);
    $('#foepiles').innerHTML = pile(0, 40); $('#mepiles').innerHTML = pile(0, 40); $('#rule').innerHTML = `<span>${l.goal}</span>`;
    $('#foerow').style.setProperty('--n', g.theirs.length); $('#merow').style.setProperty('--n', g.mine.length);
    $('#foerow').innerHTML = row(g.theirs, (u, i) => one(u, i, false)); $('#merow').innerHTML = row(g.mine, (u, i) => one(u, i, true));
    const mid = (g.hand.length - 1) / 2; $('#hand').style.setProperty('--n', g.hand.length);
    $('#hand').innerHTML = g.hand.map((c, i) => card(c.id, [why(c) ? 'off' : 'can', g.aim === c ? 'sel' : '', hint === 'card:' + c.id ? 'hint' : ''].join(' '), 'button', `data-hand="${i}" style="--i:${i - mid}" aria-label="${CARDS[c.id].n}, ${CARDS[c.id].c} Energy. ${CARDS[c.id].x}"`)).join('');
    const dmg = g.mine.filter(u => g.go.has(u.u)).reduce((s, u) => s + at(u), 0);
    $('#say').className = shake ? 'no' : ''; shake = 0; $('#say').textContent = g.say || (sel ? `${sel} ${sel > 1 ? 'units' : 'unit'} attacking for ${dmg}.` : g.step >= 0 ? 'Your turn.' : 'Play cards, then tap the units that attack.');
    $('#end').className = hint === 'end' ? 'hint' : ''; $('#end').disabled = !!g.busy; $('#end').innerHTML = `<strong>${g.busy ? 'Combat' : sel ? 'Attack' : 'End turn'}</strong><small>${sel ? dmg + ' damage' : g.energy + ' Energy left'}</small>`;
    tip();
  }
  function tip() {
    const t = $('#tip'), el = $('#duel .hint'); t.hidden = g.step < 0 || !el || g.busy; if (t.hidden) return;
    t.innerHTML = `<img src="${img('face-mono-forja')}" alt=""><span></span>`; t.lastChild.textContent = g.l.steps[g.step][1];
    const G = $('#game').getBoundingClientRect(), r = el.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight;
    t.style.left = Math.max(8, Math.min(G.width - w - 8, r.left - G.left + r.width / 2 - w / 2)) + 'px'; t.style.top = Math.max(8, r.top - G.top - h - 34) + 'px';
  }
  $('#duel').addEventListener('click', e => {
    if (!g) return; const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'leave') { const over = done; stop(); return over({ left: true }); } if (b.id === 'end') return end(); if (g.busy) return;
    if (b.dataset.hand) play(+b.dataset.hand); else if (b.dataset.mine) mine(+b.dataset.mine); else if (b.dataset.their && g.aim) jet(g.theirs[+b.dataset.their]);
  });
  addEventListener('resize', () => g && tip());
  return { start, stop: () => g && stop(), card, blocks, LESSONS };
})();
