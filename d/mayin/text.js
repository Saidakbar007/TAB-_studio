// Узбекские тексты. Русские лежат в index.html, здесь только их копии для строк из кода.
window.UZ = {
  demo: 'Demo loyiha', n1: 'Rang tanlash', n2: 'Xizmatlar va narxlar', n3: 'Salon', cta: 'Yozilish',
  h1: 'Mayin: yumshoq va nafis', lead: 'Toshkentdagi go‘zallik saloni: soch, tirnoq, yuz va makiyaj. Har kuni 9:00 dan 21:00 gacha.',
  try: 'Soch rangini sinab ko‘rish', c1: 'Sizga qaysi rang yarashadi?', c2: 'Tanlash', hint: 'Pastga suring',
  j1: 'Xizmatlar va narxlar', p1: 'Oyna oldiga o‘tiring', p2: 'Yorug‘ zal va har kimga alohida oyna', p3: 'Manzil', p4: 'Ish vaqti',
  p4d: 'Har kuni, 9:00–21:00', p5: 'Telefon', b1: 'Yozilish',
  b0: 'Bitta xizmatni tanlang yoki bir nechtasini birlashtiring: ustalar sizni ketma-ket qabul qiladi.',
  b2: 'Xizmatlar', b3: 'Usta', b4: 'Kun', b5: 'Vaqt', b6: 'Aloqa', b7: 'Ism', b8: 'Telefon',
  f1: 'Demo loyiha. Salon, narxlar va ustalar ismi o‘ylab topilgan, yozuv hech qayerga yuborilmaydi.', f2: 'Foto va video Pexels saytidan:', f3: 'Saytni yaratdi:',
};
window.STR = {
  ru: { sum: 'сум', min: 'мин', h: 'ч', add: 'Записаться', added: 'В записи', open: 'Откройте журнал', cover: 'Волосы, ногти, лицо, макияж', price: 'Прайс', flip: 'Листайте, страницы перевернутся',
    any: 'Любой свободный', visit: 'Ваш визит', empty: 'Выберите процедуру, и здесь появятся время и сумма.', total: 'Итого', dur: 'Длительность', when: 'Когда', to: 'до',
    book: 'Записаться', none: 'На этот день столько свободного времени подряд нет. Выберите другой день.', need: 'Сначала выберите процедуру.',
    eTime: 'Выберите время', eName: 'Напишите имя', ePhone: 'Номер из 9 цифр после +998', eSvc: 'Выберите процедуру',
    ok: 'Вы записаны', okd: 'Это показ: запись сохранена только в вашем браузере.', admin: 'Так это увидит администратор', again: 'Новая запись', cancel: 'Отменить запись', cancelled: 'Запись отменена, время снова свободно.', today: 'Сегодня', tmr: 'Завтра', motionOff: 'Выключить анимацию', motionOn: 'Включить анимацию', menu: 'Меню', close: 'Закрыть меню', remove: 'Убрать', nw: 'Новая запись', from: 'с' },
  uz: { sum: 'so‘m', min: 'daq', h: 'soat', add: 'Yozilish', added: 'Tanlandi', open: 'Jurnalni oching', cover: 'Soch, tirnoq, yuz, makiyaj', price: 'Narxlar', flip: 'Suring, sahifalar ochiladi',
    any: 'Istalgan bo‘sh usta', visit: 'Tashrifingiz', empty: 'Xizmatni tanlang, vaqt va summa shu yerda chiqadi.', total: 'Jami', dur: 'Davomiyligi', when: 'Qachon', to: 'gacha',
    book: 'Yozilish', none: 'Bu kunda ketma-ket shuncha bo‘sh vaqt yo‘q. Boshqa kunni tanlang.', need: 'Avval xizmatni tanlang.',
    eTime: 'Vaqtni tanlang', eName: 'Ismingizni yozing', ePhone: '+998 dan keyin 9 ta raqam', eSvc: 'Xizmatni tanlang',
    ok: 'Siz yozildingiz', okd: 'Bu namoyish: yozuv faqat brauzeringizda saqlandi.', admin: 'Administrator buni shunday ko‘radi', again: 'Yangi yozuv', cancel: 'Yozuvni bekor qilish', cancelled: 'Yozuv bekor qilindi, vaqt yana bo‘sh.', today: 'Bugun', tmr: 'Ertaga', motionOff: 'Animatsiyani o‘chirish', motionOn: 'Animatsiyani yoqish', menu: 'Menyu', close: 'Menyuni yopish', remove: 'Olib tashlash', nw: 'Yangi yozuv', from: 'soat' },
};
window.LANG = 'ru';
window.T = k => STR[LANG][k];
window.L = o => o[LANG];
window.money = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0' + T('sum');
window.dur = m => { const h = Math.floor(m / 60), r = m % 60; return [h && h + '\u00a0' + T('h'), r && r + '\u00a0' + T('min')].filter(Boolean).join(' '); };
window.hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
window.ITEM = {}; CFG.groups.forEach(g => g.items.forEach(i => { ITEM[i.id] = i; i.g = g; }));
