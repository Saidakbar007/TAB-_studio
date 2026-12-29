// Меню, корзина, бронь и доска администратора. Сцена с огнём лежит отдельно в scene.js.
{
  const C = window.CFG, UZ = window.UZ, $ = i => document.getElementById(i), RU = {};
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('gulxan.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('gulxan.' + k, JSON.stringify(v)); } catch { /* без памяти браузера всё работает до перезагрузки */ } } };
  let L = store.get('lang', 0) ? 1 : 0;
  const X = (a, b) => L ? b : a, by = id => C.dishes.find(d => d.id === id);
  const num = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0'), sum = n => num(n) + X('\u00a0сум', '\u00a0so‘m');
  const hm = m => `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const plur = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;
  const guests = n => X(`${n} ${plur(n, 'гость', 'гостя', 'гостей')}`, `${n} mehmon`), seats = n => X(`${n} ${plur(n, 'место', 'места', 'мест')}`, `${n} o‘rin`);
  const COOK = [['С кровью', 'Qonli'], ['Средняя', 'O‘rtacha'], ['Полная', 'To‘liq']];
  const WD = [['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], ['yak', 'dush', 'sesh', 'chor', 'pay', 'jum', 'shan']];
  const MN = [['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']];
  const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const day = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const dname = k => { const d = day(k); return X(`${d.getDate()} ${MN[0][d.getMonth()]}`, `${d.getDate()}-${MN[1][d.getMonth()]}`); };
  const phoneOk = v => { const n = v.replace(/\D/g, ''); return n.length === 9 || (n.length === 12 && n.startsWith('998')); };
  const phone = v => { const n = v.replace(/\D/g, '').slice(-9); return `+998 ${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5, 7)} ${n.slice(7)}`; };
  let tt; const toast = s => { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2400); };

  // ---------- меню ----------
  let cat = 'fire', cart = store.get('cart', []).filter(l => by(l.id) && l.q > 0);
  const qty = id => cart.filter(l => l.id === id).reduce((s, l) => s + l.q, 0);
  const label = l => by(l.id).n[L] + (l.cook != null ? `, ${COOK[l.cook][L].toLowerCase()}` : '');
  function add(id, n = 1, cook = null) {
    if (by(id).cook && cook == null) cook = 1;
    let l = cart.find(l => l.id === id && l.cook === cook); if (!l) cart.push(l = { id, cook, q: 0 });
    l.q = Math.min(30, l.q + n); cart = cart.filter(l => l.q > 0); saveCart();
    if (n > 0) toast(X('В заказе: ', 'Buyurtmada: ') + by(id).n[L]);
  }
  function saveCart() { store.set('cart', cart); $('cartn').textContent = cart.reduce((s, l) => s + l.q, 0); if ($('cart').open) cartView(); buys(); }
  function buys() { document.querySelectorAll('#grid .buy').forEach(e => { const d = by(e.dataset.id), q = qty(d.id); e.lastElementChild.outerHTML = q && !d.cook
    ? `<span class="step"><button type="button" data-n="-1" aria-label="−">−</button><output>${q}</output><button type="button" data-n="1" aria-label="+">+</button></span>`
    : `<button class="plus" type="button" data-n="1">${q ? X('Ещё, уже ', 'Yana, hozir ') + q : X('В заказ', 'Qo‘shish')}</button>`; }); }
  function menu() {
    $('cats').innerHTML = C.cats.map(c => `<button type="button" data-c="${c.id}" aria-pressed="${c.id === cat}">${c.n[L]}</button>`).join('');
    const list = C.dishes.filter(d => d.c === cat); $('grid').classList.toggle('lead', list.length % 4 === 1); // первое блюдо крупнее, тогда ряды заполнены
    $('grid').innerHTML = list.map((d, i) => `<li style="--i:${i}"><button class="ph" type="button" data-d="${d.id}" aria-label="${esc(d.n[L])}"><img src="img/${d.id}.webp" alt="" loading="lazy" width="880" height="1100">${d.t ? `<span class="tag">${d.t[L]}</span>` : ''}</button>
      <h3>${d.n[L]}</h3><p>${d.d[L]}</p><div class="buy" data-id="${d.id}"><b>${sum(d.p)}<small>${d.w[L]}</small></b><i></i></div></li>`).join(''); buys();
  }
  $('cats').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; menu(); $('cats').querySelector(`[data-c=${cat}]`).focus({ preventScroll: true }); if ($('menu').getBoundingClientRect().top < -200) Motion.go('menu'); };
  $('grid').onclick = e => { const p = e.target.closest('[data-d]'), n = e.target.closest('[data-n]'); if (p) dish(p.dataset.d); else if (n) { const id = n.closest('.buy').dataset.id; if (by(id).cook) dish(id); else { if (+n.dataset.n > 0) Motion.fly(`img/${id}.webp`, n.closest('li').querySelector('img').getBoundingClientRect()); add(id, +n.dataset.n); } } };
  addEventListener('claude:export', e => e.detail.setRows?.('#grid', C.dishes.map(d => ({ [X('Блюдо', 'Taom')]: d.n[L], [X('Состав', 'Tarkibi')]: d.d[L], [X('Выход', 'Miqdori')]: d.w[L], [X('Цена', 'Narxi')]: sum(d.p) }))));

  // ---------- карточка блюда в объёме ----------
  let dv, cur, cook = 1, dq = 1;
  function dish(id) { cur = by(id); cook = 1; dq = 1; const im = $('dimg'); im.src = `img/${id}.webp`; im.alt = cur.n[L]; $('dcv').classList.remove('on'); dishView();
    Motion.morph(cardImg(id), () => document.querySelector('.view'), () => { $('dish').showModal(); $('dish').scrollTop = 0; }); dv ??= LivePhoto($('dcv')); dv.clear?.(); setTimeout(() => { if (cur.id === id && $('dish').open) { dv.set(`img/${id}.webp`, `img/${id}-d.webp`, .06); dv.play(); } }, 480); }
  const cardImg = id => document.querySelector(`#grid [data-d=${id}]`);
  const shut = () => { if (!$('dish').open) return; const c = cardImg(cur.id), v = document.querySelector('.view'), b = c?.getBoundingClientRect(); Motion.morph(b && b.bottom > 0 && b.top < innerHeight ? v : null, () => $('dish').open ? null : c, () => $('dish').close()); };
  $('dish').addEventListener('cancel', e => { e.preventDefault(); shut(); });
  function dishView() {
    $('dbody').innerHTML = `<h2>${cur.n[L]}</h2><p>${cur.d[L]}</p><p class="m">${cur.w[L]}</p>${cur.cook ? `<div><p style="font-weight:600;margin-bottom:8px">${X('Прожарка', 'Pishish darajasi')}</p><div class="opts">${COOK.map((c, i) => `<button type="button" data-k="${i}" aria-pressed="${i === cook}">${c[L]}</button>`).join('')}</div></div>` : ''}
      <div class="end"><div style="display:flex;justify-content:space-between;align-items:center"><span class="price">${sum(cur.p * dq)}</span><span class="step"><button type="button" data-q="-1" aria-label="−">−</button><output>${dq}</output><button type="button" data-q="1" aria-label="+">+</button></span></div><button class="btn" type="button" data-add>${X('Добавить в заказ', 'Buyurtmaga qo‘shish')}</button></div>`;
  }
  $('dbody').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) cook = +b.dataset.k; if (b.dataset.q) dq = Math.max(1, Math.min(20, dq + +b.dataset.q)); if ('add' in b.dataset) { const r = document.querySelector('.view').getBoundingClientRect(); add(cur.id, dq, cur.cook ? cook : null); $('dish').close(); Motion.fly(`img/${cur.id}.webp`, r); } else dishView(); };
  $('dish').addEventListener('close', () => dv?.stop());
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.id === 'dish' ? shut() : d.close(); }));

  // ---------- заказ ----------
  let mode = 'deliv', sent = null; const F = store.get('draft', {});
  const MODE = { deliv: ['Доставка', 'Yetkazish'], pick: ['Заберу сам', 'O‘zim olaman'], here: ['Я в ресторане', 'Restorandaman'] };
  const total = () => { const s = cart.reduce((s, l) => s + by(l.id).p * l.q, 0), d = mode === 'deliv' && s < C.freeFrom ? C.delivery : 0; return { s, d, t: s + d }; };
  const STEP = b => [X('Приняли', 'Qabul qilindi'), X('Готовим', 'Pishirilmoqda'), b.mode === 'deliv' ? X('Курьер в пути', 'Kuryer yo‘lda') : X('Готово', 'Tayyor')];
  const track = b => `<ol class="track" aria-label="${X('Статус заказа', 'Buyurtma holati')} ${b.no}">${STEP(b).map((s, i) => `<li class="${i <= b.st ? 'on' : ''}" ${i === b.st ? 'aria-current="step"' : ''}>${s}</li>`).join('')}</ol>`;
  const mine = () => board.find(b => b.type === 'order' && !b.demo && Date.now() - b.at < 6 * 36e5);
  function cartView() {
    const T = total();
    if (sent) { $('cbody').innerHTML = `<h2>${X('Заказ', 'Buyurtma')} ${sent.no}</h2><div class="done"><h3>${X('Кухня получила заказ', 'Oshxona buyurtmani oldi')}</h3><p>${sum(sent.sum)}</p></div>${track(sent)}<div class="done"><p>${X('Это демо: заказ появился на доске администратора. Нажмите там «Начать готовить», и статус здесь изменится.', 'Bu demo: buyurtma administrator doskasida paydo bo‘ldi. U yerda «Pishirishni boshlash»ni bosing, bu yerdagi holat o‘zgaradi.')}</p><button type="button" data-own>${X('Посмотреть на доске', 'Doskada ko‘rish')}</button></div>`; return; }
    const m = mine(), was = m ? `<p style="font-weight:600;margin-top:4px">${X('Заказ', 'Buyurtma')} ${m.no}</p>${track(m)}` : '';
    if (!cart.length) { $('cbody').innerHTML = `<h2>${X('Ваш заказ', 'Buyurtmangiz')}</h2>${was}<p style="color:var(--mut)">${X('Пока пусто. Начните со стейка «Гулхан», это главное блюдо кухни.', 'Hozircha bo‘sh. Oshxonaning asosiy taomi, «Gulxan» steykidan boshlang.')}</p><p class="row"><button class="btn" type="button" data-first>${X('Добавить стейк', 'Steyk qo‘shish')}, ${sum(by('gulxan').p)}</button></p>`; return; }
    $('cbody').innerHTML = `<h2>${X('Ваш заказ', 'Buyurtmangiz')}</h2>${was}${cart.map((l, i) => `<div class="ln"><img src="img/${l.id}.webp" alt=""><div>${esc(label(l))}<small>${sum(by(l.id).p * l.q)}</small></div><span class="step"><button type="button" data-l="${i}" data-q="-1" aria-label="−">−</button><output>${l.q}</output><button type="button" data-l="${i}" data-q="1" aria-label="+">+</button></span></div>`).join('')}
      <div class="opts">${Object.entries(MODE).map(([k, n]) => `<button type="button" data-m="${k}" aria-pressed="${k === mode}">${n[L]}</button>`).join('')}</div>
      <form id="of" novalidate>${mode === 'here' ? `<label for="otable">${X('Номер стола', 'Stol raqami')}</label><input id="otable" inputmode="numeric" maxlength="3">` : `<label for="oname">${X('Имя', 'Ism')}</label><input id="oname" autocomplete="name" maxlength="40"><label for="ophone">${X('Телефон', 'Telefon')}</label><input id="ophone" type="tel" inputmode="tel" autocomplete="tel" placeholder="90 123 45 67" maxlength="20">${mode === 'deliv' ? `<label for="oaddr">${X('Адрес', 'Manzil')}</label><input id="oaddr" autocomplete="street-address" maxlength="120">` : ''}`}
      <div class="tot"><span>${X('Блюда', 'Taomlar')}</span><span>${sum(T.s)}</span></div>${mode === 'deliv' ? `<div class="tot"><span>${X('Доставка', 'Yetkazish')}</span><span>${T.d ? sum(T.d) : X('бесплатно', 'bepul')}</span></div>` : ''}<div class="tot big"><span>${X('Итого', 'Jami')}</span><span>${sum(T.t)}</span></div>
      <p class="err" id="oerr" role="alert"></p><button class="btn" type="submit">${X('Отправить на кухню', 'Oshxonaga yuborish')}</button></form>`;
    for (const i of $('of').querySelectorAll('input')) i.value = F[i.id] || '';
  }
  const openCart = () => { sent = null; cartView(); $('cart').showModal(); };
  $('cartb').onclick = openCart;
  $('cbody').addEventListener('input', e => { F[e.target.id] = e.target.value; store.set('draft', F); });
  $('cbody').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { mode = b.dataset.m; cartView(); } if (b.dataset.l) { const l = cart[b.dataset.l]; add(l.id, +b.dataset.q, l.cook); $('toast').classList.remove('on'); } if ('first' in b.dataset) { add('gulxan'); $('toast').classList.remove('on'); } if ('own' in b.dataset) { $('cart').close(); Motion.go('owner'); } };
  $('cbody').addEventListener('submit', e => {
    e.preventDefault(); const v = i => ($(i)?.value || '').trim(), bad = (i, s) => { $('oerr').textContent = s; $(i).focus(); };
    if (mode === 'here') { if (!C.halls.some(h => h.tables.some(t => String(t.id) === v('otable')))) return bad('otable', X('Укажите номер стола с таблички, например 5', 'Stol raqamini kiriting, masalan 5')); }
    else { if (!v('oname')) return bad('oname', X('Напишите имя', 'Ismingizni yozing')); if (!phoneOk(v('ophone'))) return bad('ophone', X('Проверьте телефон: нужно 9 цифр после +998', 'Telefonni tekshiring: +998 dan keyin 9 raqam')); if (mode === 'deliv' && v('oaddr').length < 5) return bad('oaddr', X('Напишите улицу и дом', 'Ko‘cha va uyni yozing')); }
    const T = total(), c = { type: 'order', no: '№' + (102 + board.filter(b => b.type === 'order').length), st: 0, at: Date.now(), mode, items: cart.map(l => ({ ...l })), sum: T.t, name: mode === 'here' ? '' : v('oname'), phone: mode === 'here' ? '' : phone(v('ophone')), where: mode === 'here' ? v('otable') : mode === 'deliv' ? v('oaddr') : '' };
    board.unshift(c); saveBoard(); cart = []; sent = c; saveCart(); cartView();
  });
  $('heroAdd').onclick = () => { const w = innerWidth, h = innerHeight; Motion.fly('img/gulxan.webp', { left: w * .55, top: h * .3, width: 220, height: 220 }); add('gulxan'); };

  // ---------- залы и бронь ----------
  const now = new Date(), today = key(now), days = Array.from({ length: C.days }, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i); return key(d); });
  const mins = k => k === today ? now.getHours() * 60 + now.getMinutes() + 30 : 0;
  const slots = []; for (let m = C.open; m <= C.close - C.stay; m += C.slot) slots.push(m);
  const B = { hall: 'sofa', day: slots.some(m => m >= mins(today)) ? today : days[1], g: 2, time: 19 * 60, table: null };
  const hall = () => C.halls.find(h => h.id === B.hall);
  // занятость в демо выдуманная, но постоянная для каждой даты и стола; свои брони тоже учитываются
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return (h ^ h >>> 15) >>> 0; };
  const busy = (t, k, m) => board.some(b => b.type === 'table' && b.table === t && b.day === k && b.st < 2 && Math.abs(b.time - m) < C.stay) || [0, 1].some(i => { const h = hash(k + '/' + t + '/' + i); return h % 10 < 5 && Math.abs(C.open + (h >>> 8) % 21 * 30 - m) < C.stay; });
  const free = m => hall().tables.filter(t => t.s >= B.g && !busy(t.id, B.day, m));
  let hv, booked = null;
  function hallView(load) {
    const h = hall(); $('hallt').innerHTML = C.halls.map(x => `<button type="button" data-h="${x.id}" aria-pressed="${x.id === B.hall}">${x.n[L]}</button>`).join('');
    $('hcap').innerHTML = `<b>${h.n[L]}</b>${h.d[L]}`; if (load) { $('himg').src = h.img + '.webp'; $('himg').alt = h.n[L]; hv?.set(h.img + '.webp', h.img + '-d.webp', .05); }
  }
  function bookView() {
    const max = Math.max(...hall().tables.map(t => t.s)); B.g = Math.min(B.g, max); const lo = mins(B.day);
    if (B.time != null && (B.time < lo || !free(B.time).length)) B.time = slots.find(m => m >= lo && m >= 1080 && free(m).length) ?? slots.find(m => m >= lo && free(m).length) ?? null;
    if (B.time == null) B.time = slots.find(m => m >= lo && free(m).length) ?? null;
    const T = hall().tables.find(t => t.id === B.table); if (!T || T.s < B.g || B.time == null || busy(T.id, B.day, B.time)) B.table = B.time == null ? null : [...free(B.time)].sort((a, b) => a.s - b.s)[0].id;
    const sx = $('days').scrollLeft; $('days').innerHTML = days.map(k => `<button type="button" data-k="${k}" aria-pressed="${k === B.day}">${k === today ? X('Сегодня', 'Bugun') : WD[L][day(k).getDay()]}<small>${dname(k)}</small></button>`).join(''); $('days').scrollLeft = sx;
    $('gn').textContent = B.g; $('gm').disabled = B.g < 2; $('gp').disabled = B.g >= max;
    $('times').innerHTML = slots.map(m => `<button type="button" data-m="${m}" aria-pressed="${m === B.time}" ${m < lo || !free(m).length ? 'disabled' : ''}>${hm(m)}</button>`).join('');
    $('planh').textContent = B.time == null ? X('На этот день мест нет, выберите другой', 'Bu kunga joy yo‘q, boshqasini tanlang') : X(`Свободные столы на ${hm(B.time)}`, `${hm(B.time)} ga bo‘sh stollar`);
    $('plan').innerHTML = `<span>${hall().side[L]}</span>` + hall().tables.map(t => `<button type="button" class="tb ${t.k || ''}" style="left:${t.x}%;top:${t.y}%" data-t2="${t.id}" aria-pressed="${t.id === B.table}" aria-label="${X('Стол', 'Stol')} ${t.id}, ${seats(t.s)}" ${B.time == null || t.s < B.g || busy(t.id, B.day, B.time) ? 'disabled' : ''}>${t.id}<small>${seats(t.s)}</small></button>`).join('');
    $('bsum').textContent = B.table ? X(`${hall().n[0]}, стол ${B.table}. ${dname(B.day)} в ${hm(B.time)}, ${guests(B.g)}`, `${hall().n[1]}, ${B.table}-stol. ${dname(B.day)}, soat ${hm(B.time)}, ${guests(B.g)}`) : '';
  }
  $('hallt').onclick = e => { const b = e.target.closest('[data-h]'); if (!b) return; B.hall = b.dataset.h; B.table = null; hallView(1); bookView(); $('plan').classList.remove('pop'); void $('plan').offsetWidth; $('plan').classList.add('pop'); };
  $('days').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { B.day = b.dataset.k; bookView(); } };
  $('times').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { B.time = +b.dataset.m; bookView(); } };
  $('plan').onclick = e => { const b = e.target.closest('[data-t2]'); if (b) { B.table = +b.dataset.t2; bookView(); } };
  $('gm').onclick = () => { B.g--; bookView(); }; $('gp').onclick = () => { B.g++; bookView(); };
  const bf = ['bname', 'bphone', 'bnote']; bf.forEach(i => { $(i).value = F[i] || ''; $(i).oninput = () => { F[i] = $(i).value; store.set('draft', F); }; });
  const fin = document.querySelector('.fin');
  $('book').onsubmit = e => {
    e.preventDefault(); const bad = (i, s) => { $('berr').textContent = s; if (i) $(i).focus(); };
    if (!B.table) return bad(0, X('Выберите свободный стол', 'Bo‘sh stolni tanlang')); if (!$('bname').value.trim()) return bad('bname', X('Напишите имя', 'Ismingizni yozing')); if (!phoneOk($('bphone').value)) return bad('bphone', X('Проверьте телефон: нужно 9 цифр после +998', 'Telefonni tekshiring: +998 dan keyin 9 raqam'));
    $('berr').textContent = ''; booked = { type: 'table', st: 0, at: Date.now(), hall: B.hall, table: B.table, day: B.day, time: B.time, g: B.g, name: $('bname').value.trim(), phone: phone($('bphone').value), note: $('bnote').value.trim() };
    board.unshift(booked); saveBoard(); $('bnote').value = F.bnote = ''; store.set('draft', F); doneView(); bookView();
  };
  function doneView() {
    document.querySelector('.fin .done')?.remove(); for (const c of fin.children) c.hidden = !!booked; if (!booked) return; const h = C.halls.find(h => h.id === booked.hall);
    fin.insertAdjacentHTML('beforeend', `<div class="done" tabindex="-1"><h3>${X('Стол ваш', 'Stol sizniki')}</h3><p>${h.n[L]}, ${X('стол', 'stol')} ${booked.table}<br>${dname(booked.day)}, ${hm(booked.time)}, ${guests(booked.g)}</p><p style="margin-top:10px">${X('Это демо: бронь появилась на доске администратора ниже.', 'Bu demo: bron pastdagi administrator doskasida paydo bo‘ldi.')}</p><button type="button">${X('Забронировать ещё', 'Yana band qilish')}</button></div>`);
    fin.lastElementChild.querySelector('button').onclick = () => { booked = null; doneView(); };
  }

  // ---------- доска администратора ----------
  const demo = [
    { demo: 1, type: 'order', no: '№103', st: 0, mode: 'here', items: [{ id: 'tomahawk', cook: 1, q: 1 }, { id: 'tomato', q: 2 }, { id: 'layered', q: 1 }], sum: 690000 + 92000 + 18000, where: '25' },
    { demo: 1, type: 'table', st: 1, hall: 'red', table: 12, day: days[1], time: 1200, g: 4, name: ['Дилшод', 'Dilshod'], phone: '+998 00 555 02 02', note: '' },
    { demo: 1, type: 'order', no: '№102', st: 2, mode: 'pick', items: [{ id: 'shashlik', q: 3 }, { id: 'lemon', q: 2 }], sum: 204000 + 64000, name: ['Малика', 'Malika'], phone: '+998 00 555 03 03' },
  ];
  const valid = b => b && (b.type === 'order' ? b.items?.every(l => by(l.id)) : C.halls.some(h => h.id === b.hall));
  var board = store.get('board', null)?.filter(valid) || demo;
  const saveBoard = () => { store.set('board', board); boardView(); };
  function boardView() {
    const cols = [[X('Новые', 'Yangi')], [X('В работе', 'Jarayonda')], [X('Готово', 'Tayyor')]];
    $('board').innerHTML = cols.map(([n], s) => { const list = board.map((b, i) => [b, i]).filter(([b]) => b.st === s); return `<div class="col"><h3><span>${n}</span><span>${list.length}</span></h3>${list.map(([b, i]) => card(b, i)).join('') || `<p class="none">${X('Пока пусто', 'Hozircha bo‘sh')}</p>`}</div>`; }).join('');
  }
  function card(b, i) {
    const who = [Array.isArray(b.name) ? b.name[L] : b.name, b.phone].filter(Boolean).map(esc).join(', '), ex = b.demo ? X(' · пример', ' · namuna') : '';
    const act = b.type === 'table' ? [X('Подтвердить бронь', 'Bronni tasdiqlash'), X('Гости пришли', 'Mehmonlar keldi')][b.st] : [X('Начать готовить', 'Pishirishni boshlash'), b.mode === 'deliv' ? X('Передать курьеру', 'Kuryerga berish') : X('Заказ готов', 'Buyurtma tayyor')][b.st];
    const body = b.type === 'table' ? `<b>${X('Бронь, стол', 'Bron, stol')} ${b.table}</b><p>${dname(b.day)}, ${hm(b.time)}, ${guests(b.g)}<br>${C.halls.find(h => h.id === b.hall).n[L]}</p>${b.note ? `<p>«${esc(b.note)}»</p>` : ''}`
      : `<b>${X('Заказ', 'Buyurtma')} ${b.no}, ${b.mode === 'here' ? X('стол ', 'stol ') + esc(b.where) : (b.mode === 'pick' ? X('самовывоз', 'olib ketish') : X('доставка', 'yetkazish'))}</b><p>${b.items.map(l => `${l.q} × ${esc(label(l))}`).join('<br>')}</p><p>${sum(b.sum)}</p>${b.mode === 'deliv' ? `<p>${esc(b.where)}</p>` : ''}`;
    return `<div class="card ${b.st || b.demo ? '' : 'new'}">${body}<p class="m">${who}${who ? ex : ex.replace(' · ', '')}</p>${act ? `<button type="button" data-i="${i}">${act}</button>` : ''}</div>`;
  }
  $('board').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { const c = board[b.dataset.i]; c.st++; saveBoard(); bookView(); $('board').children[c.st]?.querySelector('.card')?.classList.add('moved'); if (c.type === 'order') toast(X(`Гость видит: заказ ${c.no}, `, `Mehmon ko‘radi: buyurtma ${c.no}, `) + STEP(c)[c.st].toLowerCase()); } };

  // ---------- язык ----------
  document.querySelectorAll('[data-t]').forEach(e => RU[e.dataset.t] = e.textContent); document.querySelectorAll('[data-p]').forEach(e => RU[e.dataset.p] = e.placeholder);
  function lang() {
    document.documentElement.lang = X('ru', 'uz'); const D = L ? UZ : RU; $('lang').textContent = X('UZ', 'RU'); $('menub').ariaLabel = X('Меню сайта', 'Sayt menyusi'); $('lang').ariaLabel = X('O‘zbekcha', 'Русский');
    document.querySelectorAll('[data-t]').forEach(e => { e.textContent = D[e.dataset.t] ?? RU[e.dataset.t]; }); document.querySelectorAll('[data-p]').forEach(e => { e.placeholder = D[e.dataset.p]; });
    $('heroPrice').textContent = sum(by('gulxan').p); menu(); hallView(); bookView(); doneView(); boardView(); saveCart();
  }
  $('lang').onclick = () => { L = 1 - L; store.set('lang', L); lang(); };
  $('credits').textContent = 'Pexels, свободная лицензия. Фото: 36691311, 38533236, 27772885, 5410460, 28902905, 36051532, 28247014, 29149761, 11213759, 1639556, 2102948, 9304931, 10692502, 14977333, 28902900, 13040045, 20446390, 30203311, 34155168, 34712604, 25935078, 12433992, 4563760, 38958679, 21077136, 5490972, 24460822, 17294775. Видео: 5659685, 9667217, 9251254. Номер открывается на pexels.com.';
  lang();

  // ---------- живые фото включаются, когда видны ----------
  const seen = (el, on, off) => new IntersectionObserver(([e]) => e.isIntersecting ? on() : off(), { rootMargin: '200px' }).observe(el);
  let kv; seen($('kitchen'), () => { if (!kv) { kv = LivePhoto($('kcv'), { fire: 1 }); kv.set('img/kitchen.webp', 'img/kitchen-d.webp', .04); } kv.play(); }, () => kv?.stop());
  seen($('hall'), () => { if (!hv) { hv = LivePhoto($('hcv')); hallView(1); } hv.play(); }, () => hv?.stop());
  window.app = { live: () => ({ kv, hv, dv }) };
}
