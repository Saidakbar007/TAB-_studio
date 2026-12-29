/* История зуба: кадры фотореалистичного рендера, которыми управляет прокрутка.
   Координаты сцены: центр экрана 0:0, высота экрана около 6 единиц. Кадры лежат в img/r0, ra, rb, rs. */
(() => {
  const cv = document.getElementById('gl'), g = cv.getContext('2d'), root = document.documentElement;
  if (!g) return;
  const calm = () => root.classList.contains('calm');
  const UNIT = 5.984;
  /* кадр: центр x, центр y, ширина, высота в единицах сцены */
  const BOX = { a: [0, -.68, 3.9, 5.5], b: [1.15, -.68, 5.3, 5.5], c: [0, -1.1, 4.9, 5.8] };
  const NA = 120, NB = 73, NS = 24, REST = -10;
  const two = n => String(n).padStart(3, '0');

  /* Загрузка: сначала то, что на экране, потом остальное */
  const pics = new Map();
  const get = n => {
    if (!pics.has(n)) { const i = new Image(); i.decoding = 'async'; i.onload = () => { i.ok = 1; next(1); }; i.onerror = () => next(1); pics.set(n, i); Pack.into(i, n); }
    return pics.get(n);
  };
  let busy = 0;
  const seq = (p, n, s) => Array.from({ length: Math.ceil(n / s) }, (_, i) => p + two(i * s));
  /* сначала редкая сетка кадров всей истории, затем остальные, начиная с той сцены, где сейчас читатель */
  const coarse = ['a110', ...seq('a', NA, 4), 'b000', 'b_hi', ...seq('b', NB, 6), 'c_jaw', 'c_post', 'c_crown', 'c_mid', 'c_final', ...seq('s', NS, 2), 'b_empty', 'b_fill'];
  const fine = [seq('a', NA, 1), seq('b', NB, 1), seq('s', NS, 1), []];
  { const c = [...new Set(coarse)], rest = l => l.filter(n => !c.includes(n));
    Pack.add('img/r0.webp', c); ['ra', 'rb', 'rs'].forEach((f, i) => Pack.add(`img/${f}.webp`, rest(fine[i]))); }
  const order = () => coarse.length ? coarse : [fine[Math.round(st.s)], ...fine].find(l => l.length);
  function next(done) { if (done) busy = Math.max(0, busy - 1); while (busy < 8) { const l = order(); if (!l) return; const n = l.shift(); if (!pics.has(n)) { busy++; get(n); } } }
  /* заранее распакованные кадры, чтобы прокрутка не ждала картинку */
  const maps = new Map();
  function soft(q) {
    if (!q?.ok || !self.createImageBitmap) return q;
    const m = maps.get(q);
    if (m) { maps.delete(q); maps.set(q, m); return m.b || q; }
    const e = {}; maps.set(q, e); createImageBitmap(q).then(b => { if (maps.get(q) === e) e.b = b; else b.close(); }, () => {});
    if (maps.size > 40) { const [k, v] = maps.entries().next().value; maps.delete(k); v.b?.close(); }
    return q;
  }
  /* ближайший уже загруженный кадр */
  function near(p, i, n, loop) {
    for (let d = 0; d <= (loop ? n / 2 : n); d++) for (const j of [i + d, i - d]) {
      const k = loop ? (j % n + n) % n : j; if (k < 0 || k >= n) continue;
      const q = pics.get(p + two(k)); if (q?.ok) return q;
    }
  }
  const one = n => { const q = pics.get(n); return q?.ok ? soft(q) : null; };

  const secs = [...document.querySelectorAll('[data-stage]')], stage = document.getElementById('story');
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const bgs = secs.map(s => hex(s.dataset.bg)), G = [[214, 52, 92], [226, 48, 84], [82, 112, 170], [255, 255, 255]];
  const C = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), S = (x, a, b) => { const t = C((x - a) / (b - a)); return t * t * (3 - 2 * t); }, L = (a, b, t) => a + (b - a) * t;
  const mix = (a, b, f) => a.map((c, i) => Math.round(L(c, b[i], f)));
  const st = window.TOOTH = { fill: 0, shade: 1, s: 0, u: secs.map(() => 0) };
  const now = { s: 0, u: secs.map(() => 0) };
  let W, H, ppu, wide, live = true, px = 0, py = 0, mx = 0, my = 0, down = null, turn = REST, vel = 0, fill = 0, shade = 1, clock = 0, born = -1, rest = 1, rise = '';
  const lines = secs.map(e => [...e.querySelectorAll('.l>*,.rr>*,.pin>:not(.l):not(.rr)')]);
  const words = [...document.querySelectorAll('#words span')], glow = document.getElementById('glow'), tags = [...document.querySelectorAll('.tag')];

  function size() {
    W = innerWidth; H = innerHeight; wide = W > 860; ppu = H / UNIT;
    const d = Math.min(devicePixelRatio || 1, 2); cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); g.imageSmoothingQuality = 'high';
  }
  function read() {
    let s = 0;
    secs.forEach((e, i) => {
      const r = e.getBoundingClientRect();
      if (i && r.top < H) s = i - 1 + C(1 - r.top / H);
      st.u[i] = C(-r.top / Math.max(1, r.height - H));
      /* строки сцены входят и уходят по очереди */
      const p = i ? 1 - r.top / H : 2, q = i === secs.length - 1 ? 0 : 1 - r.bottom / H;
      lines[i].forEach((l, j) => {
        const a = S(p, .56 + j * .06, .84 + j * .06), b = wide ? S(q, .02 + j * .035, .3 + j * .035) : S(q, 0, .16), o = a * (1 - b);
        l.style.opacity = o.toFixed(3); l.style.visibility = o < .01 ? 'hidden' : '';
        l.style.transform = calm() || o === 1 ? '' : `translateY(${((1 - a) * 64 - b * 56).toFixed(1)}px)`;
      });
    });
    st.s = s;
    const low = stage.getBoundingClientRect().bottom; live = low > 0; cv.style.visibility = live ? '' : 'hidden';
    /* в конце истории сцена уезжает вместе с текстом, а не остаётся под ним */
    const up = low < H ? `0 ${(low - H).toFixed(1)}px` : ''; if (up !== rise) { rise = up; for (const e of [cv, glow, words[0].parentElement]) e.style.translate = up; }
    const i = Math.floor(s), f = S(s - i, .3, .7);
    stage.style.backgroundColor = `rgb(${mix(bgs[i], bgs[Math.min(i + 1, bgs.length - 1)], f)})`;
    root.dataset.tone = secs[Math.round(s)].dataset.tone;
  }

  /* рисуем кадр: положение группы (x, y), масштаб k, сдвиг детали dy внутри группы */
  const at = (x, y) => [W / 2 + x * ppu, H / 2 - y * ppu];
  function put(q, box, x, y, k, dy = 0, alpha = 1) {
    if (!q || alpha <= .004) return;
    /* верх кадра на месте, высота по самой картинке: часть кадров раскрытия длиннее */
    const bh = box[2] * (q.naturalHeight || q.height) / (q.naturalWidth || q.width), [cx, cy] = at(x + box[0] * k, y + (box[1] + box[3] / 2 - bh / 2 + dy) * k), w = box[2] * k * ppu, h = bh * k * ppu;
    if (cy + h / 2 < 0 || cy - h / 2 > H) return;
    g.globalAlpha = alpha; g.drawImage(q, cx - w / 2, cy - h / 2, w, h); g.globalAlpha = 1;
  }
  /* оттенок эмали */
  const tmp = document.createElement('canvas'), tg = tmp.getContext('2d');
  const tones = [[240, 212, 158], [246, 227, 186], [252, 242, 222], [255, 255, 255], [255, 255, 255]];
  function tint(q, sh) {
    if (!q || Math.abs(sh - 3) < .02) return q;
    if (tmp.width !== (q.naturalWidth || q.width)) { tmp.width = q.naturalWidth || q.width; tmp.height = q.naturalHeight || q.height; }
    const i = Math.min(3, Math.floor(sh)); tg.globalCompositeOperation = 'copy'; tg.drawImage(q, 0, 0);
    if (sh < 3) { tg.globalCompositeOperation = 'multiply'; tg.fillStyle = `rgb(${mix(tones[i], tones[i + 1], sh - i)})`; tg.fillRect(0, 0, tmp.width, tmp.height); }
    else { tg.globalCompositeOperation = 'soft-light'; const w = tg.createLinearGradient(0, 0, 0, tmp.height); w.addColorStop(.35, `rgba(240,246,255,${(sh - 3) * .8})`); w.addColorStop(.75, `rgba(240,246,255,${(sh - 3) * .25})`); tg.fillStyle = w; tg.fillRect(0, 0, tmp.width, tmp.height); }
    tg.globalCompositeOperation = 'destination-in'; tg.drawImage(q, 0, 0); return tmp;
  }
  /* кадр последовательности: в движении соседние кадры плавно смешиваются, в покое один чёткий */
  function reel(p, i, n, loop, box, x, y, k, alpha = 1, sh = 3) {
    const a = Math.floor(i), f = i - a, w = j => pics.get(p + two(loop ? (j % n + n) % n : j)), A = w(a), B = w(a + 1);
    for (const d of [2, -1]) soft(w(a + d));
    if (rest || f < .06 || f > .94 || !A?.ok || !B?.ok) return put(tint(soft(near(p, Math.round(i), n, loop)), sh), box, x, y, k, 0, alpha);
    put(tint(soft(A), sh), box, x, y, k, 0, alpha); put(tint(soft(B), sh), box, x, y, k, 0, alpha * f);
  }
  /* световая пыль в воздухе */
  const dust = Array.from({ length: 42 }, (_, i) => { const f = k => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return x - Math.floor(x); }; return { x: f(1), y: f(2), r: 1.2 + f(3) ** 5 * 26, v: .3 + f(4), a: .12 + f(5) * .4 }; });
  const dot = document.createElement('canvas'); dot.width = dot.height = 64;
  { const d = dot.getContext('2d'), r = d.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,225,230,1)'); r.addColorStop(.35, 'rgba(255,205,214,.55)'); r.addColorStop(1, 'rgba(255,190,205,0)'); d.fillStyle = r; d.fillRect(0, 0, 64, 64); }
  function air(front, t, on) {
    if (on < .01) return;
    dust.forEach((d, i) => {
      if ((d.r > 9) !== front) return;
      const y = 1 - ((d.y + t * .012 * d.v + now.s * .25 * (front ? 1.6 : 1)) % 1), x = d.x + Math.sin(t * .2 * d.v + i) * .015 - px * (front ? .02 : .008), r = d.r * (wide ? 1 : .7);
      g.globalAlpha = on * d.a * (front ? .35 : 1) * S(y, 0, .15) * (1 - S(y, .85, 1)) * (.7 + .3 * Math.sin(t * d.v + i)); g.drawImage(dot, x * W - r, y * H - r, r * 2, r * 2);
    });
    g.globalAlpha = 1;
  }

  function draw(t) {
    const s = now.s, u = now.u, wW = W / ppu;
    const k0 = wide ? C(wW / 9.4, .62, 1.04) : C(wW / 4.4, .36, .5);
    const open = S(s, .53, .98) * (1 - S(s, 1.04, 1.46)), imp = S(s, 1.4, 1.97) * (1 - S(s, 2.12, 2.7)), end = S(s, 2.3, 2.9), go1 = S(s, .1, .8), hero = 1 - go1;
    const close = wide ? S(u[1], .1, .5) * open : 0, up = born < 0 ? 0 : 1 - (1 - C(born / 1.5)) ** 4, still = calm();
    let x = wide ? wW * L(0, L(L(.2, .13, open), .22, Math.max(imp, end)), go1) : 0, y = wide ? .28 + .25 * imp + .35 * hero : UNIT * .2 + .72 * k0 - .1 * imp;
    if (!wide) x -= open * .2;
    x += close * wW * .055; y -= close * .42;
    const k = k0 * (1 + close * .24) * (1 - open * (wide ? .1 : .17)) * (1 - imp * .14) * (1 + hero * (wide ? .04 : -.07)) * (still ? 1 : .72 + .28 * up);
    const fx = x + px * .05, fy = y - py * .04 - (still ? 0 : (1 - up) * (wide ? 2.2 : 1)), bob = still ? 0 : Math.sin(t * .8) * .035 * (1 - imp), base = Math.round(turn / NA) * NA;
    g.clearRect(0, 0, W, H);
    const wet = (1 - S(s, .1, .6) + S(s, .7, 1) * (1 - S(s, 1.9, 2.4)) * .5) * up;
    air(false, t, wet);
    /* целый зуб перед раскрытием */
    if (s < .5) reel('a', L(base, turn, 1 - S(s, .06, .44)), NA, true, BOX.a, fx, fy + bob, k, S(up, 0, .35));
    /* разрез: раскрывается, а перед имплантацией складывается обратно */
    if (s >= .46 && s < 1.5) {
      const off = fy + bob, hi = S(open, .985, 1), big = one('b_hi');
      if (hi < 1 || !big) reel('b', open * (NB - 1), NB, false, BOX.b, fx, off, k, S(s, .46, .5));
      put(big, BOX.b, fx, off, k, 0, hi);
      /* лечение: полость чистят, заполняют и светят лампой */
      const e = one('b_empty'), w1 = S(fill, .04, .34), w2 = S(fill, .66, .84), dir = st.fill;
      if (w1 && w2 < 1) put(e, BOX.b, fx, off, k, 0, w1 * hi);
      if (fill) put(one('b_fill'), BOX.b, fx, off, k, 0, (e ? w2 : S(fill, .3, .8)) * hi);
      const [cx, cy] = at(fx + .02 * k, off + .75 * k), spray = S(fill, .02, .12) * (1 - S(fill, .3, .42)) * hi * dir, lamp = S(fill, .5, .6) * (1 - S(fill, .84, .98)) * hi * dir;
      if (spray > .01) {
        g.globalCompositeOperation = 'lighter';
        for (let n = 0; n < 26; n++) { const q = (t * 1.5 + n * .618) % 1, a = n * 2.4, d = (.15 + q * .95) * k * ppu, z = (5 + n % 5 * 3) * (1 - q * .5); g.globalAlpha = spray * (1 - q) * .75; g.drawImage(dot, cx + Math.cos(a) * d - z, cy - Math.abs(Math.sin(a)) * d * 1.1 + q * q * .5 * k * ppu - z, z * 2, z * 2); }
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      }
      if (lamp > .01) {
        const r = 2.1 * k * ppu, q = g.createRadialGradient(cx, cy, 0, cx, cy, r); q.addColorStop(0, `rgba(120,170,255,${lamp * .95})`); q.addColorStop(.25, `rgba(60,110,255,${lamp * .5})`); q.addColorStop(1, 'rgba(40,80,255,0)');
        g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.fillRect(cx - r, cy - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over';
      }
    }
    /* больной зуб поднимается, и под ним открывается челюсть */
    const lift = S(s, 1.46, 1.92);
    if (s >= 1.46 && s < 1.95) reel('a', lift * 14, NA, true, BOX.a, fx, fy + bob + lift * 3.4 * k, k, S(s, 1.46, 1.5) * (1 - S(s, 1.72, 1.92)));
    /* имплантат */
    if (s > 1.4 && s < 2.6) {
      const a = u[2], d1 = S(a, .02, .42), d2 = S(a, .4, .62), d3 = S(a, .6, .86), B = BOX.c;
      const oy = fy + ((S(s, 1.4, 1.95) - 1) * 5 + .55) * k, dn = -S(s, 2.12, 2.52) * 3.6, al = 1 - S(s, 2.25, 2.52);
      const mid = S(d1, .985, 1), fin = S(d3, .985, 1) * (1 - S(s, 2.04, 2.12));
      if (fin < 1) {
        put(one('c_jaw'), B, fx, oy, k, dn, al); put(one('c_mid'), B, fx, oy, k, dn, mid * al);
        if (mid < 1) put(soft(near('s', Math.round((1 - d1) * 2.25 * NS), NS, true)), B, fx, oy, k, L(1.9, 0, d1), S(d1, 0, .06) * (1 - mid) + mid * (1 - mid));
        if (d2 > 0) put(one('c_post'), B, fx, oy, k, L(4.8, 0, d2) + dn, al);
        /* коронка остаётся на месте и дорастает до целого зуба */
        const grow = S(s, 2.3, 2.5);
        if (grow) reel('a', L(base + 6, turn, S(s, 2.44, 2.92)), NA, true, BOX.a, fx, oy, k, grow);
        if (d3 > 0) put(one('c_crown'), B, fx, oy, k, L(4.8, 0, d3), 1 - S(s, 2.4, 2.54));
      }
      put(one('c_final'), B, fx, oy, k, 0, fin);
    }
    if (s >= 2.6) reel('a', L(base + 6, turn, S(s, 2.44, 2.92)), NA, true, BOX.a, fx, fy + bob + .55 * k * (1 - S(s, 2.6, 2.95)), k, 1, L(3, shade, S(s, 2.6, 2.9)));
    air(true, t, wet);
    /* гигантские слова, свет и подписи */
    words.forEach((w, i) => { const d = s - i, o = 1 - S(Math.abs(d), .15, .6); w.style.opacity = o * (i ? (i === 3 ? .5 : .055) : 1); w.style.transform = `translate(calc(-50% + ${(-px * 14).toFixed(1)}px),calc(-50% + ${(-d * 38).toFixed(1)}vh)) scale(${(1 + d * .12).toFixed(3)})`; });
    glow.style.transform = `translateX(${(x / wW * 100).toFixed(2)}vw)`;
    { const i = Math.min(2, Math.floor(s)); glow.style.setProperty('--g', mix(G[i], G[i + 1], S(s - i, .3, .7)).join()); }
    tags.forEach(e => {
      const cut = e.dataset.g === 'cut', on = cut ? open > .97 && fill < .03 : imp > .9 && s < 2.06 && u[2] > .88; e.classList.toggle('on', on); if (!on) return;
      const [a, b] = e.dataset.p.split(',').map(Number), p = at(fx + a * k, (cut ? fy : fy + .55 * k) + b * k); e.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;
    });
  }

  /* сам зуб поворачивается рывком с мягкой остановкой: вступление, затем раз в несколько секунд */
  let auto = null; const spinTo = (d, sec) => { auto = { from: turn, d, sec, t: 0 }; };
  let last = 0, idle = 0, was = '', spun = false;
  function frame(ms) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms;
    if (!live || document.hidden || window.STILL) return;
    clock += dt; const e = 1 - Math.exp(-dt * 8), quiet = calm();
    /* вступление: зуб поднимается из темноты и делает оборот, когда кадры уже на месте */
    if (pics.get('a110')?.ok) {
      if (born < 0) { born = 0; root.classList.add('gl'); }
      born += dt;
      if (!spun && (seq('a', NA, 4).every(n => pics.get(n)?.ok) || born > 5)) { spun = true; if (!quiet && st.s < .3) spinTo(NA, 3.4); }
    }
    now.s += (st.s - now.s) * e; now.u.forEach((_, i) => now.u[i] += (st.u[i] - now.u[i]) * e);
    if (Math.abs(st.s - now.s) < .0004) now.s = st.s;
    fill = st.fill ? Math.min(1, fill + dt / 3.4) : Math.max(0, fill - dt / .7); shade += (st.shade - shade) * (1 - Math.exp(-dt * 7));
    if (!quiet) { px += (mx - px) * (1 - Math.exp(-dt * 5)); py += (my - py) * (1 - Math.exp(-dt * 5)); }
    if (down !== null) auto = null;
    else if (auto) { auto.t += dt / auto.sec; const q = C(auto.t); turn = auto.from + auto.d * (q < .5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2); if (q >= 1) { auto = null; turn = Math.round(turn); } idle = 0; }
    else { turn += vel; vel *= Math.exp(-dt * 4); if (Math.abs(vel) < .02) { vel = 0; turn += (Math.round(turn) - turn) * e; } idle += dt; if (!quiet && spun && idle > 4 && !vel) spinTo(NA / 4, 2.8); }
    const sum = now.s.toFixed(3) + turn.toFixed(2); rest = sum === was; was = sum;
    draw(clock);
  }
  const free = e => !e.target.closest('a,button,input,label');
  stage.addEventListener('pointerdown', e => { if (free(e)) { down = e.clientX; vel = 0; } });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; } if (down !== null) { const d = (e.clientX - down) * NA / Math.min(W, 900) * .9; turn += d; vel = d; down = e.clientX; idle = 0; } });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => down = null);
  st.cure = on => { st.fill = on ? 1 : 0; };
  /* мгновенно встать в нужное место: зовёт шторка перехода */
  st.sync = () => { read(); now.s = st.s; now.u = [...st.u]; draw(clock); };
  st.intro = () => { born = 0; spun = false; };
  st.snap = () => { read(); now.s = st.s; now.u = [...st.u]; fill = st.fill; shade = st.shade; born = 9; rest = 1; turn = REST; draw(3); };
  addEventListener('resize', () => { size(); read(); }); addEventListener('scroll', read, { passive: true });
  size(); read(); now.s = st.s; now.u = [...st.u]; next();
  requestAnimationFrame(frame);
})();
