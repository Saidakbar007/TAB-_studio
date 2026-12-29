// Переходы между частями страницы: прыжок через огонь, появление блоков, искры, полёт блюда в корзину.
// Calm.now: в системе отключены эффекты, поэтому движение мягче. Кнопка на первом экране включает полное и запоминает выбор.
window.Calm = { reduce: matchMedia('(prefers-reduced-motion: reduce)').matches, now: false,
  set(full, save) { this.now = this.reduce && !full; document.documentElement.classList.toggle('calm', this.now); if (save) { try { localStorage.setItem('gulxan-full', full ? '1' : ''); } catch { /* память браузера закрыта */ } dispatchEvent(new CustomEvent('calm')); } } };
document.documentElement.classList.toggle('reduce', Calm.reduce);
{ let v = ''; try { v = localStorage.getItem('gulxan-full'); } catch { /* память браузера закрыта */ } Calm.set(v === '1'); }
{
  const $ = i => document.getElementById(i);
  const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

  // ---------- переход к разделу: рядом плавно едем, далеко проходим через огонь ----------
  const cur = $('curtain'), cv = cur.querySelector('video'); let run = 0, busy = false;
  const stop = () => { run++; }; for (const e of ['wheel', 'touchstart']) addEventListener(e, stop, { passive: true });
  const land = el => el.id === 'top' ? 0 : Math.min(el.getBoundingClientRect().top + scrollY, document.documentElement.scrollHeight - innerHeight);
  function glide(el, ms = 900) { const id = ++run, a = scrollY, t0 = performance.now(); (function f(n) { if (id !== run) return; const t = Math.min(1, (n - t0) / ms); scrollTo(0, a + (land(el) - a) * ease(Math.max(0, t))); if (t < 1) requestAnimationFrame(f); })(t0); }
  async function go(id) {
    const el = $(id); if (!el || busy) return; const far = Math.abs(land(el) - scrollY) > innerHeight * 1.6;
    try { history.replaceState(null, '', '#' + id); } catch { /* в песочнице адрес может не меняться */ }
    if (far && cur.animate) {
      busy = true; stop(); try { cv.currentTime = .3; cv.play()?.catch(() => {}); cur.style.visibility = 'visible'; const k = Calm.now ? 250 : 520;
        await cur.animate(Calm.now ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }], { duration: k, easing: 'cubic-bezier(.6,0,.25,1)', fill: 'forwards' }).finished;
        scrollTo({ top: land(el), behavior: 'instant' }); await new Promise(r => setTimeout(r, 140)); scrollTo({ top: land(el), behavior: 'instant' });
        await cur.animate(Calm.now ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: 'translateY(0)' }, { transform: 'translateY(-105%)' }], { duration: k * 1.25, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }).finished;
      } finally { cur.style.visibility = 'hidden'; cv.pause(); busy = false; }
    } else glide(el);
    el.tabIndex = -1; el.focus({ preventScroll: true });
  }
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && !e.ctrlKey && !e.metaKey) { e.preventDefault(); go(a.hash.slice(1)); } });

  // ---------- блоки поднимаются и встают на место ----------
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.head,#kitchen h2,#kitchen dl>div,#hallt,#hall,#book>div,#board>div,#contacts h2,#contacts dl>div,#contacts .btn').forEach((e, i) => { e.classList.add('rv'); e.style.setProperty('--d', [...e.parentNode.children].indexOf(e) % 4 * 90 + 'ms'); io.observe(e); });

  // ---------- меню на телефоне ----------
  const root = document.documentElement, mb = $('menub'), menu = v => { root.classList.toggle('menu', v); mb.setAttribute('aria-expanded', v); };
  mb.onclick = () => menu(!root.classList.contains('menu'));
  $('nav').addEventListener('click', e => { if (e.target.closest('a')) menu(false); }); for (const e of [$('cartb'), document.querySelector('.logo')]) e.addEventListener('click', () => menu(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu')) { menu(false); mb.focus(); } });
  matchMedia('(min-width:1001px)').addEventListener('change', () => menu(false));

  // активный пункт меню
  const links = [...document.querySelectorAll('nav a')], so = new IntersectionObserver(es => es.forEach(e => { const l = links.find(l => l.hash === '#' + e.target.id); if (l) l.classList.toggle('cur', e.isIntersecting); }), { rootMargin: '-45% 0px -50% 0px' });
  for (const l of links) so.observe($(l.hash.slice(1)));

  // ---------- искры поверх кухни и финала ----------
  function embers(c, n) {
    const x = c.getContext('2d'); if (!x) return; let on = false, raf = 0, last = 0, W, H; const q = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), v: .05 + Math.random() * .13, r: .6 + Math.random() ** 3 * 3.4, a: Math.random() * 9, w: Math.random() }));
    const f = t => { raf = 0; if (!on || document.hidden) return; const dt = Math.min(.05, (t - last) / 1000), r = Math.min(devicePixelRatio || 1, 1.5); last = t; const w = c.clientWidth, h = c.clientHeight; if (w !== W || h !== H) { W = w; H = h; c.width = w * r; c.height = h * r; } x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h); x.globalCompositeOperation = 'lighter';
      for (const p of q) { p.y -= p.v * dt * (Calm.now ? .4 : 1); if (p.y < -.03) { p.y = 1.03; p.x = Math.random(); } const X = (p.x + Math.sin(t / 900 * (.5 + p.w) + p.a) * .014) * w, Y = p.y * h, k = Math.sin(Math.min(1, p.y) * Math.PI) * (.45 + .55 * Math.sin(t / 130 * (1 + p.w) + p.a)); if (k <= 0) continue;
        x.fillStyle = `rgba(255,${90 + p.w * 110 | 0},${30 + p.w * 50 | 0},${k * .22})`; x.beginPath(); x.arc(X, Y, p.r * 3, 0, 7); x.fill(); x.fillStyle = `rgba(255,${150 + p.w * 90 | 0},90,${k})`; x.beginPath(); x.arc(X, Y, p.r * .8, 0, 7); x.fill(); } raf = requestAnimationFrame(f); };
    const go = () => { if (!raf && on) raf = requestAnimationFrame(f); }; document.addEventListener('visibilitychange', go); c.classList.add('on'); new IntersectionObserver(([e]) => { on = e.isIntersecting; go(); }).observe(c);
  }
  embers($('kem'), innerWidth < 700 ? 36 : 80); embers($('cem'), innerWidth < 700 ? 40 : 110);
  const coal = $('coal'); new IntersectionObserver(([e]) => { e.isIntersecting ? coal.play()?.catch(() => {}) : coal.pause(); }).observe(coal);

  // ---------- карточка наклоняется за курсором ----------
  if (matchMedia('(hover:hover)').matches) $('grid').addEventListener('pointermove', e => { if (Calm.now) return; const c = e.target.closest('.ph'); if (!c) return; const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5; c.style.setProperty('--rx', -y * 9 + 'deg'); c.style.setProperty('--ry', x * 11 + 'deg'); c.style.setProperty('--gx', (x + .5) * 100 + '%'); c.style.setProperty('--gy', (y + .5) * 100 + '%'); }, { passive: true });

  // ---------- блюдо летит в корзину ----------
  function fly(src, from) {
    const to = $('cartb'), bump = () => to.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });
    if (!from?.width || Calm.now || !to.animate) return bump(); const b = to.getBoundingClientRect(), s = Math.min(from.width, 220), i = new Image(); i.src = src; i.className = 'fly'; i.alt = ''; i.style.cssText = `width:${s}px;height:${s}px;left:${from.left + from.width / 2 - s / 2}px;top:${Math.max(70, Math.min(innerHeight - s, from.top + from.height / 2 - s / 2))}px`; document.body.append(i);
    const r = i.getBoundingClientRect(), dx = b.left + b.width / 2 - r.left - s / 2, dy = b.top + b.height / 2 - r.top - s / 2;
    i.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .45}px,${Math.min(dy * .8, dy + 60) - 50}px) scale(.62) rotate(10deg)`, opacity: 1, offset: .55 }, { transform: `translate(${dx}px,${dy}px) scale(.12) rotate(24deg)`, opacity: .5 }], { duration: 760, easing: 'cubic-bezier(.45,.05,.3,1)' }).finished.finally(() => { i.remove(); bump(); });
  }
  window.Motion = { go, fly, morph(from, to, act) { // фото карточки перетекает в окно и обратно
    if (!document.startViewTransition || Calm.now || !from) return act(); from.style.viewTransitionName = 'dish'; const t = document.startViewTransition(() => { from.style.viewTransitionName = ''; act(); if (to()) to().style.viewTransitionName = 'dish'; }); t.finished.finally(() => { if (to()) to().style.viewTransitionName = ''; }); t.ready.catch(() => {}); } };
}
