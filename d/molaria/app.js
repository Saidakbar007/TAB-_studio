/* Настройки клиники. Те же id услуг и врачей стоят в bot/clinic.json. */
const CLINIC = {
  bot: '', // имя бота без @. Если указано, после записи появится переход в Telegram
  open: 9, close: 19, closedDays: [0], step: 30,
  services: [
    { id: 'cons', n: ['Консультация и план лечения', 'Konsultatsiya va davolash rejasi'], d: ['Осмотр, снимок и смета до начала работ', 'Ko‘rik, rentgen va ish boshlanguncha smeta'], p: 100000, min: 30 },
    { id: 'fill', n: ['Лечение кариеса', 'Kariyesni davolash'], d: ['Анестезия, чистка полости и пломба за визит', 'Bir tashrifda anesteziya, tozalash va plomba'], p: 450000, min: 60 },
    { id: 'clean', n: ['Профессиональная чистка', 'Professional tozalash'], d: ['Ультразвук, полировка и советы по уходу', 'Ultratovush, sayqallash va parvarish bo‘yicha maslahat'], p: 400000, min: 60 },
    { id: 'white', n: ['Отбеливание', 'Tishlarni oqartirish'], d: ['Подбор тона и защита дёсен', 'Rang tanlash va milklarni himoyalash'], p: 1800000, min: 90 },
    { id: 'impl', n: ['Имплантация', 'Implantatsiya'], d: ['Имплантат под ключ, оплата по этапам', 'To‘liq implantatsiya, bosqichma-bosqich to‘lov'], p: 6500000, min: 90 },
    { id: 'kids', n: ['Детский приём', 'Bolalar qabuli'], d: ['Знакомство с креслом, осмотр и лечение', 'Kresloga o‘rganish, ko‘rik va davolash'], p: 250000, min: 60 },
  ],
  doctors: [
    { id: 'aziza', img: 'img/d1.webp', n: ['Доктор Азиза', 'Doktor Aziza'], r: ['Терапевт', 'Terapevt'], d: ['Кариес, чистка и отбеливание', 'Kariyes, tozalash va oqartirish'], s: ['cons', 'fill', 'clean', 'white'] },
    { id: 'timur', img: 'img/d2.webp', n: ['Доктор Тимур', 'Doktor Timur'], r: ['Имплантолог', 'Implantolog'], d: ['Имплантаты и коронки', 'Implantlar va qoplamalar'], s: ['cons', 'impl'] },
    { id: 'lola', img: 'img/d3.webp', n: ['Доктор Лола', 'Doktor Lola'], r: ['Детский врач', 'Bolalar shifokori'], d: ['Лечение молочных и первых постоянных зубов', 'Sut tishlari va ilk doimiy tishlarni davolash'], s: ['cons', 'kids'] },
  ],
};
const UZ = {
  mo: 'Animatsiyani yoqish', bk: 'Yozildi',
  n1: 'Xizmatlar va narxlar', n2: 'Shifokorlar', n3: 'Yozilish boti', cta: 'Yozilish', cta2: 'Qabulga yozilish',
  h1: 'Avval ko‘rsatamiz, keyin davolaymiz', g1: 'Kariyes', g2: 'Implant', g3: 'Rang', h1p: 'Tishni aylantiring va pastga suring. Modelda ichida nima borligi, shifokor nima qilishi va qancha turishi ko‘rinadi.',
  demo: 'TAB studio demo-loyihasi. Klinika, shifokorlar va narxlar o‘ylab topilgan.',
  s1: 'Kariyes emal ostida yashirinadi', s1p: 'Tashqaridan faqat qora nuqta ko‘rinadi, ichkarida esa bo‘shliq bor. Nervga yetmagan bo‘lsa, bitta tashrif va plomba kifoya.', s1c: 'Kariyesni davolash 450 000 so‘mdan',
  cure: 'Plomba qo‘yish', cured: 'Kariyesni qaytarish',
  s2: 'Implant ildiz o‘rnini bosadi', s2p: 'Titan vint suyakka bir necha oyda birikadi. Keyin unga abatment va qoplama o‘rnatiladi. Qo‘shni tishlar charxlanmaydi.', s2c: 'Implantatsiya 6 500 000 so‘mdan', s2b: 'Implantologga yozilish',
  s3: 'Rangni o‘zingiz tanlaysiz', s3p: 'Farqni ko‘rish uchun surgichni suring. Emalingiz uchun qaysi rang mumkinligini shifokor aytadi.', shl: 'Tish rangi', sh0: 'Iliq', sh1: 'Juda oq', s3c: 'Oqartirish 1 800 000 so‘mdan',
  t1: 'Emal', t2: 'Dentin', t3: 'Nerv', t4: 'Qoplama', t5: 'Implant',
  svh: 'Xizmatlar va narxlar', svp: 'Xizmatni bosing, u yozilish formasiga darhol qo‘yiladi. Aniq narxni shifokor ko‘rikdan keyin, davolash boshlanguncha aytadi.',
  dch: 'Sizni kim davolaydi', dcp: 'Suratlar stokdan olingan. Ishchi versiyada bu yerda klinikangiz shifokorlarining surati, ma’lumoti va tajribasi bo‘ladi.', cl: 'Reja va narx davolash boshlanguncha ma’lum',
  bkh: 'Qabulga yozilish', bkp: 'Faqat bo‘sh vaqtlar ko‘rinadi. Yozuv darhol administratorga boradi, bot esa tashrifni eslatadi.',
  f1: 'Nima kerak', f2: 'Shifokor', f3: 'Kun', f4: 'Vaqt', f5: 'Aloqa', fn: 'Ism', fp: 'Telefon', go: 'Yozilish',
  bth: 'Bemor va administrator nimani ko‘radi', btp: 'Bu botning saytdagi namoyishi, u Telegramsiz ishlaydi. Bemor telefonida yoki yuqoridagi formada yoziling, xabar darhol administratorga keladi.',
  tg: 'Telegramda ochish', p1: 'Bemor telefoni', p2h: 'Klinika yozuvlari', p2: 'Administrator telefoni', ch: 'Vaqtni oldinga surish', cp: 'Yozuv paydo bo‘lganda tugmalar yoqiladi.',
  fth: 'Klinikangiz uchun xuddi shunday sayt va bot', a1: 'Sizga moslab nima o‘zgaradi', a1p: 'Nomi, ranglari, xizmatlar, narxlar, shifokorlar va jadval. Sayt va bot rus va o‘zbek tillarida.',
  a2: 'Administrator nima oladi', a2p: 'Yangi yozuvlar, tasdiqlar, ko‘chirish va bekor qilishlar bitta Telegram chatida.', a3: 'Bemor nima oladi', a3p: 'Istalgan vaqtda yozilish hamda qabuldan bir kun va 2 soat oldin eslatma.', city: 'Toshkent',
};
{
  const $ = i => document.getElementById(i), RU = { cured: 'Вернуть кариес' };
  document.querySelectorAll('[data-t]').forEach(e => RU[e.dataset.t] = e.textContent);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  let L = 0; // 0 ru, 1 uz
  const X = (a, b) => L ? b : a, svc = id => CLINIC.services.find(s => s.id === id), doc = id => CLINIC.doctors.find(d => d.id === id);
  const sum = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
  const from = n => X(`от ${sum(n)} сум`, `${sum(n)} so‘mdan`);
  const WD = [['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], ['yak', 'dush', 'sesh', 'chor', 'pay', 'jum', 'shan']];
  const MN = [['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']];
  const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const day = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const dname = k => { const d = day(k); return X(`${d.getDate()} ${MN[0][d.getMonth()]}, ${WD[0][d.getDay()]}`, `${d.getDate()}-${MN[1][d.getMonth()]}, ${WD[1][d.getDay()]}`); };
  const hm = m => `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return key(d); });
  const shut = k => CLINIC.closedDays.includes(day(k).getDay());

  const S = { svc: 'fill', doc: 'aziza', day: '', time: null };
  let appt = null;
  /* Занятость в демо постоянна для каждой даты и врача */
  function busy(k, d) {
    let h = 7; for (const c of k + d) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return [0, 1, 2].map(i => { h = (h * 1103515245 + 12345) >>> 0; const a = CLINIC.open * 60 + (h >>> 8) % 18 * 30; return [a, a + (i ? 60 : 90)]; });
  }
  function slots(k, d, s) {
    const n = new Date(), out = [], len = svc(s).min, min = k === key(n) ? n.getHours() * 60 + n.getMinutes() + 60 : 0;
    if (shut(k)) return out;
    for (let t = CLINIC.open * 60; t + len <= CLINIC.close * 60; t += CLINIC.step) out.push({ t, ok: t >= min && !(appt && appt.day === k && appt.doc === d ? [...busy(k, d), [appt.time, appt.time + svc(appt.svc).min]] : busy(k, d)).some(([a, b]) => t < b && t + len > a) });
    return out;
  }
  const free = (k, d, s) => slots(k, d, s).filter(x => x.ok);
  const firstDay = () => days.slice(1).find(k => free(k, S.doc, S.svc).length) || days[1];

  /* Форма */
  const chips = (id, a, f) => $(id).innerHTML = a.map(f).join('');
  const b = (v, on, html, off) => `<button type="button" data-v="${v}" aria-pressed="${on}"${off ? ' disabled' : ''}>${html}</button>`;
  function draw() {
    $('stamp').className = '';
    const docs = CLINIC.doctors.filter(d => d.s.includes(S.svc));
    if (!docs.some(d => d.id === S.doc)) S.doc = docs[0].id;
    if (!S.day) S.day = firstDay();
    if (!free(S.day, S.doc, S.svc).some(x => x.t === S.time)) S.time = null;
    chips('f-svc', CLINIC.services, s => b(s.id, s.id === S.svc, s.n[L]));
    chips('f-doc', docs, d => b(d.id, d.id === S.doc, `${d.n[L]}, ${d.r[L].toLowerCase()}`));
    const x = $('f-day').scrollLeft;
    chips('f-day', days, k => b(k, k === S.day, `${WD[L][day(k).getDay()]}<b>${day(k).getDate()}</b>${MN[L][day(k).getMonth()].slice(0, 3)}`, !free(k, S.doc, S.svc).length));
    $('f-day').scrollLeft = x;
    chips('f-time', slots(S.day, S.doc, S.svc), x => b(x.t, x.t === S.time, hm(x.t), !x.ok));
    const row = (t, d, c = '') => `<div><dt>${t}</dt><dd class="${c}">${d}</dd></div>`;
    $('tk').innerHTML = row(X('Когда', 'Qachon'), S.time === null ? `${dname(S.day)}<br>${X('выберите время', 'vaqtni tanlang')}` : `${dname(S.day)}<br>${hm(S.time)}`, 'big') + row(X('Услуга', 'Xizmat'), svc(S.svc).n[L]) + row(X('Врач', 'Shifokor'), doc(S.doc).n[L]) + row(X('Стоимость', 'Narxi'), from(svc(S.svc).p));
  }
  const pick = (id, f) => $(id).addEventListener('click', e => { const t = e.target.closest('[data-v]'); if (!t) return; const v = t.dataset.v; f(v); draw(); $(id).querySelector(`[data-v="${v}"]`)?.focus({ preventScroll: true }); });
  pick('f-svc', v => S.svc = v); pick('f-doc', v => S.doc = v); pick('f-day', v => S.day = v); pick('f-time', v => S.time = +v);
  const jump = i => window.GO ? GO(i) : $(i).scrollIntoView();
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]'); if (!g) return;
    if (svc(g.dataset.go)) S.svc = g.dataset.go;
    if (g.dataset.doc) { S.doc = g.dataset.doc; if (!doc(S.doc).s.includes(S.svc)) S.svc = doc(S.doc).s[1]; }
    S.day = firstDay(); draw(); jump('book');
  });
  $('form').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('name'), p = $('phone'), okP = p.value.replace(/\D/g, '').length >= 9;
    n.setAttribute('aria-invalid', !n.value.trim()); p.setAttribute('aria-invalid', !okP);
    const m = S.time === null ? X('Выберите время приёма.', 'Qabul vaqtini tanlang.') : !n.value.trim() ? X('Напишите, как к вам обращаться.', 'Ismingizni yozing.') : !okP ? X('Проверьте номер: нужно хотя бы 9 цифр.', 'Raqamni tekshiring: kamida 9 ta raqam kerak.') : '';
    $('err').textContent = m;
    if (m) { (S.time === null ? $('f-time') : !n.value.trim() ? n : p).scrollIntoView({ block: 'center' }); if (S.time !== null) (!n.value.trim() ? n : p).focus({ preventScroll: true }); return; }
    book({ ...S, name: n.value.trim(), phone: p.value.trim(), via: 'site' });
    if (CLINIC.bot) { $('tg').hidden = false; $('tg').href = `https://t.me/${CLINIC.bot}?start=${appt.svc}_${appt.doc}_${appt.day.replace(/-/g, '')}${hm(appt.time).replace(':', '')}`; }
    /* печать на талоне, затем переход к телефонам */
    const k = $('stamp'); k.className = 'on'; setTimeout(() => jump('bot'), 1050);
  });

  /* Показ бота: одна запись, два чата */
  const P = [], A = [];
  let when = 0, D = {};
  const say = (l, t, kb, cols = 1, who = '') => { l.push({ t, kb, cols, who }); chat(); };
  const line = a => `${dname(a.day)}, ${hm(a.time)}\n${svc(a.svc).n[L]}\n${doc(a.doc).n[L]}`;
  function chat() {
    for (const [id, l] of [['lp', P], ['la', A]]) {
      const el = $(id), had = el.childElementCount;
      el.innerHTML = l.map((m, i) => m.who === 'sys' ? `<div class="m sys"${i < had ? ' style="animation:none"' : ''}>${esc(m.t())}</div>` : `<div class="m ${m.who}"${i < had ? ' style="animation:none"' : ''}><p>${esc(m.t())}</p>${m.kb && !m.used ? `<div class="kb c${m.cols}">${m.kb().map((x, j) => `<button type="button" data-l="${id}" data-i="${i}" data-j="${j}">${esc(x[0])}</button>`).join('')}</div>` : ''}</div>`).join('');
      el.scrollTop = 1e6;
    }
    $('ctl').innerHTML = [[X('За сутки до приёма', 'Qabuldan bir kun oldin'), X('Бот спрашивает, придёт ли пациент', 'Bot bemor kelishini so‘raydi')], [X('За 2 часа до приёма', 'Qabuldan 2 soat oldin'), X('Короткое напоминание с адресом', 'Manzil bilan qisqa eslatma')], [X('Начать заново', 'Boshidan boshlash'), X('Очистить оба чата', 'Ikkala chatni tozalash')]].map((x, i) => `<li><button type="button" id="c${i}" aria-pressed="${i < 2 && when === i + 1}"${i < 2 && (!appt || when > i) ? ' disabled' : ''}>${x[0]}<small>${x[1]}</small></button></li>`).join('');
    $('ctlp').style.visibility = appt ? 'hidden' : '';
  }
  document.querySelector('.sim').addEventListener('click', e => {
    const t = e.target.closest('[data-j]'), c = e.target.closest('[id^=c]');
    if (t) { const l = t.dataset.l === 'lp' ? P : A, m = l[t.dataset.i], x = m.kb()[t.dataset.j]; const k = +t.dataset.j; m.used = 1; l.push({ t: () => m.kb()[k]?.[0] ?? x[0], who: 'me' }); x[1](); chat(); }
    else if (c?.id === 'c0') remind(1); else if (c?.id === 'c1') remind(2); else if (c?.id === 'c2') { P.length = A.length = 0; appt = null; when = 0; hello(); }
  });
  function hello() {
    say(P, () => X('Здравствуйте! Это бот клиники Molaria. Запишу вас на приём за минуту.', 'Assalomu alaykum! Bu Molaria klinikasi boti. Bir daqiqada qabulga yozaman.'), () => [[X('Записаться', 'Yozilish'), askS]]);
    say(A, () => X('Бот на связи. Новые записи, переносы и отмены придут сюда.', 'Bot ishlayapti. Yangi yozuvlar, ko‘chirish va bekor qilishlar shu yerga keladi.'));
  }
  const askS = () => { D = {}; say(P, () => X('Что нужно?', 'Nima kerak?'), () => CLINIC.services.map(s => [`${s.n[L]}, ${from(s.p)}`, () => { D.svc = s.id; askD(); }])); };
  const askD = () => { const a = CLINIC.doctors.filter(d => d.s.includes(D.svc)); const f = d => { D.doc = d.id; askDay(); }; if (a.length === 1) return f(a[0]); say(P, () => X('К какому врачу?', 'Qaysi shifokorga?'), () => a.map(d => [`${d.n[L]}, ${d.r[L].toLowerCase()}`, () => f(d)])); };
  const askDay = () => { const s = { ...D }; say(P, () => `${doc(s.doc).n[L]}. ${X('Выберите день.', 'Kunni tanlang.')}`, () => days.slice(1).filter(k => free(k, s.doc, s.svc).length).slice(0, 6).map(k => [dname(k), () => { D = { ...s, day: k }; askT(); }]), 2); };
  const askT = () => { const s = { ...D }; const a = free(s.day, s.doc, s.svc), n = Math.max(1, Math.floor(a.length / 9)), v = a.filter((_, i) => i % n === 0).slice(0, 9); say(P, () => `${dname(s.day)}. ${X('Свободное время:', 'Bo‘sh vaqtlar:')}`, () => v.map(x => [hm(x.t), () => { if (D.move && appt) { const old = { ...appt }; Object.assign(appt, { day: s.day, time: x.t }); when = 0; moved(old); } else book({ ...s, time: x.t, name: $('name').value.trim() || null, phone: $('phone').value.trim() || '+998 00 000 00 00', via: 'bot' }); }]), 3); };
  function book(a) {
    appt = a; when = 0; const s = { ...a }, nm = () => s.name || X('Гость', 'Mehmon');
    if (a.via === 'site') { P.forEach(m => m.used = 1); say(P, () => X('Запись с сайта', 'Saytdan yozuv'), 0, 1, 'sys'); }
    say(P, () => `${X(`${nm()}, вы записаны.`, `${nm()}, siz yozildingiz.`)}\n\n${line(s)}\n\n${X('Напомню за сутки и за 2 часа.', 'Bir kun va 2 soat oldin eslataman.')}`);
    say(A, () => `${X('Новая запись', 'Yangi yozuv')}${s.via === 'site' ? X(' с сайта', ' (saytdan)') : X(' из бота', ' (botdan)')}\n\n${nm()}, ${s.phone}\n${line(s)}\n${from(svc(s.svc).p)}`, () => [[X('Подтвердить', 'Tasdiqlash'), () => say(P, () => X('Администратор подтвердил запись. Ждём вас!', 'Administrator yozuvni tasdiqladi. Sizni kutamiz!'))]]);
  }
  function moved(o) {
    const s = { ...appt }, nm = () => s.name || X('Гость', 'Mehmon');
    say(P, () => `${X('Перенёс. Новое время:', 'Ko‘chirdim. Yangi vaqt:')}\n\n${line(s)}`);
    say(A, () => `${X('Перенос', 'Ko‘chirildi')}: ${nm()}\n\n${X('Было', 'Avval')}: ${dname(o.day)}, ${hm(o.time)}\n${X('Стало', 'Endi')}: ${dname(s.day)}, ${hm(s.time)}\n\n${X('Прежнее время снова свободно.', 'Avvalgi vaqt yana bo‘sh.')}`);
  }
  function remind(n) {
    if (!appt) return; when = n; const s = { ...appt }, nm = () => s.name || X('Гость', 'Mehmon');
    P.forEach(m => m.used = 1);
    say(P, () => n === 1 ? X('За сутки до приёма', 'Qabuldan bir kun oldin') : X('За 2 часа до приёма', 'Qabuldan 2 soat oldin'), 0, 1, 'sys');
    if (n === 2) { say(P, () => X(`Ждём вас сегодня в ${hm(s.time)}, ${doc(s.doc).n[0]}. Адрес клиники и карта будут здесь.`, `Bugun soat ${hm(s.time)} da kutamiz, ${doc(s.doc).n[1]}. Klinika manzili va xarita shu yerda bo‘ladi.`)); return; }
    say(P, () => X(`Завтра в ${hm(s.time)} у вас приём.\n${svc(s.svc).n[0]}, ${doc(s.doc).n[0]}. Придёте?`, `Ertaga soat ${hm(s.time)} da qabulingiz bor.\n${svc(s.svc).n[1]}, ${doc(s.doc).n[1]}. Kelasizmi?`), () => [
      [X('Приду', 'Kelaman'), () => { say(P, () => X('Отлично, до завтра!', 'Ajoyib, ertagacha!')); say(A, () => X(`${nm()} придёт завтра в ${hm(s.time)}.`, `${nm()} ertaga soat ${hm(s.time)} da keladi.`)); }],
      [X('Перенести', 'Ko‘chirish'), () => { D = { svc: s.svc, doc: s.doc, move: 1 }; askDay(); }],
      [X('Отменить', 'Bekor qilish'), () => { appt = null; when = 0; say(P, () => X('Запись отменена. Захотите вернуться, я здесь.', 'Yozuv bekor qilindi. Qaytmoqchi bo‘lsangiz, shu yerdaman.'), () => [[X('Записаться снова', 'Qayta yozilish'), askS]]); say(A, () => X(`Отмена: ${nm()}, ${dname(s.day)}, ${hm(s.time)}.\nОкно свободно, можно предложить другому пациенту.`, `Bekor qilindi: ${nm()}, ${dname(s.day)}, ${hm(s.time)}.\nVaqt bo‘shadi, boshqa bemorga taklif qilish mumkin.`)); }],
    ]);
  }

  /* Списки и язык */
  let cured = false;
  function lang(n) {
    L = n; document.documentElement.lang = L ? 'uz' : 'ru';
    document.querySelectorAll('[data-t]').forEach(e => e.textContent = (L ? UZ : RU)[e.dataset.t]);
    $('cure').textContent = (L ? UZ : RU)[cured ? 'cured' : 'cure'];
    $('l-ru').setAttribute('aria-pressed', !L); $('l-uz').setAttribute('aria-pressed', !!L);
    $('sv').innerHTML = CLINIC.services.map(s => `<li><button type="button" data-go="${s.id}"><h3>${s.n[L]}</h3><span>${s.d[L]}</span><b>${from(s.p)}</b><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10h14M11 4l6 6-6 6"/></svg></button></li>`).join('');
    $('dc').innerHTML = CLINIC.doctors.map(d => `<li><img src="${d.img}" alt="" loading="lazy" width="640" height="542"><div><h3>${d.n[L]}</h3><p>${d.r[L]}. ${d.d[L]}.</p><button type="button" data-go="1" data-doc="${d.id}">${X('Выбрать время', 'Vaqt tanlash')}</button></div></li>`).join('');
    draw(); chat();
    try { localStorage.molariaLang = L; } catch {}
  }
  $('l-ru').onclick = () => lang(0); $('l-uz').onclick = () => lang(1);
  $('cure').onclick = () => { cured = !cured; $('cure').setAttribute('aria-pressed', cured); $('cure').textContent = (L ? UZ : RU)[cured ? 'cured' : 'cure']; window.TOOTH?.cure?.(cured); };
  $('shade').oninput = e => { if (window.TOOTH) TOOTH.shade = +e.target.value; };
  const band = $('clinic').firstElementChild, still = () => document.documentElement.classList.contains('calm');
  const bar = () => {
    $('hd').classList.toggle('solid', $('story').getBoundingClientRect().bottom < innerHeight - 40);
    const r = $('clinic').getBoundingClientRect(); if (!still() && r.bottom > 0 && r.top < innerHeight) band.style.transform = `translateY(${((r.top + r.height / 2 - innerHeight / 2) / innerHeight * -8).toFixed(2)}%)`;
  };
  addEventListener('scroll', bar, { passive: true }); bar();

  /* Введённое переживает обновление страницы */
  const start = d => {
    if (d?.S) Object.assign(S, d.S); if (d?.f) { $('name').value = d.f[0]; $('phone').value = d.f[1]; }
    let l = d?.L; if (l === undefined) try { l = +localStorage.molariaLang || 0; } catch {}
    hello(); lang(l ? 1 : 0);
  };
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ S: { ...S }, L, f: [$('name').value, $('phone').value] }));
  hot?.ready ? hot.ready(start) : start(hot?.data);
}
