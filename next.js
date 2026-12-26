/* The prism on prismapps.app/music/next/. Everything that moves runs in one loop and can be interrupted at any time. */
(() => {
const box = document.querySelector('.nx');
if (!box) return;
box.classList.add('nx-js');
const still = matchMedia('(prefers-reduced-motion:reduce)');
const N = 'http://www.w3.org/2000/svg';

const rels = [...box.querySelectorAll('.nx-rel')].map(el => {
  const rings = [...el.querySelectorAll('.nx-ring')].map((g, k) => {
    const segs = [...g.querySelectorAll('.nx-seg')].map(p => ({p, i: +p.dataset.i, a: +p.dataset.a, l: +p.dataset.l}));
    // now: where it is, to: where it wants to be. show = how much of the line is drawn, gap = room between its pieces, x/y = depth
    return {g, segs, k, now: {show: 0, gap: 0, x: 0, y: 0}, to: {show: 0, gap: 0, x: 0, y: 0}, wait: 0};
  });
  return {el, rings, rows: [...el.querySelectorAll('.nx-parts>li')], open: -1};
});
let cur = rels.find(r => !r.el.hidden) || rels[0], raf = 0, last = 0;

function paint(r) {
  const {show, gap, x, y} = r.now;
  r.g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
  for (const s of r.segs) {
    const room = r.segs.length > 1 ? gap : 0, len = Math.min(show - s.a, s.l) - room;
    s.p.style.visibility = len > .05 ? 'visible' : 'hidden';
    s.p.setAttribute('stroke-dasharray', `${Math.max(0, len).toFixed(2)} 300`);
    s.p.setAttribute('stroke-dashoffset', (-(s.a + room / 2)).toFixed(2));
  }
}
function tick(t) {
  const dt = Math.min(50, t - last || 16); last = t;
  let busy = false;
  for (const r of cur.rings) {
    if (r.wait > 0) { r.wait -= dt; busy = true; continue; }
    for (const key in r.to) {
      const d = r.to[key] - r.now[key];
      if (Math.abs(d) < .02) { r.now[key] = r.to[key]; continue; }
      r.now[key] += d * (1 - Math.exp(-dt / (key === 'show' ? 210 : 110)));
      busy = true;
    }
    paint(r);
  }
  raf = busy ? requestAnimationFrame(tick) : 0;
}
function go() {
  if (still.matches) { for (const r of cur.rings) { Object.assign(r.now, r.to); r.now.x = r.now.y = 0; paint(r); } return; }
  if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
}
function draw(rel) {
  rel.rings.forEach((r, k) => { r.now.show = 0; r.to.show = 101; r.wait = k * 70; paint(r); });
  go();
}
function open(k) {
  cur.open = k;
  cur.el.classList.toggle('nx-some', k >= 0);
  cur.rows.forEach((li, i) => { li.classList.toggle('nx-open', i === k); li.querySelector('button').setAttribute('aria-expanded', i === k); });
  cur.rings.forEach((r, i) => { r.g.classList.toggle('nx-on', i === k); r.to.gap = i === k ? Math.min(5, 36 / r.segs.length) : 0; r.segs.forEach(s => s.p.classList.remove('nx-hot')); });
  go();
}

for (const rel of rels) {
  rel.rows.forEach((li, k) => {
    li.querySelector('button').addEventListener('click', () => open(rel.open === k ? -1 : k));
    li.querySelectorAll('.nx-fold li').forEach((it, i) => {
      const hot = on => rel.rings[k].segs.find(s => s.i === i).p.classList.toggle('nx-hot', on);
      it.addEventListener('pointerenter', () => hot(true));
      it.addEventListener('pointerleave', () => hot(false));
    });
  });
  rel.rings.forEach((r, k) => {
    const hit = document.createElementNS(N, 'path');
    hit.setAttribute('d', r.segs[0].p.getAttribute('d')); hit.setAttribute('class', 'nx-hit');
    r.g.append(hit);
    hit.addEventListener('click', () => open(rel.open === k ? -1 : k));
  });
  // depth: the inner lines follow the pointer a little further than the outer ones
  const art = rel.el.querySelector('.nx-art');
  art.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || still.matches) return;
    const b = art.getBoundingClientRect(), dx = (e.clientX - b.left) / b.width - .5, dy = (e.clientY - b.top) / b.height - .5;
    rel.rings.forEach((r, k) => { r.to.x = dx * k * 2.1; r.to.y = dy * k * 2.1; });
    go();
  });
  art.addEventListener('pointerleave', () => { rel.rings.forEach(r => { r.to.x = r.to.y = 0; }); go(); });
}

const picks = [...box.querySelectorAll('.nx-pick button')];
picks.forEach((b, i) => b.addEventListener('click', () => {
  if (rels[i] === cur) return;
  open(-1);
  cur.rings.forEach(r => { Object.assign(r.now, r.to); });
  cancelAnimationFrame(raf); raf = 0;
  rels.forEach((r, j) => { r.el.hidden = j !== i; r.el.classList.toggle('nx-in', j === i); });
  picks.forEach((p, j) => p.setAttribute('aria-pressed', j === i));
  cur = rels[i];
  draw(cur);
}));
rels.forEach(r => { r.el.hidden = r !== cur; r.rows.forEach(li => li.querySelector('button').setAttribute('aria-expanded', false)); });
picks.forEach((p, j) => p.setAttribute('aria-pressed', rels[j] === cur));
draw(cur);
})();
