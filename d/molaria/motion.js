/* Переходы между разделами, появление блоков и мелкие реакции страницы. */
(() => {
  const root = document.documentElement, $ = i => document.getElementById(i), all = (q, e = document) => [...e.querySelectorAll(q)];
  const calm = () => root.classList.contains('calm'), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, wait = ms => new Promise(r => setTimeout(r, ms));
  const STORY = ['top', 'caries', 'impl', 'white'];

  /* Точные точки остановки: у сцен это готовый кадр, у разделов заголовок под шапкой */
  const topOf = e => e.getBoundingClientRect().top + scrollY;
  const room = e => e.offsetHeight - innerHeight;
  const spot = {
    top: () => 0, caries: e => topOf(e) + room(e) * .55, impl: e => topOf(e) + room(e) * .95, white: e => topOf(e) + room(e) * .5,
    clinic: e => topOf(e),
  };
  const opening = { caries: e => topOf(e) - innerHeight * .5, impl: e => topOf(e), white: e => topOf(e) - innerHeight * .75 };
  const place = id => {
    const e = $(id), max = root.scrollHeight - innerHeight;
    return Math.round(clamp(spot[id] ? spot[id](e) : topOf(e.querySelector('.head') || e) - $('hd').offsetHeight - (innerWidth > 860 ? 40 : 26), 0, max));
  };

  let run = 0;
  const stop = () => run++;
  for (const n of ['wheel', 'touchstart', 'keydown', 'mousedown']) addEventListener(n, stop, { passive: true, capture: true });
  /* цель пересчитывается на ходу: страница может подрасти, пока догружаются картинки */
  function glide(to, ms) {
    const my = ++run, from = scrollY, t0 = performance.now();
    return new Promise(done => (function f(t) {
      if (my !== run) return done(false);
      const q = clamp((t - t0) / ms), y = to(); scrollTo(0, from + (y - from) * ease(q));
      q < 1 ? requestAnimationFrame(f) : done(true);
    })(t0));
  }

  const veil = $('veil'), name = veil.querySelector('b');
  let covered = false;
  async function curtain(id) {
    if (covered) return; covered = true;
    name.textContent = id === 'top' ? 'Molaria' : ($('words').children[STORY.indexOf(id)] || $(id).querySelector('h2')).textContent;
    veil.className = 'in'; await wait(calm() ? 260 : 620);
    const show = !calm() && opening[id];
    scrollTo(0, show ? opening[id]($(id)) : place(id)); window.TOOTH?.sync(); await wait(calm() ? 60 : 200);
    veil.className = 'out'; const end = wait(calm() ? 260 : 700).then(() => { veil.className = ''; covered = false; });
    if (show) { await wait(200); await glide(() => place(id), id === 'impl' ? 3400 : 1900); }
    await end;
  }
  async function go(id) {
    const e = $(id); if (!e) return;
    const from = scrollY, far = Math.abs(place(id) - from) / innerHeight, near = STORY.findIndex((s, i) => i && from < topOf($(s)) - innerHeight * .4), at = near < 0 ? 3 : near - 1;
    const inStory = STORY.includes(id) && from < topOf($('services')) - innerHeight * .5, step = inStory && Math.abs(STORY.indexOf(id) - at) <= 1;
    if (calm() ? far > .6 : far > 2.6 && !step) await curtain(id);
    else await glide(() => place(id), calm() ? 1 : clamp(far * 780, 650, 3800));
    try { history.replaceState(null, '', id === 'top' ? location.pathname + location.search : '#' + id); } catch {}
    e.tabIndex = -1; e.focus({ preventScroll: true });
  }
  window.GO = go;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return;
    const id = a.getAttribute('href').slice(1); if ($(id)) { e.preventDefault(); go(id); }
  });
  if (location.hash && $(location.hash.slice(1))) addEventListener('load', () => { scrollTo(0, place(location.hash.slice(1))); window.TOOTH?.sync(); });

  /* Рельс с четырьмя сценами */
  const rail = all('#rail a');

  /* Появление блоков. Без скрипта всё видно сразу. */
  const hiddenYet = [];
  const show = (q, kind, lag = 0) => all(q).forEach((e, i) => {
    if (e.getBoundingClientRect().top < innerHeight) return;
    e.style.setProperty('--d', `${(i % 6) * lag}ms`); e.dataset.rv = kind; e.classList.add('rv'); hiddenYet.push(e);
  });
  function reveal() {
    for (let i = hiddenYet.length; i--;) {
      const e = hiddenYet[i], r = e.getBoundingClientRect(); if (r.top - (e.dataset.rv === 'rise' ? 38 : 60) > innerHeight * .92) continue;
      hiddenYet.splice(i, 1); e.classList.add('on'); setTimeout(() => e.classList.remove('rv', 'on'), 1900);
    }
  }
  show('.head h2,footer h2', 'line'); show('.head p', 'rise', 0); show('.sv li', 'row', 70); show('.docs li', 'card', 130);
  show('.bk fieldset', 'rise', 60); show('.tk', 'tick'); show('.ctl', 'rise'); show('.ft3>div', 'rise', 110);

  /* Движение от прокрутки ниже истории */
  const band = $('clinic'), phones = all('.ph'), giant = $('giant'), tooth = giant.querySelector('img');
  let due = false;
  function flow() {
    due = false; reveal(); const H = innerHeight, y = scrollY;
    let cur = 0; STORY.forEach((s, i) => { if (y > topOf($(s)) - H * .5) cur = i; });
    rail.forEach((a, i) => i === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    $('rail').classList.toggle('off', $('story').getBoundingClientRect().bottom < H * .8);
    if (calm()) { band.style.clipPath = ''; phones.forEach(p => p.style.transform = ''); tooth.style.transform = ''; all('.docs img').forEach(i => i.style.translate = ''); return; }
    const b = band.getBoundingClientRect();
    if (b.top < H && b.bottom > 0) { const q = 1 - ease(clamp((H - b.top) / (H * .85))); band.style.clipPath = q > .002 ? `inset(${(q * 9).toFixed(2)}% ${(q * 13).toFixed(2)}% round ${(q * 60).toFixed(0)}px)` : ''; }
    phones.forEach((p, i) => {
      const r = p.parentElement.getBoundingClientRect(); if (r.top > H * 1.2 || r.bottom < 0) return;
      const q = 1 - ease(clamp((H * 1.02 - r.top) / (H * .62))), s = i ? 1 : -1;
      p.style.transform = q > .002 ? `perspective(1400px) translateY(${(q * 130).toFixed(1)}px) rotateY(${(q * -26 * s).toFixed(2)}deg) rotateX(${(q * 16).toFixed(2)}deg)` : '';
    });
    all('.docs li').forEach(li => { const r = li.getBoundingClientRect(); if (r.top < H && r.bottom > 0) li.firstElementChild.style.translate = `0 ${((r.top + r.height / 2 - H / 2) / H * -7).toFixed(2)}%`; });
    const f = giant.getBoundingClientRect(); if (f.top < H) { const q = 1 - ease(clamp((H - f.top) / Math.max(1, f.height * .98))); tooth.style.transform = `translate(-50%,${(q * 78).toFixed(1)}%) rotate(${(q * -26).toFixed(1)}deg)`; }
  }
  const ask = () => { if (!due) { due = true; requestAnimationFrame(flow); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); flow();

  /* Карточка услуги идёт за курсором */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const pk = $('peek'), im = pk.firstElementChild, sv = $('sv');
    const pic = { cons: ['img/clinic.webp', 1], fill: ['img/r/b_fill.webp'], clean: ['img/d1.webp', 1], white: ['img/r/a110.webp'], impl: ['img/r/c_final.webp'], kids: ['img/d3.webp', 1] };
    let x = 0, y = 0, tx = 0, ty = 0, on = false, live = false;
    const step = () => {
      const k = calm() ? 1 : .14, dx = tx - x; x += dx * k; y += (ty - y) * k;
      pk.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${clamp(dx * .09, -11, 11).toFixed(2)}deg)`;
      live = on || Math.abs(dx) > .5; if (live) requestAnimationFrame(step);
    };
    sv.addEventListener('pointermove', e => {
      const b = e.target.closest('[data-go]'), p = b && pic[b.dataset.go]; if (!p) return;
      tx = clamp(e.clientX + 34, 0, innerWidth - 280); ty = clamp(e.clientY - 170, 84, innerHeight - 330);
      if (im.getAttribute('src') !== p[0]) { im.src = p[0]; pk.classList.toggle('ph0', !!p[1]); }
      if (!on) { on = true; x = tx; y = ty + 40; pk.classList.add('on'); if (!live) step(); }
    });
    const off = () => { on = false; pk.classList.remove('on'); };
    sv.addEventListener('pointerleave', off); addEventListener('scroll', off, { passive: true });
  }

  /* Меню на телефоне */
  const burger = $('burger'), main = document.querySelector('main');
  const menu = on => { root.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); main.inert = on; };
  burger.onclick = () => menu(!root.classList.contains('open'));
  $('menu').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  $('hd').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('open')) { menu(false); burger.focus(); } });
  matchMedia('(min-width:1081px)').addEventListener('change', e => { if (e.matches) menu(false); });

  /* В системе выключены эффекты: движение можно вернуть одной кнопкой */
  const mb = $('motion');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    mb.hidden = !calm();
    mb.onclick = () => { root.classList.remove('calm'); mb.hidden = true; try { localStorage.molariaMotion = 1; } catch {} scrollTo(0, 0); window.TOOTH?.intro(); ask(); };
  }
})();
