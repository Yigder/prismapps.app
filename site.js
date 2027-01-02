// One player runs the page: the phone, the big lyrics, the TV, the car and the computer show the same moment.
// Nothing here talks to a server or keeps anything about the visitor.
(() => {
  'use strict';
  const songs = [{"id": "slow-light", "title": "Slow Light", "artist": "Harbor Lane", "album": "Every Color We Were", "len": 228, "lines": ["Leave the window open, let the evening in", "Every color that we were is under my skin", "Slow light, slow light, stay a little while", "There’s a whole horizon hiding in your smile"]}, {"id": "glasshouse", "title": "Glasshouse", "artist": "Fern & Fable", "album": "Weather Indoors", "len": 201, "lines": ["We grew wild in a glasshouse, roots in the rain", "Learned to read the weather through a window pane", "Oh, let it grow, let it grow over me", "Green on green as far as I can see"]}, {"id": "last-train", "title": "Last Train Blue", "artist": "Night Desk", "album": "Platform Nine Hours", "len": 254, "lines": ["Last train out and the city turns blue", "All the lights in a line running after you", "Count the stations, count the stars", "I know every song from the passing cars"]}, {"id": "paper-moons", "title": "Paper Moons", "artist": "Kumo Station", "album": "Kami no Tsuki", "len": 187, "lines": ["紙の月を窓に貼って", "夜が明けるまで歌っていよう", "本物じゃなくてもいいんだ", "君がいれば明るいから"]}];
  const root = document.documentElement, $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const base = new URL('.', document.currentScript.src).href;
  root.classList.add('js');

  // A word that leaves the phone split into its colors: seven layers of light that add up to white.
  const colors = ['#ff2a3c', '#ff7a1a', '#e0b000', '#12c46a', '#0a9cff', '#3a5cff', '#7a30ff'];
  for (const el of $$('[data-split]')) {
    const word = el.textContent, box = document.createElement('span');
    box.className = 'split';
    colors.forEach((c, n) => {
      const layer = document.createElement('span');
      layer.style.color = c;
      [...word].forEach((ch, i) => {
        const l = document.createElement('i'), far = Math.max(0, i / (word.length - 1) - .12);
        l.textContent = ch;
        l.style.setProperty('--s', (.16 * far * far * i / 3).toFixed(4));
        l.style.setProperty('--x', ((n - 3) * .027 * far * far).toFixed(4));
        layer.append(l);
      });
      box.append(layer);
    });
    el.replaceChildren(box);
    box.style.setProperty('--open', 0);
    setTimeout(() => box.style.setProperty('--open', 1), 350);
  }

  // On an Android phone the first button downloads the app. Anywhere else it leads to the choices.
  const cta = $('#cta');
  if (cta && /Android/i.test(navigator.userAgent) && !/TV|AFT/i.test(navigator.userAgent)) {
    cta.href = cta.dataset.android;
    cta.textContent = 'Download for Android';
  }
  for (const a of $$('#menu a')) a.addEventListener('click', () => $('#menu').hidePopover?.());

  // On a narrow screen the row under the top bar scrolls: bring the page you are on into view.
  const here = $('.local a[aria-current]');
  if (here) {
    const row = here.closest('.wrap'), a = here.getBoundingClientRect(), r = row.getBoundingClientRect();
    row.scrollLeft += a.left - r.left - (r.width - a.width) / 2;
  }

  // The bar turns light while it is over the light part of the page.
  const paper = $('.paper'), bar = $('.top');
  let barWatch;
  const watchBar = () => {
    barWatch?.disconnect();
    const mid = Math.round(bar.offsetHeight / 2);
    barWatch = new IntersectionObserver(e => root.classList.toggle('on-paper', e[e.length - 1].isIntersecting), { rootMargin: `-${mid}px 0px -${Math.max(0, innerHeight - mid - 1)}px` });
    barWatch.observe(paper);
  };
  if (paper) { watchBar(); addEventListener('resize', watchBar); }

  if (!$('#mini')) return;
  const phone = $('.hero .phone');
  const LINE = 4.4, SING = 3.5;
  const foreign = songs.length - 1; // the one song in another language
  let under = '';
  let song = 0, t = 42, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, last = 0, shown = '', tick = 0, loop = 0;
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const put = (k, v) => { for (const e of $$(`[data-b="${k}"]`)) if (e.textContent !== v) e.textContent = v; };
  const bars = $$('.prog');
  const lyric = $$('[data-lyrics]').map(s => $$('p', s).map(p => ({ p, words: $$('.ws span', p) })));

  function slow() {
    const s = songs[song], at = `${(t / s.len * 100).toFixed(2)}%`;
    for (const b of bars) b.style.setProperty('--t', at);
    put('now', clock(t));
    put('left', `-${clock(s.len - t)}`);
  }

  function words() {
    const where = (t % (LINE * 4)) / LINE, n = Math.floor(where), set = lyric[song], key = `${song}-${n}`;
    if (key !== shown) {
      shown = key;
      set.forEach((l, i) => l.p.classList.toggle('now', i === n));
      put('line', songs[song].lines[n]);
    }
    const w = set[n].words, sung = (where - n) * LINE / SING * w.length;
    w.forEach((e, i) => {
      const f = Math.min(1, Math.max(0, sung - i)).toFixed(3);
      if (e.dataset.f !== f) { e.dataset.f = f; e.style.setProperty('--f', f); }
    });
  }

  function choose(n, from = 0) {
    song = (n + songs.length) % songs.length;
    t = from;
    shown = '';
    const s = songs[song];
    for (const k of ['title', 'artist', 'album']) put(k, s[k]);
    put('len', clock(s.len));
    songs.forEach((_, i) => root.classList.toggle(`s${i}`, i === song));
    $$('[data-lyrics]').forEach((e, i) => e.classList.toggle('on', i === song));
    $$('[data-song]').forEach((b, i) => b.setAttribute('aria-pressed', i === song));
    for (const c of $$('[data-cover]')) {
      const img = new Image();
      img.alt = '';
      img.className = 'new';
      img.src = `${base}img/${s.id}${c.dataset.cover}.webp`;
      img.decode().catch(() => {}).then(() => {
        if (songs[song] !== s) return;
        c.append(img);
        setTimeout(() => { while (c.lastElementChild !== img || c.children.length > 1) { if (c.lastElementChild !== img) return; c.firstElementChild.remove(); } }, 950);
      });
    }
    option(under);
    like(false);
    slow();
    words();
    draw();
  }

  function play(on) {
    playing = on;
    root.classList.toggle('paused', !on);
    for (const b of $$('[data-do=toggle]')) b.setAttribute('aria-label', on ? 'Pause the demo' : 'Play the demo');
    if (on) { last = 0; const mine = ++loop; requestAnimationFrame(now => frame(now, mine)); }
  }

  function like(on) {
    const b = $('[data-do=like]');
    b.setAttribute('aria-pressed', on);
  }

  // Under the lyrics: how it's said or what it means, whichever was tapped last.
  function option(k) {
    under = k;
    for (const b of $$('[data-opt]')) {
      const on = song === foreign && b.dataset.opt === k;
      root.classList.toggle(`opt-${b.dataset.opt}`, on);
      b.setAttribute('aria-pressed', on);
    }
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const act = b.dataset.do;
    if (b.dataset.song) { choose(+b.dataset.song); if (!playing) play(true); }
    else if (b.dataset.opt) {
      // A tap always shows what the button says, and brings the song on if another one plays. A second tap changes nothing.
      if (song !== foreign) { choose(foreign); if (!playing) play(true); }
      option(b.dataset.opt);
    }
    else if (act === 'toggle') play(!playing);
    else if (act === 'next') choose(song + 1);
    else if (act === 'prev') choose(t > 3 ? song : song - 1);
    else if (act === 'like') like(b.getAttribute('aria-pressed') !== 'true');
  });

  // Sing: the voice in the song's color over the music in white. The slider takes the voice out.
  const cv = $('#wave'), ctx = cv.getContext('2d'), fader = $('#voice');
  let voice = 1, target = 1, seen = false;
  function draw() {
    const W = cv.width, H = cv.height, r = devicePixelRatio || 1;
    if (!W) return;
    const step = 9 * r, w = 4 * r, n = Math.floor(W / step), mid = H / 2, color = getComputedStyle(root).getPropertyValue('--a');
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < n; i++) {
      const at = t * 7, x = i + Math.floor(at), px = (i - at % 1) * step;
      const edge = Math.max(0, Math.min(1, (px / step + 1) / 7, (n - px / step) / 7));
      const f = (a, b, c) => Math.abs(Math.sin(x * a + b) * Math.sin(x * c + b * 2));
      const v = (.16 + .84 * f(.83, 1.2, .29)) * Math.min(1, Math.max(0, Math.sin(x * .115) * .8 + .42)) * edge * voice;
      const m = (.12 + .34 * f(1.31, .4, .47)) * (.75 + .25 * Math.sin(x * .8)) * edge;
      const bar = (h, c, o) => {
        h = Math.max(h * H * .94, w);
        ctx.globalAlpha = o * edge;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.roundRect(px, mid - h / 2, w, h, w / 2);
        ctx.fill();
      };
      if (v > .015) bar(v, color, .95);
      bar(m, '#fff', .5 + (1 - voice) * .4);
    }
    ctx.globalAlpha = 1;
  }
  fader.addEventListener('input', () => {
    target = fader.value / 100;
    fader.style.setProperty('--v', `${fader.value}%`);
    $('#voice-out').textContent = `${fader.value}%`;
    if (!playing) { voice = target; draw(); }
  });
  new ResizeObserver(() => {
    const r = devicePixelRatio || 1;
    cv.width = cv.clientWidth * r;
    cv.height = cv.clientHeight * r;
    draw();
  }).observe(cv);
  new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; }).observe(cv);

  // The light fills the room at the top, in the lyrics and at the end, and rests in between.
  const room = document.createElement('div'), lit = new Map();
  room.className = 'room';
  room.setAttribute('aria-hidden', 'true');
  room.append($('.wash', phone).cloneNode(true));
  document.body.prepend(room);
  const light = new IntersectionObserver(es => {
    for (const e of es) lit.set(e.target, e.isIntersecting);
    root.style.setProperty('--lit', [...lit.values()].some(Boolean) ? 1 : .3);
  }, { rootMargin: '-35% 0px' });
  for (const s of $$('.hero, .words, .thanks')) light.observe(s);

  // The small player comes when the phone has scrolled away.
  const mini = $('#mini');
  mini.classList.add('away');
  mini.hidden = false;
  // It stays for the part of the page that plays along: after the phone, until the TV, car and computer.
  let before = true, after = false;
  const show = () => mini.classList.toggle('away', before || after);
  // The margins reach far past the page, so a jump over a whole part counts too.
  new IntersectionObserver(e => { before = e[e.length - 1].isIntersecting; show(); }, { rootMargin: '0px 0px 99999px 0px' }).observe(phone);
  new IntersectionObserver(e => { after = e[e.length - 1].isIntersecting; show(); }, { rootMargin: '99999px 0px 0px 0px' }).observe($(matchMedia('(max-width: 640px)').matches ? '#get' : '.set')); // on a phone it carries the Get button

  // Records, reels and the drifting cover stand still while nobody can see them.
  const fan = $('.fan');
  fan.classList.add('still');
  new IntersectionObserver(e => fan.classList.toggle('still', !e[e.length - 1].isIntersecting)).observe(fan);
  let reading = false;
  new IntersectionObserver(e => { reading = e[e.length - 1].isIntersecting; }).observe($('.giant'));

  function frame(now, mine) {
    if (!playing || mine !== loop) return;
    if (last) t += Math.min(.25, (now - last) / 1000);
    last = now;
    if (t >= songs[song].len) choose(song + 1);
    if (now - tick > 240) { tick = now; slow(); words(); }
    else if (reading) words();
    if (seen) { voice += (target - voice) * .12; draw(); }
    // Every frame only where words or waves are on the screen. Four times a second is enough for the rest.
    const next = () => requestAnimationFrame(n => frame(n, mine));
    if (seen || reading) next();
    else setTimeout(next, 240);
  }
  root.classList.add('s0');
  play(playing);
  slow();
  words();
})();
