// Меню, карточка десерта и корзина. Корзина хранится только в этом браузере.
const Cart = (() => {
  const dlg = $('#cart'); let items = store.get('cart', []).filter(i => i && i.key && Array.isArray(i.name) && i.price > 0 && i.n > 0), mode = 'pick', form = {}, order = null;
  const save = () => { store.set('cart', items); const n = items.reduce((a, i) => a + i.n, 0), b = $('#cartN'); if (b.textContent !== String(n)) { b.textContent = n; b.animate?.([{ transform: 'scale(1.7)' }, { transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.2,1.6,.4,1)' }) } };
  const sum = () => items.reduce((a, i) => a + i.n * i.price, 0), total = () => sum() + (mode === 'del' ? CFG.delivery : 0);
  function add(o, n = 1) { const f = items.find(i => i.key === o.key); f ? f.n += n : items.push({ ...o, n }); save(); toast(T('added', { x: L(o.name) })) }
  function times() { const h = +new Date().toLocaleString('en-GB', { timeZone: 'Asia/Tashkent', hour: '2-digit', hour12: false }) % 24, a = [T('cart.asap')]; for (let k = Math.max(CFG.open, h + 1); k < CFG.close; k++) a.push(`${T('today')}, ${k}:00`); return a.slice(0, 9) }
  function keep() { $$('input,select', dlg).forEach(e => { if (e.id) form[e.id] = e.value }) }
  function draw() {
    const x = `<button type="button" class="x" data-x aria-label="${T('close')}"></button>`;
    if (order) { dlg.innerHTML = `${x}<h2>${T('ok.h')}</h2><div class="ticket"><b>${T('ok.n', { n: order.no })}</b>${order.items.map(i => `<div><span>${esc(L(i.name))}${i.note ? `<small>${esc(L(i.note))}</small>` : ''}</span><i>× ${i.n}</i></div>`).join('')}<hr><div><span>${esc(order.how)}</span></div><div><span>${esc(order.name)}</span><i>${esc(order.phone)}</i></div><div class="tt"><span>${T('cart.total')}</span><b>${money(order.total)}</b></div></div><p>${T('ok.p')}</p><button type="button" class="btn" data-x>${T('ok.b')}</button>`; return }
    if (!items.length) { dlg.innerHTML = `${x}<h2>${T('cart.h')}</h2><p>${T('cart.empty')}</p><button type="button" class="btn" data-menu>${T('cart.menu')}</button>`; return }
    dlg.innerHTML = `${x}<h2>${T('cart.h')}</h2><div class="rows">${items.map((i, k) => `<div class="row"><img src="img/${esc(i.img)}.webp" alt=""><div><b>${esc(L(i.name))}</b>${i.note ? `<small>${esc(L(i.note))}</small>` : ''}<span>${money(i.price * i.n)}</span></div><div class="qty"><button type="button" data-q="${k},-1" aria-label="${T('minus')}">−</button><i>${i.n}</i><button type="button" data-q="${k},1" aria-label="${T('plus')}">+</button></div></div>`).join('')}</div>
    <form id="coForm" novalidate><div class="chips" role="group">${['pick', 'del'].map(m => `<button type="button" data-mode="${m}" aria-pressed="${m === mode}">${T('cart.' + m)}${m === 'del' ? ', ' + money(CFG.delivery) : ''}</button>`).join('')}</div>
    <label for="coName">${T('cart.name')}</label><input id="coName" autocomplete="name"><label for="coPhone">${T('cart.phone')}</label><input id="coPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+998 90 123 45 67">${mode === 'del' ? `<label for="coAddr">${T('cart.addr')}</label><input id="coAddr" autocomplete="street-address">` : ''}<label for="coTime">${T('cart.time')}</label><select id="coTime">${times().map(t => `<option>${t}</option>`).join('')}</select><p class="err" id="coErr" role="alert"></p>
    <div class="boxSum"><div><span>${T('cart.total')}</span><b>${money(total())}</b></div><button class="btn">${T('cart.send')}</button></div></form>`;
    for (const k in form) { const e = $('#' + k, dlg); if (e && (e.tagName !== 'SELECT' || [...e.options].some(o => o.value === form[k]))) e.value = form[k] }
  }
  function open() { order = null; draw(); if (!dlg.open) dlg.showModal() }
  dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.closest('[data-x]')) { keep(); return dlg.close() }
    if (e.target.closest('[data-menu]')) { dlg.close(); return goSection('menu') }
    const q = e.target.closest('[data-q]'), m = e.target.closest('[data-mode]');
    if (q) { keep(); const [k, d] = q.dataset.q.split(',').map(Number); items[k].n += d; if (items[k].n < 1) items.splice(k, 1); save(); draw(); $(`[data-q="${k},${d}"]`, dlg)?.focus() }
    if (m) { keep(); mode = m.dataset.mode; draw(); $(`[data-mode=${mode}]`, dlg).focus() }
  });
  dlg.addEventListener('submit', e => {
    e.preventDefault(); keep(); let ph = (form.coPhone || '').replace(/\D/g, ''); if (ph.length === 12 && ph.startsWith('998')) ph = ph.slice(3);
    const bad = !form.coName?.trim() ? ['cart.errN', 'coName'] : ph.length !== 9 ? ['cart.err', 'coPhone'] : mode === 'del' && !form.coAddr?.trim() ? ['cart.errA', 'coAddr'] : null;
    if (bad) { $('#coErr').textContent = T(bad[0]); $('#' + bad[1]).focus(); return }
    order = { no: 100 + Math.floor(Math.random() * 900), items, name: form.coName.trim(), phone: '+998 ' + ph.replace(/(..)(...)(..)(..)/, '$1 $2 $3 $4'), how: `${T('cart.' + mode)}: ${form.coTime}${mode === 'del' ? ', ' + form.coAddr.trim() : ''}`, total: total() };
    items = []; form = {}; save(); draw(); dlg.scrollTop = 0;
  });
  $('#cartOpen').onclick = open; onLang.push(() => { if (dlg.open) { keep(); draw() } }); save();
  return { add, open };
})();

(() => {
  let cat = 'all'; const grid = $('#grid'), dlg = $('#dlg'); let cur = null, n = 1;
  const size = m => m.ml ? `${m.ml} ${T('ml')}` : `${m.g} ${T('g')}`;
  function draw() {
    $('#cats').innerHTML = Object.entries(CFG.cats).map(([k, v]) => `<button type="button" data-cat="${k}" aria-pressed="${k === cat}">${L(v)}</button>`).join('');
    grid.innerHTML = CFG.menu.map((m, i) => `<article class="card${m.dark ? ' dark' : ''}" data-id="${m.id}" style="--c:${m.c};--w:${m.w}%"${cat !== 'all' && m.cat !== cat ? ' hidden' : ''}><button type="button" class="pic" data-open="${m.id}" aria-label="${esc(L(m.name))}"><img src="img/${m.img}.webp" alt="" loading="lazy" draggable="false"></button><h3>${esc(L(m.name))}</h3><div class="buy"><b>${money(m.price)}</b><button type="button" class="plus" data-add="${m.id}" aria-label="${T('add')}: ${esc(L(m.name))}">+</button></div></article>`).join('');
  }
  onLang.push(() => { draw(); if (dlg.open) card() });
  $('#cats').onclick = e => {
    const b = e.target.closest('[data-cat]'); if (!b || b.dataset.cat === cat) return; cat = b.dataset.cat; $$('#cats button').forEach(x => x.setAttribute('aria-pressed', x === b));
    // плитки переезжают на новые места, а не перескакивают
    const was = new Map($$('.card', grid).filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()]));
    $$('.card', grid).forEach((c, i) => c.hidden = cat !== 'all' && CFG.menu[i].cat !== cat);
    if (!calm) $$('.card', grid).filter(c => !c.hidden).forEach((c, i) => { const a = was.get(c), z = c.getBoundingClientRect(); c.animate(a ? [{ transform: `translate(${a.left - z.left}px,${a.top - z.top}px)` }, { transform: 'none' }] : [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: a ? 0 : i * 25, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' }) });
  };
  const buy = (m, k) => Cart.add({ key: m.id, img: m.img, name: m.name, price: m.price }, k);
  function card() { const m = cur; dlg.style.setProperty('--c', m.c); dlg.className = m.dark ? 'dark' : ''; dlg.innerHTML = `<button type="button" class="x" data-x aria-label="${T('close')}"></button><div class="pic"><img src="img/${m.img}.webp" alt="" style="width:${Math.min(86, m.w + 6)}%"></div><div class="txt"><h2>${esc(L(m.name))}</h2><p>${esc(L(m.d))}</p><p class="al">${size(m)}. ${T('al', { x: L(m.al) })}</p><div class="buy"><div class="qty"><button type="button" data-n="-1" aria-label="${T('minus')}">−</button><i>${n}</i><button type="button" data-n="1" aria-label="${T('plus')}">+</button></div><button type="button" class="btn" data-ok>${T('add')}, ${money(m.price * n)}</button></div></div>` }
  grid.addEventListener('click', e => { const o = e.target.closest('[data-open]'), a = e.target.closest('[data-add]'); if (a) buy(CFG.menu.find(m => m.id === a.dataset.add), 1); if (o) { cur = CFG.menu.find(m => m.id === o.dataset.open); n = 1; card(); dlg.showModal() } });
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-x]')) return dlg.close(); const b = e.target.closest('[data-n]'); if (b) { n = clamp(n + +b.dataset.n, 1, 20); card(); $(`[data-n="${b.dataset.n}"]`, dlg).focus() } if (e.target.closest('[data-ok]')) { buy(cur, n); dlg.close() } });
  // наклон десерта за курсором
  const tilt = (root, sel) => root.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || calm) return; const p = e.target.closest(sel); if (!p) return; const r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; p.style.setProperty('--ry', (x * 34).toFixed(1) + 'deg'); p.style.setProperty('--rx', (-y * 26).toFixed(1) + 'deg') });
  tilt(grid, '.pic'); tilt(dlg, '.pic'); grid.addEventListener('pointerout', e => { const p = e.target.closest('.pic'); if (p && !p.contains(e.relatedTarget)) { p.style.removeProperty('--rx'); p.style.removeProperty('--ry') } });
  // плитки въезжают при прокрутке; без наблюдателя они просто видны
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seen.unobserve(e.target); if (!calm) $('img', e.target).animate([{ transform: 'translateY(60%) rotate(-24deg) scale(.5)' }, { transform: 'none' }], { duration: 750, easing: 'cubic-bezier(.2,1.35,.35,1)', delay: ([...grid.children].indexOf(e.target) % 4) * 70, fill: 'backwards' }) } }), { threshold: .15 });
  onLang.push(() => $$('.card', grid).forEach(c => seen.observe(c)));
})();
