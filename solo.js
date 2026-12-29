// The Solo screens. State lives only in this page: reloading starts the preview again.
{
  const $ = s => document.querySelector(s), img = s => `img/${s}.webp`, view = $('#view'), over = $('#over'), pic = (s, c = '') => `<img class="pic ${c}" src="${img(s)}" alt="">`;
  const FOES = [
    ['Rubra Valcinder', 'berta-fole', 'berta', 'Isles Ablaze', 'Grow big, then break through.', 'ember root', 25], ['Nereu of the Mist', 'inacio-mare-baixa', 'inacio', 'Dark Current', 'Control the board, win late.', 'tide abyss', 30],
    ['Cassia Ashwing', 'cassia-cinza', 'cinza', 'Ember Swarm', 'Swarm, sacrifice, burn.', 'ember abyss', 25], ['Maren Skybloom', 'maren-jardim', 'jardim', 'Endless Bloom', 'Use Elements, then go huge.', 'root tide', 25],
    ['Odile Scorchmantle', 'mono-forja', 'forja', 'Slow Burn', 'Burn a little every turn.', 'ember', 25], ['Orla Thistlebrook', 'mono-raiz', 'raiz', 'Old Growth', 'Grow tall, then break through.', 'root', 30],
    ['Pella Foamcrest', 'mono-mare', 'mare', 'Gathering Clouds', 'Fill your hand, then fly over.', 'tide', 30], ['Ysolde Gravetide', 'mono-veu', 'veu', 'Drowned Choir', 'Lose units, then bring them back.', 'abyss', 25]
  ].map(([n, f, d, deck, plan, els, life]) => ({ n, f: 'face-' + f, d, deck, plan, els: els.split(' '), life }));
  const LEVELS = [['Easy', 'Simple decks. It makes small mistakes.', 'A simple deck'], ['Intermediate', 'Full decks. It looks for its best play.', ''], ['Hard', 'Combo decks. It plans its turns ahead.', 'A combo deck']];
  const LESSONS = [
    ['First Light', 'sparkwing', 'Follow the steps', [['Elements', 'Give you Energy every turn.'], ['Attack', 'Bring the enemy Riftwalker to 0 Life.']], 'first'],
    ['Hold the Line', 'guardian-badger', 'Follow the steps', [['Block', 'Your unit takes the hit for you.'], ['Sigil', 'A card you can play in the enemy turn.']]],
    ['Your Spark', 'geyser-toad', 'Follow the steps', [['Enter', 'Happens when the unit comes into play.'], ['Spark', 'Fills up and pays for your Riftwalker power.']]],
    ['Break Through', 'blazing-gryphon', 'Win this turn', [['Rush', 'Can attack the turn it enters.'], ['Penetration', 'Damage beyond the blocker hits the Riftwalker.']], 'break'],
    ['Clear the Way', 'magma-jet', 'Clear the enemy board this turn', [['Damage', 'A unit at 0 Life is destroyed.'], ['Fight', 'Two units hit each other.']]],
    ['Stand Firm', 'gentle-blossom', 'Survive three turns', [['Heal', 'Get Life back.'], ['Taunt', 'Enemies must deal with this unit first.']]],
    ['Unseen', 'veil-mouse', 'Win without destroying a unit', [['Stealth', "Enemies can't choose it."], ['Elusive', 'Hard to block.']]],
    ['Quick Answer', 'whirlwind', 'Save your unit', [['Sigil', 'Answer the enemy card before it happens.']]],
    ['Once More', 'burrowing-mole', 'Use the same Enter effect twice', [['Return', 'Take a unit back and play it again.']]],
    ['From the Ashes', 'reborn-raven', 'Feast this turn', [['Graveyard', 'Used cards wait here.'], ['Sacrifice', 'Give up a unit for something better.']]],
    ['First Match', 'rift-dragon', 'Win a full match', [['Easy opponent', 'Everything you learned, with a ready deck.']]]
  ].map(([n, a, goal, words, play]) => ({ n, a, goal, words, play }));
  const FIGHTS = {
    f1: ['Stray Whelp', 'ember-whelp', 87.4, 75.4, ['f2'], 'sparkwing cinder-fox ember-hornet'], f2: ['Cinder Thief', 'cinder-fox', 70.3, 78, ['f3'], 'lava-tortoise taunting-rooster backflame'], f3: ['The Bridge Golem', 'basalt-golem', 83.7, 51.6, ['f4a', 'f4b'], 'signal-salamander magma-hedgehog swarm-strike'],
    f4a: ['Nest Robber', 'rummaging-raccoon', 77.4, 31.1, ['f5'], 'volcanic-drake living-vent giant-armadillo'], f4b: ['Forge Keeper', 'signal-salamander', 57.3, 56.9, ['f5'], 'volcanic-drake living-vent giant-armadillo'], f5: ['Geyser Warden', 'geyser-toad', 45.4, 31.1, ['f6'], 'magma-ape heat-wave wrecker-rhino'],
    f6: ['Ash Hunter', 'magma-hedgehog', 43.9, 54.2, ['f7'], 'growing-eruption volcanos-fury glass-dragon'], f7: ['The Lone Ape', 'magma-ape', 29, 78, ['f8'], 'ancient-mammoth shield-totem flock-starling'], f8: ['The Shell Gate', 'giant-armadillo', 16, 52.9, ['f9'], 'altar-of-light bottomless-rift shapeless-slime'], f9: ['The Rift Dragon', 'rift-dragon', 25.7, 24.5, [], 'rift-dragon']
  };
  for (const [id, [n, a, x, y, next, win]] of Object.entries(FIGHTS)) FIGHTS[id] = { id, n, a, x, y, next, win: win.split(' ') };
  const NOTES = {
    play: 'O Play de hoje, com as mesmas ilhas ligadas. Só entra uma nova: Tutorial.',
    tutorial: 'As 11 lições da proposta: 3 guiadas e 8 com objetivo. Aqui jogam-se a 1 (guiada) e a 4 (com objetivo).', practice: 'Nível, adversário e baralho. O Hard só entra no jogo quando ganhar ao Intermediate em testes.',
    campaign: 'Exemplo com 3 lutas já ganhas. As lutas saltam-se; experimenta ganhar para escolher cartas. Os Elements ficam sempre no baralho.'
  };
  const S = { at: 'play', level: 1, foe: 0, mine: 0, lesson: 0, done: new Set(), fails: 0, won: ['f1', 'f2', 'f3'], fight: 'f4a', deck: { 'ember-element': 24 } };
  for (const c of 'ember-whelp basalt-golem geyser-toad guardian-badger magma-jet blazing-gryphon ember-flock living-crystal songbird-choir sparkwing lava-tortoise signal-salamander'.split(' ')) S.deck[c] = 3;

  const head = (t, p, back) => `<div class="head"><button class="btn dark" data-go="${back}">Back</button><h1>${t}</h1><p>${p}</p></div>`;
  const isle = (at, art, t, o = {}) => `<button class="isle at-${at} ${o.go ? '' : 'closed'}" style="--c:${o.c || '#9eb2bd'}" ${o.go ? `data-go="${o.go}"` : 'disabled'}><span class="orb"><i class="halo"></i><svg class="cracks" viewBox="-100 -100 200 200" aria-hidden="true"></svg><i class="art" style="background-image:url(${img(art)})"></i></span><span class="sign"><b>${t}</b>${o.p ? `<small>${o.p}</small>` : ''}${o.go ? '' : '<u><svg viewBox="0 0 20 23" aria-hidden="true"><path d="M5.4 11V7a4.6 4.6 0 0 1 9.2 0v4" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M2.4 10.6h15.2V22H2.4z" fill="currentColor"/></svg>Coming soon</u>'}</span></button>`;
  const els = e => `<span class="els">${e.map(x => `<img src="${img('el-' + x)}" alt="">${x[0].toUpperCase() + x.slice(1)}`).join('')}</span>`;
  const open = f => !S.won.includes(f.id) && (f.id === 'f1' || Object.values(FIGHTS).some(p => S.won.includes(p.id) && p.next.includes(f.id))) && !(f.id === 'f4a' && S.won.includes('f4b')) && !(f.id === 'f4b' && S.won.includes('f4a'));

  const SCREENS = {
    play: () => {
      const m = FOES[S.mine];
      return `<div class="playrow"><div class="pmap"><svg class="paths" aria-hidden="true"></svg>
      ${isle('friend', 'mode-friend', 'Play with a friend', { go: 'friend', c: '#ffcf70' })}${isle('practice', 'mode-solo', 'Practice', { go: 'practice', c: '#a8e4ff' })}${isle('rifts', 'map-ember', 'The Rifts', { go: 'campaign', c: '#ff9a5c' })}${isle('tutorial', 'foe-ember-whelp', 'Tutorial', { go: 'tutorial', c: '#ffcf70', p: S.done.size ? `${S.done.size} of 11 done` : 'New here? Start here' })}${isle('draft', 'mode-draft', 'Draft')}${isle('cup', 'mode-cup', "Friends' Cup")}</div>
      <aside class="panel pdeck"><img class="part" src="${img('deck-' + m.d)}" alt=""><h2>${m.deck}</h2><p>${m.plan}</p>${els(m.els)}<button class="btn" data-act="deck">Change deck</button></aside></div>`;
    },
    tutorial: () => {
      const L = LESSONS[S.lesson], item = (l, i) => `<button class="ls ${i === S.lesson ? 'on' : ''} ${S.done.has(i) ? 'done' : ''}" data-lesson="${i}">${pic(l.a)}<span><b>${i + 1}. ${l.n}</b><small>${S.done.has(i) ? 'Done' : l.words.map(w => w[0]).join(', ')}</small></span></button>`;
      return `<div class="two"><div>${head('Tutorial', 'Every lesson lends you a deck.', 'play')}<div class="grp"><h2>Follow along</h2><p>We show you each move.</p></div><div class="steps">${LESSONS.slice(0, 3).map(item).join('')}</div><div class="grp"><h2>Your turn</h2><p>One goal. You find the way.</p></div><div class="steps">${LESSONS.slice(3).map((l, i) => item(l, i + 3)).join('')}</div></div>
      <aside class="panel">${pic(L.a, 'xl')}<h2>${S.lesson + 1}. ${L.n}</h2><p class="goal">${L.goal}</p><div class="words">${L.words.map(w => `<p><b>${w[0]}</b> ${w[1]}</p>`).join('')}</div><button class="btn gold big" data-act="lesson" ${L.play ? '' : 'disabled'}>${L.play ? 'Start' : 'Not in this preview'}</button></aside></div>`;
    },
    practice: () => {
      const f = FOES[S.foe], m = FOES[S.mine], lv = LEVELS[S.level];
      return `<div class="two"><div>${head('Practice', 'Choose a level and an opponent.', 'play')}<div class="levels">${LEVELS.map((l, i) => `<button class="lv ${i === S.level ? 'on' : ''}" data-level="${i}" aria-pressed="${i === S.level}"><b>${l[0]}</b><span>${l[1]}</span></button>`).join('')}</div>
      <div class="plate"><h2>Opponent</h2><div class="foes"><button class="foe ${S.foe < 0 ? 'on' : ''}" data-foe="-1"><span class="pic any">?</span>Random</button>${FOES.map((x, i) => `<button class="foe ${i === S.foe ? 'on' : ''}" data-foe="${i}">${pic(x.f)}${x.n}</button>`).join('')}</div></div></div>
      <aside class="panel">${f ? pic(f.f, 'xl') : '<span class="pic xl any">?</span>'}<div><h2>${f ? f.n : 'Random opponent'}</h2><p class="muted">${f ? `${lv[2] || f.deck}, ${f.life} Life` : 'You see who it is when the match starts.'}</p></div>${f ? `<p>${S.level === 1 ? f.plan : lv[1]}</p>${els(f.els)}` : ''}<p class="muted">Same rules as you. It never sees your hand.</p><div class="mine">${pic(m.f)}<div><span class="muted">Your deck</span><b>${m.deck}</b></div><button data-act="deck">Change</button></div><button class="btn gold big" data-act="play">Play</button></aside></div>`;
    },
    campaign: () => {
      const f = FIGHTS[S.fight], won = S.won.includes(f.id), can = open(f), road = Object.values(FIGHTS).flatMap(a => a.next.map(n => [a, FIGHTS[n]]));
      return `<div class="two camp"><div>${head('The Rifts', 'Win fights. Choose cards. Build your deck.', 'play')}<div class="mapbox"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${road.map(([a, b]) => `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${S.won.includes(a.id) && (S.won.includes(b.id) || open(b)) ? '#ffe9a8' : '#2a1a10cc'}" stroke-width="4" stroke-dasharray="1 9" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`).join('')}</svg>
      ${Object.values(FIGHTS).map(x => `<button class="nd ${S.won.includes(x.id) ? 'won' : open(x) ? 'open' : 'shut'} ${x.id === f.id ? 'sel' : ''} ${x.id === 'f9' ? 'boss' : ''}" style="left:${x.x}%;top:${x.y}%" data-fight="${x.id}"><img src="${img('foe-' + x.a)}" alt=""><span>${x.n}</span></button>`).join('')}</div>
      <div class="plate under">${pic('face-mono-forja')}<p><b>Rift 1: Ember</b><br><span class="muted">${S.won.length} of 9 fights won. These cards stay in the campaign.</span></p><button class="btn" data-act="mydeck">Your deck (${total()})</button></div></div>
      <aside class="panel"><div class="row2">${pic('foe-' + f.a)}<div><h2>${f.n}</h2><p class="muted">${f.id === 'f9' ? 'Boss' : 'Fight ' + f.id[1] + ' of 9'}</p></div></div><div><h3>${won ? 'Reward taken' : f.id === 'f9' ? 'Reward' : 'Win: choose 1 of 3 cards'}</h3><div class="reward">${won || f.id === 'f9' ? f.win.slice(0, won && f.id !== 'f9' ? 3 : 1).map(c => Table.card(c)).join('') : '<i>?</i><i>?</i><i>?</i>'}</div></div><p class="muted">${won ? 'You won this fight.' : can ? '3 copies go into your deck and 3 other cards come out. If you lose, you keep everything.' : 'Win the fights before this one.'}</p><button class="btn gold big" data-act="fight" ${can ? '' : 'disabled'}>${won ? 'Won' : can ? 'Fight' : 'Locked'}</button></aside></div>`;
    }
  };
  const total = () => Object.values(S.deck).reduce((a, b) => a + b, 0);
  function go(at) { Table.stop(); shut(); S.at = at; draw(); view.scrollTop = 0; }
  function draw() { const top = view.scrollTop; view.innerHTML = SCREENS[S.at](); view.scrollTop = top; Isles(view.querySelector('.pmap')); $('#note').textContent = NOTES[S.at]; $('#jump').innerHTML = Object.keys(SCREENS).map(k => `<button data-go="${k}" ${k === S.at ? 'aria-current="page"' : ''}>${k === 'campaign' ? 'The Rifts' : k[0].toUpperCase() + k.slice(1)}</button>`).join(''); }
  function win(html, slim) { over.innerHTML = `<div class="win ${slim ? 'slim' : ''}">${html}</div>`; over.hidden = false; over.scrollTop = 0; }
  function shut() { over.hidden = true; over.innerHTML = ''; }

  function lesson(show) {
    const L = LESSONS[S.lesson]; shut();
    Table.start(L.play, r => {
      draw(); if (r.left) return;
      if (r.won) { if (!show) S.done.add(S.lesson); S.fails = 0; draw(); return win(show ? `<h2>That's the way</h2><p>Now try it yourself.</p><div class="acts"><button class="btn gold" data-act="lesson">Try it</button><button class="btn dark" data-act="shut">Lessons</button></div>` : `<h2>Lesson complete</h2><p>${L.play === 'first' ? 'Elements give Energy. Energy brings units. Units win the match.' : 'Rush brought one more attacker. Penetration carried the damage past the blockers.'}</p><div class="acts">${L.play === 'first' ? '<button class="btn gold" data-act="four">Try lesson 4</button>' : '<button class="btn gold" data-go="practice">Go to Practice</button>'}<button class="btn dark" data-act="shut">Lessons</button></div>`, true); }
      S.fails++; win(`<h2>Not this time</h2><p>You dealt ${r.dmg} of the ${r.need} damage you need.</p>${r.hint ? `<p class="goal">${r.hint}</p>` : ''}<div class="acts"><button class="btn gold" data-act="lesson">Try again</button>${S.fails > 2 ? '<button class="btn" data-act="show">Show me</button>' : ''}<button class="btn dark" data-act="shut">Lessons</button></div>`, true);
    }, show);
  }
  let pick, cut;
  function reward() { const f = FIGHTS[S.fight], boss = f.id === 'f9'; pick = boss ? 'rift-dragon' : null; win(`<h2>${boss ? 'The Rift Dragon joins you' : 'Choose a card'}</h2><p>${boss ? 'You also win its portrait for your account.' : 'You get 3 copies for this campaign.'}</p><div class="pick">${f.win.map(c => `<button data-pick="${c}" class="${c === pick ? 'on' : ''}">${Table.card(c)}</button>`).join('')}</div><div class="acts"><button class="btn gold" data-act="cut" ${pick ? '' : 'disabled'}>Add to deck</button><button class="btn dark" data-act="keep">Keep my deck</button></div>`); }
  const line = (c, q, extra = '', tag = 'div', attr = '') => `<${tag} class="dk ${extra}" ${attr}><img src="${img(c)}" alt=""><em>${CARDS[c].c}</em><b>${CARDS[c].n}</b>${q}</${tag}>`;
  const sorted = () => Object.keys(S.deck).filter(c => S.deck[c]).sort((a, b) => CARDS[a].c - CARDS[b].c || CARDS[a].n.localeCompare(CARDS[b].n));
  function cuts() {
    const n = Object.values(cut).reduce((a, b) => a + b, 0), top = over.scrollTop;
    win(`<h2>Take 3 cards out</h2><p class="count">${63 - n} of 60 cards</p><div class="deck60">${line(pick, '<span class="q">3 new</span>', 'new')}${sorted().map(c => { const o = cut[c] || 0, el = CARDS[c].t === 'Spring'; return line(c, `${o ? `<span class="out">${o} out</span>` : ''}<span class="q">x${S.deck[c] - o}</span>`, o ? 'cut' : '', 'button', `data-cut="${c}" ${el ? 'disabled' : ''}`); }).join('')}</div><div class="acts"><button class="btn gold" data-act="done" ${n === 3 ? '' : 'disabled'}>Done</button><button class="btn dark" data-act="reset" ${n ? '' : 'disabled'}>Undo</button></div>`); over.scrollTop = top;
  }
  function finish(changed) { if (changed) { for (const c in cut) { S.deck[c] -= cut[c]; if (!S.deck[c]) delete S.deck[c]; } S.deck[pick] = (S.deck[pick] || 0) + 3; } const f = FIGHTS[S.fight]; S.won.push(f.id); const next = f.next.find(n => open(FIGHTS[n])); if (next) S.fight = next; shut(); draw(); if (f.id === 'f9') win('<h2>Rift 1 complete</h2><p>The next rift starts with its own deck.</p><div class="acts"><button class="btn gold" data-act="shut">Back to the map</button></div>', true); }

  const ACTS = {
    lesson: () => lesson(false), show: () => lesson(true), shut, four: () => { S.lesson = 3; shut(); draw(); }, deck: () => { S.mine = (S.mine + 1) % FOES.length; draw(); },
    play: () => { const f = FOES[S.foe] || FOES[Math.floor(Math.random() * FOES.length)], m = FOES[S.mine]; win(`<h2>${LEVELS[S.level][0]} match</h2><div class="vs"><div>${pic(m.f)}${m.deck}</div><i>vs</i><div>${pic(f.f)}${f.n}</div></div><p>The match starts here, on the normal table.</p><div class="acts"><button class="btn gold" data-act="shut">Back to Practice</button></div>`, true); },
    fight: () => { const f = FIGHTS[S.fight]; win(`<h2>${f.n}</h2>${pic('foe-' + f.a, 'xl')}<p>The fight happens here. The preview skips it.</p><div class="acts"><button class="btn gold" data-act="reward">Win it</button><button class="btn dark" data-act="lose">Lose it</button></div>`, true); },
    lose: () => win('<h2>You lost this one</h2><p>Your deck and your progress stay the same.</p><div class="acts"><button class="btn gold" data-act="fight">Try again</button><button class="btn dark" data-act="shut">Map</button></div>', true),
    reward, cut: () => { cut = {}; cuts(); }, reset: () => { cut = {}; cuts(); }, keep: () => finish(false), done: () => finish(true),
    mydeck: () => win(`<h2>Your campaign deck</h2><p class="count">${total()} cards</p><div class="deck60">${sorted().map(c => line(c, `<span class="q">x${S.deck[c]}</span>`)).join('')}</div><div class="acts"><button class="btn gold" data-act="shut">Close</button></div>`)
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.go === 'friend') win('<h2>Play with a friend</h2><p>Same as today. Nothing changes here.</p><div class="acts"><button class="btn gold" data-act="shut">Close</button></div>', true);
    else if (d.go) go(d.go); else if (d.act) ACTS[d.act](); else if (d.level) { S.level = +d.level; draw(); } else if (d.foe) { S.foe = +d.foe; draw(); } else if (d.lesson) { S.lesson = +d.lesson; S.fails = 0; draw(); if (view.clientWidth < 1080) view.querySelector('.panel').scrollIntoView({ block: 'nearest' }); }
    else if (d.fight) { S.fight = d.fight; draw(); } else if (d.pick) { pick = d.pick; over.querySelectorAll('[data-pick]').forEach(x => x.classList.toggle('on', x === b)); over.querySelector('[data-act=cut]').disabled = false; }
    else if (d.cut) { const n = Object.values(cut).reduce((a, x) => a + x, 0); if (n < 3 && S.deck[d.cut] > (cut[d.cut] || 0)) { cut[d.cut] = (cut[d.cut] || 0) + 1; cuts(); } }
  });
  draw();
  // The table's pieces load ahead, so a lesson opens complete.
  addEventListener('load', () => 'table table-phases table-turn table-foe table-me table-life table-tray-foe table-tray-me table-crystal-on table-crystal-off table-crystal-spent table-banner table-slot table-end table-end-off table-round table-deck table-arch table-arch-back table-base unit-ember unit-neutral frame-ember frame-neutral element-ember orb-ember orb-neutral shield-ember shield-neutral menu-panel'.split(' ').forEach(n => { new Image().src = img(n); }));
}
