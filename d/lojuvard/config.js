// Номера, цены и программа вымышлены. Меняйте здесь.
const CFG = {
  phone: '+998 00 555 01 12',
  rooms: [
    { id: 'suite', price: 2400000, m2: 58, cap: 4, color: '#0b8f92', img: ['suite-m', 'hall', 'patio'],
      ru: ['Лазурит', 'Гостиная с голубым диваном, резной фонарь под белыми балками и отдельная спальня. Окна выходят на бассейн.'],
      uz: ['Lojuvard', 'Havorang divanli mehmonxona, oq to‘sinlar ostida naqshinkor chiroq va alohida yotoqxona. Derazalar hovuzga qaragan.'],
      en: ['Lapis', 'A sitting room with a blue daybed, a carved lantern under white beams and a separate bedroom. The windows face the pool.'] },
    { id: 'oq', price: 1450000, m2: 34, cap: 2, color: '#2f5fd0', img: ['oq-m', 'oq2', 'oq3'],
      ru: ['Белая', 'Кровать под высоким пологом и полосатый ковёр ручной работы. Самая тихая комната: она в дальнем углу двора.'],
      uz: ['Oq xona', 'Baland chimildiqli karavot va qo‘lda to‘qilgan yo‘l-yo‘l gilam. Eng sokin xona: hovlining to‘rida joylashgan.'],
      en: ['White', 'A bed under a tall canopy and a handwoven striped rug. The quietest room, at the far end of the courtyard.'] },
    { id: 'adras', price: 1250000, m2: 30, cap: 3, color: '#b3245b', img: ['adras-m'],
      ru: ['Адрас', 'Бирюзовый потолок, полосатые ткани и лампы с бусинами. Есть место для третьей кровати.'],
      uz: ['Adras', 'Feruza shift, yo‘l-yo‘l matolar va munchoqli chiroqlar. Uchinchi karavot uchun joy bor.'],
      en: ['Adras', 'A turquoise ceiling, striped textiles and beaded lamps. There is space for a third bed.'] },
    { id: 'anor', price: 980000, m2: 22, cap: 2, color: '#d2532a', img: ['anor-m'],
      ru: ['Гранат', 'Небольшая тёплая комната с аркой гранатового цвета. Удобна, если вы приехали на одну или две ночи.'],
      uz: ['Anor', 'Anor rangli ravoqli kichik va iliq xona. Bir-ikki kechaga kelganlar uchun qulay.'],
      en: ['Pomegranate', 'A small warm room with a pomegranate-red arch. A good fit for a night or two.'] },
  ],
  // Комнаты вокруг двора: номер -> тип. План рисует booking.js
  plan: ['suite', 'oq', 'oq', 'suite', 'adras', 'anor', 'adras', 'anor', 'oq', 'anor', 'adras', 'anor'],
  day: [ // утро, день, вечер
    [{ id: 'tandoor', price: 90000, h: '07:30' }, { id: 'bazaar', price: 60000, h: '08:00' }, { id: 'zinda', price: 180000, h: '08:30' }],
    [{ id: 'plates', price: 220000, h: '13:00' }, { id: 'bibi', price: 150000, h: '14:00' }, { id: 'hammam', price: 260000, h: '15:00' }],
    [{ id: 'sunset-m', price: 0, h: '18:30' }, { id: 'plov', price: 140000, h: '19:00' }, { id: 'registan', price: 200000, h: '20:00' }],
  ],
};
