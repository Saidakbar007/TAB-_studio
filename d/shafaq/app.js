{
const $ = s => document.querySelector(s), clampN = (v, a, b) => Math.min(b, Math.max(a, v));
// Если в системе выключены эффекты анимации, сайт стоит спокойно и предлагает включить движение кнопкой.
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let motion = null;
try { motion = localStorage.getItem('shafaq-motion'); } catch {}
if (location.hash === '#motion') motion = 'on';
const still = calm && motion !== 'on'; document.documentElement.classList.toggle('still', still);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const App = window.App = { lang: 'ru', room: 'double', esc, subs: [], roomSubs: [], still };
try { const l = localStorage.getItem('shafaq-lang'); if (TXT[l]) App.lang = l; } catch {}
App.t = k => TXT[App.lang][k];
App.money = v => v.toLocaleString('ru-RU').replace(/,/g, ' ').replace(/\s/g, '\u00a0') + '\u00a0' + App.t('sum');
App.plural = (n, f) => f[App.lang === 'ru' ? (n % 10 === 1 && n % 100 !== 11 ? 0 : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 1 : 2) : n === 1 ? 0 : 1];

// Сцены фильма. at: что держать в кадре, from: где лежит якорь при влёте, to: куда камера улетает,
// cut: форма перехода (1 дверь, 2 огонь, 3 свет). Якорь следующего снимка стоит ровно там, куда прилетела камера.
const FILM = {
  arrive: { at: [.6, .45], atM: [.6, .5], to: [.6275, .621], toZ: 3, door: [.0125, .036], cut: 1, go: 1.5, zoom: 2.4, drift: .22, back: .3, arc: [0, .05], rush: .5, word: 4.24, wordY: .195, wordYM: .235, dust: 'snow' },
  lounge: { at: [.55, .5], from: [.622, .47], fromZ: 4, to: [.622, .478], toZ: 4, cut: 2, go: 1.7, zoom: 2.2, drift: .2, back: .25, rush: .45, fx: 1, spot: [.622, .478, .05, .035], dust: 'dust' },
  dinner: { at: [.55, .56], from: [.769, .471], fromZ: 2, to: [.769, .471], toZ: 2, cut: 3, go: .55, zoom: 1.7, drift: .12, back: .3, rush: .3, fx: 2, spot: [.769, .471, .16, .13], dust: 'dust' },
  studio: { at: [.45, .56], from: [.515, .46], fromZ: 4, to: [.515, .45], toZ: 4, cut: 3, toDay: 1, go: 1.3, zoom: 1.7, drift: .2, back: .25, rush: .35 },
  dawn: { at: [.4, .5], atM: [.27, .5], from: [.88, .2], fromZ: 5, to: [.5, .45], go: 0, drift: .14, back: .35, zin: .02, fx: 3 },
};
if (still) { const b = $('#motion'); b.hidden = false; b.onclick = () => { try { localStorage.setItem('shafaq-motion', 'on'); } catch {} history.replaceState(null, '', '#motion'); location.reload(); }; }
const names = Object.keys(FILM), HOURS = [17 * 60 + 40, 19 * 60, 20 * 60 + 30, 23 * 60 + 15, 31 * 60 + 5];
const ss = (a, b, x) => { x = clampN((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

const caps = $('#caps'), dots = $('#dots');
const drawCaps = () => {
  caps.innerHTML = App.t('caps').map((c, i) => `<div class="cap"><h${i ? 2 : 1}>${c[0]}</h${i ? 2 : 1}><p>${c[1]}</p>${c[2] ? `<a class="btn" href="${c[2] === 1 ? '#book' : '#rooms'}">${App.t(c[2] === 1 ? 'choose' : 'n1')}</a>` : ''}</div>`).join('');
  dots.innerHTML = HOURS.map((m, i) => `<button type="button" data-i="${i}" aria-label="${hm(m)}, ${App.t('caps')[i][0]}"><u></u></button>`).join('');
};
const hm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

const top = $('#top'), stage = createStageSafe($('#film'), FILM), clock = $('#clock b');
function createStageSafe(c, d) { try { return createStage(c, d, { still }); } catch (e) { console.warn(e.message); return null; } }
// v: где мы в фильме. Сцена i стоит на [i+.1, i+.6], переход к следующей идёт на [i+.6, i+1.1].
const END = 4.5, OUT = .6, REST = .1;
let v = 0, vel = 0, raw = 0, goal = 0, held = null, dir = 1, idle = 0, intro = still ? 1 : 0, px = 0, py = 0, mx = 0, my = 0, last = 0, seen = true, raf = 0, shown = false, slowN = 0;
const read = () => {
  const r = top.getBoundingClientRect(), n = clampN(-r.top / (r.height - innerHeight), 0, 1) * END;
  if (n !== raw) { dir = n > raw ? 1 : -1; raw = n; }
  if (held !== null && (raw - held) * dir > 0 || held !== null && Math.abs(raw - held) > .5) held = null;
  goal = held ?? raw; seen = r.bottom > 0;
  $('#bar').classList.toggle('solid', r.bottom < innerHeight * 1.02 || raw > .5);
  clearTimeout(idle); idle = setTimeout(settle, 140);
};
// Прокрутка остановилась посреди перехода: кадр сам доезжает до ближайшей готовой сцены. Страница при этом не двигается.
const settle = () => {
  const i = Math.floor(raw - REST), f = raw - i; if (i < 0 || i > 3 || f <= OUT || f >= 1 + REST) return;
  held = goal = dir > 0 && f > OUT + .05 ? i + 1 + REST + .02 : f < OUT + .12 || dir < 0 ? i + OUT - .02 : i + 1 + REST + .02; wake();
};
const layout = v => {
  const i = clampN(Math.floor(v - REST), 0, 4), f = v - i, T = i < 4 ? clampN((f - OUT) / (1 + REST - OUT), 0, 1) : 0;
  return { i, f, T, k: ss(.34, .94, T), a: { in: 1, hold: i ? clampN((f - REST) / (OUT - REST), 0, 1) : clampN(f / OUT, 0, 1), out: clampN(T / .92, 0, 1) }, b: { in: clampN((T - .2) / .8, 0, 1), hold: 0, out: 0 } };
};
const paint = time => {
  const L = layout(v);
  if (stage) {
    const A = { name: names[L.i], ...(still ? { hold: 0, out: 0 } : L.a) }, B = L.T > 0 ? { name: names[L.i + 1], ...(still ? {} : L.b) } : null;
    if (!L.i && !still) { A.in = Math.min(A.in, .25 + .75 * intro); A.intro = clampN((intro - .15) / .85, 0, 1); }
    if (stage.draw(A, B, still ? +(L.T > .5) : L.k, time, px, py) && !shown) { shown = true; $('#film').classList.add('on'); }
  } else { // нет WebGL: те же снимки обычными картинками, с наездом и растворением
    const put = (el, i, sc, o) => { if (!el) return; if (el.dataset.i !== String(i)) { el.dataset.i = i; el.src = `img/s/${names[i]}-m.webp`; } const d = FILM[names[i]]; el.style.objectPosition = d.at.map(x => x * 100 + '%').join(' '); el.style.transformOrigin = d.to.map(x => x * 100 + '%').join(' '); el.style.transform = `scale(${still ? 1 : sc})`; el.style.opacity = o; };
    put($('#poster'), L.i, 1.04 + L.a.hold * .08 + L.a.out ** 2 * 1.4, 1); put($('#poster2'), Math.min(4, L.i + 1), .96 + .08 * L.b.in + .04, L.T ? L.k : 0);
  }
  [...caps.children].forEach((c, j) => {
    const d = v - j, on = d > -.06 && (j === 4 || d < OUT + .1); c.classList.toggle('on', on); if (!on) return;
    [...c.children].forEach((e, n) => { // строки входят и уходят по очереди
      const a = j ? ss(-.05 + n * .035, .1 + n * .035, d) : ss(.35 + n * .14, .7 + n * .14, intro), o = j < 4 ? ss(OUT - .1 - n * .02, OUT + .06 - n * .02, d) : 0;
      e.style.opacity = a * (1 - o); if (!still) e.style.transform = `translate3d(0,${(1 - a) * 46 - o * 40}px,0)`;
    });
  });
  const m = Math.round((HOURS[L.i] + (L.i < 4 ? (HOURS[L.i + 1] - HOURS[L.i]) * ss(.1, .95, L.T) : 0)) / 5) * 5;
  clock.textContent = hm(m);
  [...dots.children].forEach((b, j) => { const p = clampN((v - j + (j ? .4 : 0)) / (j ? 1 : OUT), 0, 1); b.firstChild.style.transform = `scaleX(${p})`; b.setAttribute('aria-current', (L.T > .5 ? L.i + 1 : L.i) === j); });
};
const spring = dt => { // пружина без перелёта и с пределом скорости: колесо мыши не даёт рывков
  const far = Math.abs(goal - v), w = 6.2, cap = far > 1.3 ? 3.2 : .95;
  for (let n = Math.ceil(dt / .012), h = dt / n; n--;) { vel += ((goal - v) * w * w - 2 * w * vel) * h; vel = clampN(vel, -cap, cap); v += vel * h; }
  if (Math.abs(goal - v) < .0004 && Math.abs(vel) < .002) { v = goal; vel = 0; }
};
const tick = now => {
  raf = 0; const dt = Math.min(.25, (now - last) / 1000 || .016);
  if (last && now - last > 24 && now - last < 400) { if (++slowN > 18) { stage?.slow(); slowN = -40; } } else slowN = slowN < 0 ? slowN + 1 : Math.max(0, slowN - .5);
  last = now; if (still) v = goal; else spring(dt);
  if (shown) intro = Math.min(1, intro + dt / 2.6);
  px += (mx - px) * (1 - Math.exp(-dt * 3.5)); py += (my - py) * (1 - Math.exp(-dt * 3.5));
  paint(now / 1000);
  if (seen && !document.hidden && !(still && v === goal && shown)) raf = requestAnimationFrame(tick);
};
const wake = () => { if (!raf && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
addEventListener('scroll', () => { read(); wake(); }, { passive: true }); addEventListener('resize', () => { read(); wake(); });
document.addEventListener('visibilitychange', wake);
if (!still && matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; });
App.film = { set: x => { v = goal = raw = x; vel = 0; intro = 1; paint(1.7); }, intro: x => { intro = x; paint(1.7); }, state: () => ({ v, goal, raw }), stage };

// Переходы по меню и кнопкам
const veil = $('#veil'); let moving = 0;
const yOf = id => { // куда именно встать: заголовок раздела под шапкой
  if (id === 'top') return 0;
  const e = $('#' + id), full = id === 'rooms' || id === 'place', b = $('#bar').offsetHeight, m = full ? e : e.querySelector('h2:not([hidden] *), #done:not([hidden])') || e;
  let y = 0; for (let n = m; n; n = n.offsetParent) y += n.offsetTop; // без учёта сдвига от анимации появления
  return Math.max(0, Math.min(y - (full ? b - 1 : b + 36), document.documentElement.scrollHeight - innerHeight));
};
const glide = (get, ms) => new Promise(done => { // цель пересчитывается на ходу, поэтому догрузка фото не сбивает место
  const from = scrollY, t0 = performance.now(), me = ++moving;
  const f = now => { if (me !== moving) return done(false); const x = clampN((now - t0) / ms, 0, 1), e = x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2; scrollTo(0, from + (get() - from) * e); x < 1 ? requestAnimationFrame(f) : done(true); };
  requestAnimationFrame(f);
});
for (const n of ['wheel', 'touchstart']) addEventListener(n, () => moving++, { passive: true });
// Меню на телефоне
const burger = $('#burger'), bar = $('#bar');
const menu = on => { bar.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); document.documentElement.style.overflow = on ? 'hidden' : ''; };
burger.onclick = () => menu(!bar.classList.contains('open'));
addEventListener('keydown', e => { if (e.key === 'Escape' && bar.classList.contains('open')) { menu(false); burger.focus(); } });
bar.addEventListener('focusout', e => { if (bar.classList.contains('open') && e.relatedTarget && !bar.contains(e.relatedTarget)) menu(false); });
matchMedia('(max-width:900px)').addEventListener('change', () => menu(false));
App.go = async id => {
  menu(false);
  const d = Math.abs(yOf(id) - scrollY), film = top.offsetHeight - innerHeight, cross = Math.min(yOf(id), scrollY) < film - 10;
  if (still) scrollTo(0, yOf(id));
  else if (cross || d > innerHeight * 2.5) { // далеко: кадр уходит в темноту и открывается уже на месте
    const me = ++moving, down = yOf(id) > scrollY ? 1 : -1, O = { fill: 'forwards' }, page = $('main');
    await veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-in', ...O }).finished;
    if (me === moving) { scrollTo(0, yOf(id)); read(); held = null; v = goal = raw; vel = 0; paint(performance.now() / 1000); wake(); }
    await new Promise(r => setTimeout(r, 60)); if (me === moving) scrollTo(0, yOf(id));
    veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: 'ease-out', ...O });
    const box = $('#' + id); if (id !== 'top') box.animate([{ transform: `translateY(${70 * down}px)` }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)' });
  } else await glide(() => yOf(id), clampN(500 + d * .55, 650, 1300));
  try { history.replaceState(null, '', '#' + id); } catch {}
  const h = $('#' + id + ' h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
};
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && !e.ctrlKey && !e.metaKey) { e.preventDefault(); App.go(a.getAttribute('href').slice(1)); } });
dots.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i, y = (i ? i + .3 : 0) / END * (top.offsetHeight - innerHeight); held = null; still ? scrollTo(0, y) : glide(() => y, 900 + Math.abs(i - v) * 260); });

// Разделы появляются по мере прокрутки
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
if (!still) { document.documentElement.classList.add('anim'); document.querySelectorAll('.rv').forEach(e => io.observe(e)); }
const placeImg = $('#place > img');
if (!still) addEventListener('scroll', () => { const r = $('#place').getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) { const k = clampN((innerHeight - r.top) / (innerHeight + r.height), 0, 1); placeImg.style.transform = `scale(${1.16 - k * .14}) translateY(${(k - .5) * 5}%)`; } }, { passive: true });
App.count = (el, to, fmt) => { // число докручивается до нового значения
  const from = el._n ?? 0, t0 = performance.now(), me = el._r = {}; el._n = to; if (still || from === to) { el.textContent = fmt(to); return; }
  const f = now => { if (el._r !== me || !el.isConnected) return; const x = clampN((now - t0) / 700, 0, 1); el.textContent = fmt(x < 1 ? from + (to - from) * (1 - (1 - x) ** 4) : to); if (x < 1) requestAnimationFrame(f); }; f(t0);
};
if (stage) (async () => { stage.setWord('SHAFAQ', 'Forum'); for (const n of names) { await stage.load(n); wake(); } })();

// Осмотр номера
const ROOMS = {
  double: { at: [.6, .5], to: [.35, .4], drift: .3, go: 0 }, twin: { at: [.45, .5], to: [.5, .42], drift: .3, go: 0 },
  studio: { at: [.5, .62], to: [.45, .5], drift: .3, go: 0 }, suite: { at: [.6, .5], to: [.6, .42], drift: .3, go: 0 },
};
let side = 1;
const rc = $('#room'), rs = createStageSafe(rc, ROOMS); let cur = 'double', prev = null, mixK = 1, rx = 0, ry = 0, gx = 0, gy = 0, rl = 0, rraf = 0, rseen = false, drag = null, touched = false, born = 0;
const rtick = now => {
  rraf = 0; const dt = Math.min(.1, (now - rl) / 1000 || .016); rl = now;
  if (rs.has(cur) && mixK < 1) mixK = Math.min(1, mixK + dt / 1.25);
  if (!touched && !still) { gx = Math.sin(now / 2600) * 1.6; gy = Math.sin(now / 3700) * .8; }
  rx += (gx - rx) * (1 - Math.exp(-dt * 6)); ry += (gy - ry) * (1 - Math.exp(-dt * 6)); born = Math.min(1, born + dt / 6);
  const t = still ? 0 : .5 - .5 * Math.cos(now / 9000), a = { name: prev || cur, hold: t }, b = prev ? { name: cur, hold: t, side } : null;
  const e = mixK < .5 ? 4 * mixK ** 3 : 1 - (-2 * mixK + 2) ** 3 / 2;
  if (rs.draw(a, b, e, now / 1000, rx, ry)) $('#roomPoster').classList.add('off');
  if (mixK >= 1) prev = null;
  if (rseen && !document.hidden) rraf = requestAnimationFrame(rtick);
};
const rwake = () => { if (rs && !rraf && rseen && !document.hidden) { rl = 0; rraf = requestAnimationFrame(rtick); } };
document.addEventListener('visibilitychange', rwake);
new IntersectionObserver(es => { rseen = es[0].isIntersecting; if (rseen && rs) { rs.load(cur).then(() => ['double', 'twin', 'studio', 'suite'].reduce((p, n) => p.then(() => rs.load(n)), Promise.resolve())); rwake(); } }, { rootMargin: '300px' }).observe($('#view'));
rc.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, gx, gy]; touched = true; $('#hint').style.opacity = 0; if (e.pointerType === 'mouse') rc.setPointerCapture(e.pointerId); });
addEventListener('pointermove', e => { if (!drag) return; const w = rc.clientWidth; gx = clampN(drag[2] - (e.clientX - drag[0]) / w * 5, -2.4, 2.4); gy = clampN(drag[3] + (e.clientY - drag[1]) / w * 5, -1.6, 1.6); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => drag = null);
rc.addEventListener('keydown', e => { const d = { ArrowLeft: [-.5, 0], ArrowRight: [.5, 0], ArrowUp: [0, .4], ArrowDown: [0, -.4] }[e.key]; if (d) { e.preventDefault(); touched = true; gx = clampN(gx + d[0], -2.4, 2.4); gy = clampN(gy + d[1], -1.6, 1.6); } });

App.setRoom = id => {
  if (id === App.room) return; const n = x => CFG.rooms.findIndex(r => r.id === x); side = n(id) > n(App.room) ? 1 : -1; App.room = id;
  if (rs) { prev = rs.has(cur) ? cur : null; cur = id; mixK = 0; rs.load(id); rwake(); } else $('#roomPoster').src = `img/s/${id}-m.webp`;
  drawRooms(); App.roomSubs.forEach(f => f());
};
App.radios = (box, html) => { // обновляет группу и сохраняет фокус
  const f = box.contains(document.activeElement) && document.activeElement.dataset.id; box.innerHTML = html; if (f) box.querySelector(`[data-id="${f}"]`)?.focus();
};
const radioKeys = box => box.addEventListener('keydown', e => {
  const s = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!s) return; e.preventDefault();
  const L = CFG.rooms.map(r => r.id), id = L[(L.indexOf(App.room) + s + L.length) % L.length]; App.setRoom(id); box.querySelector(`[data-id="${id}"]`)?.focus();
});
const drawRooms = () => {
  const l = App.lang, r = CFG.rooms.find(r => r.id === App.room);
  App.radios($('#tabs'), CFG.rooms.map(x => `<button type="button" role="radio" data-id="${x.id}" aria-checked="${x === r}" tabindex="${x === r ? 0 : -1}"><b>${x[l]}</b><span>${App.money(x.price)}</span></button>`).join(''));
  $('#roomInfo').innerHTML = `<div class="swap"><p>${r['d' + l]}</p><div class="facts"><span>${r.m2} m²</span><span>${App.t('upto')} ${r.cap} ${App.t('people')}</span><span>${App.t('bf')}</span></div><a class="btn" href="#book">${App.t('choose')}</a></div>`;
  rc.setAttribute('aria-label', App.t('alt') + ': ' + r[l]);
};
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) App.setRoom(b.dataset.id); });
radioKeys($('#tabs')); radioKeys($('#bookRooms'));

// Лента «В доме»: карточки поворачиваются к зрителю по мере прокрутки
const reel = $('#reel');
const turn = () => { if (still) return; const w = innerWidth; for (const a of reel.children) { const r = a.getBoundingClientRect(), k = clampN((r.left + r.width / 2 - w / 2) / w, -1, 1), p = a.firstChild; p.style.transform = `perspective(1100px) rotateY(${-k * 24}deg) translateZ(${-Math.abs(k) * 70}px)`; p.firstChild.style.transform = `translateX(${-k * 7}%)`; } };
const drawReel = () => { reel.innerHTML = App.t('house').map(([i, h, p]) => `<article><div class="ph"><img src="img/h/${i}.webp" alt="${h}" loading="lazy" width="880" height="1100"></div><h3>${h}</h3><p>${p}</p></article>`).join(''); turn(); };
reel.addEventListener('scroll', turn, { passive: true }); addEventListener('resize', turn);
const go = d => reel.scrollBy({ left: d * (reel.children[1].offsetLeft - reel.children[0].offsetLeft), behavior: still ? 'auto' : 'smooth' });
$('#prev').onclick = () => go(-1); $('#next').onclick = () => go(1);
reel.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); go(e.key === 'ArrowLeft' ? -1 : 1); } });

App.setLang = l => {
  App.lang = l; document.documentElement.lang = l; try { localStorage.setItem('shafaq-lang', l); } catch {}
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = App.t(e.dataset.t));
  document.querySelectorAll('#langs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
  $('#rules').innerHTML = App.t('rules').map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('#contacts').innerHTML = `<b>${CFG.phone}</b><br>${App.t('placeH').split(',')[0]}`;
  burger.setAttribute('aria-label', App.t('menu'));
  drawCaps(); drawRooms(); drawReel(); paint(performance.now() / 1000); App.subs.forEach(f => f());
};
$('#langs').onclick = e => { const l = e.target.dataset.l; if (l) App.setLang(l); };
read(); v = goal = raw; App.setLang(App.lang); wake();
}
