{
const $ = id => document.getElementById(id), { hm, by } = Engine, esc = Flow.esc;
const UZ = {
  demo: 'Demo-loyiha', n1: 'Soch turmaklari', n2: 'Narxlar', n3: 'Yozilish', n4: 'Egasi uchun', cta: 'Yozilish',
  h1: 'Sochni qirqish bizning ishimiz', lead: 'Toshkentdagi barbershop. Har kuni 10:00 dan 22:00 gacha.',
  p0: 'Siz o‘tirguningizgacha asboblar tozalangan bo‘ladi', p1: 'Mashinka', p1d: 'Har mijozdan keyin pichog‘ini yechib dezinfeksiya qilamiz', p2: 'Qaychi va ustara', p2d: 'Sterillaymiz. Ustara tig‘i har safar yangi', p3: 'Cho‘tka va yopinchiq', p3d: 'Har kimga toza, ko‘z oldingizda almashtiramiz', photo: 'Suratlar Pexels saytidan: ulardagi odamlar mijoz ham, usta ham emas.',
  pricesH: 'Narx kresloda o‘zgarmaydi', priceN: 'Narxlar va ustalar o‘ylab topilgan: bu namuna.', bookH: 'Vaqt aynan sizga qarab hisoblanadi',
  f1: 'Xizmat', f2: 'Usta', f3: 'Sochingiz hozir', f4: 'Men birinchi marta', f5: 'Kun', f6: 'Vaqt', f7: 'Ism', f8: 'Telefon',
  ownH: 'Buni esa egasi ko‘radi', ownP: 'Sayt va Telegram-bot bitta jadvalga yozadi. Mijoz telefonidan yoziling: administrator darhol xabar oladi.',
  k1: 'band', k2: 'bo‘yoq ta’sir qilmoqda, usta bo‘sh', k3: 'sizning yozuvingiz', ph1: 'Mijoz telefoni', ph2: 'Administrator telefoni', bot: 'bot', adm: 'QIRQ, yozuvlar', rem: '2 soat oldingi eslatmani ko‘rsatish', msg: 'Xabar',
  mot: '<span>Tizimda animatsiyalar o‘chirilgan. </span>Animatsiyani yoqish',
  foot: 'Demo-loyiha. Barbershop, ustalar, narxlar, manzil va telefon o‘ylab topilgan.',
};
const RU = {}; document.querySelectorAll('[data-t]').forEach(e => RU[e.dataset.t] ??= e.textContent); RU.msg = 'Сообщение'; RU.mot = '<span>В системе отключены анимации. </span>Включить анимацию';
const root = document.documentElement, moving = () => !root.classList.contains('calm');
const L2 = (ru, uz) => lang === 'uz' ? uz : ru;
let lang = 'ru';
try { lang = localStorage.getItem('qirq-lang') === 'uz' ? 'uz' : 'ru'; } catch {}

// ---------- Общее расписание: им пользуются и форма, и бот ----------
const KEY = 'qirq-bookings-1', today = () => Engine.now(CFG).date;
let mineAll = []; try { mineAll = (JSON.parse(localStorage.getItem(KEY)) || []).filter(b => b.date >= today() && b.blocks); } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(mineAll)); } catch {} };
const seeded = {};
function seed(date) { // примерная загрузка дня, одинаковая при каждом открытии
  if (seeded[date]) return seeded[date];
  let h = 7; for (const c of date) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9 >>> 0; return h / 4294967296; }, out = [];
  for (const b of CFG.barbers) {
    let t = CFG.open + Math.floor(rnd() * 5) * 30, tone = b.min.tone && rnd() < .7;
    while (t < CFG.close - 90) {
      const ids = Object.keys(b.min).filter(s => s !== 'tone'), s = tone && rnd() < .5 ? (tone = false, 'tone') : ids[rnd() * ids.length | 0];
      const st = Engine.stages(CFG, { service: s, barber: b.id, len: 'short' }), T = Engine.total(st);
      if (rnd() < .55) { out.push({ id: 'seed' + out.length + date, date, start: t, barber: b.id, service: s, stages: st, blocks: Engine.blocks(t, st), total: T, status: 'ok' }); t += T; }
      t = Math.ceil((t + rnd() * 80) / 30) * 30;
    }
  }
  return seeded[date] = out;
}
let nid = Date.now();
const store = {
  list: d => [...seed(d), ...mineAll.filter(b => b.date === d)],
  get: id => mineAll.find(b => b.id === id),
  mine: u => mineAll.filter(b => b.user === u).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start),
  add(b, rep) {
    if (store.list(b.date).some(x => x.id !== rep && Engine.active(x) && x.barber === b.barber && Engine.clash(x.blocks, b.blocks))) return null;
    const n = { ...b, id: (nid++).toString(36) }; mineAll.push(n); if (rep) store.update(rep, { status: 'cancelled' }); keep(); return n;
  },
  update(id, p) { const b = store.get(id); Object.assign(b, p); keep(); return { ...b }; },
  visits: u => store.mine(u).filter(b => b.status === 'done').length,
  known: (u, m, s) => store.mine(u).filter(b => b.status === 'done' && b.actual && b.barber === m && b.service === s).at(-1)?.actual,
};
const flow = Flow.create(CFG, store);

// ---------- Форма записи ----------
let timesKey = '', minsKey = '';
const play = (el, c, on = true) => { el.classList.remove(c); if (on) { void el.offsetWidth; el.classList.add(c); } }; // запустить анимацию заново
const sel = { service: 'cut', barber: 'any', len: 'mid', date: null, time: null }; let done = null;
const pick = (box, html, on) => { $(box).innerHTML = html; $(box).onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { on(b.dataset.v); done = null; form(); $(box).querySelector(`[data-v="${b.dataset.v}"]`)?.focus({ preventScroll: true }); } }; };
const opt = (v, on, t, sm, dis) => `<button type="button" data-v="${v}" aria-pressed="${on}"${dis ? ' disabled' : ''}>${t}${sm ? `<small>${sm}</small>` : ''}</button>`;
const minT = () => L2('мин', 'daq');
function slots(date) { return Engine.free(CFG, store.list(date), { ...sel, isNew: $('isnew').checked }, date); }
function form() {
  const S = by(CFG.services, sel.service), isNew = $('isnew').checked;
  if (sel.barber !== 'any' && !by(CFG.barbers, sel.barber).min[sel.service]) sel.barber = 'any';
  const days = Array.from({ length: CFG.daysAhead }, (_, i) => { const d = Engine.addDays(today(), i); return [d, slots(d).length]; });
  if (!days.find(([d, n]) => d === sel.date && n)) sel.date = days.find(x => x[1])?.[0] || null;
  const free = sel.date ? slots(sel.date) : [], slot = free.find(x => x.t === sel.time); if (!slot) sel.time = null;
  pick('o-service', CFG.services.map(s => opt(s.id, s.id === sel.service, s[lang], Flow.money(s.price, lang))).join(''), v => sel.service = v);
  pick('o-barber', opt('any', sel.barber === 'any', L2('Любой', 'Istalgan'), L2('кто раньше', 'kim bo‘sh')) + CFG.barbers.map(b => {
    const st = Engine.stages(CFG, { ...sel, barber: b.id, isNew });
    return opt(b.id, sel.barber === b.id, b[lang], st ? `${Engine.total(st)} ${minT()}` : L2('не делает', 'qilmaydi'), !st); }).join(''), v => sel.barber = v);
  $('fs-len').hidden = !S.len;
  pick('o-len', CFG.lengths.map(l => opt(l.id, l.id === sel.len, l[lang], l.add ? `+${l.add} ${minT()}` : '')).join(''), v => sel.len = v);
  pick('o-day', days.map(([d, n]) => opt(d, d === sel.date, Flow.day(d, lang), '', !n)).join(''), v => { sel.date = v; showDay(v); });
  pick('o-time', free.map((x, i) => opt(x.t, x.t === sel.time, hm(x.t)).replace('<button', `<button style="--i:${i}"`)).join(''), v => sel.time = +v);
  const key = [sel.date, sel.service, sel.barber, free.length].join(); play($('o-time'), 'deal', key !== timesKey); timesKey = key;

  const m = slot ? slot.barber : sel.barber !== 'any' ? sel.barber : null, B = m && by(CFG.barbers, m), st = m && Engine.stages(CFG, { ...sel, barber: m, isNew });
  let h = done
    ? `<h3>${done.status === 'wait' ? L2('Заявка принята', 'Ariza qabul qilindi') : L2('Вы записаны', 'Siz yozildingiz')}</h3><p>${flow.line(done, lang).replace(/\n/g, '<br>')}</p>
       <p>${done.status === 'wait' ? L2('Для окрашивания нового клиента время подтверждает мастер. ', 'Yangi mijozni bo‘yash vaqtini usta tasdiqlaydi. ') : ''}${L2('Администратор уже получил уведомление.', 'Administrator xabarni oldi.')} <a href="#owner">${L2('Посмотреть, как это выглядит', 'Qanday ko‘rinishini ko‘rish')}</a></p>`
    : `<h3>${S[lang]}</h3><p>${B ? B[lang] : L2('Мастер: кто раньше освободится', 'Usta: kim birinchi bo‘shasa')}${sel.date ? '<br>' + Flow.day(sel.date, lang) : ''}${slot ? `, <b>${hm(slot.t)}–${hm(slot.t + Engine.total(st))}</b>` : ''}</p>`;
  if (!done && st) {
    const seg = [], add = S.len ? by(CFG.lengths, sel.len).add : 0, nw = isNew ? CFG.newClientMin : 0;
    if (st.length > 1) st.forEach(x => seg.push([x.min, x.k === 'wait' ? 'w' : '']));
    else { seg.push([st[0].min - add - nw, '']); if (add) seg.push([add, 'a']); if (nw) seg.push([nw, 'a']); }
    h += `<div class="mins">${seg.map(([n, c]) => `<i class="${c}" style="flex:${n}">${n}</i>`).join('')}</div><p class="mk">${Engine.total(st)} ${minT()}: ${st.length > 1 ? L2('работа, выдержка краски, работа', 'ish, bo‘yoq ta’siri, ish') : [L2('работа мастера', 'usta ishi'), add && L2('длина волос', 'soch uzunligi'), nw && L2('знакомство', 'tanishuv')].filter(Boolean).join(' + ')}</p>`;
  }
  if (!done) h += `<p><b>${Flow.money(S.price, lang)}</b></p>`;
  $('err').textContent = ''; $('sum').innerHTML = (done ? '<svg class="tick" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27"/><path d="M17 31l9 9 18-20"/></svg>' : '') + h; $('fields').hidden = !!done;
  $('form').querySelector('aside').classList.toggle('ok', !!done);
  const mk = done ? '' : [sel.service, m, sel.len, isNew].join(), bar = $('sum').querySelector('.mins'); if (bar && mk !== minsKey) bar.classList.add('grow'); minsKey = mk;
}
$('isnew').onchange = () => { done = null; form(); };
$('form').onsubmit = e => {
  e.preventDefault();
  const name = $('fname').value.trim(), dg = $('fphone').value.replace(/\D/g, ''), slot = sel.date && slots(sel.date).find(x => x.t === sel.time);
  const bad = !slot ? L2('Выберите время.', 'Vaqtni tanlang.') : !name ? L2('Напишите имя.', 'Ismingizni yozing.') : dg.length < 9 || dg.length > 15 ? L2('Проверьте номер телефона.', 'Telefon raqamini tekshiring.') : '';
  $('err').textContent = bad;
  if (bad) { (!slot ? $('o-time').querySelector('button') : !name ? $('fname') : $('fphone'))?.focus(); return; }
  const phone = '+' + (dg.length === 9 ? '998' + dg : dg);
  const b = store.add(Engine.make(CFG, { ...sel, isNew: $('isnew').checked }, slot, sel.date, { user: 'site' + phone, name, phone, lang, src: 'site' }));
  if (!b) { form(); $('err').textContent = L2('Это время только что заняли.', 'Bu vaqt hozirgina band bo‘ldi.'); return; }
  done = b; sel.time = null; $('fname').value = $('fphone').value = '';
  deliver([flow.admin(b, b.status === 'wait' ? 'Нужно ваше подтверждение' : 'Новая запись')]); showDay(b.date); form();
  const q = $('sum').getBoundingClientRect(); if (q.top < 80 || q.top > innerHeight * .7) glide(scrollY + q.top - 110, 500);
};

// ---------- Два телефона ----------
const S = { user: 'demo', name: L2('Гость', 'Mehmon'), lang };
// Бот пишет администратору по-русски. На узбекской версии сайта показываем перевод, сам бот не меняется
const PAIRS = [...[CFG.services, CFG.barbers, CFG.lengths].flat().flatMap(x => [[x.ru, x.uz], [x.ru.toLowerCase(), x.uz.toLowerCase()]]),
  ...Array.from({ length: CFG.daysAhead + 1 }, (_, i) => Engine.addDays(today(), i)).map(d => [Flow.day(d, 'ru'), Flow.day(d, 'uz')]),
  ['Нужно ваше подтверждение', 'Tasdig‘ingiz kerak'], ['Новая запись', 'Yangi yozuv'], ['Перенос записи', 'Yozuv ko‘chirildi'], ['Клиент отменил запись', 'Mijoz yozuvni bekor qildi'], ['Подтверждено', 'Tasdiqlandi'],
  ['Подтвердить', 'Tasdiqlash'], ['Не могу', 'Qila olmayman'], ['Визит завершён', 'Tashrif tugadi'], ['Отменить', 'Bekor qilish'], ['Этапы:', 'Bosqichlar:'], [' выдержка', ' kutish'], ['Клиент:', 'Mijoz:'], [' (новый)', ' (yangi)'], ['волосы:', 'soch:'],
  ['Откуда: сайт', 'Qayerdan: sayt'], ['Откуда: бот', 'Qayerdan: bot'], ['Эта запись уже закрыта.', 'Bu yozuv allaqachon yopilgan.'], ['Эта запись уже подтверждена.', 'Bu yozuv allaqachon tasdiqlangan.'], ['Запись отменена, время свободно:', 'Yozuv bekor qilindi, vaqt bo‘sh:'],
  ['Сколько занял визит? План:', 'Tashrif qancha davom etdi? Reja:'], ['В следующий раз запишу ', 'Keyingi safar shu vaqtga yozaman: '], [' на это время.', '.'], ['Записал:', 'Yozib qo‘ydim:'], [' подтвердил визит:', ' tashrifni tasdiqladi:'], ['Гость', 'Mehmon'],
  [' сум', ' so‘m'], [' мин', ' daq']].sort((a, b) => b[0].length - a[0].length);
const uzAdmin = t => PAIRS.reduce((s, [a, b]) => s.split(a).join(b), t);
const adminLog = new Map(); // показанные сообщения администратора: перерисовываем при смене языка
function bubble(box, m, type) {
  const src = m; if (box.id === 'admin' && lang === 'uz') m = m.uz ? { ...m, text: m.uz } : { ...m, text: uzAdmin(m.text), rows: (m.rows || []).map(r => r.map(b => ({ ...b, t: uzAdmin(b.t) }))) };
  const el = document.createElement('div'); el.className = 'm' + (m.me ? ' me' : '');
  if (m.me) el.textContent = m.text;
  else {
    el.innerHTML = `<div class="t">${m.text}</div>` + (m.rows || []).map(r => `<div class="k">${r.map(b => `<button type="button" data-d="${esc(b.d)}">${esc(b.t)}</button>`).join('')}</div>`).join('') +
      (m.contact ? `<div class="k"><button type="button" data-d="@phone">${esc(m.contact)}</button></div>` : '');
  }
  if (type && !m.me && moving()) { el.classList.add('typing'); setTimeout(() => el.classList.remove('typing'), 620); }
  if (box.id === 'admin') adminLog.set(el, src);
  box.append(el); while (box.children.length > 60) box.firstChild.remove();
  if (box.scrollHeight - box.clientHeight - box.scrollTop > 400 || !moving()) box.scrollTop = box.scrollHeight; else box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
  return el;
}
// Как в настоящем боте: шаги меняются в одном сообщении
function deliver(out, edit) {
  for (const m of out) {
    if (m.to === 'client' && m.user && m.user !== 'demo') continue;
    const box = $(m.to === 'admin' ? 'admin' : 'chat');
    const same = edit && edit.parentNode === box; if (same) { edit.remove(); edit = null; }
    bubble(box, m, !same); if (m.to === 'admin') play(box.closest('.phone'), 'ring');
    if (m.booking) showDay(m.booking.date);
  }
  $('remind').disabled = !next(); grid();
}
const next = () => store.mine('demo').find(b => b.status === 'ok' && flow.upcoming(b));
$('chat').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const el = b.closest('.m');
  if (b.dataset.d === '@phone') { el.querySelector('.k').remove(); bubble($('chat'), { me: 1, text: '+998 00 555 12 34' }); deliver(flow.client(S, { type: 'contact', data: '998005551234' })); }
  else deliver(flow.client(S, { type: 'cb', data: b.dataset.d }), el);
  form();
};
$('admin').onclick = e => { const b = e.target.closest('button'); if (b) { deliver(flow.adminCb(b.dataset.d), b.closest('.m')); form(); } };
$('say').onsubmit = e => { e.preventDefault(); const t = $('saytext').value.trim(); if (!t) return; $('saytext').value = ''; bubble($('chat'), { me: 1, text: t }); deliver(flow.client(S, t === '/start' ? { type: 'start' } : { type: 'text', data: t })); };
$('remind').onclick = () => { const b = next(); if (b) deliver([flow.reminder(b)]); };

// Первые сообщения: клиенту меню бота, администратору два примера из расписания на завтра
function hello() {
  S.lang = lang; S.name = L2('Гость', 'Mehmon'); $('chat').textContent = ''; deliver(flow.client(S, { type: 'start' }));
}
function helloAdmin() {
  bubble($('admin'), { text: 'Здесь появятся новые записи с сайта и из бота.', uz: 'Sayt va botdan yangi yozuvlar shu yerda chiqadi.' });
  const d = Engine.addDays(today(), 1); seed(d).filter(b => b.service !== 'tone').sort((a, b) => a.start - b.start).slice(0, 2).forEach((b, i) => {
    const t = l => flow.line({ ...b, price: by(CFG.services, b.service).price }, l);
    bubble($('admin'), { text: `<b>Пример: новая запись</b>\n${t('ru')}\nОткуда: ${i ? 'бот' : 'сайт'}`, uz: `<b>Namuna: yangi yozuv</b>\n${t('uz')}\nQayerdan: ${i ? 'bot' : 'sayt'}` });
  });
}
function relang() {
  hello(); const old = [...$('admin').children].map(e => adminLog.get(e)).filter(Boolean); $('admin').textContent = ''; adminLog.clear(); old.forEach(m => bubble($('admin'), m));
}
let gday = null, ghtml = ''; const old = new Set(mineAll.map(b => b.id)); // old: записи, которые уже показаны, их не анимируем
function showDay(d) { const ch = d !== gday; gday = d; grid(); if (ch) play($('grid'), 'fill'); }
function grid() {
  const d = gday || (gday = sel.date || today()), span = CFG.close - CFG.open, x = m => (m - CFG.open) / span * 100;
  $('dlabel').textContent = Flow.day(d, lang); $('dprev').disabled = d <= today(); $('dnext').disabled = d >= Engine.addDays(today(), CFG.daysAhead - 1);
  const all = store.list(d).filter(Engine.active); let hrs = ''; for (let h = CFG.open; h < CFG.close; h += 60) hrs += `<span style="left:${x(h)}%">${h / 60}</span>`;
  const html = `<div><span></span><div class="hrs">${hrs}</div>${CFG.barbers.map(b => `<b>${b[lang]}</b><div class="row">${all.filter(k => k.barber === b.id).map(k => {
    let t = k.start; return k.stages.map(s => { const r = `<i class="${s.k === 'wait' ? 'w' : k.name ? old.has(k.id) ? 'n' : 'n new' : ''}" style="--x:${x(t) / 100};left:${x(t)}%;width:${s.min / span * 100}%" title="${hm(t)}–${hm(t + s.min)}, ${by(CFG.services, k.service)[lang]}"></i>`; t += s.min; return [s.k, r]; }).sort((p, q) => p[0] === 'wait' ? -1 : q[0] === 'wait' ? 1 : 0).map(p => p[1]).join(''); }).sort((p, q) => q.includes('class="w"') - p.includes('class="w"')).join('')}</div>`).join('')}</div>`;
  if (html !== ghtml) { $('grid').classList.remove('fill'); $('grid').innerHTML = ghtml = html; } all.forEach(b => old.add(b.id));
}
$('dprev').onclick = () => showDay(Engine.addDays(gday, -1)); $('dnext').onclick = () => showDay(Engine.addDays(gday, 1));

// ---------- Стрижки ----------
// dx: сдвиг фото, чтобы голова была по центру экрана (доля ширины снимка)
const LOOK = [
  { id: 'fade', n: 'Fade', bg: '#a30f08', w: '#c4251a', c: '#ffffff', dx: .13, m: 'timur', len: 'short', ru: 'От кожи над ухом до плотной макушки. Переход без ступенек.', uz: 'Quloq ustida teridan boshlab, tepada quyuq. O‘tish silliq.' },
  { id: 'classic', n: 'Classic', bg: '#cbc5ba', w: '#b5ad9f', c: '#141113', dx: 0, m: 'aziz', len: 'mid', ru: 'Пробор бритвой и гладкая укладка. Борода в тон.', uz: 'Ustara bilan ajratilgan farq va silliq turmak. Soqol ham mos.' },
  { id: 'quiff', n: 'Quiff', bg: '#17349c', w: '#2b4cc4', c: '#ffffff', dx: .03, m: 'sanjar', len: 'long', ru: 'Объём наверх, ножницами. Бока короткие, борода плотная.', uz: 'Hajm yuqoriga, qaychi bilan. Yonlari qisqa, soqol quyuq.' },
  { id: 'buzz', n: 'Buzz', bg: '#1b1a1e', w: '#35333b', c: '#f3e7d6', dx: -.09, m: 'timur', len: 'short', ru: 'Одна насадка на всю голову и чёткий контур. Без укладки.', uz: 'Butun boshga bitta nasadka va aniq kontur. Turmaksiz.' },
];
let cur = 0;
$('heads').innerHTML = LOOK.map(l => `<img src="img/${l.id}.webp" alt="Стрижка ${l.n}" decoding="async">`).join('');
$('wall').innerHTML = LOOK.map(l => `<div style="background:linear-gradient(transparent 66%,${l.bg}),radial-gradient(60% 70% at 50% 42%,rgba(255,255,255,.2),transparent 70%),${l.bg}"><b style="color:${l.w}">${l.n}</b></div>`).join('');
// Подпись и карточки; сами фото и цвет двигает прокрутка
function look(k) {
  cur = k; const l = LOOK[k], m = by(CFG.barbers, l.m), box = document.querySelector('.cutinfo');
  box.style.setProperty('--c', l.c); box.style.setProperty('--w', l.bg);
  $('cutname').textContent = l.n; $('cutdesc').textContent = l[lang]; $('cutgo').textContent = L2(`Мастер: ${m.ru}`, `Usta: ${m.uz}`);
  [...$('cards').children].forEach((b, i) => b.setAttribute('aria-pressed', i === k));
}
function cards() {
  const P = by(CFG.services, 'cut').price;
  $('cards').innerHTML = LOOK.map((o, i) => { const st = Engine.stages(CFG, { service: 'cut', barber: o.m, len: o.len }); return `<button type="button" data-i="${i}"><b>${o.n}</b><small>${Engine.total(st)} ${minT()}, ${Flow.money(P, lang)}</small></button>`; }).join('');
}
$('cards').onclick = e => { const b = e.target.closest('button'); if (b) toLook(+b.dataset.i); };
$('cutgo').onclick = () => { Object.assign(sel, { service: 'cut', barber: LOOK[cur].m, len: LOOK[cur].len }); done = null; form(); };

// ---------- Язык и статичные тексты ----------
// Заголовок по словам: каждое слово выезжает из своей строки
function lines(e, text) { e.innerHTML = text.split(' ').map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`).join(' '); }
function paint() {
  document.documentElement.lang = lang; const T = lang === 'uz' ? UZ : RU;
  document.querySelectorAll('[data-t]').forEach(e => { if (/^H[12]$/.test(e.tagName)) lines(e, T[e.dataset.t]); else e.textContent = T[e.dataset.t]; }); $('motion').innerHTML = T.mot; $('saytext').placeholder = T.msg;
  $('lang').textContent = lang === 'uz' ? 'RU' : 'UZ'; $('burger').ariaLabel = L2('Меню', 'Menyu'); $('lang').ariaLabel = lang === 'uz' ? 'Русский' : 'O‘zbekcha';
  $('addr').textContent = CFG.address[lang]; $('tel').textContent = CFG.phone; $('studio').textContent = L2('Сделано в ', 'Tayyorladi: ') + CFG.studio + '.';
  $('plist').innerHTML = CFG.services.map((s, i) => { const t = CFG.barbers.filter(b => b.min[s.id]).map(b => Engine.total(Engine.stages(CFG, { service: s.id, barber: b.id, len: 'short' }))), a = Math.min(...t), z = Math.max(...t);
    return `<li style="--i:${i}"><button type="button" data-s="${s.id}"><b>${s[lang]}</b><span>${lang === 'uz' ? s.duz : s.dru}</span><span>${a === z ? a : a + '–' + z} ${minT()}</span><em>${Flow.money(s.price, lang)}</em></button></li>`; }).join('');
  cards(); look(cur); form(); grid();
}
$('plist').onclick = e => { const b = e.target.closest('button'); if (b) { sel.service = b.dataset.s; done = null; form(); go('book'); } };
$('lang').onclick = () => { lang = lang === 'uz' ? 'ru' : 'uz'; try { localStorage.setItem('qirq-lang', lang); } catch {} paint(); relang(); };

// ---------- Прокрутка: один цикл рисует все сцены ----------
const { clamp, smooth, inout } = Scene, film = $('top'), cutsBox = $('cuts'), stage = document.querySelector('.stage'), hd = document.querySelector('header'), end = document.querySelector('.end');
const introEl = document.querySelector('.intro'), parts = document.querySelector('.parts'), facts = [...parts.querySelectorAll('dl div')], room = $('room').firstElementChild;
const SECT = ['cuts', 'prices', 'book', 'owner'], links = [...document.querySelectorAll('nav a')];
const scene = Scene.film(moving), hair = Scene.cuts(LOOK, moving), finale = Scene.finale(moving);
let H = 0, G = {}, sy = scrollY, mx = 0, my = 0, tx = 0, ty = 0, last = 0, started = false;
function measure() { // размеры читаем только при изменении раскладки, а не в каждом кадре
  H = stage.clientHeight; const y = e => e.getBoundingClientRect().top + scrollY, cs = $('cards').offsetHeight;
  G = { film: film.offsetHeight - 2 * H, cuts: y(cutsBox), step: H * .85, prices: y($('prices')), book: y($('book')), owner: y($('owner')), end: y(end), endH: end.offsetHeight, max: root.scrollHeight - innerHeight, vh: innerHeight }; G.bookH = G.owner - G.book; scene.size();
}
const lookAt = y => clamp((y - G.cuts) / G.step, 0, LOOK.length - 1);
let head = '', shown = -1, act = '';
function frame(dt, t) {
  sy += (scrollY - sy) * (moving() ? 1 - Math.exp(-dt * 13) : 1); if (Math.abs(scrollY - sy) < .3) sy = scrollY;
  const m = 1 - Math.exp(-dt * 6); mx += (tx - mx) * m; my += (ty - my) * m;
  const y = sy, enter = clamp((y - G.cuts + H) / H), over = clamp((y - G.prices + H) / H);
  if (enter < 1 || !started) {
    const p = clamp(y / G.film), a = 1 - smooth(.03, .16, p), b = smooth(.42, .54, p);
    scene.draw(dt, t, p, enter, mx, my);
    introEl.style.opacity = a; introEl.style.visibility = a ? '' : 'hidden'; introEl.style.transform = moving() ? `translate3d(0,${-90 * (1 - a)}px,0)` : 'none';
    parts.style.opacity = b; parts.style.visibility = b ? '' : 'hidden'; parts.classList.toggle('on', p > .46);
    facts.forEach((d, i) => { const k = smooth(.54 + i * .09, .7 + i * .09, p); d.style.opacity = k; d.style.setProperty('--k', k); if (moving()) d.style.transform = `translate3d(0,${30 * (1 - k)}px,0)`; });
  }
  if (enter > 0 && over < 1) {
    const u = lookAt(y), v = hair.ease(u), k = Math.round(v); if (k !== shown) look(shown = k);
    hair.draw(v, enter, over, mx, my);
  }
  $('prices').style.clipPath = moving() && over > 0 && over < 1 ? `polygon(0 0,100% ${(1 - over) * Math.min(innerWidth * .16, 190)}px,100% 100%,0 100%)` : 'none';
  let id = ''; for (const k of SECT) if (y > G[k] - G.vh * .5) id = k; if (id !== act) { act = id; links.forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + id)); } // активный пункт меню
  const n = over > .01 ? 'solid' : enter > .96 && LOOK[cur].id === 'classic' ? 'ink' : ''; if (n !== head) hd.className = head = n;
  $('bar').style.transform = `scaleX(${clamp(y / G.max)})`;
  if (y > G.book - G.vh && y < G.owner && moving()) room.style.transform = `translate3d(0,${((y - G.book + G.vh) / (G.bookH + G.vh) - .5) * 16}%,0)`;
  if (y > G.end - G.vh) finale(clamp((y - G.end + G.vh * .95) / Math.min(G.vh * .75, G.max - G.end + G.vh * .95)));
  peek(dt);
}
const tick = n => { const dt = Math.min(.05, (n - last) / 1000 || .016); last = n; frame(dt, n / 1000); requestAnimationFrame(tick); };
if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (moving()) { tx = px / innerWidth * 2 - 1; ty = py / innerHeight * 2 - 1; } }, { passive: true });

// ---------- Переходы по меню: точно к началу раздела ----------
let gl = 0, touching = false;
const stop = () => { cancelAnimationFrame(gl); gl = 0; };
function glide(to, ms) {
  stop(); to = Math.round(clamp(to, 0, root.scrollHeight - innerHeight)); if (!moving()) return scrollTo(0, to);
  const from = scrollY, t0 = performance.now(), T = ms || clamp(450 + Math.abs(to - from) * .45, 500, 1500);
  const step = n => { const k = clamp((n - t0) / T); scrollTo(0, from + (to - from) * inout(k)); gl = k < 1 ? requestAnimationFrame(step) : 0; }; gl = requestAnimationFrame(step);
}
['wheel', 'touchstart', 'keydown'].forEach(n => addEventListener(n, () => { if (gl) stop(); }, { passive: true }));
const place = id => { measure(); return id === 'top' ? 0 : Math.round(G[id]); };
let busy = false;
// Далеко: машинка сбривает экран, под ней уже нужный раздел. Близко: обычная плавная прокрутка
async function go(id) {
  const land = () => { const e = $(id); e.tabIndex = -1; e.focus({ preventScroll: true }); };
  if (busy) return; const to = place(id), far = Math.abs(to - scrollY) > innerHeight * 1.6;
  if (!moving() || !far) { glide(to); return land(); }
  busy = true; stop(); const c = $('curtain'), W = innerWidth, X = W * 1.5; c.querySelector('b').textContent = id === 'top' ? 'QIRQ' : (lang === 'uz' ? UZ : RU)['n' + (SECT.indexOf(id) + 1)];
  const [bg, cl, tx] = c.children; c.style.visibility = 'visible';
  const run = (el, a, b, ms, e, d = 0) => el.animate([{ transform: a }, { transform: b }], { duration: ms, easing: e, fill: 'both', delay: d }), at = x => `translate3d(${x}px,0,0)`;
  const E1 = 'cubic-bezier(.6,0,.25,1)', E2 = 'cubic-bezier(.7,0,.3,1)', cw = cl.offsetWidth;
  try {
    run(bg, at(-X) + ' skewX(-9deg)', at(0) + ' skewX(-9deg)', 620, E1); run(tx, at(-W * .7), at(0), 620, E1);
    await run(cl, at(-cw * 1.2), at(W + cw * .2), 620, E1).finished;
    scrollTo(0, place(id)); sy = scrollY; scene.skip(); await new Promise(r => setTimeout(r, 90)); scrollTo(0, place(id)); sy = scrollY;
    run(tx, at(0), at(W * .8), 620, E2); await run(bg, at(0) + ' skewX(-9deg)', at(X) + ' skewX(-9deg)', 620, E2).finished;
  } catch { scrollTo(0, place(id)); } finally { c.style.visibility = 'hidden'; [...c.children].forEach(x => x.getAnimations().forEach(a => a.cancel())); busy = false; }
  land();
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return; const id = a.hash.slice(1); if (!$(id)) return; e.preventDefault(); menu(false);
  if (id === 'top' && scrollY < 40 && moving()) { scene.replay(); play(root, 'go'); } else go(id);
});
// Меню на телефоне
const main = document.querySelector('main');
function menu(on) { hd.toggleAttribute('data-open', on); $('burger').setAttribute('aria-expanded', on); main.inert = on; root.style.overflow = on ? 'hidden' : ''; }
$('burger').onclick = () => menu(!hd.hasAttribute('data-open'));
addEventListener('keydown', e => { if (e.key === 'Escape' && hd.hasAttribute('data-open')) { menu(false); $('burger').focus(); } });
matchMedia('(min-width:901px)').addEventListener('change', () => menu(false));
const toLook = i => glide(place('cuts') + i * G.step, 900);

// Если прокрутку бросили посреди смены причёски, доводим её до ближайшей
let dir = 1, py0 = scrollY, idle = 0;
const settle = () => { if (gl || touching || busy || !moving()) return; const u = (scrollY - G.cuts) / G.step, f = u - Math.floor(u); if (u > 0 && u < LOOK.length - 1 && f > .22 && f < .78) glide(G.cuts + (dir > 0 ? Math.ceil(u) : Math.floor(u)) * G.step, 620); };
addEventListener('scroll', () => { if (scrollY !== py0) dir = scrollY - py0; py0 = scrollY; clearTimeout(idle); idle = setTimeout(settle, 170); }, { passive: true });
let sx = 0, sy0 = 0;
addEventListener('touchstart', e => { touching = true; sx = e.touches[0].clientX; sy0 = e.touches[0].clientY; }, { passive: true });
addEventListener('touchend', e => {
  touching = false; clearTimeout(idle); idle = setTimeout(settle, 200); const t = e.changedTouches[0], dx = t.clientX - sx;
  if (e.target.closest?.('.cutstage') && Math.abs(dx) > 50 && Math.abs(dx) > 1.6 * Math.abs(t.clientY - sy0)) toLook(clamp(cur + (dx < 0 ? 1 : -1), 0, LOOK.length - 1)); // смахнуть вбок
}, { passive: true });
addEventListener('touchcancel', () => touching = false, { passive: true });

// Инструмент следует за курсором по прайсу
var px = 0, py = 0; let kx = 0, ky = 0, ks = 0, kon = 0; const TOOL = { cut: 'clipper', combo: 'clipper', beard: 'razor', shave: 'razor', kid: 'scissors', tone: 'brush' };
$('plist').addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse') { kon = 1; const s = `img/${TOOL[b.dataset.s] || 'clipper'}.webp`; if ($('peek').getAttribute('src') !== s) $('peek').src = s; } });
$('plist').addEventListener('pointerleave', () => kon = 0);
function peek(dt) {
  if (!kon && ks < .01) { if (ks) { ks = 0; $('peek').style.visibility = 'hidden'; } kx = px; ky = py; return; }
  if (!moving()) return; const k = 1 - Math.exp(-dt * 9), vx = px - kx; kx += vx * k; ky += (py - ky) * k; ks += (kon - ks) * k;
  const e = $('peek'); e.style.visibility = 'visible'; e.style.transform = `translate3d(${kx}px,${ky}px,0) translate(-50%,-50%) rotate(${clamp(vx * .12, -30, 30) + 8}deg) scale(${ks})`;
}

// Заголовки и списки проявляются, когда до них дошли
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('.band h2,.seq,.rise').forEach(e => seen.observe(e));
new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { play($('grid'), 'fill'); o.disconnect(); } }, { rootMargin: '0px 0px -15% 0px' }).observe($('grid'));

paint(); hello(); helloAdmin();
new ResizeObserver(measure).observe(document.body); addEventListener('resize', measure); measure();

// ---------- Заставка ждёт фото и шрифт, но не дольше 5 секунд ----------
const need = ['shop', 'man'].map($).concat(document.querySelector('#clipper img')); let got = 0; const bar = $('load').firstElementChild;
const step = () => bar.style.transform = `scaleX(${++got / (need.length + 1)})`;
const ready = Promise.all([...need.map(i => i.decode().catch(() => {}).then(step)), Promise.resolve(document.fonts?.load('40px "Dela Gothic One"', 'QIRQ')).catch(() => {}).then(step)]);
if (location.hash && $(location.hash.slice(1))) setTimeout(() => { scrollTo(0, place(location.hash.slice(1))); sy = scrollY; }, 0);
Promise.race([ready, new Promise(r => setTimeout(r, 5000))]).then(() => {
  started = true; measure(); root.classList.add('go'); setTimeout(() => root.classList.add('been'), 3500); if (scrollY > 40) scene.skip(); else scene.start(); last = 0; 
});
requestAnimationFrame(tick);

const mot = $('motion'); mot.hidden = moving();
mot.onclick = () => { try { localStorage.setItem('qirq-motion', 'on'); } catch {} root.classList.remove('calm'); mot.hidden = true; measure(); scene.replay(); play(root, 'go'); };
window.QIRQ = { jump(y) { stop(); scrollTo(0, y); sy = scrollY; scene.skip(); frame(.001, 1); }, go, get G() { measure(); return G; }, get intro() { return scene.intro; }, get still() { return !gl && !busy; } };

// Обновление страницы не стирает то, что человек уже ввёл
window.claude?.hot?.snapshot(() => ({ sel, isnew: $('isnew').checked, name: $('fname').value, phone: $('fphone').value }));
window.claude?.hot?.ready?.(d => { if (!d?.sel) return; Object.assign(sel, d.sel); $('isnew').checked = d.isnew; $('fname').value = d.name || ''; $('fphone').value = d.phone || ''; form(); });
}
