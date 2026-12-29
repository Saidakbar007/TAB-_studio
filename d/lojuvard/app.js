{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mq = matchMedia('(prefers-reduced-motion:reduce)');
let forced = false; try { forced = localStorage.getItem('loj-motion') === '1'; } catch {}
const App = window.App = { lang: 'ru', room: 'suite', day: ['bazaar', 'plates', 'sunset-m'], subs: [], calm: () => mq.matches && !forced };
try { const l = localStorage.getItem('loj-lang'); if (TXT[l]) App.lang = l; } catch {}
App.t = k => TXT[App.lang][k];
App.esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
App.money = v => String(v).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0' + App.t('sum');
const STAR = '<svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.7-.7H.7V.7H-.7Z"/><path d="M-1 0 0-1 1 0 0 1Z"/></svg>';
const wall = (c, d, o) => { try { return createWall(c, d, { still: App.calm, ...o }); } catch (e) { console.warn(e.message); return null; } };

/* ---------- Фильм ---------- */
const FILM = {
  tilya: { arch: 1, at: [.5, .52], par: .012, go: .1 },
  court: { at: [.52, .5], atM: [.5, .55], to: [.6, .55], go: .13, par: .022, zoom: .12 },
  suite: { at: [.5, .66], atM: [.5, .52], to: [.5, .5], go: .15, par: .022, zoom: .1 },
  tea: { at: [.5, .62], atM: [.6, .5], to: [.6, .55], go: .1, par: .024, zoom: .12 },
  sunset: { at: [.5, .42], atM: [.52, .5], to: [.53, .4], go: .1, par: .018, zoom: .1 },
};
const names = Object.keys(FILM), EDGE = [0, 1.75, 2.7, 3.65, 4.6, 5.75]; // границы сцен в высотах экрана
const top_ = $('#top'), caps = $('#caps'), film = wall($('#film'), FILM, { wall: true, time: 1.55 });
let goal = 0, v = 0, idx = 0, mx = 0, my = 0, seen = true, raf = 0, last = 0, slowN = 0, jump = null, ready = false, dead = !film;
const unit = () => (top_.offsetHeight - innerHeight) / EDGE[5];
const local = n => { const i = names.indexOf(n); return clamp((v - EDGE[i]) / (EDGE[i + 1] - EDGE[i]), 0, 1); };
const drawCaps = () => { caps.innerHTML = App.t('caps').map(([h, p], i) => `<div class="cap${i === idx ? ' on' : ''}"><h${i ? 2 : 1}>${h}</h${i ? 2 : 1}><p>${p}</p>${i === 2 ? `<a class="btn" href="#rooms">${App.t('n1')}</a>` : i === 4 ? `<a class="btn" href="#book">${App.t('cta')}</a>` : ''}</div>`).join('');
  $('#dots').innerHTML = App.t('scenes').map((s, i) => `<button type="button" data-i="${i}" aria-current="${i === idx}"><i><u></u></i>${s}</button>`).join(''); };
const setIdx = i => {
  if (i === idx && ready) return; const down = i > idx; idx = i; for (const e of ['#stage', '#bar']) $(e).classList.toggle('light', i === 2);
  [...caps.children].forEach((c, k) => c.classList.toggle('on', k === i)); [...$('#dots').children].forEach((b, k) => b.setAttribute('aria-current', k === i));
  if (ready && film && !dead) film.to(names[i], [0, down ? -2.4 : 2.4]); if (dead) flatTo(i);
};
const read = () => {
  const y = scrollY, u = unit(); seen = y < top_.offsetHeight; goal = clamp(y / u, 0, EDGE[5]);
  $('#bar').classList.toggle('solid', y > top_.offsetHeight - 80);
  if (jump === null) { let i = 4; while (i && goal < EDGE[i]) i--; setIdx(i); }
  const mid = y + innerHeight * .4; let here = ''; for (const id of ['rooms', 'house', 'day', 'book']) if ($('#' + id).offsetTop <= mid) here = id;
  $$('nav a').forEach(a => a.classList.toggle('here', a.hash === '#' + here));
};
const hud = () => { const c = caps.firstElementChild, t = local('tilya'); if (idx === 0) { c.style.opacity = ready || dead ? clamp(1.5 - t * 2.6, 0, 1) : 1; c.style.transform = App.calm() ? '' : `scale(${1 + t * .5})`; } else c.style.opacity = c.style.transform = '';
  [...$('#dots').children].forEach((b, i) => b.querySelector('u').style.transform = `scaleX(${local(names[i])})`); };
const tick = now => {
  raf = 0; const gap = now - last, dt = clamp(gap / 1000, 0, .1); 
  if (last && gap > 42 && gap < 400) { if (++slowN > 22) { slowN = 0; film?.slow(); } } else slowN = Math.max(0, slowN - .4);
  last = now; v += (goal - v) * (1 - Math.exp(-dt * 6.5)); if (Math.abs(goal - v) < .0005) v = goal;
  if (film && !dead) { film.st.px += (mx - film.st.px) * (1 - Math.exp(-dt * 3.5)); film.st.py += (my - film.st.py) * (1 - Math.exp(-dt * 3.5)); film.step(dt); if (film.draw(App.calm() ? 1 : now / 1000, App.calm() ? () => 0 : local)) $('#film').classList.add('on'); }
  else flatFit();
  hud(); if (seen && !document.hidden) raf = requestAnimationFrame(tick);
};
const wake = () => { if (!raf && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };

// Запасной вид без WebGL: те же снимки обычными картинками, арка летит на камеру так же
const flat = $('#flat'), q = innerWidth < 800 ? '-m' : '';
const flatInit = () => { if (flat.children.length) return; flat.innerHTML = names.map(n => `<div data-n="${n}"><img src="img/${n}${q}.webp" alt="">${FILM[n].arch ? `<img src="img/arch${q}.webp" alt="">` : ''}</div>`).join(''); $('#film').classList.remove('on'); $('#film').style.display = 'none'; ready = true; setTimeout(() => flatTo(idx), 60); };
const flatTo = i => [...flat.children].forEach((d, k) => { d.classList.toggle('on', k === i); d.style.zIndex = k === i ? 2 : 1; });
const flatFit = () => [...flat.children].forEach((d, i) => { if (Math.abs(i - idx) > 1) return; const a = d.children[0], b = d.children[1]; if (!a.naturalWidth) return;
  const f = fitShot(FILM[names[i]], a.naturalWidth / a.naturalHeight, innerWidth, $('#stage').clientHeight, App.calm() ? 0 : local(names[i])), put = (e, x, y, w) => { e.style.transform = `translate3d(${x}px,${y}px,0) scale(${w / e.naturalWidth})`; };
  put(a, f.x, f.y, f.w); if (b?.naturalWidth) put(b, f.ax, f.ay, f.aw); });
const die = () => { if (ready && dead) return; dead = true; flatInit(); };
$('#film').addEventListener('webglcontextlost', e => { e.preventDefault(); die(); });

if (film) {
  const t0 = performance.now(), start = names[0];
  const first = async () => { read(); const n = names[idx] || start; await film.load(n); await new Promise(r => setTimeout(r, Math.max(0, 650 - performance.now() + t0)));
    if (dead) return; ready = true; film.to(names[idx], [0, -.25]); if (!film.has(names[idx])) film.to(n, [0, -.25]);
    for (const m of names) try { await film.load(m); } catch (e) { console.warn('photo', m); } };
  first().catch(e => { console.warn(e.message); die(); });
  setTimeout(() => { if (!ready) die(); }, 25000);
} else die();

/* ---------- Точные переходы ---------- */
let tw = 0;
const stop = () => { if (!tw) return; cancelAnimationFrame(tw); tw = 0; jump = null; read(); };
App.go = (to, then) => { // to: элемент или функция, возвращающая координату. Цель пересчитывается на каждом кадре
  stop(); const end = typeof to === 'function' ? to : () => { const r = to.getBoundingClientRect(); return r.top + scrollY - (to.dataset.gap ? +to.dataset.gap : parseFloat(getComputedStyle(to).paddingTop) > 90 || to.id === 'rooms' || to.id === 'top' ? 0 : 60); };
  const lim = y => clamp(y, 0, document.documentElement.scrollHeight - innerHeight), a = scrollY, dist = Math.abs(lim(end()) - a), dur = App.calm() ? 0 : clamp(500 + Math.sqrt(dist) * 11, 600, 1500);
  const t0 = performance.now(); if (!dur) { scrollTo(0, lim(end())); return then?.(); }
  jump = 1; const f = now => { const t = clamp((now - t0) / dur, 0, 1), e = t < .5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4; scrollTo(0, a + (lim(end()) - a) * e);
    if (t < 1) tw = requestAnimationFrame(f); else { tw = 0; jump = null; read(); then?.(); } };
  const s = end(); if (s < top_.offsetHeight - innerHeight) { let i = 4; while (i && s / unit() < EDGE[i]) i--; setIdx(i); } else if (scrollY > top_.offsetHeight) setIdx(4);
  tw = requestAnimationFrame(f);
};
for (const n of ['wheel', 'touchstart', 'pointerdown']) addEventListener(n, stop, { passive: true });
addEventListener('keydown', e => { if (/Arrow|Page|Home|End|^ $/.test(e.key)) stop(); });
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const el = $(a.hash); if (!el) return; e.preventDefault(); App.go(el, () => { el.tabIndex = -1; el.focus({ preventScroll: true }); }); });
$('#dots').onclick = e => { const b = e.target.closest('button'); if (b) { const i = +b.dataset.i; App.go(() => (i ? EDGE[i] + .28 : 0) * unit()); } };
addEventListener('scroll', () => { read(); wake(); }, { passive: true }); addEventListener('resize', () => { read(); wake(); }); document.addEventListener('visibilitychange', wake);
if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; });

const burger = $('#burger'), menu = on => { $('#menu').hidden = !on; burger.setAttribute('aria-expanded', on); $('#bar').classList.toggle('open', on); };
burger.onclick = () => menu($('#menu').hidden); $('#menu').addEventListener('click', () => menu(false)); $('#bar').addEventListener('click', e => { if (e.target.closest('a')) menu(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#menu').hidden) { menu(false); burger.focus(); } });

/* ---------- Комнаты ---------- */
const ROOMS = {
  suite: { at: [.5, .6], to: [.45, .5], go: .12, par: .026, zoom: .05 }, oq: { at: [.4, .6], to: [.4, .5], go: .12, par: .026, zoom: .05 },
  adras: { at: [.62, .55], to: [.7, .55], go: .12, par: .026, zoom: .05 }, anor: { at: [.5, .55], to: [.5, .4], go: .12, par: .026, zoom: .05 },
};
const rw = wall($('#room'), ROOMS, { time: 1.35, size: .17 }); let rseen = false, rr = 0, rl = 0, rdead = !rw;
const rtick = now => { rr = 0; const dt = clamp((now - rl) / 1000, 0, .1); rl = now; rw.st.px += (mx - rw.st.px) * (1 - Math.exp(-dt * 3)); rw.st.py += (my - rw.st.py) * (1 - Math.exp(-dt * 3)); rw.step(dt);
  const s = App.calm() ? 0 : .5 - .5 * Math.cos(now / 5200); if (rw.draw(App.calm() ? 1 : now / 1000, () => s)) $('#room').classList.add('on'); if (rseen && !document.hidden && !rdead) rr = requestAnimationFrame(rtick); };
const rwake = () => { if (rw && !rdead && !rr && rseen && !document.hidden) { rl = performance.now(); rr = requestAnimationFrame(rtick); } };
$('#room').addEventListener('webglcontextlost', () => { rdead = true; $('#room').classList.remove('on'); });
document.addEventListener('visibilitychange', rwake);
new IntersectionObserver(es => { rseen = es[0].isIntersecting; if (rseen && rw) { rw.load(App.room).then(async () => { for (const n in ROOMS) await rw.load(n); }).catch(() => {}); rwake(); } }, { rootMargin: '500px' }).observe($('.view'));
App.setRoom = (id, org = [.9, 0]) => { if (id === App.room) return; App.room = id; $('#roomFlat').style.backgroundImage = `url(img/${id}-m.webp)`;
  if (rw && !rdead) { rw.load(id).catch(() => { rdead = true; $('#room').classList.remove('on'); }); rw.to(id, org); rwake(); } drawRooms(); App.subs.forEach(f => f()); };
const type = App.type = id => CFG.rooms.find(r => r.id === id);
const drawRooms = () => {
  const r = type(App.room), box = $('#tabs'), focus = box.contains(document.activeElement);
  if (!box.children.length || box.dataset.l !== App.lang) { box.dataset.l = App.lang; box.innerHTML = CFG.rooms.map(x => `<button type="button" role="radio" data-id="${x.id}" style="--c:${x.color}">${STAR}<b>${x[App.lang][0]}</b><span>${App.money(x.price)}</span></button>`).join(''); }
  [...box.children].forEach(b => { const on = b.dataset.id === r.id; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
  $('#roomInfo').innerHTML = `<p>${r[App.lang][1]}</p><div class="facts"><span>${r.m2} m²</span><span>${App.t('upto')} ${r.cap} ${App.t('people')}</span><span>${App.t('bf')}</span></div><a class="btn" href="#book">${App.t('choose')}</a>`;
  $('#shots').innerHTML = r.img.slice(1).map(i => `<button type="button" data-i="${i}" aria-label="${App.t('more')}"><img src="img/${i}.webp" alt=""></button>`).join('');
};
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) App.setRoom(b.dataset.id); };
$('#tabs').onkeydown = e => { const s = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!s) return; e.preventDefault(); const L = CFG.rooms.map(r => r.id); App.setRoom(L[(L.indexOf(App.room) + s + 4) % 4]); };
const dlg = document.createElement('dialog'); dlg.id = 'zoom'; document.body.append(dlg); dlg.onclick = () => dlg.close();
$('#shots').onclick = e => { const b = e.target.closest('button'); if (b) { dlg.innerHTML = `<img src="img/${b.dataset.i}.webp" alt="${type(App.room)[App.lang][0]}"><button type="button" aria-label="×">×</button>`; dlg.showModal(); } };

/* ---------- Двор ---------- */
const reel = $('#reel');
const turn = () => { if (App.calm()) return; const w = innerWidth; for (const a of reel.children) { const r = a.getBoundingClientRect(), k = clamp((r.left + r.width / 2 - w / 2) / w, -1, 1); a.firstChild.style.transform = `rotateY(${-k * 26}deg) translateZ(${-Math.abs(k) * 60}px)`; a.firstChild.firstChild.style.transform = `translateX(${-k * 7}%)`; } };
const drawReel = () => { const x = reel.scrollLeft; reel.innerHTML = App.t('house').map(([i, h, p]) => `<article><div class="ph"><img src="img/${i}.webp" alt="${h}" width="860" height="1200"></div><h3>${h}</h3><p>${p}</p></article>`).join(''); reel.scrollLeft = x; turn(); };
reel.addEventListener('scroll', turn, { passive: true }); addEventListener('resize', turn);
const by = d => { const s = reel.children[1].offsetLeft - reel.children[0].offsetLeft, n = Math.round(reel.scrollLeft / s) + d, max = reel.scrollWidth - reel.clientWidth; reel.scrollTo({ left: d > 0 && reel.scrollLeft > max - 8 ? 0 : d < 0 && reel.scrollLeft < 8 ? max : n * s, behavior: App.calm() ? 'auto' : 'smooth' }); };
$('#prev').onclick = () => by(-1); $('#next').onclick = () => by(1);
reel.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); by(d); } };

/* ---------- Ваш день ---------- */
const flips = [];
const drawDay = () => {
  const box = $('#parts'), D = App.t('day');
  if (box.dataset.l !== App.lang) { box.dataset.l = App.lang; box.innerHTML = CFG.day.map((L, k) => `<div class="part"><h3>${App.t('parts')[k]}<button type="button" data-k="${k}" data-id="">${App.t('skip')}</button></h3><div class="flip" data-k="${k}"><i class="a"></i><i class="b"></i></div><div role="radiogroup" aria-label="${App.t('parts')[k]}">${L.map(o => `<button type="button" class="opt" role="radio" data-k="${k}" data-id="${o.id}"><span>${o.h}</span><b>${D[o.id][0]}</b><span>${o.price ? App.money(o.price) : App.t('free')}</span><small>${D[o.id][1]}</small></button>`).join('')}</div></div>`).join(''); flips.length = 0; }
  App.day.forEach((id, k) => {
    [...box.children[k].querySelectorAll('.opt')].forEach(b => b.setAttribute('aria-checked', b.dataset.id === id));
    if (flips[k] === id) return; const f = box.children[k].querySelector('.flip'), firstTime = flips[k] === undefined; flips[k] = id; if (!firstTime) f.classList.toggle('t');
    const side = f.children[f.classList.contains('t') ? 1 : 0]; side.classList.toggle('none', !id); side.style.backgroundImage = id ? `url(img/${id}.webp)` : '';
  });
  const on = App.day.map((id, k) => CFG.day[k].find(o => o.id === id)).filter(Boolean); App.dayCost = on.reduce((s, o) => s + o.price, 0); App.dayText = on.map(o => `${o.h} ${D[o.id][0]}`).join(', ');
  $('#dayText').textContent = App.dayText || App.t('dayEmpty'); $('#dayCost').textContent = on.length ? App.dayCost ? App.money(App.dayCost) : App.t('free') : '';
};
$('#parts').onclick = e => { const b = e.target.closest('button'); if (!b) return; App.day[+b.dataset.k] = b.dataset.id; drawDay(); App.subs.forEach(f => f()); };
App.drawDay = drawDay;

/* ---------- Фриз из звёзд ---------- */
$$('.frieze').forEach(f => f.innerHTML = `<svg viewBox="0 0 2240 56">${[...Array(40)].map((_, i) => `<g transform="translate(${28 + i * 56} 28)"><g class="st"><path d="M-19.8-19.8H19.8V19.8H-19.8Z M-28 0 0-28 28 0 0 28Z" fill="${i % 2 ? '#0b8f92' : '#fff'}"/><path d="M-9-9H9V9H-9Z M-12.7 0 0-12.7 12.7 0 0 12.7Z" fill="${i % 2 ? '#fff' : '#f6b52e'}"/></g></g>`).join('')}</svg>`);
const stars = $$('.frieze').map(f => [f, [...f.querySelectorAll('.st')]]);
const spin = () => { if (App.calm()) return; for (const [f, L] of stars) { const r = f.getBoundingClientRect(); if (r.bottom < -40 || r.top > innerHeight + 40) continue; const t = (1 - r.top / innerHeight) * 180; L.forEach((s, i) => s.setAttribute('transform', `rotate(${(t + i * 6) * (i % 2 ? 1 : -1)})`)); } };
addEventListener('scroll', spin, { passive: true });
const rise = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target); } }), { threshold: 0, rootMargin: '0px 0px -4% 0px' });
if (!App.calm()) $$('.head h2,.pick h2,#book>h2,.huge').forEach(e => { e.classList.add('rise'); rise.observe(e); });

/* ---------- Язык и движение ---------- */
const calm = () => { document.documentElement.classList.toggle('calm', App.calm()); $('#motion').hidden = !App.calm(); };
$('#motion').onclick = () => { forced = true; try { localStorage.setItem('loj-motion', '1'); } catch {} calm(); turn(); wake(); rwake(); };
mq.addEventListener?.('change', calm); calm();
App.setLang = l => {
  App.lang = l; document.documentElement.lang = l; try { localStorage.setItem('loj-lang', l); } catch {}
  $$('[data-t]').forEach(e => e.textContent = App.t(e.dataset.t)); $$('#langs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
  burger.ariaLabel = App.t('menu'); $('#prev').ariaLabel = App.t('back'); $('#next').ariaLabel = App.t('fwd'); $('#contacts').textContent = CFG.phone;
  drawCaps(); drawRooms(); drawReel(); drawDay(); App.subs.forEach(f => f());
};
$('#langs').onclick = e => { const l = e.target.dataset.l; if (l) App.setLang(l); };
$('#roomFlat').style.backgroundImage = 'url(img/suite-m.webp)';
App.film = film; App.setLang(App.lang); read(); v = goal; spin(); wake();
}
