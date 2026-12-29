{
const $ = s => document.querySelector(s), { t, money, plural, esc } = App;
const DAY = 864e5, now = new Date(), T0 = Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY); // дни считаем целыми числами
const D = n => new Date(n * DAY), dow = n => (D(n).getUTCDay() + 6) % 7;
const LOC = { ru: 'ru-RU', uz: 'uz-Latn-UZ', en: 'en-GB' };
const UZM = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'], WD = { ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], uz: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'], en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] };
const fmt = n => App.lang === 'uz' ? `${D(n).getUTCDate()}-${UZM[D(n).getUTCMonth()]}` : D(n).toLocaleDateString(LOC[App.lang], { day: 'numeric', month: 'long', timeZone: 'UTC' });
const isHol = n => { const m = D(n).toISOString().slice(5, 10), h = CFG.holidays; return h.from > h.to ? m >= h.from || m <= h.to : m >= h.from && m <= h.to; };
const rate = (r, n) => { const h = isHol(n), w = dow(n) === 4 || dow(n) === 5; return { kind: h ? 'hol' : w ? 'wk' : 'reg', price: Math.round(r.price * (h ? CFG.holidays.k : w ? CFG.weekend : 1) / 1e4) * 1e4 }; };
const room = id => CFG.rooms.find(r => r.id === id);

// Номера и выдуманные брони
const UNITS = CFG.rooms.flatMap((r, i) => Array.from({ length: r.units }, (_, k) => ({ no: (i + 1) * 100 + k + 1, type: r.id }))).reverse(); // люксы сверху
const seed = () => {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, L = [], who = ['Азиза К.', 'Тимур Р.', 'Anna S.', 'Дилноза М.', 'Жасур А.', 'Oliver B.', 'Мадина Т.', 'Сергей П.', 'Лола Х.', 'Bekzod N.', 'Камила Ю.', 'Marta L.', 'Рустам Д.', 'Нигора С.'];
  for (const u of UNITS) for (let d = T0 - 2 + Math.floor(rnd() * 4); d < T0 + 75;) {
    const n = 1 + Math.floor(rnd() * 4), busy = d < T0 + 16 ? .8 : .42;
    if (rnd() < busy) L.push({ id: 's' + L.length, unit: u.no, from: d, to: d + n, who: who[Math.floor(rnd() * who.length)], guests: 1 + Math.floor(rnd() * room(u.type).cap), st: d < T0 ? 'in' : 'ok' });
    d += n + (rnd() < .45 ? 0 : 1 + Math.floor(rnd() * 2));
  }
  return L;
};
// имена из примера на узбекском и английском показываем латиницей; то, что ввёл гость, не трогаем
const LAT = { 'Азиза К.': 'Aziza K.', 'Тимур Р.': 'Temur R.', 'Дилноза М.': 'Dilnoza M.', 'Жасур А.': 'Jasur A.', 'Мадина Т.': 'Madina T.', 'Сергей П.': 'Sergey P.', 'Лола Х.': 'Lola X.', 'Камила Ю.': 'Kamila Y.', 'Рустам Д.': 'Rustam D.', 'Нигора С.': 'Nigora S.' };
const nameOf = b => b.id[0] === 's' && App.lang !== 'ru' ? LAT[b.who] || b.who : b.who;
let B = seed(), S = { from: 0, to: 0, guests: 2, extras: [], page: 0 }, picked = null, fresh = null, seq = 1, done = null;
const freeUnit = (type, a, b) => UNITS.find(u => u.type === type && !B.some(x => x.unit === u.no && x.from < b && x.to > a));
const quote = () => {
  const r = room(App.room), L = {}; let sum = 0; const nights = S.to - S.from;
  for (let n = S.from; n < S.to; n++) { const q = rate(r, n); (L[q.kind] ||= { n: 0, price: q.price }).n++; sum += q.price; }
  const ex = CFG.extras.filter(e => S.extras.includes(e.id)).map(e => ({ e, v: e.price * (e.per === 'guestNight' ? S.guests * nights : 1) })); ex.forEach(x => sum += x.v);
  return { r, L, ex, sum, nights };
};

const drawRoomsRow = () => App.radios($('#bookRooms'), CFG.rooms.map(r => `<button type="button" role="radio" data-id="${r.id}" aria-checked="${r.id === App.room}" tabindex="${r.id === App.room ? 0 : -1}"><img src="img/s/${r.id}-m.webp" alt="" loading="lazy">${r[App.lang]}</button>`).join(''));
const drawCal = () => {
  const f = document.activeElement?.dataset?.d, y = now.getFullYear(), m0 = now.getMonth() + S.page, picking = S.from && !S.to;
  const month = k => {
    const first = Math.round(Date.UTC(y, m0 + k, 1) / DAY), len = Math.round(Date.UTC(y, m0 + k + 1, 1) / DAY) - first, d = D(first);
    const title = App.lang === 'uz' ? `${UZM[d.getUTCMonth()]} ${d.getUTCFullYear()}` : d.toLocaleDateString(LOC[App.lang], { month: 'long', timeZone: 'UTC' }) + ' ' + d.getUTCFullYear();
    let h = WD[App.lang].map(w => `<i>${w}</i>`).join('');
    for (let i = 0; i < len; i++) {
      const n = first + i, past = n < T0, full = !freeUnit(App.room, n, n + 1);
      const out = picking && n > S.from && n - S.from <= CFG.maxNights && freeUnit(App.room, S.from, n); // день выезда может быть занят следующим гостем
      const off = past || (full && !out), c = [full && !past && !out ? 'busy' : '', isHol(n) && !past ? 'hol' : '', n === S.from ? 'a' : n === S.to ? 'z' : n > S.from && n < S.to ? 'mid' : ''].join(' ');
      h += `<button type="button" data-d="${n}" class="${c}" ${off ? 'disabled' : ''} ${i ? '' : `style="grid-column:${dow(n) + 1}"`} aria-label="${fmt(n)}${full && !past && !out ? ', ' + t('busy') : ''}" ${n === S.from || n === S.to ? 'aria-pressed="true"' : ''}>${i + 1}</button>`;
    }
    return `<div class="month"><h3>${title}</h3><div class="grid">${h}</div></div>`;
  };
  const msg = !S.from ? t('pickIn') : !S.to ? t('pickOut') : `${fmt(S.from)} → ${fmt(S.to)}`;
  $('#cal').innerHTML = `<div class="calhead"><button type="button" id="cp" aria-label="←" ${S.page ? '' : 'disabled'}>‹</button><p aria-live="polite">${S.warn || msg}</p><button type="button" id="cn" aria-label="→" ${S.page < 2 ? '' : 'disabled'}>›</button></div><div class="months">${month(0)}${month(1)}</div><p class="legend"><b></b>${t('hol')}, ×${CFG.holidays.k}</p>`;
  if (f) $(`#cal [data-d="${f}"]`)?.focus({ preventScroll: true });
};
$('#cal').addEventListener('click', e => {
  if (e.target.id === 'cp' || e.target.id === 'cn') { const id = e.target.id; S.page += id === 'cn' ? 1 : -1; drawCal(); $('#' + id)?.focus({ preventScroll: true }); return; }
  const n = +e.target.dataset.d; if (!n) return; S.warn = '';
  if (!S.from || S.to || n <= S.from) { S.from = n; S.to = 0; }
  else if (n - S.from > CFG.maxNights) { S.warn = t('long'); S.from = n; } // отсчёт начинаем с нового дня
  else if (!freeUnit(App.room, S.from, n)) { S.warn = t('full'); S.from = n; }
  else S.to = n;
  // день занят, но с него нельзя начать новую бронь
  if (!S.to && !freeUnit(App.room, S.from, S.from + 1)) { S.from = 0; S.warn = t('full'); }
  $('#err').textContent = ''; drawCal(); drawSum();
});
const drawExtras = () => {
  $('#extras').innerHTML = CFG.extras.map(e => `<label><input type="checkbox" value="${e.id}" ${S.extras.includes(e.id) ? 'checked' : ''}><span>${e[App.lang]}</span><b>${money(e.price)}</b></label>`).join('');
  const c = room(App.room).cap; S.guests = Math.min(S.guests, c); $('#gn').textContent = S.guests; $('#gm').disabled = S.guests < 2; $('#gp').disabled = S.guests >= c;
};
$('#extras').onchange = () => { S.extras = [...document.querySelectorAll('#extras :checked')].map(x => x.value); drawSum(); };
$('#gm').onclick = () => { S.guests--; drawExtras(); drawSum(); }; $('#gp').onclick = () => { S.guests++; drawExtras(); drawSum(); };
const ln = (a, b, c = '') => `<div class="ln ${c}"><span>${a}</span><b>${b}</b></div>`;
const lines = q => Object.entries(q.L).map(([k, x]) => ln(`${x.n} × ${money(x.price)}, ${t(k)}`, money(x.n * x.price))).join('') + q.ex.map(x => ln(x.e[App.lang].split(',')[0], money(x.v))).join('') + ln(t('total'), '<span id="tot"></span>', 'tot');
let lastSum = 0;
const drawSum = () => {
  const q = quote(), src = `img/s/${App.room}-m.webp`; if (!$('#sumImg').src.endsWith(src)) $('#sumImg').src = src;
  $('#sumBody').innerHTML = `<h3>${q.r[App.lang]}</h3>` + (S.to ? `<p>${fmt(S.from)} → ${fmt(S.to)}, ${q.nights} ${plural(q.nights, t('n'))}, ${S.guests} ${plural(S.guests, t('g'))}</p>${lines(q)}` : `<p>${money(q.r.price)} ${t('night')}, ${t('bf')}</p>`);
  const el = $('#tot'); if (el) { el._n = lastSum; App.count(el, q.sum, x => money(Math.round(x / 1e4) * 1e4)); } lastSum = S.to ? q.sum : 0;
};
const fail = (k, el) => { $('#err').textContent = t(k); el?.focus(); };
$('#form').onsubmit = e => {
  e.preventDefault(); const name = $('#name').value.trim(), ph = $('#phone').value.replace(/[^\d+]/g, ''), dg = ph.replace(/\D/g, '');
  if (!S.to) { fail('eDates'); $('#cal').scrollIntoView({ block: 'center', behavior: App.still ? 'auto' : 'smooth' }); return; }
  if (!name) return fail('eName', $('#name'));
  if (!(dg.startsWith('998') ? dg.length === 12 : ph[0] === '+' ? dg.length >= 8 && dg.length <= 15 : dg.length === 9)) return fail('ePhone', $('#phone'));
  const u = freeUnit(App.room, S.from, S.to); if (!u) return fail('full');
  const q = quote(), b = { id: 'n' + seq, code: 'SH-' + (1040 + seq++), unit: u.no, from: S.from, to: S.to, who: name.slice(0, 40), guests: S.guests, st: 'new', sum: q.sum, extras: [...S.extras] };
  B.push(b); done = b.id; fresh = picked = b.id; view = Math.max(T0, S.from - 3);
  S = { from: 0, to: 0, guests: 2, extras: [], page: 0 }; $('#name').value = $('#phone').value = ''; $('#err').textContent = '';
  all(); App.go('book').then(() => $('#done').focus({ preventScroll: true }));
};
const drawDone = () => {
  const b = B.find(x => x.id === done), on = !!b; $('#done').hidden = !on; $('.left').hidden = $('#sum').hidden = on; if (!on) return;
  const r = room(UNITS.find(u => u.no === b.unit).type), n = b.to - b.from;
  $('#done').innerHTML = `<h2>${t('doneH')}, ${b.code}</h2><p><b>${esc(b.who)}</b>, ${r[App.lang]}, ${fmt(b.from)} → ${fmt(b.to)}, ${n} ${plural(n, t('n'))}, ${money(b.sum)}</p><p>${t('doneP')}</p><a class="btn" href="#owner">${t('see')}</a><button type="button" class="btn alt" id="again">${t('again')}</button>`;
  $('#again').onclick = () => { done = null; all(); App.go('book'); };
};

// Шахматка
let view = T0;
const drawBoard = () => {
  const N = 14, l = App.lang; let h = `<div class="rn" style="grid-area:1/1"></div>`;
  for (let i = 0; i < N; i++) { const n = view + i; h += `<div class="dh ${dow(n) > 4 ? 'we' : ''}" style="grid-area:1/${i + 2}"><b>${D(n).getUTCDate()}</b>${WD[l][dow(n)]}</div>`; }
  UNITS.forEach((u, r) => {
    h += `<div class="rn" style="grid-area:${r + 2}/1"><b>${u.no}</b><span>${room(u.type)[l].split(' ')[0]}</span></div>`;
    for (let i = 0; i < N; i++) h += `<div class="${dow(view + i) > 4 ? 'we' : ''}" style="grid-area:${r + 2}/${i + 2}"></div>`;
    for (const b of B) if (b.unit === u.no && b.to > view && b.from < view + N) h += `<button type="button" data-id="${b.id}" class="bar ${b.st}" aria-pressed="${b.id === picked}" title="${esc(nameOf(b))}" style="--n:${r + Math.max(0, b.from - view)};grid-area:${r + 2}/${Math.max(0, b.from - view) + 2}/auto/${Math.min(N, b.to - view) + 2}">${esc(nameOf(b))}</button>`;
  });
  $('#board').innerHTML = h;
  let occ = 0; for (const b of B) occ += Math.max(0, Math.min(b.to, T0 + N) - Math.max(b.from, T0));
  $('#kpi').innerHTML = [Math.round(occ / UNITS.length / N * 100) + '%', B.filter(b => b.from === T0).length, B.filter(b => b.st === 'new').length].map((v, i) => `<div><b>${v}</b><span>${t('kpi')[i]}</span></div>`).join('');
  const b = B.find(x => x.id === picked);
  $('#card').innerHTML = b ? `<span><b>${esc(nameOf(b))}</b>, ${b.guests} ${plural(b.guests, t('g'))}</span><span>${t('roomN')} <b>${b.unit}</b></span><span>${fmt(b.from)} → ${fmt(b.to)}</span>${b.sum ? `<span>${money(b.sum)}</span>` : ''}<span>${t('st')[b.st]}</span>${t('act')[b.st] && (b.st === 'new' || b.from <= T0) ? `<button type="button" class="btn" id="act">${t('act')[b.st]}</button>` : ''}` : `<span>${t('tap')}</span>`;
  $('#act')?.addEventListener('click', () => { b.st = b.st === 'new' ? 'ok' : 'in'; drawBoard(); });
};
$('#board').addEventListener('click', e => { const id = e.target.dataset.id; if (id) { picked = picked === id ? null : id; drawBoard(); $(`#board [data-id="${id}"]`)?.focus({ preventScroll: true }); } });
new IntersectionObserver(es => { if (!es[0].isIntersecting || !fresh) return; const el = $(`#board [data-id="${fresh}"]`); if (el) { el.classList.add('fresh'); $('#boardWrap').scrollTo({ left: Math.max(0, el.offsetLeft - 120) }); } fresh = null; }, { threshold: .35 }).observe($('#boardWrap'));

const all = () => { drawRoomsRow(); drawCal(); drawExtras(); drawSum(); drawDone(); drawBoard(); };
$('#bookRooms').addEventListener('click', e => { const b = e.target.closest('button'); if (b) App.setRoom(b.dataset.id); });
App.subs.push(all); App.roomSubs.push(() => { S.warn = ''; if (S.from && !freeUnit(App.room, S.from, S.to || S.from + 1)) { S.from = S.to = 0; S.warn = t('full'); } drawRoomsRow(); drawCal(); drawExtras(); drawSum(); });
// При обновлении страницы введённое и заявки не теряются
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S, room: App.room, mine: B.filter(b => b.id[0] === 'n'), seq, done, view, name: $('#name').value, phone: $('#phone').value }));
const start = d => { if (d?.S) { S = { ...S, ...d.S }; B.push(...(d.mine || [])); seq = d.seq || 1; done = d.done; view = d.view || T0; $('#name').value = d.name || ''; $('#phone').value = d.phone || ''; if (d.room) App.setRoom(d.room); } all(); };
hot?.ready ? hot.ready(start) : start(hot?.data);
App.test = { get B() { return B; }, UNITS, T0 };
}
