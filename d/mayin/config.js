// Всё, что меняется под конкретный салон: название, цены, мастера, часы, оттенки.
window.CFG = {
  name: 'Mayin', studio: 'TAB studio', phone: '+998 00 555 70 70',
  address: { ru: 'Ташкент, ул. Примерная, 12', uz: 'Toshkent, Namuna ko‘chasi, 12' },
  utcOffset: 5, open: 9 * 60, close: 21 * 60, step: 30, daysAhead: 14, leadMinutes: 60,

  // bg: цвет экрана, ink: цвет текста, word: цвет большого слова за девушкой
  shades: [
    { id: 'natural', ru: 'Свой цвет', uz: 'O‘z rangi', wru: 'Mayin', wuz: 'Mayin', dot: '#9a6a43', bg: '#f8cbd5', ink: '#231017', word: '#d8232a', service: 'tone',
      dru: 'Освежаем тон и блеск, длина и характер остаются прежними.', duz: 'Tus va yaltiroqlikni yangilaymiz, uzunlik o‘zgarmaydi.' },
    { id: 'copper', ru: 'Медный', uz: 'Mis rang', wru: 'Медь', wuz: 'Mis', dot: '#cf6a35', bg: '#bfe0ee', ink: '#0f2430', word: '#ffffff', service: 'color',
      dru: 'Тёплый и заметный. Раз в 4–6 недель понадобится тонирование.', duz: 'Iliq va yorqin. Har 4–6 haftada tonlash kerak bo‘ladi.' },
    { id: 'choco', ru: 'Шоколад', uz: 'Shokolad', wru: 'Шоколад', wuz: 'Shokolad', dot: '#4a2f22', bg: '#f6b79b', ink: '#2a120a', word: '#fff1e8', service: 'color',
      dru: 'Глубокий и спокойный. Корни растут почти незаметно.', duz: 'Chuqur va sokin. Ildizlar deyarli sezilmaydi.' },
    { id: 'blond', ru: 'Блонд', uz: 'Blond', wru: 'Блонд', wuz: 'Blond', dot: '#e3cd98', bg: '#d8232a', ink: '#ffffff', word: '#ff9fb0', service: 'complex',
      dru: 'С осветлением и уходом. На первый визит заложите полдня.', duz: 'Oqartirish va parvarish bilan. Birinchi tashrifga yarim kun ajrating.' },
    { id: 'rose', ru: 'Роза', uz: 'Atirgul', wru: 'Роза', wuz: 'Atirgul', dot: '#dc8fae', bg: '#5c1030', ink: '#ffffff', word: '#e0567f', service: 'complex',
      dru: 'Ложится на осветлённые волосы и мягко вымывается за месяц.', duz: 'Oqartirilgan sochga tushadi va bir oyda yumshoq yuviladi.' },
    { id: 'cherry', ru: 'Вишня', uz: 'Olcha', wru: 'Вишня', wuz: 'Olcha', dot: '#7d1f42', bg: '#f7df9a', ink: '#2b0d18', word: '#ffffff', service: 'color',
      dru: 'Тёмный с красным отливом, лучше всего виден на солнце.', duz: 'To‘q, qizil jilo bilan. Quyoshda ayniqsa chiroyli.' },
  ],

  // min: длительность в минутах, price: сум
  groups: [
    { id: 'hair', ru: 'Волосы', uz: 'Soch', bg: '#f8cbd5', masters: [['Дилноза', 'Dilnoza'], ['Камила', 'Kamila']],
      items: [
        { id: 'cut', ru: 'Стрижка с укладкой', uz: 'Kesish va turmaklash', min: 60, price: 200000 },
        { id: 'style', ru: 'Укладка', uz: 'Turmaklash', min: 45, price: 150000 },
        { id: 'tone', ru: 'Тонирование', uz: 'Tonlash', min: 90, price: 350000 },
        { id: 'color', ru: 'Окрашивание в тон', uz: 'Bir tusga bo‘yash', min: 120, price: 550000 },
        { id: 'complex', ru: 'Осветление и цвет', uz: 'Oqartirish va rang', min: 240, price: 1200000 },
      ] },
    { id: 'nails', ru: 'Ногти', uz: 'Tirnoq', bg: '#c9dff2', masters: [['Севара', 'Sevara'], ['Зарина', 'Zarina']],
      items: [
        { id: 'mani', ru: 'Маникюр', uz: 'Manikyur', min: 60, price: 120000 },
        { id: 'gel', ru: 'Маникюр с гель-лаком', uz: 'Gel-lakli manikyur', min: 90, price: 180000 },
        { id: 'pedi', ru: 'Педикюр', uz: 'Pedikyur', min: 90, price: 220000 },
        { id: 'art', ru: 'Дизайн, 10 ногтей', uz: 'Dizayn, 10 ta tirnoq', min: 30, price: 60000 },
      ] },
    { id: 'face', ru: 'Лицо', uz: 'Yuz', bg: '#f7df9a', masters: [['Нилуфар', 'Nilufar']],
      items: [
        { id: 'massage', ru: 'Массаж лица', uz: 'Yuz massaji', min: 60, price: 250000 },
        { id: 'clean', ru: 'Чистка и маска', uz: 'Tozalash va niqob', min: 90, price: 350000 },
        { id: 'brows', ru: 'Брови: форма и цвет', uz: 'Qosh: shakl va rang', min: 45, price: 130000 },
        { id: 'lashes', ru: 'Ламинирование ресниц', uz: 'Kiprik laminatsiyasi', min: 60, price: 220000 },
      ] },
    { id: 'makeup', ru: 'Макияж', uz: 'Makiyaj', bg: '#f6b79b', masters: [['Мадина', 'Madina']],
      items: [
        { id: 'day', ru: 'Дневной', uz: 'Kunduzgi', min: 45, price: 250000 },
        { id: 'eve', ru: 'Вечерний', uz: 'Kechki', min: 75, price: 400000 },
        { id: 'wed', ru: 'Свадебный с пробой', uz: 'To‘y makiyaji, sinov bilan', min: 120, price: 900000 },
        { id: 'curls', ru: 'Локоны к макияжу', uz: 'Makiyajga jingalak soch', min: 45, price: 180000 },
      ] },
  ],
};
