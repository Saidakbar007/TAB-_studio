// Запись: несколько процедур подряд, у каждого мастера своя занятость. Данные живут только в браузере посетителя.
window.Booking = (() => {
  const $ = s => document.querySelector(s), G = CFG.groups, esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  let cart = [], pref = {}, day = 0, time = null, done = null, shade = null, tried = false, store = [], msg = '';
  try { store = JSON.parse(localStorage.getItem('mayin-bookings')) || []; } catch (e) {}
  const save = () => { try { localStorage.setItem('mayin-bookings', JSON.stringify(store)); } catch (e) {} };
  const now = () => new Date(Date.now() + CFG.utcOffset * 36e5);     // время салона, читаем через getUTC*
  const date = d => { const n = now(); return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + d)); };
  const key = d => date(d).toISOString().slice(0, 10);
  const WD = { ru: ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], uz: ['yak', 'du', 'se', 'chor', 'pay', 'ju', 'shan'] };
  const MN = { ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'] };
  const dlong = k => { const [y, m, d] = k.split('-').map(Number); return LANG === 'ru' ? `${d} ${MN.ru[m - 1]}` : `${d}-${MN.uz[m - 1]}`; };
  const has = id => cart.includes(id), total = () => cart.reduce((s, i) => s + ITEM[i].price, 0), mins = () => cart.reduce((s, i) => s + ITEM[i].min, 0);
  const stages = () => G.map(g => ({ g, min: cart.filter(i => ITEM[i].g === g).reduce((s, i) => s + ITEM[i].min, 0) })).filter(s => s.min);

  function busy(name, k) {                            // выдуманная занятость, одинаковая при каждом открытии
    let h = 7; for (const c of name + k) h = (h * 31 + c.charCodeAt(0)) >>> 0; const rnd = () => (h = (h * 1103515245 + 12345) >>> 0) / 4294967296, out = [];
    for (let t = CFG.open + Math.floor(rnd() * 4) * 30; t < CFG.close - 60;) { const l = 60 + Math.floor(rnd() * 3) * 30; out.push([t, t + l]); t += l + 90 + Math.floor(rnd() * 7) * 30; }
    store.filter(b => b.day === k).forEach(b => b.parts.forEach(p => p.m === name && out.push([p.a, p.b]))); return out;
  }
  function plan(k, t) {                               // кто примет, если прийти в t; null, если окна нет
    const out = [];
    for (const s of stages()) {
      const a = t, b = t + s.min, want = pref[s.g.id], ms = want == null ? s.g.masters : [s.g.masters[want]];
      const m = ms.find(m => busy(m[0], k).every(([x, y]) => b <= x || a >= y)); if (!m || b > CFG.close) return null;
      out.push({ g: s.g.id, m: m[0], a, b }); t = b;
    }
    return out;
  }
  function slots(d) { const n = now(), min = d ? 0 : n.getUTCHours() * 60 + n.getUTCMinutes() + CFG.leadMinutes, out = []; for (let t = CFG.open; t < CFG.close; t += CFG.step) if (t >= min && plan(key(d), t)) out.push(t); return out; }

  function render() {
    $('#svc').innerHTML = G.map(g => `<div><h4>${L(g)}</h4>${g.items.map(i => `<button type="button" id="s-${i.id}" data-i="${i.id}" aria-pressed="${has(i.id)}" class="${has(i.id) ? 'on' : ''}">${L(i)}<span>${money(i.price)}</span></button>`).join('')}</div>`).join('');
    const st = stages(); $('#mf').hidden = !st.length;
    $('#masters').innerHTML = st.map(({ g }) => `<div><em>${L(g)}</em>` + (g.masters.length > 1 ? `<button type="button" class="chip" data-g="${g.id}" aria-pressed="${pref[g.id] == null}">${T('any')}</button>` : '') + g.masters.map((m, i) => `<button type="button" class="chip" data-g="${g.id}" data-m="${i}" aria-pressed="${pref[g.id] === i || g.masters.length < 2}">${m[LANG === 'ru' ? 0 : 1]}</button>`).join('') + '</div>').join('');
    const sc = $('#days').scrollLeft;
    $('#days').innerHTML = Array.from({ length: CFG.daysAhead }, (_, d) => { const t = date(d); return `<button type="button" class="chip" data-d="${d}" aria-pressed="${d === day}">${d === 0 ? T('today') : d === 1 ? T('tmr') : WD[LANG][t.getUTCDay()]}<b>${t.getUTCDate()}</b></button>`; }).join(''); $('#days').scrollLeft = sc;
    const sl = cart.length ? slots(day) : []; if (time != null && !sl.includes(time)) time = null;
    $('#times').innerHTML = !cart.length ? `<p>${T('need')}</p>` : sl.length ? sl.map(t => `<button type="button" class="chip" data-t0="${t}" aria-pressed="${t === time}">${hm(t)}</button>`).join('') : `<p>${T('none')}</p>`;
    ticket(); pill();
  }
  const nm = () => $('#nm').value.trim(), ph = () => { let d = $('#ph').value.replace(/\D/g, ''); if (d.length === 12 && d.startsWith('998')) d = d.slice(3); return d.length === 9 ? '+998 ' + d.replace(/(..)(...)(..)(..)/, '$1 $2 $3 $4') : ''; };
  const who = m => { for (const g of G) for (const x of g.masters) if (x[0] === m) return x[LANG === 'ru' ? 0 : 1]; return m; };
  function errs() { return { svc: !cart.length, time: time == null, nm: nm().length < 2, ph: !ph() }; }

  function ticket() {
    const t = $('#ticket');
    if (done) {
      const b = done;
      t.innerHTML = `<h3>${T('ok')}</h3><ul>${b.parts.map(p => `<li><span>${L(G.find(g => g.id === p.g))}, ${who(p.m)}</span><span>${hm(p.a)}–${hm(p.b)}</span></li>`).join('')}</ul><p class="t">${dlong(b.day)}, ${hm(b.parts[0].a)}</p><p>${money(b.sum)}</p><div class="cut"></div><p>${T('admin')}</p><div class="note"><b>${T('nw')}: ${dlong(b.day)}, ${hm(b.parts[0].a)}</b>${esc(b.name)}, ${esc(b.phone)}<br>${b.items.map(i => L(ITEM[i])).join(', ')}${b.shade ? ' (' + L(CFG.shades.find(s => s.id === b.shade)).toLowerCase() + ')' : ''}<br>${money(b.sum)}</div><p style="font-size:15px;margin-bottom:14px">${T('okd')}</p><button type="button" class="btn inv big" id="again">${T('again')}</button><button type="button" class="plain" id="cancel">${T('cancel')}</button>`;
      return cut();
    }
    const e = tried ? errs() : {};
    t.innerHTML = `<h3>${T('visit')}</h3>` + (msg ? `<p style="margin-bottom:12px">${msg}</p>` : '') + (cart.length ? `<ul>${cart.map(i => `<li><span>${L(ITEM[i])}${shade && ITEM[i].id === shade.service ? ', ' + L(shade).toLowerCase() : ''}</span><span>${money(ITEM[i].price)}</span></li>`).join('')}<li><span>${T('dur')}</span><span>${dur(mins())}</span></li>${time != null ? `<li><span>${T('when')}</span><span>${dlong(key(day))}, ${hm(time)}–${hm(time + mins())}</span></li>` : ''}</ul>` : `<p>${T('empty')}</p>`)
      + `<div class="cut"></div><p>${T('total')}</p><p class="t">${money(total())}</p>` + (e.svc ? `<span class="err">${T('eSvc')}</span>` : e.time ? `<span class="err">${T('eTime')}</span>` : '') + `<button type="button" class="btn inv big" id="send" style="margin-top:18px">${T('book')}</button>`;
    ['nm', 'ph'].forEach(k => { const l = $('#' + k).parentNode; l.classList.toggle('bad', !!e[k]); l.querySelector('.err')?.remove(); $('#' + k).setAttribute('aria-invalid', !!e[k]); if (e[k]) l.insertAdjacentHTML('beforeend', `<span class="err">${T(k === 'nm' ? 'eName' : 'ePhone')}</span>`); });
    cut();
  }
  const cut = () => { const t = $('#ticket'), c = t.querySelector('.cut'); if (c) t.style.setProperty('--cut', c.offsetTop - t.offsetTop * (c.offsetParent !== t) + 'px'); };
  const pillEl = document.createElement('a'); pillEl.id = 'pill'; pillEl.className = 'btn big'; pillEl.href = '#book'; document.body.append(pillEl); let near = false;
  function pill() { pillEl.textContent = `${T('book')}: ${money(total())}`; const on = cart.length && !near && !done; pillEl.classList.toggle('show', !!on); pillEl.inert = !on; }
  new IntersectionObserver(e => { near = e[0].isIntersecting; pill(); }, { rootMargin: '0px 0px -10% 0px' }).observe($('#book'));

  function toggle(id) { done = null; msg = ''; has(id) ? cart = cart.filter(i => i !== id) : cart.push(id); if (shade && !has(shade.service)) shade = null; Journal.sync(id, has(id)); keep(render); }
  function add(id, s) { done = null; msg = ''; shade = s && s.id !== 'natural' ? s : null; if (['tone', 'color', 'complex'].includes(id)) ['tone', 'color', 'complex'].forEach(x => { if (x !== id && has(x)) { cart = cart.filter(i => i !== x); Journal.sync(x, false); } }); if (!has(id)) { cart.push(id); Journal.sync(id, true); } if (!slots(day).length) for (let d = 0; d < CFG.daysAhead; d++) if (slots(d).length) { day = d; break; } render(); }
  function keep(f) { const a = document.activeElement, q = a && (a.id ? '#' + a.id : a.dataset && Object.entries(a.dataset).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}="${v}"]`).join('')); f(); if (q && !document.contains(a)) document.querySelector('#form ' + q)?.focus({ preventScroll: true }); }
  $('#form').addEventListener('submit', e => e.preventDefault());
  $('#form').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (done) { done = null; tried = false; }
    if (d.i) return toggle(d.i); if (d.g) { d.m == null ? delete pref[d.g] : pref[d.g] = +d.m; } else if (d.d) day = +d.d; else if (d.t0) time = +d.t0; msg = ''; keep(render);
  });
  $('#form').addEventListener('input', () => tried && ticket());
  $('#ticket').addEventListener('click', e => {
    const id = e.target.id;
    if (id === 'send') {
      tried = true; const er = errs();
      if (Object.values(er).some(Boolean)) { ticket(); const f = er.svc ? '#svc' : er.time ? '#times' : er.nm ? '#nm' : '#ph', n = $(f); scrollGlide(n.getBoundingClientRect().top + scrollY - innerHeight * .35); if (n.focus && f.length < 4) n.focus({ preventScroll: true }); return; }
      const parts = plan(key(day), time); if (!parts) return render();
      done = { id: Date.now(), day: key(day), parts, items: [...cart], sum: total(), name: nm(), phone: ph(), shade: shade?.id }; store.push(done); save();
      const old = cart; cart = []; old.forEach(i => Journal.sync(i, false)); time = null; tried = false; shade = null; render(); scrollGlide($('#ticket').getBoundingClientRect().top + scrollY - 90);
    } else if (id === 'again') { done = null; render(); scrollGlide($('#book').offsetTop); }
    else if (id === 'cancel') { store = store.filter(b => b.id !== done.id); save(); done = null; msg = T('cancelled'); render(); }
  });
  return { has, toggle, add, lang: () => render(), size: cut };
})();
