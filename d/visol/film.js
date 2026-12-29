// Фильм первого экрана: букет -> альбом -> арка -> зал. Только CSS 3D и настоящие фото, без WebGL, видео и чужих библиотек.
// Прокрутка задаёт цель, картинка идёт к ней плавно. Листы переворачиваются по времени, поэтому не застывают на полпути.
window.Film = (() => {
  const $ = i => document.getElementById(i), root = document.documentElement, film = $('film'), stage = $('stage'), book = $('book');
  const BEAT = .72, END = 8.7, TURN = [1.4, 2.3, 3.2, 4.1], ZOOM = [5, 6.1], WALK = [6.2, 7.9], STRIPS = 8, CURL = 42;
  const cl = x => Math.min(1, Math.max(0, x)), sm = (x, a, b) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, io = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  const T = {
    ru: ['Всё начинается<br>с букета', 'Его собирают утром, пока город спит', 'Бутоньерка из тех же цветов, чтобы вас узнавали как пару', 'Торт со стола жениха и невесты', 'И арка, под которой вы скажете «да»', 'Ещё немного, и мы пройдём под ней'],
    uz: ['Hammasi guldastadan<br>boshlanadi', 'Uni tongda, shahar uxlab yotganda yig‘amiz', 'Butonyerka ham shu gullardan, sizni juftlik deb tanishsin', 'Kelin-kuyov stolidagi tort', 'Va siz «ha» deydigan arka', 'Yana bir oz, va uning ostidan o‘tamiz']
  };
  const pic = n => `<img src="img/${n}.webp" alt="" draggable="false">`, txt = (a, b) => `<div class="in">${a}${b ? `<small>${b}</small>` : ''}</div>`;
  const pages = t => [
    ['cover', `<div class="rib"></div>${txt('Visol')}`], ['L', txt(t[0], t[1])],
    ['R', pic('peony')], ['L', `<div class="duo">${pic('button')}<div>${t[2]}</div></div>`],
    ['R', pic('bride')], ['L', pic('table')],
    ['R', `<div class="duo">${pic('cake')}<div>${t[3]}</div></div>`], ['L', txt(t[4], t[5])],
    ['R', `<div class="apic">${pic('arch')}</div>`]
  ];
  let under, W, H, port, pw, ph, R, lang = 'ru', leaves = [], P = 0, last = 0, raf = 0, seen = true, px = 0, py = 0, mx = 0, my = 0;
  const el = (cls, css, html = '') => { const e = document.createElement('div'); e.className = cls; Object.assign(e.style, css); e.innerHTML = html; return e; };
  const X = v => v + 'px';

  function build() {
    W = stage.clientWidth; H = stage.clientHeight; port = W / H < .9; const vis = innerHeight;
    if (port) { pw = Math.min(W * .88, vis * .5); ph = Math.min(vis * .385, pw * 1.02); } else { ph = Math.min(vis * .76, W * .5); pw = ph * .8; }
    root.style.setProperty('--len', X(H + END * BEAT * vis)); book.className = port ? 'port' : ''; book.style.setProperty('--u', X(port ? Math.min(pw, ph * 1.15) : pw)); book.textContent = '';
    const at = port ? { left: X(-pw / 2), top: 0 } : { left: 0, top: X(-ph / 2) }, pg = pages(T[lang]), o = 7;
    const mk = (p, dx, dy) => el('page ' + p[0], { left: X(dx), top: X(dy), width: X(pw), height: X(ph) }, p[1]);
    // нижняя обложка и последняя страница
    book.append(el('b board', { left: X(port ? -pw / 2 - o : 0), top: X(port ? 0 : -ph / 2 - o), width: X(pw + (port ? o * 2 : o)), height: X(ph + (port ? o : o * 2)), transform: 'translateZ(-3px)' }));
    under = el('b', { left: X(port ? -pw / 2 - o : -pw - o), top: X(port ? -ph - o : -ph / 2 - o), width: X(pw + (port ? o * 2 : o)), height: X(ph + (port ? o : o * 2)), transform: 'translateZ(-3px)', opacity: 0 }); under.id = 'under'; book.append(under);
    const base = el('b stack', { ...at, width: X(pw), height: X(ph) }); base.append(mk(pg[8], 0, 0)); book.append(base);
    const old = leaves; leaves = [];
    for (let i = 0; i < 4; i++) {
      const hard = i === 0, n = hard ? 1 : STRIPS, ow = hard ? o : 0, w = (port ? pw : pw + ow), h = (port ? ph + ow : ph), s = (port ? h : w) / n, strips = [];
      const leaf = el('b', { ...at, width: X(w), height: X(h), transformOrigin: '0 0' }); let host = leaf;
      for (let k = 0; k < n; k++) {
        const long = X(s);
        const st = el('b', port ? { left: 0, top: X(k ? s : 0), width: X(w), height: long, transformOrigin: '50% 0' } : { left: X(k ? s : 0), top: 0, width: long, height: X(h), transformOrigin: '0 50%' });
        const e = port ? { top: '-.9px', bottom: '-.9px' } : { left: '-.9px', right: '-.9px' }, a = el('face st', e), b = el('face st', { ...e, transform: port ? 'rotateX(180deg)' : 'rotateY(180deg)' }), off = (port ? h : w) - (k + 1) * s;
        a.append(mk(pg[i * 2], port ? 0 : .9 - k * s, port ? .9 - k * s : 0)); b.append(mk(pg[i * 2 + 1], port ? 0 : .9 - off, port ? .9 - off : 0));
        const sa = document.createElement('i'), sb = document.createElement('i'); a.append(sa); b.append(sb); st.append(a, b); host.append(st); strips.push([st, sa, sb]); host = st;
      }
      // лист в покое: цельный, без стыков между полосами
      const flat = el('b', { left: 0, top: 0, width: X(w), height: X(h), transformOrigin: port ? '50% 0' : '0 50%' }), fa = el('face', {}), fb = el('face', { transform: port ? 'rotateX(180deg)' : 'rotateY(180deg)' });
      fa.append(mk(pg[i * 2], 0, 0)); fb.append(mk(pg[i * 2 + 1], hard && !port ? o : 0, hard && port ? o : 0)); if (hard) { fa.firstChild.style.width = X(w); fa.firstChild.style.height = X(h); fb.classList.add('lin'); } flat.append(fa, fb); leaf.append(flat);
      if (hard) strips[0][0].style.display = 'none';
      book.append(leaf); leaves.push({ leaf, flat, hard, strips, t: old[i] ? old[i].t : 0, z: null });
    }
    // арка: прямоугольник, в который попадает фото со страницы
    const rw = port ? W * 1.12 : H * .76; R = { w: rw, h: rw * 1.498, x: (W - rw) / 2, y: (H - rw * 1.498) / 2 };
    for (const i of ['plate', 'front']) Object.assign($(i).style, { width: X(R.w), height: X(R.h), left: X(R.x), top: X(R.y), transformOrigin: '44% 54%' });
    size(); fit();
  }

  function turn(L, i) {
    const e = io(L.t), sw = Math.sin(Math.PI * e), n = L.strips.length, c = n > 1 ? CURL * sw : 0, sg = port ? 1 : -1, ax = port ? 'rotateX' : 'rotateY', z = ((4 - i) * (1 - e) + (i + 1) * e) * 1.1;
    if (L.z === L.t) return; L.z = L.t; L.leaf.style.transform = `translateZ(${z.toFixed(2)}px)`; const rest = L.hard || L.t === 0 || L.t === 1; L.flat.style.display = rest ? '' : 'none'; if (rest) L.flat.style.transform = `${ax}(${sg * 180 * e}deg)`; if (!L.hard) L.strips[0][0].style.display = rest ? 'none' : ''; if (rest) return; let a = 180 * e - c; const j = n > 1 ? 2 * c / (n - 1) : 0, q = d => Math.max(0, Math.sin(d * Math.PI / 180)), dir = port ? 180 : 90;
    // тень ложится градиентом от стыка к стыку, поэтому лист выглядит гнутым, а не гранёным
    const g2 = (d, k, u, v) => `linear-gradient(${d}deg,rgba(60,20,36,${(u * k).toFixed(3)}),rgba(60,20,36,${(v * k).toFixed(3)}))`;
    L.strips.forEach(([s, f, b], k) => { if (k) a += j; s.style.transform = `${ax}(${(sg * (k ? j : a)).toFixed(3)}deg)`; const u = q(a - j / 2), v = q(a + j / 2); f.style.background = g2(dir, .3, u, v); b.style.background = g2(port ? 0 : 270, .2, u, v); });
  }

  const target = () => cl(-film.getBoundingClientRect().top / (film.offsetHeight - H)) * END;
  function show(e, o) { e.style.opacity = o.toFixed(3); e.style.visibility = o > .002 ? 'visible' : 'hidden'; }

  function draw() {
    // букет уходит за край, альбом приходит
    const out = sm(P, .1, 1.05), inn = 1 - (1 - cl((P - .2) / 1.0)) ** 3;
    $('hand').style.transform = `translate(${-out * (port ? 118 : 112)}%,${out * 12}%) rotate(${-out * 16}deg)`; $('hand').style.visibility = out >= 1 ? 'hidden' : 'visible';
    $('hand').firstChild.style.rotate = `y ${(px * 7).toFixed(2)}deg`;
    $('word').style.transform = `translate(${px * -14 + (port ? 0 : out * 12) * W / 100}px,${-out * H * .22}px)`; show($('word'), 1 - sm(P, .35, .85)); $('hero').style.transform = `translateY(${-sm(P, 0, .8) * 120}px)`; show($('hero'), 1 - sm(P, .1, .5));
    $('white').style.opacity = sm(P, .6, 1.6) * .6 + sm(P, 4.9, 5.9) * .4;
    $('top').classList.toggle('on', P > 6.1 || !seen);
    leaves.forEach(turn);
    const op = io(leaves[0].t); under.style.opacity = sm(op, .86, 1); const z = sm(P, ...ZOOM), w = cl((P - WALK[0]) / (WALK[1] - WALK[0]));
    // альбом: закрытый стоит по центру, открытый раздвигается; потом камера идёт в фото арки
    const fh = ph * .9, S = R.h / fh, s = Math.exp(Math.log(S) * z) * (.8 + .2 * inn), cx = port ? 0 : pw / 2, cy = port ? ph / 2 : 0;
    const hx = port ? 0 : -pw / 2 * (1 - op), hy = port ? -ph / 2 * (1 - op) + 18 * (1 - z) : 14 * (1 - z), k = 1 - inn;
    book.style.transform = `translate3d(${(hx + k * W * .62 - cx * s * z).toFixed(2)}px,${(hy + k * H * .75 - cy * s * z).toFixed(2)}px,0) scale(${s.toFixed(4)}) rotateX(${((port ? 7 : 13) * (1 - z) + k * 38 + py * -3 * (1 - z)).toFixed(2)}deg) rotateY(${(px * 5 * (1 - z)).toFixed(2)}deg) rotateZ(${(k * 34).toFixed(2)}deg)`;
    const arch = sm(P, ZOOM[1] - .12, ZOOM[1] + .06); $('scene').style.visibility = P > .15 && arch < 1 ? 'visible' : 'hidden';
    // проход под аркой
    const sc = Math.exp(Math.log(port ? 5 : 7.5) * w * w * (1.6 - .6 * w)), tx = (.5 - .44) * R.w * sm(w, 0, .5), tr = `translate(${tx.toFixed(1)}px,0) scale(${sc.toFixed(4)})`;
    $('plate').style.transform = $('front').style.transform = tr; show($('plate'), arch * (1 - sm(w, .08, .4))); show($('front'), arch * (1 - sm(w, .84, .99)));
    const hl = sm(w, .1, .42); show($('hall'), hl); $('hall').style.transform = `scale(${(1.02 + .1 * sm(P, WALK[0], END)).toFixed(4)})`; show($('halltext'), sm(P, 7.75, 8.15));
  }

  // лепестки
  // два слоя: дальние летят за букетом и альбомом, ближние перед ними
  const cvs = [$('petals-b'), $('petals')], gs = cvs.map(c => c.getContext('2d')), sheet = new Image(); sheet.src = 'img/petals.webp'; let D = 1, pet = [], wind = 0;
  function size() { D = Math.min(devicePixelRatio || 1, 1.5); for (const c of cvs) { c.width = W * D; c.height = H * D; } const n = port ? 14 : 26; while (pet.length < n) pet.push(born(true)); pet.length = n; }
  const rnd = (a, b) => a + Math.random() * (b - a);
  function born(any) { const d = rnd(0, 1); return { x: rnd(-.1, 1.05) * W, y: any ? rnd(-1, .9) * H : -80, d, s: (port ? 20 : 26) + d * d * (port ? 42 : 74), k: Math.random() * 6 | 0, a: rnd(0, 6.3), b: rnd(0, 6.3), va: rnd(-.7, .7), vb: rnd(.8, 2.2), v: 34 + d * 62, p: rnd(0, 6.3) }; }
  function petals(dt, t) {
    for (const g of gs) { g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); } const near = 1 - sm(P, .4, 1) + sm(P, 6.1, 6.7); if (!sheet.complete || !sheet.naturalWidth) return; const calm = root.classList.contains('still'); if (calm) dt *= .45;
    const amt = P < 1 ? 1 : P < 6 ? .6 : P < 8 ? .8 : .35, n = Math.ceil(pet.length * amt * (calm ? .4 : 1)); wind *= Math.exp(-dt * 2.5);
    pet.forEach((p, i) => {
      p.y += (p.v + wind * (.4 + p.d)) * dt; p.x += (18 + Math.sin(t * .9 + p.p) * 34) * (.5 + p.d) * dt; p.a += p.va * dt; p.b += p.vb * dt;
      if (p.y > H + 90 || p.y < -H) { Object.assign(p, born()); p.off = i >= n; } if (p.off) { if (i < n) p.off = false; else { p.y = -80; return; } }
      const f = Math.cos(p.b), fr = p.d > .5, g = gs[+fr]; if (fr && near < .02) return; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, Math.abs(f) * .85 + .15); g.globalAlpha = fr ? near * .96 : .96; g.drawImage(sheet, p.k * 160, 0, 160, 160, -p.s / 2, -p.s / 2, p.s, p.s); g.restore();
    });
  }

  function frame(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; let to = target();
    if (leaves[3].t < 1 && to > ZOOM[0] && P <= ZOOM[0] + .01) to = ZOOM[0];           // сначала долистать, потом идти в фото
    const lim = 2.3 * dt, st = (to - P) * (1 - Math.exp(-dt * 8)); P += Math.max(-lim, Math.min(lim, st)); if (Math.abs(to - P) < .0004) P = to;
    leaves.forEach((L, i) => { const go = P > TURN[i] ? 1 : 0, ok = go ? i === 0 || leaves[i - 1].t > .35 : i === 3 || leaves[i + 1].t < .65; if (ok) L.t = cl(L.t + (go ? dt : -dt) / 1.25); });
    px += (mx - px) * Math.min(1, dt * 5); py += (my - py) * Math.min(1, dt * 5); draw(); petals(dt, now / 1000); if (seen) raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  function sync() { P = target(); leaves.forEach((L, i) => { L.t = P > TURN[i] ? 1 : 0; L.z = null; }); draw(); }

  // телефон: букет занимает место между именем и заголовком, стебли не заходят на текст
  function fit() {
    const h = $('hand'), r = 1621 / 1300; if (!port) { h.style.width = h.style.top = ''; return; }
    const top = 62 + Math.min(W * .3, innerHeight * .13), room = $('hero').offsetTop - top - 8; h.style.top = X(top); h.style.width = X(Math.max(120, Math.min(W * .92, room / r)));
  }
  build(); sync(); wake(); new ResizeObserver(fit).observe($('hero'));
  let sy = scrollY; addEventListener('scroll', () => { wind = Math.max(-420, Math.min(700, wind + (scrollY - sy) * .9)); sy = scrollY; }, { passive: true });
  if (matchMedia('(hover: hover)').matches) stage.addEventListener('pointermove', e => { mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; }, { passive: true });
  const seenBy = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) { sync(); wake(); } else $('top').classList.add('on'); }); seenBy.observe(film);
  // на телефоне адресная строка меняет только высоту: перестраивать не нужно
  let bw = innerWidth, bh = innerHeight, tm; addEventListener('resize', () => { if (innerWidth === bw && Math.abs(innerHeight - bh) < 160 && port) return; clearTimeout(tm); tm = setTimeout(() => { const at = target(); bw = innerWidth; bh = innerHeight; const inside = at < END && scrollY > 0; build(); if (inside) scrollTo(0, film.offsetTop + at / END * (film.offsetHeight - H)); sync(); }, 120); });
  return { sync, lang(l) { lang = l; build(); sync(); }, at: b => film.offsetTop + b / END * (film.offsetHeight - H), get P() { return P; }, set time(p) { P = p; leaves.forEach((L, i) => { L.t = p > TURN[i] ? 1 : 0; L.z = null; }); draw(); }, leaf(i, t) { leaves[i].t = t; draw(); } };
})();
