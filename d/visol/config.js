// Всё, что меняется под клиента: контакты, цены (сум), палитры, сезоны цветов.
window.CFG = {
  phone: '+998 00 555 01 27', address: { ru: 'Ташкент, Мирабадский район', uz: 'Toshkent, Mirobod tumani' },
  // max: сколько можно выбрать; n: сколько выбрано при открытии
  items: [
    { id: 'bouquet', img: 'peony', price: 950000, n: 1, max: 4, name: { ru: 'Букет невесты', uz: 'Kelin guldastasi' }, about: { ru: 'Под платье и рост, с лентой. Дублёр для броска в подарок.', uz: 'Ko‘ylak va bo‘yga mos, lenta bilan. Otish uchun ikkinchi guldasta sovg‘a.' } },
    { id: 'button', img: 'button', price: 120000, n: 2, max: 30, name: { ru: 'Бутоньерка', uz: 'Butonyerka' }, about: { ru: 'Жениху и друзьям, из цветов букета.', uz: 'Kuyov va do‘stlariga, guldasta gullaridan.' } },
    { id: 'arch', img: 'arch', price: 6500000, n: 1, max: 2, name: { ru: 'Арка для церемонии', uz: 'Marosim uchun arka' }, about: { ru: 'Живые цветы от земли до верха, монтаж и разбор.', uz: 'Pastdan tepagacha tirik gullar, o‘rnatish va yig‘ishtirish.' } },
    { id: 'aisle', img: 'aisle', price: 2400000, n: 0, max: 2, name: { ru: 'Дорожка к арке', uz: 'Arkaga olib boruvchi yo‘lak' }, about: { ru: 'Низкие композиции по обе стороны, 8 метров.', uz: 'Ikki tomonda past kompozitsiyalar, 8 metr.' } },
    { id: 'table', img: 'table', price: 420000, n: 12, max: 60, name: { ru: 'Композиция на стол гостей', uz: 'Mehmonlar stoliga kompozitsiya' }, about: { ru: 'Невысокая, чтобы гости видели друг друга. Со свечами.', uz: 'Past, mehmonlar bir-birini ko‘rib tursin. Shamlar bilan.' } },
    { id: 'cake', img: 'cake', price: 380000, n: 0, max: 2, name: { ru: 'Цветы на торт', uz: 'Tortga gullar' }, about: { ru: 'Необработанные цветы, стебли закрыты.', uz: 'Ishlov berilmagan gullar, poyalari o‘ralgan.' } }
  ],
  palettes: [
    { id: 'pion', name: { ru: 'Пион', uz: 'Pion' }, dot: '#ee9db3', about: { ru: 'Пионы, пионовидные розы, гортензия', uz: 'Pion, pionsimon atirgul, gortenziya' } },
    { id: 'persik', name: { ru: 'Персик', uz: 'Shaftoli' }, dot: '#f7a56b', about: { ru: 'Персиковые розы, эустома, папоротник', uz: 'Shaftolirang atirgul, eustoma, paporotnik' } },
    { id: 'bog', name: { ru: 'Белый сад', uz: 'Oq bog‘' }, dot: '#a9bf8d', about: { ru: 'Белые розы, георгины, эвкалипт', uz: 'Oq atirgul, georgin, evkalipt' } },
    { id: 'yagoda', name: { ru: 'Ягода', uz: 'Rezavor' }, dot: '#a3154f', about: { ru: 'Розы, пионы и цветы винных оттенков', uz: 'Atirgul, pion va sharobrang gullar' } },
    { id: 'dymka', name: { ru: 'Голубая дымка', uz: 'Moviy tuman' }, dot: '#7fa6d3', about: { ru: 'Гортензия, белые розы, зелень', uz: 'Gortenziya, oq atirgul, ko‘kat' } }
  ],
  // Ориентир по местному сезону: номера месяцев, 1 = январь
  season: [
    { ru: 'Ранункулюс', uz: 'Ranunkulus', m: [2, 3, 4], c: '#f0a3b6' },
    { ru: 'Тюльпан', uz: 'Lola', m: [3, 4], c: '#e2524d' },
    { ru: 'Сирень', uz: 'Nastarin', m: [4], c: '#a98acb' },
    { ru: 'Пион', uz: 'Pion', m: [5, 6], c: '#ee86a4' },
    { ru: 'Роза', uz: 'Atirgul', m: [5, 6, 7, 8, 9, 10], c: '#cf3b62' },
    { ru: 'Гортензия', uz: 'Gortenziya', m: [6, 7, 8, 9], c: '#7fa6d3' },
    { ru: 'Георгин', uz: 'Georgin', m: [8, 9, 10], c: '#e58a3c' },
    { ru: 'Хризантема', uz: 'Xrizantema', m: [10, 11], c: '#d9b43a' }
  ]
};
