// Prism Home's drawings: the day you can drag, the song that takes over, the Looks and the search.
// Nothing here talks to a server or keeps anything about the visitor.
(() => {
  'use strict';
  const songs = [{"id": "slow-light", "title": "Slow Light", "artist": "Harbor Lane", "album": "Every Color We Were", "len": 228, "lines": ["Leave the window open, let the evening in", "Every color that we were is under my skin", "Slow light, slow light, stay a little while", "There’s a whole horizon hiding in your smile"]}, {"id": "glasshouse", "title": "Glasshouse", "artist": "Fern & Fable", "album": "Weather Indoors", "len": 201, "lines": ["We grew wild in a glasshouse, roots in the rain", "Learned to read the weather through a window pane", "Oh, let it grow, let it grow over me", "Green on green as far as I can see"]}, {"id": "last-train", "title": "Last Train Blue", "artist": "Night Desk", "album": "Platform Nine Hours", "len": 254, "lines": ["Last train out and the city turns blue", "All the lights in a line running after you", "Count the stations, count the stars", "I know every song from the passing cars"]}, {"id": "paper-moons", "title": "Paper Moons", "artist": "Kumo Station", "album": "Kami no Tsuki", "len": 187, "lines": ["紙の月を窓に貼って", "夜が明けるまで歌っていよう", "本物じゃなくてもいいんだ", "君がいれば明るいから"]}], looks = {"Prism": {"photo": "prism", "clock": "thin", "place": "left", "font": "own", "shape": "soft", "tint": "own", "light": "prism", "names": "on"}, "Paper": {"photo": "paper", "clock": "thin", "place": "left", "font": "serif", "shape": "round", "tint": "photo", "light": "prism", "names": "on"}, "Ink": {"photo": "edge", "clock": "wide", "place": "left", "font": "own", "shape": "soft", "tint": "dark", "light": "prism", "names": "on"}, "Glass": {"photo": "glass", "clock": "thin", "place": "left", "font": "own", "shape": "soft", "tint": "own", "light": "prism", "names": "on"}, "Dusk": {"photo": "sunset", "clock": "thin", "place": "center", "font": "serif", "shape": "soft", "tint": "photo", "light": "prism", "names": "on"}, "Night": {"photo": "night", "clock": "tall", "place": "left", "font": "own", "shape": "round", "tint": "own", "light": "prism", "names": "on"}, "Garden": {"photo": "garden", "clock": "bold", "place": "left", "font": "round", "shape": "flower", "tint": "own", "light": "candy", "names": "on"}, "Aurora": {"photo": "aurora", "clock": "stack", "place": "left", "font": "airy", "shape": "square", "tint": "own", "light": "aurora", "names": "on"}};
  const root = document.documentElement, $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const base = new URL('.', document.currentScript.src).href;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const set = (e, k, v) => e.style.setProperty(k, v);

  // Puts a picture over the old one and takes the old one away when it can't be seen anymore.
  function photo(box, name, src, fill) {
    const old = $$('img', box), have = old.find(i => i.dataset.p === name);
    old.forEach(i => i.classList.toggle('on', i === have));
    if (have || name === 'none') return;
    const img = new Image();
    fill?.(img);
    img.alt = '';
    img.dataset.p = name;
    img.src = src;
    box.append(img);
    img.decode().catch(() => {}).then(() => requestAnimationFrame(() => { if (![...box.children].some(i => i !== img && i.classList.contains('on'))) img.classList.add('on'); }));
  }

  // One song, shown on every drawing inside `part`.
  function player(part, { home, onPlay }) {
    let song = 0, t = 42, playing = false, timer = 0, loaded = 0;
    const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    const put = (k, v) => { for (const e of $$(`[data-b="${k}"]`, part)) if (e.textContent !== v) e.textContent = v; };
    const covers = $$('[data-cover]', part), LINE = 4.4;
    function show() {
      const s = songs[song], n = Math.floor(t / LINE) % s.lines.length;
      set(part, '--t', `${(t / s.len * 100).toFixed(2)}%`);
      put('now', clock(t));
      put('left', `-${clock(s.len - t)}`);
      put('line', s.lines[n]);
    }
    function choose(n) {
      song = (n + songs.length) % songs.length;
      t = 0;
      const s = songs[song];
      for (const k of ['title', 'artist', 'album']) put(k, s[k]);
      songs.forEach((_, i) => root.classList.toggle(`s${i}`, i === song));
      $$('[data-song]', part).forEach((b, i) => b.setAttribute('aria-pressed', i === song));
      $('[data-do=like]', part)?.setAttribute('aria-pressed', false);
      for (const h of [home].flat()) if (h.dataset.tune) h.dataset.tune = song;
      const mine = ++loaded;
      for (const c of covers) {
        const img = new Image();
        img.alt = '';
        img.className = 'new';
        img.src = `${base}img/${s.id}${c.dataset.cover}.webp`;
        img.decode().catch(() => {}).then(() => {
          if (mine !== loaded) return;
          c.append(img);
          setTimeout(() => { while (c.lastElementChild === img && c.children.length > 1) c.firstElementChild.remove(); }, 950);
        });
      }
      show();
    }
    function play(on) {
      if (on === playing) return;
      playing = on;
      part.classList.toggle('paused', !on);
      clearInterval(timer);
      if (on) timer = setInterval(() => { if (document.hidden) return; t += .25; if (t >= songs[song].len) choose(song + 1); else show(); }, 250);
      onPlay(on, song);
    }
    part.classList.add('paused');
    part.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.song) { choose(+b.dataset.song); play(true); }
      else if (b.dataset.do === 'toggle') play(!playing);
      else if (b.dataset.do === 'next') choose(song + 1);
      else if (b.dataset.do === 'prev') choose(t > 3 ? song : song - 1);
      else if (b.dataset.do === 'like') b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    });
    root.classList.add('s0');
    show();
    return { play, get playing() { return playing; }, get song() { return song; } };
  }

  // The front page: press play and the cover crosses from one phone to the other.
  const doors = $('.doors');
  if (doors) {
    const home = $('.d-home', doors), from = $('.d-music .art', doors), to = $('.d-home .hs', doors), names = $$('[data-do=toggle]', doors);
    let going = 0;
    player(doors, {
      home,
      onPlay(on, song) {
        const mine = ++going, arrive = () => { if (mine === going) home.dataset.tune = song; };
        for (const b of names) b.setAttribute('aria-label', on ? 'Pause the song on both phones' : 'Play a song on both phones');
        if (!on) { delete home.dataset.tune; return; }
        if (calm.matches || !from.animate) { arrive(); return; }
        if (innerWidth <= 760 && to.getBoundingClientRect().top > innerHeight * .4) to.scrollIntoView({ block: 'center' });
        const d = doors.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), fly = document.createElement('div');
        fly.className = 'flyer';
        fly.setAttribute('aria-hidden', 'true');
        fly.append($('img:last-child', from).cloneNode());
        for (const [k, v] of Object.entries({ left: a.left - d.left, top: a.top - d.top, width: a.width, height: a.height })) fly.style[k] = `${v}px`;
        doors.append(fly);
        const x = b.left - a.left, y = b.top - a.top, s = b.width / a.width;
        fly.style.transformOrigin = '0 0';
        const lift = Math.min(0, y) - (Math.abs(x) > 60 ? 70 : 0);
        fly.animate([
          { transform: 'none', borderRadius: '1rem', opacity: 1 },
          { transform: `translate(${x * .5}px, ${lift || y * .5}px) scale(${1 + (s - 1) * .5}) rotate(${x > 60 ? 4 : 0}deg)`, borderRadius: '1.4rem', opacity: 1, offset: .5 },
          { transform: `translate(${x}px, ${y}px) scale(${s})`, borderRadius: '2rem', opacity: 1, offset: .86 },
          { transform: `translate(${x}px, ${y}px) scale(${s})`, borderRadius: '2rem', opacity: 0 },
        ], { duration: 1250, easing: 'cubic-bezier(.45, .05, .2, 1)' }).onfinish = () => fly.remove();
        setTimeout(arrive, 850);
      },
    });
  }

  const today = $('#today');
  if (!today) return;

  // The day: one line from midnight to midnight.
  const slider = $('#day'), hero = $('.main', today), sky = $('.sky', today), icons = $('#icons').content;
  const events = [[690, 'Dentist', 'Mill Street'], [780, 'Lunch with Sam', 'Corner Bakery'], [960, 'Gym', 'River Street']];
  const day = ['Mail', 'Photos', 'Calendar', 'Maps', 'Fun', 'Prism Music', 'Weather', 'Settings'];
  const moments = [
    { from: 360, id: 'prism', apps: day },
    { from: 795, id: 'glass', apps: ['Mail', 'Calendar', 'Files', 'Notes', 'Contacts', 'Bank', 'Clock', 'Calculator'] },
    { from: 1140, id: 'sunset', apps: ['Prism Music', 'Photos', 'Cinema', 'Books', 'Recipes', 'Games', 'Tickets', 'Paint'] },
    { from: 1350, id: 'night', apps: ['Clock', 'Books', 'Prism Music', 'Settings'] },
  ];
  const ANA = [1040, 1076];
  let moment = moments[0];
  const say = m => { const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')}`; };
  const wait = m => {
    const h = Math.floor(m / 60), r = m % 60, parts = [];
    if (h) parts.push(`${h} hour${h > 1 ? 's' : ''}`);
    if (r) parts.push(`${r} minute${r > 1 ? 's' : ''}`);
    return parts.length ? `in ${parts.join(' ')}` : 'now';
  };
  const part = m => moments.findLast(x => m >= x.from) || moments[3];
  function cells(list) {
    return list.map(n => {
      const c = icons.querySelector(`[data-n="${n}"]`).cloneNode(true);
      c.classList.toggle('new', n === 'Mail');
      return c;
    });
  }
  function time(m) {
    const put = (k, v) => { for (const e of $$(`[data-h=${k}]`, hero)) if (e.textContent !== v) e.textContent = v; };
    // As in the app: an event takes over Home from 15 minutes before until 10 minutes after its start
    const near = events.find(e => m >= e[0] - 15 && m <= e[0] + 10), next = near || events.find(e => e[0] >= m), ana = m >= ANA[0] && m < ANA[1];
    const state = ana ? 'ana' : near ? 'event' : 'day';
    put('clock', say(m));
    put('hh', String(Math.floor(m / 60) % 12 || 12).padStart(2, '0'));
    put('mm', String(m % 60).padStart(2, '0'));
    put('event', near ? near[1] : next ? `${next[1]}, ${say(next[0])}` : 'Nothing more today');
    put('in', next ? `${m > next[0] ? `started ${m - next[0]} minute${m - next[0] > 1 ? 's' : ''} ago` : wait(next[0] - m)}, ${next[2]}` : 'Next alarm, 6:45');
    if (today.dataset.now !== state) today.dataset.now = hero.dataset.now = state;
    set(today, '--d', `${(m / 1440 * 100).toFixed(2)}%`);
    slider.setAttribute('aria-valuetext', `${say(m)} ${m < 720 ? 'AM' : 'PM'}. ${ana ? 'Ana writes: Dinner at 7 tonight?' : next ? `Next: ${next[1]}, ${say(next[0])}` : 'Nothing more today'}`);
    set(hero, '--d', `${(m / 1440 * 100).toFixed(2)}%`);
    const at = ana ? 2 : near && near[0] === 780 ? 1 : m < 360 || m >= 1350 ? 3 : m < 765 ? 0 : -1;
    $$('.moments button').forEach((b, i) => b.setAttribute('aria-pressed', i === at));
    const now = part(m);
    if (now === moment) return;
    moment = now;
    today.dataset.photo = $('.song-p', today).dataset.photo = now.id;
    photo($('.pics', hero), now.id, `${base}img/p-${now.id}.webp`);
    photo($('.pics', $('.song-p', today)), now.id, `${base}img/p-${now.id}.webp`);
    photo(sky, now.id, `${base}img/w-${now.id}-${innerWidth * devicePixelRatio > 1000 ? 1800 : 900}.webp`);
    const grid = $('.hgrid', hero), fresh = cells(now.apps);
    grid.replaceChildren(...fresh);
    if (!calm.matches) fresh.forEach((c, i) => c.animate([{ opacity: 0, transform: 'scale(.82)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: i * 28, easing: 'ease-out', fill: 'backwards' }));
  }
  let gliding = 0;
  slider.addEventListener('input', () => { gliding++; time(+slider.value); });
  function glide(to, ms = 1100) {
    const mine = ++gliding, from = +slider.value, start = performance.now();
    if (calm.matches) { slider.value = to; time(to); return; }
    (function step(now) {
      if (mine !== gliding) return;
      const k = Math.min(1, Math.max(0, (now - start) / ms)), e = 1 - (1 - k) ** 3;
      slider.value = Math.round(from + (to - from) * e);
      time(+slider.value);
      if (k < 1) requestAnimationFrame(step);
    })(start);
  }
  $$('.moments button').forEach(b => b.addEventListener('click', () => glide(+b.dataset.at)));
  time(+slider.value);

  // The song: only the part about music changes, and the page around it takes the song's color.
  // The bar at the top is light or dark, like the part of the page under it.
  const top = $('.top'), under = new Map();
  let barWatch;
  const tone = () => {
    const e = [$('#yours'), $('#music'), today].find(x => under.get(x)), photo = e && (e.dataset.photo || today.dataset.photo), song = e?.dataset.tune, who = e && e !== $('#yours') && !song && today.dataset.now === 'ana' ? 'ana' : '';
    for (const [k, v] of [['photo', photo], ['tune', song], ['now', who]]) if (v) top.dataset[k] = v; else delete top.dataset[k];
  };
  const watchBar = () => {
    barWatch?.disconnect();
    const mid = Math.round(top.offsetHeight / 2);
    barWatch = new IntersectionObserver(es => { for (const e of es) under.set(e.target, e.isIntersecting); tone(); }, { rootMargin: `-${mid}px 0px -${Math.max(0, innerHeight - mid - 1)}px` });
    for (const e of [today, $('#music'), $('#yours')]) barWatch.observe(e);
  };
  watchBar();
  addEventListener('resize', watchBar);
  new MutationObserver(tone).observe($('main'), { subtree: true, attributeFilter: ['data-photo', 'data-tune', 'data-now'] });

  const go = $('#tune-go'), music = $('#music'), its = $('.song-p', music);
  const tune = player(music, {
    home: [music, its],
    onPlay(on, song) {
      for (const e of [music, its]) if (on) e.dataset.tune = song; else delete e.dataset.tune;
      go.setAttribute('aria-pressed', on);
      $('span', go).textContent = on ? 'Stop the music' : 'Play a song';
      $('use', go).setAttribute('href', on ? '#i-pause' : '#i-play');
    },
  });
  go.addEventListener('click', () => tune.play(!tune.playing));

  // Looks: every choice is one word on the part of the page that shows it.
  const yours = $('#yours'), me = $('.me', yours);
  const pick = (k, v) => {
    yours.dataset[k] = v;
    if (k === 'photo') photo($('.pics', me), v, `${base}img/p-${v}.webp`);
    const r = $(`input[name="${k}"][value="${v}"]`, yours);
    if (r) r.checked = true;
  };
  yours.addEventListener('change', e => {
    const { name, value } = e.target;
    if (name === 'look') for (const [k, v] of Object.entries(looks[value])) pick(k, v);
    else pick(name, value);
  });
  $('#surprise').addEventListener('click', () => {
    const any = a => a[Math.floor(Math.random() * a.length)];
    const others = Object.keys(looks).filter(l => l !== $('input[name=look]:checked', yours).value), look = any(others);
    $(`input[name=look][value="${look}"]`, yours).checked = true;
    pick('photo', any($$('input[name=photo]', yours)).value);
    pick('names', any(['on', 'on', 'on', 'off']));
    pick('place', any(['left', 'left', 'center']));
    for (const k of ['clock', 'shape', 'tint', 'light', 'font']) pick(k, any($$(`input[name="${k}"]`, yours)).value);
  });

  // All apps: by name or by color, and a search that really finds.
  const all = $('#all'), list = $$('.cell', all), seek = $('#seek'), found = $('#found'), pad = $('.pad');
  $$('[data-sort]').forEach(b => b.addEventListener('click', () => {
    if (b.getAttribute('aria-pressed') === 'true') return;
    $$('[data-sort]').forEach(o => o.setAttribute('aria-pressed', o === b));
    const was = new Map(list.map(c => [c, c.getBoundingClientRect()]));
    const by = b.dataset.sort === 'color' ? (x, y) => x.dataset.c - y.dataset.c : b.dataset.sort === 'use' ? (x, y) => x.dataset.u - y.dataset.u : (x, y) => x.dataset.n.localeCompare(y.dataset.n);
    all.append(...[...list].sort(by));
    if (calm.matches) return;
    [...all.children].forEach((c, i) => {
      const a = was.get(c), z = c.getBoundingClientRect();
      if (a.width) c.animate([{ transform: `translate(${a.left - z.left}px, ${a.top - z.top}px)` }, { transform: 'none' }], { duration: 650, delay: i * 9, easing: 'cubic-bezier(.3, 0, .1, 1)', fill: 'backwards' });
    });
  }));

  const people = ['Ana', 'Maya', 'Sam'], settings = [['Wi-Fi', 'wifi internet wlan'], ['Bluetooth', 'bluetooth headphones'], ['Battery', 'battery power'], ['Display', 'display brightness screen'], ['Sound', 'sound volume ring'], ['Do Not Disturb', 'do not disturb quiet silent']];
  function sum(text) {
    let q = text.toLowerCase().replace(/[×x]/g, '*').replace(/÷/g, '/').replace(/(\d+(?:\.\d+)?)\s*% of\s*/g, '($1/100)*').replace(/\s/g, '');
    if (!/^[\d.+\-*/()]+$/.test(q) || !/\d[+\-*/)]+\(*\d/.test(q)) return null;
    let i = 0;
    const atom = () => {
      if (q[i] === '-') { i++; return -atom(); }
      if (q[i] === '(') { i++; const v = add(); if (q[i++] !== ')') throw 0; return v; }
      const m = /^\d*\.?\d+/.exec(q.slice(i));
      if (!m) throw 0;
      i += m[0].length;
      return +m[0];
    };
    const mul = () => { let v = atom(); while ('*/'.includes(q[i]) && i < q.length) v = q[i++] === '*' ? v * atom() : v / atom(); return v; };
    const add = () => { let v = mul(); while ('+-'.includes(q[i]) && i < q.length) v = q[i++] === '+' ? v + mul() : v - mul(); return v; };
    try { const v = add(); return i === q.length && Number.isFinite(v) ? v.toLocaleString('en-US', { maximumFractionDigits: 4 }) : null; } catch { return null; }
  }
  const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
  function marked(name, q) {
    const at = name.toLowerCase().indexOf(q), b = el('b', '');
    if (at < 0 || !q) b.append(name);
    else b.append(name.slice(0, at), el('mark', '', name.slice(at, at + q.length)), name.slice(at + q.length));
    return b;
  }
  const glyph = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); s.setAttribute('class', 'gl'); s.setAttribute('viewBox', '0 0 256 256'); u.setAttribute('href', `#a-${n}`); s.append(u); return s; };
  const starts = (name, q) => name.toLowerCase().split(/[\s-]/).some((_, i, w) => w.slice(i).join(' ').startsWith(q)) || name.toLowerCase().startsWith(q);
  function search() {
    const q = seek.value.trim().toLowerCase(), rows = [], row = (pic, name, note) => rows.push(el('div', 'note', pic, el('span', '', marked(name, q), el('span', '', note))));
    if (q && !pad.style.minHeight) pad.style.minHeight = `${pad.offsetHeight}px`;
    list.forEach(c => c.classList.toggle('off', !!q));
    if (!q) { found.replaceChildren(); pad.style.minHeight = ''; return; }
    const total = sum(q);
    if (total !== null) row(icons.querySelector('.ic-calculator').cloneNode(true), total, seek.value.trim());
    const min = /^(\d{1,3}) ?min/.exec(q);
    if (min && +min[1]) row(icons.querySelector('.ic-clock').cloneNode(true), `Timer, ${+min[1]} minutes`, 'Starts in your clock app');
    for (const c of list) if (starts(c.dataset.n, q) || (q.length > 1 && c.dataset.n.split(' ').map(w => w[0]).join('').toLowerCase() === q)) row(c.firstElementChild.cloneNode(true), c.dataset.n, 'App');
    for (const n of people) if (starts(n, q)) row(el('span', 'face', n[0]), n, 'Message or call');
    for (const [n, words] of settings) if (words.split(' ').some(w => w.startsWith(q)) || starts(n, q)) row(el('span', 'face', glyph('gear-six')), n, 'Phone settings');
    for (const s of songs) if (starts(s.title, q) || starts(s.artist, q)) {
      const img = new Image(160, 160);
      img.alt = '';
      img.src = `${base}img/${s.id}-s.webp`;
      row(el('span', 'cov', img), s.title, `${s.artist}, in Prism Music`);
    }
    if (!rows.length) row(el('span', 'face', glyph('magnifying-glass')), `Search the web for “${seek.value.trim()}”`, 'Opens your browser');
    found.replaceChildren(...rows.slice(0, 5));
  }
  seek.addEventListener('input', search);
  $$('[data-try]').forEach(b => b.addEventListener('click', () => { seek.value = b.dataset.try; search(); pad.scrollIntoView({ block: 'nearest' }); }));
})();
