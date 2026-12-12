/* ------------------------------------------------------------------
   MENU — a dopamine menu
   Vanilla ES modules, no build step, offline-ready.
   ------------------------------------------------------------------ */

const STORE_KEY = 'menu.app.v1';
const APP_VERSION = '1.1.0';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const app = $('#app');
const overlay = $('#overlay-root');
const toastRoot = $('#toast-root');

const uid = () => Math.random().toString(36).slice(2, 10);
const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const ruPlural = (n, one, few, many) => {
  const mod10 = Math.abs(n) % 10;
  const mod100 = Math.abs(n) % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
};

const UNITS = {
  ideas: ['идея', 'идеи', 'идей'],
  places: ['место', 'места', 'мест'],
  pieces: ['пьеса', 'пьесы', 'пьес'],
  items: ['пункт', 'пункта', 'пунктов'],
  sections: ['раздел', 'раздела', 'разделов'],
};
const sectionName = (menu, section) =>
  section.title || (menu.kind === 'list' ? 'Список' : 'Без названия');
const countLabel = (n, unit) => {
  const [one, few, many] = UNITS[unit] || UNITS.items;
  return `${n} ${ruPlural(n, one, few, many)}`;
};

const icons = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 4l3 3-3 3M17 20l3-3-3-3M4 7h3.2c1.4 0 2.6.7 3.4 1.9l4.8 6.2c.8 1.2 2 1.9 3.4 1.9H20M4 20h3.2c1.2 0 2.3-.5 3.1-1.4M20 7h-2.2c-1.2 0-2.3.5-3.1 1.4"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3z"/><path d="M13.5 6.5l3 3"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V5h6v2M6 7l1 12h10l1-12"/><path d="M10 11v5M14 11v5"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 14l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 10l6 6 6-6"/></svg>',
  note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 7h14M5 12h14M5 17h9"/></svg>',
  install: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v10M8 11l4 4 4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4 10-11"/></svg>',
  timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>',
};

/* ---------------- state ---------------- */

function defaultSections() {
  const sec = (title, labels) => ({
    id: uid(),
    title,
    items: labels.map((label) => ({ id: uid(), label, done: false })),
  });
  return [
    sec('Закуски', ['Потянуться', 'Сделать отжимания', 'Сварить кофе', 'Принять холодный душ']),
    sec('Основное', ['Почитать книгу', 'Поиграть на клавишах', 'Прогуляться', 'Разучить песню', 'Убрать комнату']),
    sec('Гарниры', ['Послушать музыку', 'Послушать подкаст', 'Послушать аудиокнигу']),
    sec('Десерты', ['Посмотреть YouTube', 'Посмотреть телевизор', 'Посмотреть фильм', 'Поиграть в игру', 'Съесть тёмный шоколад']),
    sec('Особое', ['Сходить в кино', 'Купить из вишлиста', 'Взять отпуск']),
  ];
}

function listSection(items) {
  return { id: uid(), title: '', items: items.map((it) => ({ id: uid(), label: it.label, note: it.note || '', done: false })) };
}

function seedState() {
  return {
    v: 1,
    menus: [
      {
        id: 'm-dopamine',
        title: 'Моё меню',
        kind: 'menu',
        unit: 'ideas',
        note: 'Мелкие дела, которые приятнее скроллинга.',
        updatedAt: Date.now(),
        sections: defaultSections(),
      },
      {
        id: 'm-cafes',
        title: 'Кафе',
        kind: 'list',
        unit: 'places',
        note: 'В следующий раз закажите что-то новое.',
        updatedAt: Date.now(),
        sections: [
          listSection([
            { label: 'Shen', note: 'Beauty World · овсяный флэт уайт' },
            { label: 'The Commons', note: 'Guthrie House · пуровер' },
            { label: 'Tiong Bahru Bakery', note: 'Plaza Singapura · куинь-аман' },
            { label: 'Twenty Grammes', note: 'Sophia Road · фисташковое джелато' },
            { label: 'Chateau', note: 'Toa Payoh · грязная матча' },
            { label: 'Luckin Coffee', note: 'Coronation Plaza · кокосовый латте' },
          ]),
        ],
      },
      {
        id: 'm-piano',
        title: 'Пианино',
        kind: 'list',
        unit: 'pieces',
        note: 'Пьесы, которые стоит выучить, такт за тактом.',
        updatedAt: Date.now(),
        sections: [
          listSection([
            { label: 'Signs of the Times', note: 'Harry Styles' },
            { label: 'Für Elise', note: 'Beethoven' },
            { label: 'Canon in D', note: 'Johann Pachelbel' },
            { label: 'Rewrite the Stars', note: 'Zac Efron & Zendaya' },
            { label: 'Blue', note: 'yung kai' },
            { label: 'Runaway', note: 'AURORA' },
          ]),
        ],
      },
    ],
    settings: {
      theme: 'system',
      defaultMinutes: 5,
      haptics: true,
      widgetMenuId: 'm-dopamine',
      widgetSectionId: null,
      widgetSize: 'medium',
    },
    hits: [],
    createdAt: Date.now(),
  };
}

const SAMPLE_IDS = new Set(['m-dopamine', 'm-cafes', 'm-piano']);
const LEGACY_SAMPLE_TEXT = new Map(Object.entries({
  'My Menu': 'Моё меню',
  'Small things that feel better than scrolling.': 'Мелкие дела, которые приятнее скроллинга.',
  Starters: 'Закуски',
  Stretch: 'Потянуться',
  'Do push ups': 'Сделать отжимания',
  'Make a cup of coffee': 'Сварить кофе',
  'Take a cold shower': 'Принять холодный душ',
  Mains: 'Основное',
  'Read a book': 'Почитать книгу',
  'Play keyboard': 'Поиграть на клавишах',
  'Go for a walk': 'Прогуляться',
  'Learn a song': 'Разучить песню',
  'Clean my room': 'Убрать комнату',
  Sides: 'Гарниры',
  'Listen to music': 'Послушать музыку',
  'Listen to podcast': 'Послушать подкаст',
  'Listen to audiobook': 'Послушать аудиокнигу',
  Desserts: 'Десерты',
  'Watch YouTube': 'Посмотреть YouTube',
  'Watch TV': 'Посмотреть телевизор',
  'Watch a movie': 'Посмотреть фильм',
  'Play video game': 'Поиграть в игру',
  'Eat dark chocolate': 'Съесть тёмный шоколад',
  Specials: 'Особое',
  'Go to the cinema': 'Сходить в кино',
  'Get a wishlist item': 'Купить из вишлиста',
  'Take a vacation': 'Взять отпуск',
  Cafes: 'Кафе',
  'Order something new next time.': 'В следующий раз закажите что-то новое.',
  'Beauty World · oat flat white': 'Beauty World · овсяный флэт уайт',
  'Guthrie House · pour over': 'Guthrie House · пуровер',
  'Plaza Singapura · kouign-amann': 'Plaza Singapura · куинь-аман',
  'Sophia Road · pistachio gelato': 'Sophia Road · фисташковое джелато',
  'Toa Payoh · dirty matcha': 'Toa Payoh · грязная матча',
  'Coronation Plaza · coconut latte': 'Coronation Plaza · кокосовый латте',
  Piano: 'Пианино',
  'Pieces worth learning, one bar at a time.': 'Пьесы, которые стоит выучить, такт за тактом.',
}));
let migratedLocale = false;
const legacyText = (menu, value) => {
  const translated = SAMPLE_IDS.has(menu.id) && LEGACY_SAMPLE_TEXT.get(value);
  if (translated) migratedLocale = true;
  return translated || value;
};

function normalize(raw) {
  const base = seedState();
  const state = { ...base, ...raw };
  state.settings = { ...base.settings, ...(raw.settings || {}) };
  state.hits = Array.isArray(raw.hits) ? raw.hits : [];
  state.menus = (Array.isArray(raw.menus) ? raw.menus : []).map((rawMenu) => {
    const m = { ...rawMenu, id: rawMenu.id || uid() };
    return {
      id: m.id,
      title: String(legacyText(m, m.title) || 'Без названия'),
      kind: m.kind === 'list' ? 'list' : 'menu',
      unit: m.unit || (m.kind === 'list' ? 'items' : 'ideas'),
      note: legacyText(m, m.note) || '',
      updatedAt: m.updatedAt || Date.now(),
      sections: (Array.isArray(m.sections) ? m.sections : []).map((s) => ({
        id: s.id || uid(),
        title: String(legacyText(m, s.title) || ''),
        items: (Array.isArray(s.items) ? s.items : []).map((it) => ({
          id: it.id || uid(),
          label: String(legacyText(m, it.label) || ''),
          note: legacyText(m, it.note) || '',
          tile: it.tile || '',
          done: !!it.done,
          doneAt: it.doneAt || null,
        })),
      })),
    };
  });
  return state;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.menus) || !parsed.menus.length) return null;
    return normalize(parsed);
  } catch {
    return null;
  }
}

let state = loadState() || seedState();
if (migratedLocale) saveNow();

let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Could not save state', err);
    }
  }, 120);
}
function saveNow() {
  clearTimeout(saveTimer);
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Could not save state', err);
  }
}

const findMenu = (id) => state.menus.find((m) => m.id === id);
const allItems = (menu) => menu.sections.flatMap((s) => s.items);
const countItems = (menu) => allItems(menu).length;
const countDone = (menu) => allItems(menu).filter((it) => it.done).length;
const menuNoun = (menu) => (menu.kind === 'list' ? menu.unit || 'items' : 'ideas');

/* ---------------- theme ---------------- */

const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function resolvedTheme() {
  const pref = state.settings.theme;
  if (pref === 'light' || pref === 'dark') return pref;
  return systemDark.matches ? 'dark' : 'light';
}

const nativeBridge = (() => {
  const cap = window.Capacitor;
  if (!cap || !cap.isNativePlatform?.()) return null;
  try {
    return cap.registerPlugin('ThemeBars');
  } catch {
    return null;
  }
})();

function applyTheme() {
  const theme = resolvedTheme();
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#0B0B0B' : '#F4F4F4');
  nativeBridge?.setTheme({ dark: theme === 'dark' }).catch(() => {});
}

systemDark.addEventListener('change', () => {
  if (state.settings.theme === 'system') {
    applyTheme();
    render({ keepScroll: true });
  }
});

/* ---------------- dates ---------------- */

function relativeTime(ts) {
  if (!ts) return 'только что';
  const diff = Date.now() - ts;
  const min = Math.round(diff / 60000);
  if (min < 1) return 'только что';
  if (min < 60) return `${min} мин назад`;
  const hours = Math.round(min / 60);
  if (hours < 24) return `${hours} ч назад`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} дн назад`;
  return new Date(ts).toLocaleDateString('ru-RU', { month: 'short', day: 'numeric' });
}

function weekStart() {
  const d = new Date();
  const offset = (d.getDay() + 6) % 7;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - offset);
  return d.getTime();
}

function weekStats() {
  const start = weekStart();
  const hits = state.hits.filter((h) => h.at >= start);
  return {
    count: hits.length,
    minutes: hits.reduce((sum, h) => sum + (Number(h.minutes) || 0), 0),
  };
}

function touchMenu(menu) {
  if (menu) menu.updatedAt = Date.now();
}

/* ---------------- router ---------------- */

function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  if (!parts.length) return { name: 'library', parts };
  if (parts[0] === 'm' && parts[1]) {
    return { name: parts[2] === 'edit' ? 'edit' : 'menu', menuId: parts[1], parts };
  }
  if (parts[0] === 'widget') return { name: 'widget', parts };
  if (parts[0] === 'settings') return { name: 'settings', parts };
  return { name: 'library', parts };
}

const go = (hash, opts = {}) => {
  if (location.hash === hash) {
    render();
    if (!opts.keepScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  location.hash = hash;
};

let lastRouteKey = '';

function render(opts = {}) {
  const route = parseRoute();
  const routeKey = location.hash;
  applyTheme();
  app.innerHTML = shell(route);

  if (!opts.keepScroll) {
    if (routeKey !== lastRouteKey) window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  } else {
    window.scrollTo(0, opts.scrollY || window.scrollY);
  }
  lastRouteKey = routeKey;
  document.title =
    route.name === 'menu' && findMenu(route.menuId)
      ? `${findMenu(route.menuId).title} — Меню`
      : route.name === 'edit'
        ? 'Правка меню — Меню'
        : route.name === 'widget'
          ? 'Виджет — Меню'
          : route.name === 'settings'
            ? 'Настройки — Меню'
            : 'Меню — дофаминовое меню';
}

function shell(route) {
  const menu = route.menuId ? findMenu(route.menuId) : null;
  let screen = '';
  if (route.name === 'menu' && menu) screen = viewMenu(menu);
  else if (route.name === 'edit' && menu) screen = viewEdit(menu);
  else if (route.name === 'widget') screen = viewWidget();
  else if (route.name === 'settings') screen = viewSettings();
  else if (route.menuId && !menu) screen = viewMissing();
  else screen = viewLibrary();

  return `<div class="shell">${rail(route)}<main class="stage" id="stage">${screen}</main></div>`;
}

function rail(route) {
  const stats = weekStats();
  const active = (name) => (route.name === name ? ' aria-current="page"' : '');
  const installed = isStandalone();
  return `<header class="rail">
    <a class="brand" href="#/" aria-label="Меню — на главную">
      <span class="logo" aria-hidden="true"><span>ME</span><span>NU</span></span>
      <span class="brand-meta"><b>Дофаминовое меню</b><br>в кармане</span>
    </a>
    <nav class="rail-nav" aria-label="Основное">
      <a class="nav-link" href="#/"${active('library')}><span class="ni">01</span>Библиотека</a>
      <a class="nav-link" href="#/widget"${active('widget')}><span class="ni">02</span>Виджет</a>
      <a class="nav-link" href="#/settings"${active('settings')}><span class="ni">03</span>Настройки</a>
    </nav>
    <div class="rail-foot">
      <div class="stat-block">
        <span class="eyebrow plain">На этой неделе</span>
        <div class="big">${String(stats.count).padStart(2, '0')}<small>${ruPlural(stats.count, 'хит', 'хита', 'хитов')}</small></div>
        <div class="rail-tag">${stats.minutes} ${ruPlural(stats.minutes, 'минута', 'минуты', 'минут')} без скроллинга</div>
      </div>
      ${installed ? '<div class="rail-tag">Приложение установлено</div>' : `<button class="btn subtle" data-act="install" style="justify-content:flex-start;padding:0;height:34px">${icons.install}<span>Установить приложение</span></button>`}
    </div>
  </header>`;
}

/* ---------------- library ---------------- */

function viewLibrary() {
  const stats = weekStats();
  const totalIdeas = state.menus.reduce((sum, m) => sum + countItems(m), 0);
  const totalDone = state.menus.reduce((sum, m) => sum + countDone(m), 0);
  const cards = state.menus.map((menu, i) => menuCard(menu, i)).join('');

  return `<div class="page">
    <header class="page-head">
      <p class="eyebrow rise">Дофаминовое меню в кармане</p>
      <div class="head-row">
        <h1 class="display rise" style="--d:1">Мои <i>меню</i>.</h1>
        <p class="lede rise" style="--d:2">Короткий список мелочей, которые радуют. Чтобы свободная минута не утекла в ленту.</p>
      </div>
    </header>

    ${state.menus.length ? '' : `<div class="empty rise" style="margin-bottom:18px">
      <span class="big-serif">Полки пусты.</span>
      <p>Начните с дофаминового меню: пять разделов и несколько мелочей, которые вам правда нравятся.</p>
      <button class="btn primary" data-act="new-menu">Создать меню</button>
    </div>`}

    <div class="menu-grid">
      ${cards}
      <button class="new-card rise" data-act="new-menu" style="--d:${state.menus.length}">
        <span class="plus">+</span>
        <span class="lbl">Новое меню</span>
      </button>
    </div>

    <div class="stats-strip">
      <div class="stat"><span class="v">${String(totalIdeas).padStart(2, '0')}</span><span class="k">${ruPlural(totalIdeas, 'пункт', 'пункта', 'пунктов')} в меню</span></div>
      <div class="stat"><span class="v">${String(stats.count).padStart(2, '0')}</span><span class="k">${ruPlural(stats.count, 'хит', 'хита', 'хитов')} за неделю</span></div>
      <div class="stat"><span class="v">${stats.minutes}</span><span class="k">${ruPlural(stats.minutes, 'минута', 'минуты', 'минут')} без скроллинга</span></div>
      <div class="stat"><span class="v">${String(totalDone).padStart(2, '0')}</span><span class="k">отмечено</span></div>
      <p class="quote">«Вам не нужно больше дофамина. Нужны варианты получше.»</p>
    </div>
  </div>`;
}

function menuCard(menu, index) {
  const total = countItems(menu);
  const done = countDone(menu);
  let preview = '';
  if (menu.kind === 'list') {
    preview = `<div class="card-preview one">${allItems(menu)
      .slice(0, 5)
      .map((it) => `<div class="card-sec"><span>${esc(it.label)}</span></div>`)
      .join('')}</div>`;
  } else {
    preview = `<div class="card-preview">${menu.sections
      .slice(0, 6)
      .map((s) => `<div class="card-sec"><span>${esc(s.title || 'Без названия')}</span><span class="n">${s.items.length}</span></div>`)
      .join('')}</div>`;
  }
  return `<a class="menu-card rise" style="--d:${index}" href="#/m/${menu.id}">
    <div>
      <div class="card-kicker"><span class="idx">${String(index + 1).padStart(2, '0')}</span><span>${menu.kind === 'list' ? 'Коллекция' : 'Меню'}</span></div>
      <h2 class="card-title">${esc(menu.title)}</h2>
      ${menu.note ? `<p class="card-note">${esc(menu.note)}</p>` : ''}
    </div>
    ${preview}
    <div class="card-foot"><span>${countLabel(total, menuNoun(menu))}</span><span>отмечено <b>${done}</b></span></div>
  </a>`;
}

/* ---------------- menu ---------------- */

function viewMenu(menu) {
  const total = countItems(menu);
  const done = countDone(menu);
  const meta =
    menu.kind === 'list'
      ? [countLabel(total, menuNoun(menu)), `отмечено ${done}`]
      : [
          countLabel(menu.sections.length, 'sections'),
          countLabel(total, 'ideas'),
          `отмечено ${done}`,
        ];

  return `<div class="page ${menu.kind === 'list' ? 'page-list' : ''}">
    <div class="crumb"><a href="#/">Библиотека</a><span class="sep">/</span><span class="cur">${esc(menu.title)}</span></div>
    <header class="menu-head">
      <div class="title-wrap">
        <h1 class="menu-title rise">${esc(menu.title)}</h1>
        ${menu.note ? `<p class="lede rise" style="--d:1">${esc(menu.note)}</p>` : ''}
        <div class="menu-meta rise" style="--d:2">
          ${meta.map((part) => `<span>${esc(part)}</span>`).join('<span class="dot"></span>')}
        </div>
      </div>
      <div class="menu-actions">
        <button class="btn" data-act="surprise" data-menu="${menu.id}" title="Выбрать за меня">${icons.shuffle}<span class="lbl">Наугад</span></button>
        <button class="btn" data-act="widget-for" data-menu="${menu.id}" aria-label="Виджет">${icons.grid}<span class="lbl">Виджет</span></button>
        <a class="btn" href="#/m/${menu.id}/edit" aria-label="Изменить меню">${icons.edit}<span class="lbl">Правка</span></a>
        <button class="icon-btn" data-act="menu-more" data-menu="${menu.id}" aria-label="Ещё">${icons.more}</button>
      </div>
    </header>

    ${total ? `<div class="sections">${menu.sections.map((section, i) => menuSection(menu, section, i)).join('')}</div>` : emptyMenu(menu)}

    <div class="menu-foot">
      <span>${menu.kind === 'list' ? 'Нажмите на пункт, чтобы начать хит' : 'Нажмите на идею, чтобы начать хит'}</span>
      <span>Обновлено ${relativeTime(menu.updatedAt)}</span>
    </div>
  </div>`;
}

function menuSection(menu, section, index) {
  return `<section class="menu-section rise" style="--d:${index + 2}">
    ${section.title ? `<div class="sec-head"><h2>${esc(section.title)}</h2><span class="sec-count">${section.items.length}</span></div>` : ''}
    <ul class="items">
      ${section.items.map((item) => menuItem(menu, section, item)).join('')}
      <li>
        <button class="add-idea" data-act="add-idea" data-menu="${menu.id}" data-sec="${section.id}">
          <span class="plus">+</span><span>Добавить ${menu.kind === 'list' ? 'пункт' : 'идею'}</span>
        </button>
      </li>
    </ul>
  </section>`;
}

function menuItem(menu, section, item) {
  const tile = item.tile || (item.note ? item.label.trim().charAt(0) : '');
  return `<li>
    <button class="item ${item.done ? 'is-done' : ''}" data-act="open-item" data-menu="${menu.id}" data-sec="${section.id}" data-item="${item.id}">
      ${tile ? `<span class="item-tile" aria-hidden="true">${esc(tile)}</span>` : ''}
      <span class="item-body">
        <span class="item-label">${esc(item.label)}</span>
        ${item.note ? `<span class="item-note">${esc(item.note)}</span>` : ''}
      </span>
      <span class="item-flag" aria-hidden="true">✓</span>
    </button>
  </li>`;
}

function emptyMenu(menu) {
  return `<div class="empty rise">
    <span class="big-serif">Пустое меню.</span>
    <p>Добавьте пару мелочей, от которых становится хорошо. Впечатлять не обязательно.</p>
    <button class="btn primary" data-act="new-idea-first">${menu.kind === 'list' ? 'Добавить первый пункт' : 'Добавить первую идею'}</button>
  </div>`;
}

function viewMissing() {
  return `<div class="page">
    <div class="empty" style="margin-top:12vh">
      <span class="big-serif">Нет в меню.</span>
      <p>Этого меню больше нет на этом устройстве.</p>
      <a class="btn primary" href="#/">В библиотеку</a>
    </div>
  </div>`;
}

/* ---------------- widget ---------------- */

function viewWidget() {
  const menu = findMenu(state.settings.widgetMenuId) || state.menus[0] || null;
  const size = state.settings.widgetSize === 'small' ? 'small' : 'medium';
  const installed = isStandalone();

  const apps = ['A', 'B', 'C', 'M', 'N', 'P', 'R', 'S']
    .map((letter, i) => `<div class="wall-app ${i === 3 ? 'accent' : ''} ${i === 0 || i === 7 ? 'light' : ''}" aria-hidden="true">${letter}</div>`)
    .join('');
  const dock = ['⌕', '✉', '◎', '♫'].map((g) => `<div class="wall-app" aria-hidden="true">${g}</div>`).join('');

  return `<div class="page">
    <header class="page-head">
      <p class="eyebrow rise">На главном экране</p>
      <div class="head-row">
        <h1 class="display rise" style="--d:1">Всегда<br>на <i>виду</i>.</h1>
        <p class="lede rise" style="--d:2">Меню живёт на главном экране: один взгляд — и вы тянетесь уже не за лентой, а за чем-то приятным.</p>
      </div>
    </header>

    <div class="widget-layout">
      <div class="wallpaper rise" style="--d:2">
        <div class="status-bar"><span>9:41</span><span class="island" aria-hidden="true"></span><span class="status-right"><span>5G</span><span>●●●</span><span class="batt"><i></i></span></span></div>
        ${widgetHTML(menu, size)}
        <div class="wall-apps">${apps}</div>
        <div class="wall-dock">${dock}</div>
      </div>

      <div class="rise" style="--d:3">
        <div class="widget-controls">
          <div>
            <label class="field-label" for="widget-menu">Что показывать</label>
            <select class="field" id="widget-menu" data-act="widget-menu">
              ${state.menus.map((m) => `<option value="${m.id}" ${m.id === menu?.id ? 'selected' : ''}>${esc(m.title)}</option>`).join('')}
            </select>
          </div>
          ${size === 'small' && menu ? `<div>
            <label class="field-label" for="widget-section">Раздел</label>
            <select class="field" id="widget-section" data-act="widget-section">
              ${menu.sections.map((s) => `<option value="${s.id}" ${s.id === state.settings.widgetSectionId ? 'selected' : ''}>${esc(sectionName(menu, s))}</option>`).join('')}
            </select>
          </div>` : ''}
          <div>
            <span class="field-label">Размер</span>
            <div class="seg" role="group" aria-label="Размер виджета">
              <button data-act="widget-size" data-size="medium" aria-pressed="${size === 'medium'}">Средний</button>
              <button data-act="widget-size" data-size="small" aria-pressed="${size === 'small'}">Малый</button>
            </div>
          </div>
          <button class="btn primary block" data-act="install">${icons.install}<span>${installed ? 'Приложение установлено' : 'На главный экран'}</span></button>
          <p class="hint">${installed
            ? 'Зажмите главный экран, нажмите плюс и выберите «Меню», чтобы поставить виджет.'
            : 'На iPhone: «Поделиться» → «На экран Домой». На Android: меню → «Установить приложение». Потом добавьте виджет «Меню» с главного экрана.'}</p>
        </div>

        <div class="panel" style="margin-top:26px">
          <div class="panel-title">Полезно знать</div>
          <div class="row"><div><div class="r-label">Живой предпросмотр</div><div class="r-sub">Виджет повторяет ваше меню. Отметьте пункт — и он обновится.</div></div></div>
          <div class="row"><div><div class="r-label">Приватность</div><div class="r-sub">Всё остаётся в этом браузере. Ничего не отправляется.</div></div></div>
          <div class="row"><div><div class="r-label">Офлайн</div><div class="r-sub">После установки приложение открывается без связи.</div></div></div>
        </div>
      </div>
    </div>
  </div>`;
}

function wItem(item) {
  return `<div class="w-item ${item.done ? 'done' : ''}">${esc(item.label)}</div>`;
}

function wLogo() {
  return '<span class="w-logo" aria-hidden="true"><b>ME</b><b>NU</b></span>';
}

function wSection(section, limit, fallback = 'Меню') {
  return `<div class="w-sec">
    <div class="w-sec-head"><span class="w-sec-name">${esc(section.title || fallback)}</span><span class="w-count">${section.items.length}</span></div>
    ${section.items.slice(0, limit).map(wItem).join('')}
  </div>`;
}

function widgetHTML(menu, size) {
  if (!menu) {
    return '<div class="widget medium"><div class="w-item">В меню пока пусто.</div></div>';
  }
  if (size === 'small') {
    const section =
      menu.sections.find((s) => s.id === state.settings.widgetSectionId) ||
      menu.sections.find((s) => s.items.length) ||
      menu.sections[0];
    return `<div class="widget small" aria-label="Предпросмотр виджета">
      <div class="w-sec">
        <div class="w-sec-head"><span class="w-sec-name">${esc(section?.title || menu.title)}</span><span class="w-count">${section ? section.items.length : 0}</span></div>
        ${(section?.items || []).slice(0, 4).map(wItem).join('')}
      </div>
      <div class="widget-foot"><span class="w-brand">Меню</span>${wLogo()}</div>
    </div>`;
  }
  const sections = menu.sections.filter((s) => s.items.length).slice(0, 6);
  if (sections.length <= 1) {
    return `<div class="widget medium single" aria-label="Предпросмотр виджета">
      <div class="w-col" style="grid-column:1/-1">${sections.length ? wSection(sections[0], 6, menu.title) : '<div class="w-item">Здесь пока пусто.</div>'}</div>
      <div class="widget-foot"><span class="w-brand">${esc(menu.title)}</span>${wLogo()}</div>
    </div>`;
  }
  const half = Math.ceil(sections.length / 2) || 1;
  const cols = [sections.slice(0, half), sections.slice(half)];
  return `<div class="widget medium" aria-label="Предпросмотр виджета">
    ${cols.map((col) => `<div class="w-col">${col.map((s) => wSection(s, 4, menu.title)).join('')}</div>`).join('')}
    <div class="widget-foot" style="grid-column:1/-1"><span class="w-brand">${esc(menu.title)}</span>${wLogo()}</div>
  </div>`;
}

/* ---------------- settings ---------------- */

function viewSettings() {
  const s = state.settings;
  const recent = state.hits.slice(0, 4);
  const installed = isStandalone();

  return `<div class="page page-settings">
    <header class="settings-head">
      <p class="eyebrow">Настройки</p>
      <h1 class="display">Под <i>себя</i>.</h1>
      <p class="lede">Без аккаунта, без ленты и без счётчика дней подряд. Меню живёт на этом устройстве и тихо ждёт, когда понадобится.</p>
    </header>

    <div class="panel">
      <div class="panel-title">Оформление</div>
      <div class="row">
        <div><div class="r-label">Тема</div><div class="r-sub">Как в системе или на выбор.</div></div>
        <div class="seg" role="group" aria-label="Тема">
          ${[
            ['system', 'Система'],
            ['light', 'Светлая'],
            ['dark', 'Тёмная'],
          ]
            .map(([id, label]) => `<button data-act="set-theme" data-theme="${id}" aria-pressed="${s.theme === id}">${label}</button>`)
            .join('')}
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">Хиты</div>
      <div class="row">
        <div><div class="r-label">Таймер по умолчанию</div><div class="r-sub">Выбирается, когда вы нажимаете на идею.</div></div>
        <div class="dur-row">${[1, 5, 10, 20].map((m) => `<button class="chip ${s.defaultMinutes === m ? 'on' : ''}" data-act="set-default" data-min="${m}">${m} мин</button>`).join('')}</div>
      </div>
      <div class="row">
        <div style="flex:1;min-width:0">
          <div class="r-label">Последние хиты</div>
          ${recent.length
            ? `<div style="margin-top:8px;display:flex;flex-direction:column;gap:6px">${recent
                .map((h) => `<div style="display:flex;justify-content:space-between;gap:12px;font-size:12.5px"><span class="muted">${esc(h.label)}</span><span class="mono muted" style="white-space:nowrap">${h.minutes ? `${h.minutes} мин · ` : ''}${relativeTime(h.at)}</span></div>`)
                .join('')}</div>`
            : '<div class="r-sub">Пока пусто. Нажмите на идею в меню и посидите с ней пару минут.</div>'}
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">Приложение</div>
      <div class="row">
        <div><div class="r-label">Установка</div><div class="r-sub">${installed ? 'Установлено на этом устройстве.' : 'Меню на главный экран — и работает без сети.'}</div></div>
        <button class="btn" data-act="install">${icons.install}<span>${installed ? 'Установлено' : 'Установить'}</span></button>
      </div>
      <div class="row">
        <div><div class="r-label">Как это работает</div><div class="r-sub">Что такое дофаминовое меню и как им пользоваться.</div></div>
        <button class="btn" data-act="how-it-works">Читать</button>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">Ваши данные</div>
      <div class="row">
        <div><div class="r-label">Экспорт</div><div class="r-sub">Скачать резервную копию меню и хитов в JSON.</div></div>
        <button class="btn" data-act="export">Скачать</button>
      </div>
      <div class="row">
        <div><div class="r-label">Импорт</div><div class="r-sub">Восстановить из файла резервной копии.</div></div>
        <label class="btn" style="cursor:pointer">Импорт<input type="file" accept="application/json,.json" data-act="import-file" hidden></label>
      </div>
      <div class="row">
        <div><div class="r-label">Вернуть примеры</div><div class="r-sub">Стартовые меню вернутся, ваши останутся на месте.</div></div>
        <button class="btn" data-act="restore-samples">Вернуть</button>
      </div>
      <div class="row">
        <div><div class="r-label" style="color:var(--accent)">Удалить всё</div><div class="r-sub">Стирает все меню, хиты и настройки на этом устройстве.</div></div>
        <button class="btn danger" data-act="wipe">Удалить</button>
      </div>
    </div>

    <div class="about">
      <span>Меню v${APP_VERSION} · для паузы посреди скроллинга</span>
      <span>Локально. Без слежки.</span>
    </div>
  </div>`;
}

/* ---------------- edit ---------------- */

function viewEdit(menu) {
  return `<div class="page page-edit">
    <div class="crumb"><a href="#/m/${menu.id}">${esc(menu.title)}</a><span class="sep">/</span><span class="cur">Правка</span></div>
    <div class="edit-head">
      <div style="flex:1;min-width:0">
        <label class="eyebrow" for="menu-title">Название меню</label>
        <input id="menu-title" class="title-input" value="${esc(menu.title)}" data-act="edit-menu-title" data-menu="${menu.id}" maxlength="48" autocomplete="off" spellcheck="false">
        <div class="save-state" id="save-state"><span class="dot"></span><span>Сохраняется само</span></div>
      </div>
      <a class="btn primary" href="#/m/${menu.id}">Готово</a>
    </div>

    <div class="edit-list">
      ${menu.sections.map((section, i) => editSection(menu, section, i)).join('')}
    </div>

    <form class="add-inline" data-form="add-section" data-menu="${menu.id}" style="margin-top:24px">
      <input name="title" placeholder="Добавить раздел — закуски, особое…" maxlength="28" autocomplete="off">
      <button class="btn" type="submit">Добавить раздел</button>
    </form>

    <div class="edit-foot">
      <span class="hint">Меняйте порядок стрелками. Нажмите ⋯ у идеи, чтобы добавить заметку или переставить её.</span>
      <button class="btn danger" data-act="delete-menu" data-menu="${menu.id}">Удалить меню</button>
    </div>
  </div>`;
}

function editSection(menu, section, index) {
  const items = section.items
    .map((item) => `<div class="edit-item">
      <span class="bullet" aria-hidden="true"></span>
      <input class="item-input ${item.note ? 'has-note' : ''}" value="${esc(item.label)}" data-act="edit-item-label" data-menu="${menu.id}" data-sec="${section.id}" data-item="${item.id}" maxlength="60" autocomplete="off" aria-label="${menu.kind === 'list' ? 'Пункт' : 'Идея'}">
      ${item.note ? '<span class="item-note-chip">ЗАМЕТКА</span>' : ''}
      <button class="mini-btn" data-act="item-sheet" data-menu="${menu.id}" data-sec="${section.id}" data-item="${item.id}" aria-label="Действия: ${esc(item.label)}">${icons.more}</button>
    </div>`)
    .join('');

  return `<section class="edit-sec">
    <div class="edit-sec-head">
      <input class="sec-input" value="${esc(section.title)}" placeholder="${menu.kind === 'list' ? 'Заголовок необязателен' : 'Название раздела'}" data-act="edit-sec-title" data-menu="${menu.id}" data-sec="${section.id}" maxlength="28" autocomplete="off" aria-label="Название раздела">
      <span class="sec-count">${section.items.length}</span>
      <div class="sec-tools">
        <button class="mini-btn" data-act="sec-up" data-menu="${menu.id}" data-sec="${section.id}" aria-label="Раздел выше" ${index === 0 ? 'disabled' : ''}>${icons.up}</button>
        <button class="mini-btn" data-act="sec-down" data-menu="${menu.id}" data-sec="${section.id}" aria-label="Раздел ниже" ${index === menu.sections.length - 1 ? 'disabled' : ''}>${icons.down}</button>
        <button class="mini-btn del" data-act="sec-delete" data-menu="${menu.id}" data-sec="${section.id}" aria-label="Удалить раздел">${icons.trash}</button>
      </div>
    </div>
    <div class="edit-items">${items}</div>
    <form class="add-inline" data-form="add-item" data-menu="${menu.id}" data-sec="${section.id}">
      <input name="label" placeholder="Добавить ${menu.kind === 'list' ? 'пункт' : 'идею'}…" maxlength="60" autocomplete="off">
      <button class="btn" type="submit">Добавить</button>
    </form>
  </section>`;
}

/* ---------------- feedback ---------------- */

function toast(message, actionLabel, actionFn) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span>${esc(message)}</span>`;
  if (actionLabel) {
    const btn = document.createElement('button');
    btn.className = 't-action';
    btn.textContent = actionLabel;
    btn.addEventListener('click', () => {
      actionFn?.();
      dismiss();
    });
    el.appendChild(btn);
  }
  toastRoot.appendChild(el);
  const timeout = setTimeout(dismiss, 4600);
  function dismiss() {
    clearTimeout(timeout);
    el.classList.add('out');
    setTimeout(() => el.remove(), 240);
  }
  return dismiss;
}

let lastFocus = null;
let onCloseSheet = null;
let sheetGen = 0;

function openSheet(html, options = {}) {
  closeSheet(true);
  overlay.dataset.gen = String(++sheetGen);
  lastFocus = document.activeElement;
  overlay.innerHTML = `<div class="scrim" data-close></div><div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  const sheet = $('.sheet', overlay);
  const focusTarget = sheet.querySelector('input, select, textarea, button:not([data-close])');
  if (focusTarget) setTimeout(() => focusTarget.focus({ preventScroll: true }), 80);
  if (options.onMount) options.onMount(sheet);
  onCloseSheet = options.onClose || null;
}

function closeSheet(instant = false) {
  if (!overlay.innerHTML) return;
  if (instant) {
    overlay.dataset.gen = String(++sheetGen);
    overlay.innerHTML = '';
    onCloseSheet = null;
    return;
  }
  const gen = overlay.dataset.gen;
  const scrim = $('.scrim', overlay);
  const sheet = $('.sheet', overlay);
  scrim?.classList.add('closing');
  sheet?.classList.add('closing');
  setTimeout(() => {
    if (overlay.dataset.gen !== gen) return;
    overlay.innerHTML = '';
    onCloseSheet?.();
    onCloseSheet = null;
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }, 220);
}

/* ---------------- sheets ---------------- */

function openNewMenuSheet() {
  openSheet(
    `<div class="sheet-grab"></div>
    <p class="eyebrow">Новое</p>
    <h2 class="sheet-title">Новое меню</h2>
    <form class="sheet-body" id="new-menu-form">
      <div>
        <label class="field-label" for="nm-name">Название</label>
        <input class="field" id="nm-name" name="name" placeholder="Воскресные идеи" maxlength="48" autocomplete="off" required>
      </div>
      <div>
        <span class="field-label">Тип</span>
        <div class="seg" role="group" aria-label="Тип меню">
          <button type="button" data-kind="menu" aria-pressed="true">Меню</button>
          <button type="button" data-kind="list" aria-pressed="false">Коллекция</button>
        </div>
        <p class="hint" id="nm-hint" style="margin-top:10px">Закуски, основное, гарниры, десерты, особое — классическая пятёрка.</p>
      </div>
      <button class="btn primary block" type="submit">Создать меню</button>
    </form>`,
    {
      onMount(sheet) {
        let kind = 'menu';
        $$('[data-kind]', sheet).forEach((btn) =>
          btn.addEventListener('click', () => {
            kind = btn.dataset.kind;
            $$('[data-kind]', sheet).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
            $('#nm-hint', sheet).textContent =
              kind === 'menu'
                ? 'Закуски, основное, гарниры, десерты, особое — классическая пятёрка.'
                : 'Плоский список для мест, пьес, фильмов — всего, что хочется запомнить.';
          })
        );
        $('#new-menu-form', sheet).addEventListener('submit', (event) => {
          event.preventDefault();
          const name = $('#nm-name', sheet).value.trim() || 'Меню без названия';
          const menu = {
            id: uid(),
            title: name,
            kind,
            unit: kind === 'list' ? 'items' : 'ideas',
            note: '',
            updatedAt: Date.now(),
            sections:
              kind === 'list'
                ? [{ id: uid(), title: '', items: [] }]
                : ['Закуски', 'Основное', 'Гарниры', 'Десерты', 'Особое'].map((title) => ({ id: uid(), title, items: [] })),
          };
          state.menus.push(menu);
          save();
          closeSheet();
          go(`#/m/${menu.id}/edit`);
        });
      },
    }
  );
}

function openItemSheet(menu, section, item) {
  if (!menu || !section || !item) return;
  const defaultMin = state.settings.defaultMinutes;
  openSheet(
    `<div class="sheet-grab"></div>
    <div class="sheet-head">
      <div style="min-width:0">
        <p class="eyebrow">${esc(section.title || menu.title)}</p>
        <h2 class="sheet-title">${esc(item.label)}</h2>
        ${item.note ? `<p class="sheet-note">${esc(item.note)}</p>` : ''}
        ${item.done ? `<p class="sheet-note mono" style="color:var(--accent);font-size:9.5px;letter-spacing:.14em;text-transform:uppercase">Готово ${relativeTime(item.doneAt)}</p>` : ''}
      </div>
      <button class="icon-btn" data-close aria-label="Закрыть">${icons.close}</button>
    </div>
    <div class="sheet-body">
      <div>
        <span class="field-label">Сколько минут</span>
        <div class="dur-row">
          ${[1, 5, 10, 20].map((m) => `<button class="chip ${m === defaultMin ? 'on' : ''}" data-hit="${m}">${m} мин</button>`).join('')}
        </div>
      </div>
      <p class="hint">Хит — несколько минут на что-то настоящее вместо видео о нём.</p>
    </div>
    <div class="sheet-actions">
      <button class="btn primary block" data-hit="${defaultMin}">Хит на ${defaultMin} мин</button>
      <div style="display:flex;gap:8px">
        <button class="btn block" data-toggle-done>${item.done ? 'Снять отметку' : 'Отметить готовым'}</button>
        <button class="btn block" data-edit-item>Изменить</button>
      </div>
    </div>`,
    {
      onMount(sheet) {
        $$('[data-hit]', sheet).forEach((btn) =>
          btn.addEventListener('click', () => startTimer(menu, section, item, Number(btn.dataset.hit)))
        );
        $('[data-toggle-done]', sheet).addEventListener('click', () => {
          setDone(menu, item, !item.done);
          closeSheet();
          render({ keepScroll: true });
        });
        $('[data-edit-item]', sheet).addEventListener('click', () => {
          closeSheet(true);
          openItemEditor(menu, section, item);
        });
      },
    }
  );
}

function openAddIdeaSheet(menu, section) {
  if (!menu) return;
  if (!menu.sections.length) menu.sections.push({ id: uid(), title: menu.kind === 'list' ? '' : 'Новый раздел', items: [] });
  openSheet(
    `<div class="sheet-grab"></div>
    <p class="eyebrow">${menu.kind === 'list' ? 'Новый пункт' : 'Новая идея'}</p>
    <h2 class="sheet-title">Добавить в «${esc(menu.title)}»</h2>
    <form class="sheet-body" id="add-idea-form">
      <div>
        <label class="field-label" for="ai-label">${menu.kind === 'list' ? 'Название' : 'Идея'}</label>
        <input class="field" id="ai-label" name="label" placeholder="${menu.kind === 'list' ? 'Tiong Bahru Bakery' : 'Сварить кофе'}" maxlength="60" autocomplete="off" required>
      </div>
      <div>
        <label class="field-label" for="ai-note">Заметка — необязательно</label>
        <input class="field" id="ai-note" name="note" placeholder="${menu.kind === 'list' ? 'Адрес, впечатление, подробности' : 'Где, с кем, зачем'}" maxlength="80" autocomplete="off">
      </div>
      <div>
        <label class="field-label" for="ai-sec">Раздел</label>
        <select class="field" id="ai-sec" name="sec">
          ${menu.sections.map((s) => `<option value="${s.id}" ${section && s.id === section.id ? 'selected' : ''}>${esc(sectionName(menu, s))}</option>`).join('')}
        </select>
      </div>
      <button class="btn primary block" type="submit">Добавить ${menu.kind === 'list' ? 'пункт' : 'идею'}</button>
    </form>`,
    {
      onMount(sheet) {
        $('#add-idea-form', sheet).addEventListener('submit', (event) => {
          event.preventDefault();
          const label = $('#ai-label', sheet).value.trim();
          if (!label) return;
          const target = menu.sections.find((s) => s.id === $('#ai-sec', sheet).value) || menu.sections[0];
          target.items.push({ id: uid(), label, note: $('#ai-note', sheet).value.trim(), done: false, doneAt: null });
          touchMenu(menu);
          save();
          closeSheet();
          render({ keepScroll: true });
          toast(`«${label}» ${menu.kind === 'list' ? 'добавлен' : 'добавлено'}`);
        });
      },
    }
  );
}

function openMenuSheet(menu) {
  if (!menu) return;
  openSheet(
    `<div class="sheet-grab"></div>
    <div class="sheet-head">
      <div>
        <p class="eyebrow">Меню</p>
        <h2 class="sheet-title">${esc(menu.title)}</h2>
      </div>
      <button class="icon-btn" data-close aria-label="Закрыть">${icons.close}</button>
    </div>
    <div class="sheet-actions">
      <button class="btn block" data-go-edit>${icons.edit}<span>Изменить меню</span></button>
      <button class="btn block" data-widget>${icons.grid}<span>Показать в виджете</span></button>
      <button class="btn block" data-clear-done>${icons.check}<span>Снять отметки</span></button>
      <button class="btn block" data-export-menu>${icons.install}<span>Экспорт меню</span></button>
      <button class="btn block danger" data-delete-menu>${icons.trash}<span>Удалить меню</span></button>
    </div>`,
    {
      onMount(sheet) {
        $('[data-go-edit]', sheet).addEventListener('click', () => {
          closeSheet(true);
          go(`#/m/${menu.id}/edit`);
        });
        $('[data-widget]', sheet).addEventListener('click', () => {
          state.settings.widgetMenuId = menu.id;
          save();
          closeSheet(true);
          go('#/widget');
        });
        $('[data-clear-done]', sheet).addEventListener('click', () => {
          const cleared = countDone(menu);
          allItems(menu).forEach((item) => {
            item.done = false;
            item.doneAt = null;
          });
          touchMenu(menu);
          save();
          closeSheet();
          render({ keepScroll: true });
          toast(cleared ? `Снято отметок: ${cleared}` : 'Нечего снимать');
        });
        $('[data-export-menu]', sheet).addEventListener('click', () => {
          downloadJSON({ app: 'menu', version: 1, menu }, `menu-${slug(menu.title)}.json`);
          toast('Меню экспортировано');
        });
        $('[data-delete-menu]', sheet).addEventListener('click', () => {
          closeSheet(true);
          confirmSheet(`Удалить «${menu.title}»?`, 'Меню и все его идеи исчезнут.', 'Удалить меню', () => {
            const snapshot = JSON.stringify(state);
            state.menus = state.menus.filter((m) => m.id !== menu.id);
            if (state.settings.widgetMenuId === menu.id) state.settings.widgetMenuId = state.menus[0]?.id || null;
            save();
            go('#/');
            toast('Меню удалено', 'Отменить', () => {
              state = normalize(JSON.parse(snapshot));
              saveNow();
              render();
            });
          });
        });
      },
    }
  );
}

function openItemEditor(menu, section, item) {
  openSheet(
    `<div class="sheet-grab"></div>
    <p class="eyebrow">${menu.kind === 'list' ? 'Правка пункта' : 'Правка идеи'}</p>
    <form class="sheet-body" id="item-edit-form">
      <div>
        <label class="field-label" for="ie-label">${menu.kind === 'list' ? 'Название' : 'Идея'}</label>
        <input class="field" id="ie-label" name="label" value="${esc(item.label)}" maxlength="60" autocomplete="off">
      </div>
      <div>
        <label class="field-label" for="ie-note">Заметка — необязательно</label>
        <input class="field" id="ie-note" name="note" value="${esc(item.note)}" placeholder="${menu.kind === 'list' ? 'Адрес, впечатление, подробности' : 'Где, с кем, зачем'}" maxlength="80" autocomplete="off">
      </div>
      <div class="dur-row">
        <button type="button" class="chip" data-move="-1">↑ Выше</button>
        <button type="button" class="chip" data-move="1">↓ Ниже</button>
        <button type="button" class="chip" data-remove style="color:var(--accent);border-color:color-mix(in srgb,var(--accent) 40%,transparent)">Удалить</button>
      </div>
    </form>
    <div class="sheet-actions">
      <button class="btn primary block" data-save>Готово</button>
    </div>`,
    {
      onMount(sheet) {
        const labelInput = $('#ie-label', sheet);
        const noteInput = $('#ie-note', sheet);
        const apply = () => {
          item.label = labelInput.value.trim() || 'Без названия';
          item.note = noteInput.value.trim();
          touchMenu(menu);
          save();
          flashSaved();
        };
        labelInput.addEventListener('input', apply);
        noteInput.addEventListener('input', apply);
        $('[data-save]', sheet).addEventListener('click', () => {
          apply();
          closeSheet();
          render({ keepScroll: true });
        });
        $$('[data-move]', sheet).forEach((btn) =>
          btn.addEventListener('click', () => {
            const dir = Number(btn.dataset.move);
            const index = section.items.indexOf(item);
            const next = index + dir;
            if (next < 0 || next >= section.items.length) return;
            section.items.splice(index, 1);
            section.items.splice(next, 0, item);
            save();
            render({ keepScroll: true });
          })
        );
        $('[data-remove]', sheet).addEventListener('click', () => {
          const snapshot = JSON.stringify(state);
          section.items = section.items.filter((it) => it.id !== item.id);
          touchMenu(menu);
          save();
          closeSheet();
          render({ keepScroll: true });
          toast(`${menu.kind === 'list' ? 'Пункт удалён' : 'Идея удалена'}`, 'Отменить', () => {
            state = normalize(JSON.parse(snapshot));
            saveNow();
            render({ keepScroll: true });
          });
        });
      },
    }
  );
}

function confirmSheet(title, body, confirmLabel, onConfirm) {
  openSheet(
    `<div class="sheet-grab"></div>
    <p class="eyebrow">Точно?</p>
    <h2 class="sheet-title">${esc(title)}</h2>
    <p class="sheet-note">${esc(body)}</p>
    <div class="sheet-actions">
      <button class="btn danger block" data-confirm>${esc(confirmLabel)}</button>
      <button class="btn block" data-close>Отмена</button>
    </div>`,
    {
      onMount(sheet) {
        $('[data-confirm]', sheet).addEventListener('click', () => {
          closeSheet(true);
          onConfirm();
        });
      },
    }
  );
}

function openInstallSheet() {
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  openSheet(
    `<div class="sheet-grab"></div>
    <p class="eyebrow">Установка</p>
    <h2 class="sheet-title">Меню на главном экране</h2>
    <div class="sheet-body">
      <div class="row"><div><div class="r-label">${ios ? 'iPhone и iPad' : 'iPhone / Android'}</div><div class="r-sub">${ios ? 'Нажмите «Поделиться», затем «На экран Домой».' : 'Откройте меню браузера и выберите «Установить приложение» или «На главный экран».'}</div></div><span class="mono muted" style="font-size:11px">01</span></div>
      <div class="row"><div><div class="r-label">Компьютер</div><div class="r-sub">Нажмите значок установки в адресной строке или откройте меню браузера → «Установить».</div></div><span class="mono muted" style="font-size:11px">02</span></div>
      <div class="row"><div><div class="r-label">Дальше</div><div class="r-sub">Зажмите главный экран и добавьте виджет «Меню».</div></div><span class="mono muted" style="font-size:11px">03</span></div>
    </div>
    <div class="sheet-actions"><button class="btn primary block" data-close>Понятно</button></div>`
  );
}

function openHowItWorks() {
  openSheet(
    `<div class="sheet-grab"></div>
    <p class="eyebrow">Идея</p>
    <h2 class="sheet-title">Что такое дофаминовое меню?</h2>
    <div class="sheet-body">
      <p class="hint" style="font-size:14px;color:var(--ink-soft)">Дофаминовое меню — список небольших и доступных удовольствий, разложенных так же, как в ресторане раскладывают еду. Когда скучно, неусидчиво или рука тянется открыть очередную ленту, вы заказываете что-то из меню.</p>
      <div class="row"><div><div class="r-label">Закуски</div><div class="r-sub">Быстрая перезагрузка. Меньше двух минут: потянуться, вода, солнце.</div></div></div>
      <div class="row"><div><div class="r-label">Основное</div><div class="r-sub">То, что требует настоящего времени и внимания.</div></div></div>
      <div class="row"><div><div class="r-label">Гарниры</div><div class="r-sub">Мелочи, которые хорошо идут с основным.</div></div></div>
      <div class="row"><div><div class="r-label">Десерты</div><div class="r-sub">Чистый комфорт. Радуйте себя намеренно, а не случайно.</div></div></div>
      <div class="row"><div><div class="r-label">Особое</div><div class="r-sub">Редкие радости. Пусть такими и остаются.</div></div></div>
      <p class="hint" style="font-size:13px">Держите в каждом разделе по три–пять пунктов. Нажмите на идею, запустите таймер и отдайте ей всё внимание. Это всё приложение.</p>
    </div>
    <div class="sheet-actions"><button class="btn primary block" data-close>Закрыть</button></div>`
  );
}

/* ---------------- timer ---------------- */

let activeTimer = null;
let wakeLock = null;

const RING = 2 * Math.PI * 140;

function fmtTime(seconds) {
  const safe = Math.max(0, seconds);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function vibrate(pattern = 12) {
  if (state.settings.haptics && navigator.vibrate) {
    try {
      navigator.vibrate(pattern);
    } catch {}
  }
}

async function requestWakeLock() {
  try {
    if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen');
  } catch {}
}

function releaseWakeLock() {
  try {
    wakeLock?.release();
  } catch {}
  wakeLock = null;
}

function startTimer(menu, section, item, minutes) {
  closeSheet(true);
  clearTimer();
  const total = Math.max(60, Math.round(Number(minutes) * 60));
  activeTimer = {
    menu,
    section,
    item,
    total,
    remain: total,
    endAt: Date.now() + total * 1000,
    paused: false,
    interval: null,
  };
  overlay.innerHTML = timerHTML(activeTimer);
  updateTimerUI();
  activeTimer.interval = setInterval(tickTimer, 250);
  requestWakeLock();
  vibrate(8);
}

function timerHTML(timer) {
  return `<div class="timer" role="dialog" aria-modal="true" aria-label="Таймер хита">
    <div class="timer-top">
      <span class="eyebrow">${esc(timer.section?.title || 'Из меню')}</span>
      <button class="icon-btn" data-timer="close" aria-label="Закрыть таймер">${icons.close}</button>
    </div>
    <div class="timer-core">
      <div class="ring">
        <svg viewBox="0 0 300 300" aria-hidden="true">
          <circle class="ring-bg" cx="150" cy="150" r="140"></circle>
          <circle class="ring-fg" id="t-ring" cx="150" cy="150" r="140" stroke-dasharray="${RING.toFixed(2)}" stroke-dashoffset="0"></circle>
        </svg>
        <div class="ring-inner">
          <span class="count" id="t-count">${fmtTime(timer.remain)}</span>
          <span class="ring-label">Осталось</span>
        </div>
      </div>
      <h2 class="timer-title">${esc(timer.item.label)}</h2>
    </div>
    <div class="timer-actions">
      <button class="btn" data-timer="toggle" id="t-toggle">Пауза</button>
      <button class="btn" data-timer="plus">+1 мин</button>
      <button class="btn primary" data-timer="finish">Готово</button>
    </div>
  </div>`;
}

function updateTimerUI() {
  if (!activeTimer) return;
  const count = $('#t-count');
  if (!count) return;
  count.textContent = fmtTime(activeTimer.remain);
  const ring = $('#t-ring');
  if (ring) ring.style.strokeDashoffset = String(RING * (1 - activeTimer.remain / activeTimer.total));
}

function tickTimer() {
  if (!activeTimer || activeTimer.paused) return;
  activeTimer.remain = Math.max(0, Math.ceil((activeTimer.endAt - Date.now()) / 1000));
  updateTimerUI();
  if (activeTimer.remain <= 0) completeTimer();
}

function completeTimer() {
  const timer = activeTimer;
  if (!timer) return;
  clearInterval(timer.interval);
  releaseWakeLock();
  const minutes = Math.max(1, Math.round(timer.total / 60));
  finishHit(timer.menu, timer.item, minutes);
  activeTimer = null;
  showTimerDone(timer.item.label, minutes);
}

function showTimerDone(label, minutes) {
  overlay.innerHTML = `<div class="timer is-done" role="dialog" aria-modal="true" aria-label="Хит закрыт">
    <div class="timer-top">
      <span class="eyebrow">Хит завершён</span>
      <button class="icon-btn" data-timer="close" aria-label="Закрыть таймер">${icons.close}</button>
    </div>
    <div class="timer-core" style="gap:14px">
      <div class="done-mark" aria-hidden="true"></div>
      <div class="done-title">Хорошо.</div>
      <p class="done-sub">${esc(label)} · ${minutes} ${ruPlural(minutes, 'минута', 'минуты', 'минут')} без скроллинга</p>
    </div>
    <div class="timer-actions">
      <button class="btn primary" data-timer="close">К меню</button>
    </div>
  </div>`;
  vibrate([18, 60, 24]);
}

function clearTimer() {
  if (activeTimer?.interval) clearInterval(activeTimer.interval);
  activeTimer = null;
  releaseWakeLock();
}

function timerAction(action) {
  if (action === 'close') {
    clearTimer();
    overlay.innerHTML = '';
    render({ keepScroll: true });
    return;
  }
  if (!activeTimer) return;
  if (action === 'toggle') {
    activeTimer.paused = !activeTimer.paused;
    if (activeTimer.paused) {
      activeTimer.remain = Math.max(0, Math.ceil((activeTimer.endAt - Date.now()) / 1000));
    } else {
      activeTimer.endAt = Date.now() + activeTimer.remain * 1000;
    }
    const btn = $('#t-toggle');
    if (btn) btn.textContent = activeTimer.paused ? 'Продолжить' : 'Пауза';
    updateTimerUI();
    vibrate(6);
    return;
  }
  if (action === 'plus') {
    activeTimer.total += 60;
    if (activeTimer.paused) activeTimer.remain += 60;
    else activeTimer.endAt += 60000;
    updateTimerUI();
    vibrate(6);
    return;
  }
  if (action === 'finish') {
    const timer = activeTimer;
    clearInterval(timer.interval);
    const minutes = Math.max(1, Math.round((timer.total - timer.remain) / 60));
    finishHit(timer.menu, timer.item, minutes);
    activeTimer = null;
    releaseWakeLock();
    showTimerDone(timer.item.label, minutes);
  }
}

/* ---------------- mutations ---------------- */

function setDone(menu, item, done) {
  item.done = done;
  item.doneAt = done ? Date.now() : null;
  touchMenu(menu);
  save();
  if (done) vibrate(10);
}

function finishHit(menu, item, minutes) {
  setDone(menu, item, true);
  state.hits.unshift({
    id: uid(),
    menuId: menu.id,
    itemId: item.id,
    label: item.label,
    minutes,
    at: Date.now(),
  });
  state.hits = state.hits.slice(0, 500);
  saveNow();
  flashSaved();
}

function surprise(menu) {
  if (!menu) return;
  const pool = allItems(menu).filter((item) => !item.done);
  const candidates = pool.length ? pool : allItems(menu);
  if (!candidates.length) {
    toast('Сначала добавьте что-нибудь в меню');
    return;
  }
  const item = candidates[Math.floor(Math.random() * candidates.length)];
  const section = menu.sections.find((s) => s.items.includes(item));
  vibrate(10);
  openItemSheet(menu, section, item);
}

function moveSection(menu, section, delta) {
  const index = menu.sections.indexOf(section);
  const next = index + delta;
  if (next < 0 || next >= menu.sections.length) return;
  menu.sections.splice(index, 1);
  menu.sections.splice(next, 0, section);
  touchMenu(menu);
  save();
  render({ keepScroll: true });
}

function deleteSection(menu, section) {
  const snapshot = JSON.stringify(state);
  menu.sections = menu.sections.filter((s) => s.id !== section.id);
  touchMenu(menu);
  save();
  render({ keepScroll: true });
  toast('Раздел удалён', 'Отменить', () => {
    state = normalize(JSON.parse(snapshot));
    saveNow();
    render({ keepScroll: true });
  });
}

function deleteMenuFlow(menu) {
  confirmSheet(`Удалить «${menu.title}»?`, 'Меню и все его идеи исчезнут с этого устройства.', 'Удалить меню', () => {
    const snapshot = JSON.stringify(state);
    state.menus = state.menus.filter((m) => m.id !== menu.id);
    if (state.settings.widgetMenuId === menu.id) state.settings.widgetMenuId = state.menus[0]?.id || null;
    save();
    go('#/');
    toast('Меню удалено', 'Отменить', () => {
      state = normalize(JSON.parse(snapshot));
      saveNow();
      render();
    });
  });
}

/* ---------------- data ---------------- */

const slug = (text) =>
  String(text).toLowerCase().replace(/[^a-z0-9а-яё]+/g, '-').replace(/^-+|-+$/g, '') || 'меню';

function downloadJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function exportAll() {
  downloadJSON({ app: 'menu', version: 1, exportedAt: new Date().toISOString(), state }, `menu-backup-${new Date().toISOString().slice(0, 10)}.json`);
  toast('Резервная копия скачана');
}

function handleImport(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      const incoming = parsed.state || parsed;
      if (!incoming || !Array.isArray(incoming.menus)) throw new Error('invalid');
      state = normalize(incoming);
      saveNow();
      render();
      toast('Резервная копия восстановлена');
    } catch {
      toast('Файл не похож на резервную копию');
    }
  };
  reader.readAsText(file);
}

function restoreSamples() {
  const seed = seedState();
  let added = 0;
  seed.menus.forEach((menu) => {
    if (!state.menus.some((m) => m.id === menu.id)) {
      state.menus.push(menu);
      added += 1;
    }
  });
  saveNow();
  render({ keepScroll: true });
  toast(added ? `Примеры возвращены: ${added}` : 'Примеры уже на месте');
}

/* ---------------- install / pwa ---------------- */

const isStandalone = () =>
  window.Capacitor?.isNativePlatform?.() === true ||
  window.matchMedia('(display-mode: standalone)').matches ||
  window.navigator.standalone === true;

let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredPrompt = event;
});

async function installApp() {
  if (isStandalone()) {
    toast('Меню уже установлено');
    return;
  }
  if (deferredPrompt) {
    deferredPrompt.prompt();
    try {
      await deferredPrompt.userChoice;
    } catch {}
    deferredPrompt = null;
    return;
  }
  openInstallSheet();
}

function registerServiceWorker() {
  // The packaged app serves assets straight from the APK — a cache only risks staleness.
  if (window.Capacitor?.isNativePlatform?.()) return;
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

/* ---------------- events ---------------- */

function handleAction(el) {
  const action = el.dataset.act;
  const menu = el.dataset.menu ? findMenu(el.dataset.menu) : null;
  const section = menu && el.dataset.sec ? menu.sections.find((s) => s.id === el.dataset.sec) : null;
  const item = section && el.dataset.item ? section.items.find((it) => it.id === el.dataset.item) : null;

  switch (action) {
    case 'install':
      installApp();
      break;
    case 'new-menu':
      openNewMenuSheet();
      break;
    case 'open-item':
      openItemSheet(menu, section, item);
      break;
    case 'add-idea':
      openAddIdeaSheet(menu, section);
      break;
    case 'new-idea-first': {
      const current = findMenu(parseRoute().menuId);
      if (current) openAddIdeaSheet(current, current.sections[0]);
      break;
    }
    case 'menu-more':
      openMenuSheet(menu);
      break;
    case 'surprise':
      surprise(menu);
      break;
    case 'widget-for':
      if (menu) {
        state.settings.widgetMenuId = menu.id;
        save();
        go('#/widget');
      }
      break;
    case 'set-theme':
      state.settings.theme = el.dataset.theme;
      saveNow();
      applyTheme();
      render({ keepScroll: true });
      break;
    case 'set-default':
      state.settings.defaultMinutes = Number(el.dataset.min);
      saveNow();
      render({ keepScroll: true });
      break;
    case 'widget-size':
      state.settings.widgetSize = el.dataset.size;
      saveNow();
      render({ keepScroll: true });
      break;
    case 'sec-up':
      moveSection(menu, section, -1);
      break;
    case 'sec-down':
      moveSection(menu, section, 1);
      break;
    case 'sec-delete':
      deleteSection(menu, section);
      break;
    case 'item-sheet':
      openItemEditor(menu, section, item);
      break;
    case 'delete-menu':
      deleteMenuFlow(menu);
      break;
    case 'how-it-works':
      openHowItWorks();
      break;
    case 'export':
      exportAll();
      break;
    case 'restore-samples':
      restoreSamples();
      break;
    case 'wipe':
      confirmSheet('Удалить всё?', 'Все меню, идеи и хиты на этом устройстве будут стёрты. Отменить это нельзя.', 'Удалить всё', () => {
        const fresh = seedState();
        fresh.menus = [];
        fresh.hits = [];
        state = fresh;
        saveNow();
        go('#/');
        render();
        toast('Всё удалено');
      });
      break;
    default:
      break;
  }
}

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-act]');
  if (!el || el.matches('input, select, label')) return;
  handleAction(el);
});

function flashSaved() {
  const el = $('#save-state');
  if (!el) return;
  const label = el.querySelector('span:last-child');
  el.classList.add('saved');
  if (label) label.textContent = 'Сохранено';
  clearTimeout(flashSaved.timeout);
  flashSaved.timeout = setTimeout(() => {
    el.classList.remove('saved');
    if (label) label.textContent = 'Сохраняется само';
  }, 1400);
}

app.addEventListener('input', (event) => {
  const target = event.target;
  const action = target.dataset.act;
  const menu = target.dataset.menu ? findMenu(target.dataset.menu) : null;
  const section = menu && target.dataset.sec ? menu.sections.find((s) => s.id === target.dataset.sec) : null;
  const item = section && target.dataset.item ? section.items.find((it) => it.id === target.dataset.item) : null;

  if (action === 'edit-menu-title' && menu) {
    menu.title = target.value;
    touchMenu(menu);
    save();
    flashSaved();
  } else if (action === 'edit-sec-title' && section) {
    section.title = target.value;
    touchMenu(menu);
    save();
    flashSaved();
  } else if (action === 'edit-item-label' && item) {
    item.label = target.value;
    touchMenu(menu);
    save();
    flashSaved();
  }
});

app.addEventListener('change', (event) => {
  const target = event.target;
  if (target.dataset.act === 'widget-menu') {
    state.settings.widgetMenuId = target.value;
    state.settings.widgetSectionId = null;
    saveNow();
    render({ keepScroll: true });
  } else if (target.dataset.act === 'widget-section') {
    state.settings.widgetSectionId = target.value;
    saveNow();
    render({ keepScroll: true });
  } else if (target.dataset.act === 'import-file' && target.files?.[0]) {
    handleImport(target.files[0]);
    target.value = '';
  }
});

app.addEventListener('submit', (event) => {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();
  const formType = form.dataset.form;
  const menu = findMenu(form.dataset.menu);
  if (!menu) return;

  if (formType === 'add-item') {
    const section = menu.sections.find((s) => s.id === form.dataset.sec);
    const input = form.querySelector('input[name="label"]');
    const label = input.value.trim();
    if (!section || !label) return;
    section.items.push({ id: uid(), label, note: '', done: false, doneAt: null });
    touchMenu(menu);
    save();
    const scrollY = window.scrollY;
    render({ keepScroll: true, scrollY });
    const again = $$('form[data-form="add-item"]').find((f) => f.dataset.sec === section.id);
    again?.querySelector('input')?.focus();
  } else if (formType === 'add-section') {
    const input = form.querySelector('input[name="title"]');
    const title = input.value.trim() || 'Без названия';
    const section = { id: uid(), title, items: [] };
    menu.sections.push(section);
    touchMenu(menu);
    save();
    const scrollY = window.scrollY;
    render({ keepScroll: true, scrollY });
    const fresh = $$('.sec-input').find((el) => el.dataset.sec === section.id);
    fresh?.focus();
  }
});

overlay.addEventListener('click', (event) => {
  const timerBtn = event.target.closest('[data-timer]');
  if (timerBtn) {
    timerAction(timerBtn.dataset.timer);
    return;
  }
  if (event.target.closest('[data-close]')) closeSheet();
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (activeTimer) {
    timerAction('close');
  } else if (overlay.innerHTML) {
    closeSheet();
  }
});

/* ---------------- boot ---------------- */

window.addEventListener('hashchange', () => {
  closeSheet(true);
  render();
});

render();
registerServiceWorker();
