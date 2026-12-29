// Контакты студии. Заполните, и на сайте появятся кнопка Telegram и телефон.
const CONTACT = { telegram: '', phone: '' };   // пример: telegram: 'tabstudio', phone: '+998 00 000 00 00'

// Реальные проекты. Каждый текст: [русский, узбекский]. tabs: [картинка, подпись вкладки]
const CASES = [
  { id: 'art', url: 'https://artstation.uz', host: 'artstation.uz', name: 'Art Station', bg: '#ffcb05', ink: '#17150c', soft: '#4a4115', place: ['Узбекистан', 'O‘zbekiston'],
    say: ['Сайт культурной организации: выставки, лекции, воркшопы и резиденции.', 'Madaniyat tashkiloti sayti: ko‘rgazmalar, ma’ruzalar, vorkshoplar va rezidensiyalar.'],
    has: [['Афиша с фильтрами по типу и дате, сеткой или таймлайном', 'Tur va sana bo‘yicha filtrli afisha, setka yoki taymlayn ko‘rinishida'], ['Отдельная страница у каждого события', 'Har bir tadbirning alohida sahifasi'], ['Новости, партнёры и цифры организации', 'Yangiliklar, hamkorlar va tashkilot raqamlari'], ['Русский, узбекский, английский', 'Rus, o‘zbek va ingliz tillari']],
    tabs: [['art-home', ['Главная', 'Bosh sahifa']], ['art-1', ['Программа', 'Dastur']], ['art-2', ['Новости', 'Yangiliklar']], ['art-3', ['Событие', 'Tadbir']]] }
];

const NICHES = { beauty: ['Красота', 'Go‘zallik'], dental: ['Стоматология', 'Stomatologiya'], flowers: ['Цветы', 'Gullar'], food: ['Рестораны и кафе', 'Restoran va kafe'], hotel: ['Отели', 'Mehmonxonalar'] };

// Демо. Папка каждого лежит в d/<id>/
const DEMOS = [
  { id: 'qirq', name: 'QIRQ', n: 'beauty', kind: ['барбершоп', 'barbershop'], say: ['Онлайн-запись и показ Telegram-бота', 'Onlayn yozilish va Telegram-bot namoyishi'] },
  { id: 'gulxan', name: 'GULXAN', n: 'food', kind: ['ресторан', 'restoran'], say: ['Меню, доставка, бронь стола по плану зала', 'Menyu, yetkazish, zal rejasidan stol band qilish'] },
  { id: 'tishvoy', name: 'Tishvoy', n: 'dental', kind: ['детская стоматология', 'bolalar stomatologiyasi'], say: ['Игра «почисти зуб» и запись ребёнка', '«Tishni tozala» o‘yini va bolani yozish'] },
  { id: 'mayin', name: 'Mayin', n: 'beauty', kind: ['салон красоты', 'go‘zallik saloni'], say: ['Примерка цвета волос и запись', 'Soch rangini sinab ko‘rish va yozilish'] },
  { id: 'murabbo', name: 'MURABBO', n: 'food', kind: ['кофейня-кондитерская', 'qahvaxona-qandolatxona'], say: ['Коробка десертов, торт с надписью, корзина', 'Desertlar qutisi, yozuvli tort, savat'] },
  { id: 'molaria', name: 'Molaria', n: 'dental', kind: ['стоматология', 'stomatologiya'], say: ['Лечение на модели зуба, запись и бот', 'Tish modelida davolash, yozilish va bot'] },
  { id: 'lojuvard', name: 'Lojuvard', n: 'hotel', kind: ['бутик-отель', 'butik-mehmonxona'], say: ['Выбор комнаты на плане и бронь по датам', 'Rejadan xona tanlash va sanaga band qilish'] },
  { id: 'visol', name: 'Visol', n: 'flowers', kind: ['свадебная флористика', 'to‘y floristikasi'], say: ['Палитра свадьбы и расчёт оформления', 'To‘y palitrasi va bezak hisobi'] },
  { id: 'shafaq', name: 'Shafaq', n: 'hotel', kind: ['горный отель', 'tog‘ mehmonxonasi'], say: ['Осмотр номеров, календарь, расчёт по ночам', 'Xonalarni ko‘rish, kalendar, tunlar hisobi'] },
  { id: 'qirmizi', name: 'Qirmizi', n: 'flowers', kind: ['магазин цветов', 'gul do‘koni'], say: ['Сборка букета с ценой и доставкой', 'Narx va yetkazish bilan guldasta yig‘ish'] }
];

// Цены, млн сум: [обычная, новогодняя]
const PROMO_END = '2026-12-31';
const PRICES = [
  [['Сайты', 'Saytlar'], [[['Лендинг', 'Lending'], ['5–7 дней', '5–7 kun'], 2, 1.6], [['Сайт-визитка', 'Vizitka-sayt'], ['7–10 дней', '7–10 kun'], 3, 2.4], [['Корпоративный сайт', 'Korporativ sayt'], ['2–3 недели', '2–3 hafta'], 6, 4.8], [['Сайт-каталог', 'Katalog-sayt'], ['2–3 недели', '2–3 hafta'], 7, 5.6], [['Интернет-магазин', 'Internet-do‘kon'], ['3–5 недель', '3–5 hafta'], 10, 8]]],
  [['Telegram-боты', 'Telegram-botlar'], [[['Инфо-бот', 'Info-bot'], ['2–4 дня', '2–4 kun'], .8, .64], [['Бот записи', 'Yozilish boti'], ['5–7 дней', '5–7 kun'], 2, 1.6], [['Каталог и заказы', 'Katalog va buyurtmalar'], ['1–2 недели', '1–2 hafta'], 3, 2.4], [['AI-бот', 'AI-bot'], ['1–2 недели', '1–2 hafta'], 3.5, 2.8], [['Mini App', 'Mini App'], ['3–4 недели', '3–4 hafta'], 6, 4.8]]],
  [['Платформы', 'Platformalar'], [[['CRM для заявок', 'Arizalar uchun CRM'], ['3–6 недель', '3–6 hafta'], 8, 6.4], [['Онлайн-школа', 'Onlayn-maktab'], ['4–8 недель', '4–8 hafta'], 12, 9.6], [['Бронирование', 'Bron platformasi'], ['6–10 недель', '6–10 hafta'], 15, 12], [['Маркетплейс', 'Marketpleys'], ['по ТЗ', 'TZ bo‘yicha'], 20, 16]]]
];
const PACKS = [[['Салон', 'Salon'], ['лендинг и бот записи', 'lending va yozilish boti'], 4, 3], [['Клиника или учебный центр', 'Klinika yoki o‘quv markazi'], ['визитка и бот записи', 'vizitka-sayt va yozilish boti'], 5, 3.75], [['Кафе', 'Kafe'], ['сайт-меню и бот заказов', 'menyu-sayt va buyurtma boti'], 6, 4.5], [['Магазин в Telegram', 'Telegram-do‘kon'], ['лендинг и бот с оплатой', 'lending va to‘lovli bot'], 6.5, 4.9]];

const KINDS = [['Сайт', 'Sayt'], ['Telegram-бот', 'Telegram-bot'], ['Сайт и бот', 'Sayt va bot'], ['Платформа', 'Platforma']];

// Узбекские тексты страницы. Русские лежат в index.html
const UZ = {
  n1: 'Loyiha', n2: 'Demo', n3: 'Narxlar', n4: 'Ariza',
  h1: 'Biznes uchun saytlar, <span class="nb">Telegram-botlar</span> va platformalar', lead: 'Biz Toshkentdagi TAB studio. Bu yerda ishlab turgan loyihamiz va ochib sinab ko‘rish mumkin bo‘lgan o‘nta demo bor.',
  see: 'Loyihani ko‘rish', try: 'Demoni ochish', motion: 'Animatsiyani yoqish',
  w1: 'Allaqachon ishlayotgan loyiha', w2: 'Oynadagi tablarni bosing: ichida haqiqiy saytning sahifalari. Tavsif ostidagi tugma saytning o‘zini ochadi.',
  d1: 'Sohalar bo‘yicha o‘nta demo', d2: 'Kompaniyalar o‘ylab topilgan, saytlar esa haqiqiy: yozilish, savat, hisob va menyu ishlaydi. Sohangizni tanlang va sizda qanday bo‘lishi mumkinligini ko‘ring.',
  p1: 'Bu qancha turadi', p2: 'Boshlang‘ich narxlar, so‘mda. Aniq summani vazifa haqidagi beshta savoldan keyin aytamiz.', p3: '2026-yil 31-dekabrgacha oldindan to‘lovda 20% chegirma, ishni yanvarda ham boshlash mumkin.', p4: 'Sohalar uchun paketlar, yangi yil narxida',
  t1: '<b>50 ga 50</b> Yarmi ish boshida, yarmi topshirilgach. 8 mln so‘mdan boshlab bosqichma-bosqich to‘lov.', t2: '<b>2 marta tuzatish</b> Narxga kiritilgan.', t3: '<b>1 oy kafolat</b> Ishga tushgach, xatolarni bepul tuzatamiz.', t4: '<b>Hammasi sizniki</b> To‘lovdan keyin sayt, bot va admin panelga kirishni topshiramiz.',
  c1: 'Bir daqiqada ariza tuzing', c2: 'Nima kerak', c3: 'Qaysi demo yaqinroq', c4: 'Biznesingiz', c5: 'Natija qanday bo‘lishi kerak', c6: 'Arizadan nusxa olish', c7: 'Telegramni ochish', c8: 'Uni sizga shu havolani yuborgan odamga jo‘nating. Javob beramiz va vazifa haqida beshta savol beramiz.',
  ph1: 'Masalan, Toshkentdagi go‘zallik saloni', ph2: 'Masalan, mijozlar o‘zi yozilsin',
  f1: 'Toshkent, 2026. Demo ichidagi nomlar, narxlar va kontaktlar o‘ylab topilgan.',
  v1: 'Barcha ishlar', v2: 'Kompyuter', v3: 'Telefon', v4: 'Shunaqasini xohlayman'
};
// Строки, которые собирает код: [русский, узбекский]
const S = {
  open: ['Открыть сайт', 'Saytni ochish'], all: ['Все', 'Barchasi'], from: ['от', ''], mln: ['млн', 'mln dan'], pmln: ['млн', 'mln'], demo: ['демо', 'demo'],
  none: ['Пока без примера', 'Hozircha namunasiz'], hi: ['Здравствуйте, TAB studio!', 'Assalomu alaykum, TAB studio!'], need: ['Нужно', 'Kerak'], like: ['Нравится демо', 'Yoqqan demo'], biz: ['Бизнес', 'Biznes'], task: ['Задача', 'Vazifa'],
  ok: ['Скопировано. Вставьте в чат с тем, кто прислал вам эту ссылку.', 'Nusxa olindi. Sizga shu havolani yuborgan odam bilan chatga joylang.'], no: ['Скопировать не вышло: выделите текст в синем окне и скопируйте вручную.', 'Nusxa olinmadi: matnni belgilab, qo‘lda ko‘chiring.'], load: ['Загружаем демо', 'Demo yuklanmoqda']
};
