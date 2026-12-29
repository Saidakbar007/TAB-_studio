{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
let L = store.get('tab-lang') === 'uz' ? 1 : 0;
const T = a => a[L], num = n => String(n).replace('.', ',');
const promo = new Date() < new Date(PROMO_END + 'T23:59:59+05:00');
$$('.promo').forEach(e => e.hidden = !promo);

/* Анимация. Если в системе выключены эффекты, плитки сменяются мягко и есть кнопка */
const mq = matchMedia('(prefers-reduced-motion:reduce)');
let calm = mq.matches && store.get('tab-motion') !== 'on';
const setCalm = () => { root.classList.toggle('calm', calm); $('#motion').hidden = !calm; };
$('#motion').onclick = () => { calm = false; store.set('tab-motion', 'on'); setCalm(); build(); wave(); kick(); };
setCalm();

/* Стена плиток: TAB в среднем ряду, вокруг кадры демо */
const wall = $('#wall'), order = ['gulxan', 'tishvoy', 'visol', null, null, null, 'murabbo', 'molaria', 'qirq', 'lojuvard', 'qirmizi', 'mayin', 'shafaq'];
let tiles = [], spare = [];
const paint = (face, id) => { face.style.backgroundImage = `url(img/${id}-s.webp)`; };
function flip(t, id) {
  const back = t.faces[t.side ^ 1], now = t.faces[t.side];
  if (id) { paint(back, id); back.textContent = ''; } else { back.style.backgroundImage = ''; back.textContent = t.letter; }
  t.side ^= 1; t.id = id; t.b.setAttribute('aria-label', id ? DEMOS.find(d => d.id === id).name : t.letter);
  if (calm) { back.classList.remove('off'); now.classList.add('off'); } else { t.turn += 180; t.in.style.transform = `rotateY(${t.turn}deg)`; }
}
function build() {
  spare = order.slice(9); tiles = []; wall.textContent = '';
  for (let i = 0; i < 9; i++) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tile'; b.innerHTML = '<span><i></i><i class="off"></i></span>';
    const t = { b, in: b.firstChild, faces: $$('i', b), side: 0, turn: 0, letter: 'TAB'[i - 3] || '', id: null };
    t.faces[0].textContent = t.letter; if (t.letter) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
    b.onclick = () => t.id && open(t.id, b); wall.append(b); tiles.push(t);
  }
}
let waveT = [];
function wave() {   // вступление: белые плитки одна за другой переворачиваются в кадры
  waveT.forEach(clearTimeout);
  waveT = [0, 1, 2, 8, 7, 6].map((i, n) => setTimeout(() => flip(tiles[i], order[i]), 350 + n * 170));
}
build();
Promise.race([Promise.all(order.filter(Boolean).map(id => { const m = new Image(); m.src = `img/${id}-s.webp`; return m.decode().catch(() => {}); })), new Promise(r => setTimeout(r, 2000))]).then(wave);
let beat = 0;
setInterval(() => {
  if (document.hidden || view.open || scrollY > innerHeight * .5) return;
  beat++;
  if (beat % 4 === 3) { [3, 4, 5].forEach((i, n) => { setTimeout(() => { const id = spare[n]; if (id && !tiles[i].id) flip(tiles[i], id); }, n * 140); setTimeout(() => { if (tiles[i].id) flip(tiles[i], null); }, 2100 + n * 140); }); return; }
  const t = tiles[[0, 7, 2, 6, 1, 8][beat % 6]]; if (!t.id) return;
  const old = t.id; spare.push(old); flip(t, spare.shift());
}, 2600);

/* Прокрутка: влетаем в белую плитку A, экраны проектов едут внутри окон */
const home = $('#home'), say = $('.say'), whead = $('#works .head'); let zoom = 0, raf = 0, last = 0, g = null;
function measure() {
  wall.style.transform = ''; const s = tiles[4].b.offsetWidth, st = $('.stage').getBoundingClientRect(), w = wall.getBoundingClientRect();
  g = { s, dx: innerWidth / 2 - (w.left + w.width / 2), dy: st.height / 2 - (w.top - st.top + w.height / 2), k: 1.25 * Math.max(innerWidth, st.height) / s };
}
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
function frame(t) {
  raf = 0; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; let moving = false;
  if (!calm) {
    const goal = clamp(scrollY / Math.max(1, home.offsetHeight - innerHeight));
    zoom += (goal - zoom) * (1 - Math.exp(-dt * 11)); if (Math.abs(goal - zoom) < .0006) zoom = goal; else moving = true;
    const e = clamp(zoom / .92), k = Math.exp(Math.log(g.k) * e * e * (1.6 - .6 * e)), m = clamp((k - 1) / (g.k * .35)), mm = m * (2 - m);
    wall.style.transform = zoom ? `translate(${g.dx * mm}px,${g.dy * mm}px) scale(${k})` : '';
    const a = 1 - clamp((zoom - .3) / .3); tiles[4].faces.forEach(f => f.style.color = `rgba(34,62,161,${a})`);
    if (zoom > .12 && tiles[4].id) flip(tiles[4], null);
    say.style.opacity = 1 - clamp(zoom / .28); say.style.visibility = zoom > .3 ? 'hidden' : '';
    whead.style.opacity = clamp((zoom - .72) / .2); whead.style.visibility = zoom < .72 ? 'hidden' : '';
  }
  for (const c of cases) {
    const r = c.el.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) continue;
    const img = $('img', c.scr); if (!img || !c.long || calm) { if (img && calm) img.style.transform = ''; continue; }
    const p = clamp((innerHeight * .3 - c.scr.getBoundingClientRect().top + c.over()) / (innerHeight * 1.2));
    const goal = -Math.max(0, img.offsetHeight - c.scr.offsetHeight) * p * .8;
    c.y += (goal - c.y) * (1 - Math.exp(-dt * 6)); if (Math.abs(goal - c.y) > .5) moving = true;
    img.style.transform = `translate3d(0,${c.y}px,0)`;
  }
  if (moving) kick();
}
function kick() { if (!raf) { raf = requestAnimationFrame(frame); } }

/* Реальные проекты */
const cases = CASES.map(c => {
  const el = document.createElement('article'); el.className = 'case'; el.style.cssText = `--bg:${c.bg};--fg:${c.ink};--soft:${c.soft}`; $('#cases').append(el);
  const o = { c, el, y: 0, tab: 0, long: true }; return o;
});
// насколько соседний проект уже накрыл этот: пока панель закреплена, окно продолжает листаться
cases.forEach((o, i) => o.over = () => { const n = cases[i + 1]?.el || $('#demos'); const r = n.getBoundingClientRect(); return clamp((innerHeight - r.top) / innerHeight) * innerHeight; });
function drawCases() {
  for (const o of cases) {
    const c = o.c; o.el.innerHTML = `<div class="txt"><div><h3>${c.name}</h3><small>${T(c.place)}</small></div><p>${T(c.say)}</p><ul>${c.has.map(h => `<li>${T(h)}</li>`).join('')}</ul><a class="btn" href="${c.url}" target="_blank" rel="noopener">${c.host}</a></div>
<div class="show"><div class="win"><div class="tabs" role="tablist" aria-label="${c.name}">${c.tabs.map((t, i) => `<button type="button" role="tab" id="${c.id}-t${i}" aria-controls="${c.id}-s">${T(t[1])}</button>`).join('')}</div><div class="scr" role="tabpanel" id="${c.id}-s"></div></div><div class="ph"><img src="img/${c.id}-m.webp" width="440" height="952" loading="lazy" alt="${c.name}, ${L ? 'telefonda' : 'на телефоне'}"></div></div>`;
    o.scr = $('.scr', o.el); const bs = $$('[role=tab]', o.el);
    const pick = i => { o.tab = i; o.y = 0; o.long = i === 0; bs.forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; }); o.scr.setAttribute('aria-labelledby', bs[i].id); o.scr.innerHTML = `<img src="img/${c.tabs[i][0]}.webp" alt="${c.name}: ${T(c.tabs[i][1])}">`; $('img', o.scr).onload = kick; kick(); };
    bs.forEach((b, i) => { b.onclick = () => pick(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + bs.length) % bs.length; pick(n); bs[n].focus(); } }; });
    pick(o.tab);
  }
}

/* Демо */
let niche = 'all';
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
function drawDemos(anim) {
  $('#filter').innerHTML = [['all', S.all], ...Object.entries(NICHES)].map(([k, v]) => `<button type="button" data-n="${k}" aria-pressed="${k === niche}">${T(v)}</button>`).join('');
  $$('#filter button').forEach(b => b.onclick = () => { niche = b.dataset.n; drawDemos(true); $(`#filter [data-n=${niche}]`).focus(); });
  $('#grid').innerHTML = DEMOS.filter(d => niche === 'all' || d.n === niche).map(d => `<a class="card${anim && !calm ? ' wait' : ''}" href="#${d.id}" data-id="${d.id}"><span class="pic"><picture><source media="(max-width:820px)" srcset="img/${d.id}-m.webp"><img src="img/${d.id}-d.webp" loading="lazy" alt=""></picture><em>${L ? 'Demoni ochish' : 'Открыть демо'}</em></span><span class="cap"><b>${d.name}</b><span>${T(d.kind)}</span><span class="d">${T(d.say)}</span></span></a>`).join('');
  $$('.card').forEach(a => { a.onclick = e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); open(a.dataset.id, $('.pic', a)); }; if (a.classList.contains('wait')) requestAnimationFrame(() => io.observe(a)); });
}

/* Просмотр демо внутри сайта */
const view = $('#view'), hold = $('#hold'); view.open = false; let cur = null, back = null, phone = false;
function load(id) {
  const d = DEMOS.find(x => x.id === id); cur = id; $('#vname').textContent = d.name; $('#vkind').textContent = T(d.kind);
  hold.innerHTML = `<div class="fr${phone ? ' phone' : ''}"><iframe title="${d.name}, ${T(S.demo)}" src="d/${id}/index.html" allow="fullscreen"></iframe><div class="cover" style="background-image:url(img/${id}-${phone || innerWidth < 820 ? 'm' : 'd'}.webp)"><span>${T(S.load)}</span></div></div>`;
  const fr = hold.firstChild, done = () => fr.classList.add('ok'); $('iframe', fr).onload = () => setTimeout(done, 500); setTimeout(done, 12000);
}
function open(id, from) {
  if (location.hash !== '#' + id) try { history[view.open ? 'replaceState' : 'pushState'](null, '', '#' + id); } catch {}
  if (view.open) return load(id);
  menu(false); view.open = true; back = document.activeElement; view.hidden = false; document.body.style.overflow = 'hidden'; $('#page').inert = true; load(id); $('#vclose').focus({ preventScroll: true });
  if (from && !calm) { const r = from.getBoundingClientRect(); view.animate([{ clipPath: `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px)` }, { clipPath: 'inset(0px 0px 0px 0px)' }], { duration: 650, easing: 'cubic-bezier(.2,.75,.15,1)' }); }
}
function shut(to) {
  if (!view.open) return; view.open = false; $('#page').inert = false; document.body.style.overflow = '';
  const id = cur, end = () => { view.hidden = true; hold.textContent = ''; };
  const c = $(`.card[data-id=${id}] .pic`), r = c?.getBoundingClientRect();
  if (calm || to || !r || r.bottom < 0 || r.top > innerHeight) end();
  else view.animate([{ clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px)` }], { duration: 480, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = end;
  if (location.hash === '#' + id) try { history.replaceState(null, '', '#demos'); } catch {}
  if (back?.isConnected && back !== document.body) back.focus({ preventScroll: true }); kick();
}
const step = n => open(DEMOS[(DEMOS.findIndex(d => d.id === cur) + n + DEMOS.length) % DEMOS.length].id);
$('#vclose').onclick = () => shut(); $('#vprev').onclick = () => step(-1); $('#vnext').onclick = () => step(1);
$('#want').onclick = () => { $('#like').value = cur; text(); shut(true); go('contact'); };
$$('.dev button').forEach(b => b.onclick = () => { phone = b.dataset.w === 'phone'; dev(); hold.firstChild?.classList.toggle('phone', phone); });
const dev = () => $$('.dev button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.w === 'phone') === phone)); dev();
addEventListener('keydown', e => { if (e.key === 'Escape') { shut(); menu(false); } });

/* Цены */
function drawPrices() {
  const price = (a, b) => `<span class="p">${T(S.from)} ${num(promo ? b : a)} ${T(S.mln)}</span>`;
  $('#prices').innerHTML = PRICES.map(([h, rows]) => `<div><h3>${T(h)}</h3>${rows.map(([n, t, a, b]) => `<div class="row"><span>${T(n)}</span>${price(a, b)}<small>${T(t)}</small><span>${promo ? `<s>${num(a)} ${T(S.pmln)}</s>` : ''}</span></div>`).join('')}</div>`).join('');
  $('#packs').innerHTML = PACKS.map(([n, w, a, b]) => `<div><b>${T(n)}</b><span>${T(w)}</span><strong>${num(b)} <small>${T(S.pmln)}</small></strong><s>${num(a)} ${T(S.pmln)}</s></div>`).join('');
}

/* Заявка */
let kind = 2;
function drawForm() {
  $('#kinds').innerHTML = KINDS.map((k, i) => `<label for="k${i}"><input type="radio" name="kind" id="k${i}" value="${i}"${i === kind ? ' checked' : ''}>${T(k)}</label>`).join('');
  $$('#kinds input').forEach(r => r.onchange = () => { kind = +r.value; text(); });
  const v = $('#like').value; $('#like').innerHTML = `<option value="">${T(S.none)}</option>` + DEMOS.map(d => `<option value="${d.id}">${d.name}, ${T(d.kind)}</option>`).join(''); $('#like').value = v;
}
function text() {
  const d = DEMOS.find(x => x.id === $('#like').value), b = $('#biz').value.trim(), t = $('#task').value.trim();
  $('#text').textContent = [T(S.hi), `${T(S.need)}: ${T(KINDS[kind])}`, d && `${T(S.like)}: ${d.name} (${T(d.kind)})`, b && `${T(S.biz)}: ${b}`, t && `${T(S.task)}: ${t}`].filter(Boolean).join('\n');
}
$('#brief').addEventListener('input', text); $('#brief').onsubmit = e => e.preventDefault();
$('#copy').onclick = async () => { try { await navigator.clipboard.writeText($('#text').textContent); $('#how').textContent = T(S.ok); } catch { const r = document.createRange(); r.selectNodeContents($('#text')); getSelection().removeAllRanges(); getSelection().addRange(r); $('#how').textContent = T(S.no); } };
if (CONTACT.telegram) { $('#tg').hidden = false; $('#tg').href = 'https://t.me/' + CONTACT.telegram; }
if (CONTACT.phone) { $('#tel').hidden = false; const a = document.createElement('a'); a.href = 'tel:' + CONTACT.phone.replace(/[^+\d]/g, ''); a.textContent = CONTACT.phone; $('#tel').append(a); }

/* Язык */
const RU = {}; $$('[data-t]').forEach(e => RU[e.dataset.t] = e.innerHTML); $$('[data-p]').forEach(e => RU[e.dataset.p] = e.placeholder);
function lang(l) {
  L = l; store.set('tab-lang', l ? 'uz' : 'ru'); root.lang = l ? 'uz' : 'ru'; const D = l ? UZ : RU;
  $$('[data-t]').forEach(e => e.innerHTML = D[e.dataset.t]); $$('[data-p]').forEach(e => e.placeholder = D[e.dataset.p]);
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.l === 'uz') === !!l));
  drawCases(); drawDemos(); drawPrices(); drawForm(); text(); if (cur && view.open) $('#vkind').textContent = T(DEMOS.find(d => d.id === cur).kind); measure(); kick();
}
$$('.lang button').forEach(b => b.onclick = () => lang(b.dataset.l === 'uz' ? 1 : 0));

/* Меню и переходы */
const nav = $('#nav'), bur = $('#burger'), menu = v => { nav.classList.toggle('on', v); bur.setAttribute('aria-expanded', v); };
bur.onclick = () => menu(!nav.classList.contains('on'));
function go(id, now) {
  const e = $('#' + id); if (!e) return; menu(false);
  const y = id === 'home' ? 0 : e.getBoundingClientRect().top + scrollY - $('#top').offsetHeight + 1;
  scrollTo({ top: y, behavior: now || calm ? 'instant' : 'smooth' }); if (!now) try { history.replaceState(null, '', '#' + id); } catch {}
}
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]:not(.card)'); if (a) { e.preventDefault(); go(a.hash.slice(1)); } });
const route = first => { const h = location.hash.slice(1); if (DEMOS.some(d => d.id === h)) { if (first) go('demos', true); if (cur !== h || !view.open) open(h); } else { shut(true); if (h && $('#' + CSS.escape(h))) go(h, true); } };
addEventListener('hashchange', () => route()); addEventListener('popstate', () => route());
addEventListener('scroll', kick, { passive: true });
let ww = innerWidth; addEventListener('resize', () => { if (innerWidth !== ww || innerWidth > 820) { ww = innerWidth; measure(); } kick(); });

lang(L); if (!calm) $$('.card').forEach(a => { if (a.getBoundingClientRect().top > innerHeight) { a.classList.add('wait'); io.observe(a); } });
document.fonts?.ready.then(() => { measure(); kick(); });
/* Новая версия страницы не стирает то, что человек уже написал */
const hot = window.claude?.hot, ids = ['like', 'biz', 'task'];
hot?.snapshot?.(() => ({ kind, v: ids.map(i => $('#' + i).value) }));
const start = d => { if (d?.v) { kind = d.kind; ids.forEach((i, n) => $('#' + i).value = d.v[n]); drawForm(); text(); } };
hot?.ready ? hot.ready(start) : start(hot?.data);
if (location.hash) route(true);
}
