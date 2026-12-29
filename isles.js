// The lightning between the islands and around their rims, drawn as in the game.
const Isles = (() => {
  const chance = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // A zigzag crack: wide and faint outside, thin and bright inside.
  function bolt(a, b, jag, width, seed, color, alpha) {
    const w = [b[0] - a[0], b[1] - a[1]], len = Math.hypot(...w); if (len < 2) return '';
    const s = [-w[1] / len, w[0] / len], n = Math.max(3, Math.round(len / (jag * 1.9))), p = [a];
    for (let i = 1; i < n; i++) { const k = (i % 2 ? -1 : 1) * jag * (.35 + .65 * chance(seed + i)); p.push([a[0] + w[0] * i / n + s[0] * k, a[1] + w[1] * i / n + s[1] * k]); }
    p.push(b); const pts = p.map(q => q.map(v => v.toFixed(1)).join(',')).join(' ');
    return [[4.6, .14, 0], [2.2, .34, 10], [1, 1, 55]].map(([k, o, white]) => `<polyline points="${pts}" fill="none" style="stroke:color-mix(in srgb,#fff ${white}%,${color})" stroke-width="${width * k}" opacity="${alpha * o}"/>`).join('');
  }
  let watch;
  return map => {
    watch?.disconnect(); if (!map) return; const all = [...map.querySelectorAll('.isle')], svg = map.querySelector('.paths');
    all.forEach((e, at) => {
      const open = !e.disabled, color = getComputedStyle(e).getPropertyValue('--c'), rim = 74; let out = '';
      for (let i = 0; i < 11; i++) { const t = (i + .7 * chance(at * 40 + 7 + i)) / 11 * Math.PI * 2, to = [Math.cos(t), Math.sin(t)], far = rim * (1.06 + .27 * chance(at * 40 + 27 + i)); out += bolt(to.map(v => v * rim * .96), to.map(v => v * far), 3.4, open ? 1.8 : 1.2, at * 40 + 7 + i * 5, color, open ? .95 : .4); }
      e.querySelector('.cracks').innerHTML = out;
    });
    const draw = () => {
      const r = map.getBoundingClientRect(), u = parseFloat(getComputedStyle(map.querySelector('.orb')).width) / 380 || .6;
      svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
      const mid = e => { const o = e.querySelector('.orb'); return [e.offsetLeft - e.offsetWidth / 2 + o.offsetLeft + o.offsetWidth / 2, e.offsetTop - e.offsetHeight / 2 + o.offsetTop + o.offsetHeight / 2]; };
      svg.innerHTML = all.slice(1).map((e, i) => { const open = !e.disabled; return bolt(mid(all[0]), mid(e), (open ? 11 : 9) * u, (open ? 3 : 2) * Math.max(u, .6), (i + 1) * 31, open ? '#80deff' : '#9eb2bd', open ? .95 : .4); }).join('');
    };
    watch = new ResizeObserver(draw); watch.observe(map); draw(); document.fonts?.ready.then(draw);
  };
})();
