/* FORME — общая логика сайта */

/* ---------- Тема: переключатель светлой и тёмной ---------- */
/* Сама тема выставляется и сохраняется в js/theme.js (подключён в <head>). Здесь — только кнопка. */
(function initTheme() {
  const toggle = document.querySelector('[data-theme-toggle]');
  const root = document.documentElement;
  const SUN_SVG =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>';
  const MOON_SVG =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

  let dark = root.getAttribute('data-theme')
    ? root.getAttribute('data-theme') === 'dark'
    : window.matchMedia('(prefers-color-scheme: dark)').matches;

  function renderToggle() {
    if (!toggle) return;
    toggle.setAttribute('aria-label', dark ? 'Переключить на светлую тему' : 'Переключить на тёмную тему');
    toggle.innerHTML = dark ? SUN_SVG : MOON_SVG;
  }

  function apply() {
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    renderToggle();
  }

  apply();

  /* Если тема изменилась снаружи (системная тема, другая вкладка), обновляем значок кнопки */
  new MutationObserver(() => {
    const nowDark = root.getAttribute('data-theme') === 'dark';
    if (nowDark !== dark) {
      dark = nowDark;
      renderToggle();
    }
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  if (toggle) {
    toggle.addEventListener('click', () => {
      dark = !dark;
      apply();
      if (window.FormeTheme) window.FormeTheme.set(dark ? 'dark' : 'light');
    });
  }
})();

/* ---------- Шапка: мобильное меню ---------- */
(function initNav() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.site-nav');
  if (!toggle || !nav) return;

  /* Связываем кнопку и меню для скринридеров на всех страницах */
  if (!nav.id) nav.id = 'site-nav';
  toggle.setAttribute('type', 'button');
  toggle.setAttribute('aria-controls', nav.id);

  function setOpen(open) {
    nav.classList.toggle('site-nav--open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.textContent = open ? 'Закрыть' : 'Меню';
  }

  toggle.addEventListener('click', () => {
    setOpen(!nav.classList.contains('site-nav--open'));
  });

  /* Переход по ссылке закрывает меню (важно для якорных ссылок на той же странице) */
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false);
  });

  /* Escape закрывает меню и возвращает фокус на кнопку */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('site-nav--open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  /* При расширении окна до десктопа сбрасываем состояние мобильного меню */
  window.matchMedia('(min-width: 701px)').addEventListener('change', (e) => {
    if (e.matches) setOpen(false);
  });
})();

/* ---------- Утилиты ---------- */
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function initials(name) {
  const cleaned = String(name).replace(/[«][^»]*[»]/g, ' ');
  return cleaned
    .split(/\s+/)
    .filter((w) => /^\p{L}/u.test(w))
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('');
}

/* ---------- Карточка образа ---------- */
/* Для карточек — лёгкое превью из images/thumbs/, в окне — полное фото. */
function thumbSrc(image) {
  return String(image || '').replace(/^images\//, 'images/thumbs/');
}

function workCardHtml(work) {
  const designer = getDesigner(work.designerId);
  const era = getEra(work.era);
  const collection = getCollection(work.collectionId);
  return `
    <button class="work-card" data-work="${esc(work.id)}" data-shape="${esc(era ? era.shape : 'square')}" type="button">
      <span class="work-card__media">
        <img src="${esc(thumbSrc(work.image))}" alt="${esc(work.title)} — ${esc(designer ? designer.name : '')}" loading="lazy" decoding="async">
      </span>
      <span class="work-card__tag"><span class="shape-icon" aria-hidden="true"></span>${esc(era ? era.title : 'Коллекция')}</span>
      <span class="work-card__body">
        <span class="work-card__title">${esc(work.title)}</span>
        <span class="work-card__meta">
          <span>${esc(designer ? designer.name : '')}</span>
          <span>·</span>
          <span>${esc(String(work.year || '—'))}</span>
        </span>
        <span class="work-card__collection">${collection ? esc(collectionTitle(collection)) : 'Коллекция не установлена'}</span>
      </span>
    </button>`;
}

function renderWorksGrid(container, works) {
  if (!container) return;
  container.innerHTML = works.map(workCardHtml).join('');
}

/* ---------- Права на фотографию ---------- */
function licenseInfo(work) {
  return LICENSES[work.license] || { url: '', terms: 'Условия использования уточняйте на странице источника изображения.' };
}

function photoRightsHtml(work) {
  const lic = licenseInfo(work);
  return `
      <div><dt>Фотограф</dt><dd>${esc(work.photographer || 'не указан')}</dd></div>
      <div><dt>Источник изображения</dt><dd><a href="${esc(work.sourceUrl)}" target="_blank" rel="noopener">${esc(work.source)}</a></dd></div>
      <div><dt>Условия использования</dt><dd>${lic.url ? `<a href="${esc(lic.url)}" target="_blank" rel="noopener">${esc(work.license)}</a>` : esc(work.license)}. ${esc(lic.terms)}</dd></div>`;
}

/* ---------- Модальное окно образа ---------- */
let modalRoot = null;
let modalOpener = null;

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

function ensureModal() {
  if (modalRoot) return modalRoot;
  modalRoot = document.createElement('div');
  modalRoot.className = 'modal';
  modalRoot.innerHTML = `
    <div class="modal__backdrop" data-close></div>
    <div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button class="modal__close" data-close type="button" aria-label="Закрыть">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
      <div class="modal__media"></div>
      <div class="modal__body"></div>
    </div>`;
  document.body.appendChild(modalRoot);
  modalRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (!modalRoot.classList.contains('modal--open')) return;
    if (e.key === 'Escape') {
      closeModal();
      return;
    }
    /* Держим фокус внутри окна, пока оно открыто */
    if (e.key === 'Tab') {
      const items = Array.from(modalRoot.querySelector('.modal__dialog').querySelectorAll(FOCUSABLE));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  return modalRoot;
}

function openWorkModal(work, opener) {
  const root = ensureModal();
  modalOpener = opener || document.activeElement;
  const designer = getDesigner(work.designerId);
  const era = getEra(work.era);
  const collection = getCollection(work.collectionId);
  const media = root.querySelector('.modal__media');
  const body = root.querySelector('.modal__body');
  if (work.image) {
    media.innerHTML = `<img src="${esc(work.image)}" alt="${esc(work.title)}">`;
    media.style.display = '';
  } else {
    media.style.display = 'none';
  }
  body.innerHTML = `
    <span class="kicker">${esc(era ? era.title : 'Коллекция')}</span>
    <h2 id="modal-title">${esc(work.title)}</h2>
    <div class="modal__meta">
      <a href="designer.html#${esc(work.designerId)}">${esc(designer ? designer.name : '')}</a>
      <span>${esc(String(work.year || '—'))}</span>
    </div>
    ${work.description ? `<p class="modal__desc">${esc(work.description)}</p>` : ''}
    <dl class="modal__facts">
      <div><dt>Коллекция</dt><dd>${collection
        ? `<a href="collection.html#${esc(collection.id)}">${esc(collectionTitle(collection))}</a> · ${esc(collectionSeason(collection))}`
        : 'Не установлена: источники не связывают работу с конкретной коллекцией'}</dd></div>
      ${work.look ? `<div><dt>Номер выхода</dt><dd>${esc(String(work.look.number))} · <a href="${esc(work.look.source[1])}" target="_blank" rel="noopener">${esc(work.look.source[0])}</a></dd></div>` : ''}
      ${work.card ? `<div><dt>Источник описания</dt><dd><a href="${esc(work.card.url)}" target="_blank" rel="noopener">${esc(work.card.label)}</a></dd></div>` : ''}
      ${photoRightsHtml(work)}
    </dl>`;
  root.classList.add('modal--open');
  document.body.style.overflow = 'hidden';
  root.querySelector('.modal__close').focus();
}

function closeModal() {
  if (!modalRoot) return;
  if (!modalRoot.classList.contains('modal--open')) return;
  modalRoot.classList.remove('modal--open');
  document.body.style.overflow = '';
  /* Возвращаем фокус на карточку, с которой открыли окно */
  if (modalOpener && document.contains(modalOpener)) modalOpener.focus();
  modalOpener = null;
}

function bindWorkCards(container) {
  container.addEventListener('click', (e) => {
    const card = e.target.closest('[data-work]');
    if (!card) return;
    const work = getWorks().find((w) => w.id === card.dataset.work);
    if (work) openWorkModal(work, card);
  });
}

/* ---------- Страница «Витрина» ---------- */
function initGalleryPage() {
  const grid = document.getElementById('works-grid');
  const search = document.getElementById('work-search');
  const chips = document.querySelectorAll('.chip[data-filter]');
  const regionChips = document.querySelectorAll('.chip[data-region]');
  if (!grid) return;

  let filter = 'all';
  let region = 'all';
  let query = '';

  function apply() {
    const q = query.trim().toLowerCase();
    const works = getWorks().filter((w) => {
      const designer = getDesigner(w.designerId);
      const okFilter = filter === 'all' || w.era === filter;
      const okRegion = region === 'all' || (designer && designer.region === region);
      const collection = getCollection(w.collectionId);
      const hay = `${w.title} ${w.description || ''} ${designer ? designer.name : ''} ${collection ? collectionTitle(collection) : ''}`.toLowerCase();
      const okQuery = !q || hay.includes(q);
      return okFilter && okRegion && okQuery;
    });
    renderWorksGrid(grid, works);
    const note = document.getElementById('empty-note');
    if (note) note.hidden = works.length > 0;
  }

  function press(group, chip) {
    group.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
  }

  function selectChip(chip) {
    press(chips, chip);
    filter = chip.dataset.filter;
    apply();
  }

  function selectRegion(chip) {
    press(regionChips, chip);
    region = chip.dataset.region;
    apply();
  }

  chips.forEach((chip) => chip.addEventListener('click', () => selectChip(chip)));
  regionChips.forEach((chip) => chip.addEventListener('click', () => selectRegion(chip)));

  /* Ссылки вида gallery.html#concept или gallery.html#japan сразу включают нужный фильтр */
  function applyHash() {
    const id = (location.hash || '').replace(/^#\/?/, '');
    if (!id) return;
    const chip = Array.from(chips).find((c) => c.dataset.filter === id);
    const rchip = Array.from(regionChips).find((c) => c.dataset.region === id);
    /* по ссылке включаем один фильтр, второй сбрасываем, чтобы витрина не оказалась пустой */
    const allEra = Array.from(chips).find((c) => c.dataset.filter === 'all');
    const allRegion = Array.from(regionChips).find((c) => c.dataset.region === 'all');
    if (chip) {
      if (allRegion) press(regionChips, allRegion);
      region = 'all';
      selectChip(chip);
    } else if (rchip) {
      if (allEra) press(chips, allEra);
      filter = 'all';
      selectRegion(rchip);
    }
  }
  window.addEventListener('hashchange', applyHash);

  if (search) {
    search.addEventListener('input', () => {
      query = search.value;
      apply();
    });
  }

  bindWorkCards(grid);
  apply();
  applyHash();
}

/* ---------- Список дизайнеров (по регионам) ---------- */
function designerCardHtml(d) {
  return `
    <a class="author-card" href="designer.html#${esc(d.id)}" data-shape="${esc(getDesignerShape(d.id))}">
      <span class="avatar" style="background:${esc(d.color || '#bc4b1f')}">${esc(initials(d.name))}</span>
      <span class="author-card__name">${esc(d.name)}</span>
      <span class="author-card__role">${esc(d.role)}</span>
      <span class="author-card__meta">${esc(d.years)} · ${esc(d.country)}</span>
    </a>`;
}

function renderDesignersGrid(container) {
  if (!container) return;
  container.innerHTML = REGIONS.map((r) => {
    const list = DESIGNERS.filter((d) => d.region === r.id);
    if (!list.length) return '';
    return `
    <section class="region-group" id="${esc(r.id)}" aria-labelledby="region-${esc(r.id)}">
      <h2 class="region-group__title" id="region-${esc(r.id)}">${esc(r.title)} <span>${list.length}</span></h2>
      <div class="authors-grid">${list.map(designerCardHtml).join('')}</div>
    </section>`;
  }).join('');
}

/* ---------- Карточка коллекции ---------- */
function collectionCardHtml(c) {
  const works = getCollectionWorks(c.id);
  const cover = works[0];
  const era = cover ? getEra(cover.era) : null;
  return `
    <a class="collection-card" href="collection.html#${esc(c.id)}" data-shape="${esc(era ? era.shape : 'square')}">
      <span class="work-card__media collection-card__media">
        ${cover ? `<img src="${esc(thumbSrc(cover.image))}" alt="" loading="lazy" decoding="async">` : ''}
      </span>
      <span class="collection-card__body">
        <span class="collection-card__season">${esc(collectionSeason(c))}${c.line ? ` · ${esc(c.line)}` : ''}</span>
        <span class="collection-card__title">${esc(collectionTitle(c))}</span>
        <span class="collection-card__count">${c.galleryComplete ? 'Все образы' : 'Избранные образы'}: ${works.length}</span>
      </span>
    </a>`;
}

/* ---------- Страница дизайнера ---------- */
function initDesignerPage() {
  const hero = document.getElementById('designer-hero');
  if (!hero) return;
  const collectionsBox = document.getElementById('designer-collections');
  const standaloneBox = document.getElementById('designer-standalone');
  const sections = document.querySelectorAll('[data-designer-section]');

  const id = (location.hash || '').replace(/^#\/?/, '');
  const designer = getDesigner(id);
  if (!designer) {
    hero.innerHTML = '<h1>Дизайнер не найден</h1><p>Возможно, ссылка устарела. <a href="designers.html">Все дизайнеры</a></p>';
    sections.forEach((el) => { el.hidden = true; });
    return;
  }

  const works = getWorks(id);
  const collections = getCollections(id);
  const standalone = getStandaloneWorks(id);
  document.title = `${designer.name} — FORME`;

  hero.innerHTML = `
    <span class="avatar" data-shape="${esc(getDesignerShape(designer.id))}" style="background:${esc(designer.color)}">${esc(initials(designer.name))}</span>
    <div>
      <span class="kicker">Биография</span>
      <h1>${esc(designer.name)}</h1>
      <div class="author-hero__meta">
        <span><strong>${esc(designer.role)}</strong></span>
        <span>${esc(designer.years)}</span>
        <span>${esc(designer.country)}</span>
        <span>Коллекций: ${collections.length}</span>
        <span>Образов в витрине: ${works.length}</span>
      </div>
      <p>${esc(designer.bio)}</p>
      <br>
      <blockquote>Наследие: ${esc(designer.legacy)}</blockquote>
    </div>`;

  if (collectionsBox) {
    collectionsBox.innerHTML = collections.length
      ? collections.map(collectionCardHtml).join('')
      : '<p class="empty-inline">Ни одна работа этого дизайнера в FORME пока не связана источниками с конкретной коллекцией 2000–2009 годов.</p>';
  }
  if (standaloneBox) {
    if (standalone.length) {
      renderWorksGrid(standaloneBox, standalone);
      bindWorkCards(standaloneBox);
    } else {
      standaloneBox.innerHTML = '<p class="empty-inline">Работ с неустановленной коллекцией нет: все образы этого дизайнера в витрине относятся к коллекциям выше.</p>';
    }
  }
}

/* ---------- Страница коллекции ---------- */
function initCollectionPage() {
  const hero = document.getElementById('collection-hero');
  if (!hero) return;
  const id = (location.hash || '').replace(/^#\/?/, '');
  const c = getCollection(id);
  const sections = document.querySelectorAll('[data-collection-section]');
  const back = document.getElementById('collection-back');
  if (!c) {
    hero.innerHTML = '<h1>Коллекция не найдена</h1><p>Возможно, ссылка устарела. <a href="designers.html">Все дизайнеры</a></p>';
    sections.forEach((el) => { el.hidden = true; });
    return;
  }
  const designer = getDesigner(c.designerId);
  const works = getCollectionWorks(c.id);
  const title = collectionTitle(c);
  document.title = `${title} — ${designer ? designer.name : ''} — FORME`;
  if (back && designer) {
    back.innerHTML = `<a href="designers.html">Дизайнеры</a> <span aria-hidden="true">→</span> <a href="designer.html#${esc(designer.id)}">${esc(designer.name)}</a> <span aria-hidden="true">→</span> <span>${esc(title)}</span>`;
  }

  const link = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;

  hero.innerHTML = `
    <span class="kicker">Коллекция</span>
    <h1>${esc(title)}</h1>
    <dl class="collection-facts">
      <div><dt>Дизайнер</dt><dd>${designer ? `<a href="designer.html#${esc(designer.id)}">${esc(designer.name)}</a>` : '—'}</dd></div>
      ${c.house && c.name ? `<div><dt>Дом</dt><dd>${esc(c.house)}</dd></div>` : ''}
      <div><dt>Сезон</dt><dd>${esc(c.season || 'Не указан в источнике')}</dd></div>
      <div><dt>Год</dt><dd>${esc(String(c.year))}</dd></div>
      ${c.line ? `<div><dt>Линия</dt><dd>${esc(c.line)}</dd></div>` : ''}
    </dl>
    <h2 class="collection-subtitle">Идея коллекции</h2>
    <p class="collection-idea">${c.idea
      ? esc(c.idea)
      : esc(c.ideaNote || 'Источники, найденные для FORME, подтверждают сезон и принадлежность образов к коллекции, но не описывают её замысел. Описание идеи появится, когда найдётся надёжный источник.')}</p>`;

  const head = document.getElementById('collection-gallery-title');
  const note = document.getElementById('collection-gallery-note');
  if (head) head.textContent = c.galleryComplete ? 'Все образы коллекции' : 'Избранные образы';
  if (note) {
    note.textContent = c.galleryComplete
      ? 'Здесь показаны все выходы коллекции.'
      : `Образов из этой коллекции в FORME: ${works.length}. Это не полный состав показа, а только выходы, для которых нашлась фотография со свободной лицензией. Номер выхода указан лишь там, где его подтверждает источник.`;
  }
  const grid = document.getElementById('collection-works');
  if (grid) {
    renderWorksGrid(grid, works);
    bindWorkCards(grid);
  }

  const srcBox = document.getElementById('collection-sources');
  if (srcBox) {
    srcBox.innerHTML = `
      <div class="sources-group">
        <h3 class="sources-group__title">Принадлежность образов к коллекции</h3>
        <ul>${c.attribution.map(([label, url]) => `<li>${link(url, label)}</li>`).join('')}</ul>
      </div>
      <div class="sources-group">
        <h3 class="sources-group__title">Описание идеи</h3>
        ${c.ideaSources.length
          ? `<ul>${c.ideaSources.map(([label, url]) => `<li>${link(url, label)}</li>`).join('')}</ul>`
          : '<p class="sources-group__empty">Источник с описанием идеи пока не найден.</p>'}
      </div>`;
  }

  const rightsBox = document.getElementById('collection-rights');
  if (rightsBox) {
    rightsBox.innerHTML = works.map((w) => {
      const lic = licenseInfo(w);
      return `<li class="sources-item">
        <p class="sources-item__title">${esc(w.title)}${w.look ? ` · выход ${esc(String(w.look.number))}` : ''}</p>
        <p class="sources-item__line"><span>Фотограф:</span> ${esc(w.photographer || 'не указан')}</p>
        <p class="sources-item__line"><span>Источник изображения:</span> ${link(w.sourceUrl, w.source)}</p>
        <p class="sources-item__line"><span>Условия использования:</span> ${lic.url ? link(lic.url, w.license) : esc(w.license)}. ${esc(lic.terms)}</p>
      </li>`;
    }).join('');
  }
}

/* ---------- Главная: избранные образы ---------- */
const FEATURED_IDS = [
  'r-mcqueen-clamshell',
  'r-kawakubo-wedding',
  'r-yudashkin-marine',
  'r-galliano-dior-coat',
  'r-margiela-gloves',
  'r-zaitsev-2007',
];

function initHomePage() {
  const grid = document.getElementById('featured-works');
  if (!grid) return;
  const featured = FEATURED_IDS.map((id) => getWorks().find((w) => w.id === id)).filter(Boolean);
  renderWorksGrid(grid, featured);
  bindWorkCards(grid);
}

/* ---------- Счётчики на главной ---------- */
function initStats() {
  const works = getWorks();
  const el = document.getElementById('stat-works');
  if (el) el.textContent = String(works.length);
  const elD = document.getElementById('stat-designers');
  if (elD) elD.textContent = String(DESIGNERS.length);
  const elC = document.getElementById('stat-collections');
  if (elC) elC.textContent = String(COLLECTIONS.length);
  const elE = document.getElementById('stat-eras');
  if (elE) elE.textContent = String(ERAS.length);
  const elY = document.getElementById('stat-years');
  if (elY) {
    const years = works.map((w) => Number(w.year)).filter(Number.isFinite);
    elY.textContent = years.length ? String(Math.max(...years) - Math.min(...years) + 1) : '0';
  }
}

/* ---------- Счётчики образов по направлениям ---------- */
function initEraCounts() {
  const works = getWorks();
  document.querySelectorAll('[data-count-for]').forEach((el) => {
    const era = el.dataset.countFor;
    const n = era === 'all' ? works.length : works.filter((w) => w.era === era).length;
    el.textContent = `${n} ${plural(n)}`;
  });
}

function plural(n) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'образ';
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return 'образа';
  return 'образов';
}

/* ---------- Страница «Источники» ---------- */
function initSourcesPage() {
  const worksList = document.getElementById('sources-works');
  const designersBox = document.getElementById('sources-designers');
  if (!worksList || !designersBox) return;
  const link = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
  const works = WORKS.slice().sort((a, b) => (a.year - b.year) || a.title.localeCompare(b.title));
  worksList.innerHTML = works.map((w) => {
    const d = getDesigner(w.designerId);
    const c = getCollection(w.collectionId);
    const lic = licenseInfo(w);
    return `<li class="sources-item">
      <p class="sources-item__title">${esc(d ? d.name : '')} — ${esc(w.title)}</p>
      <p class="sources-item__line"><span>Коллекция:</span> ${c ? `<a href="collection.html#${esc(c.id)}">${esc(collectionTitle(c))}</a>` : 'не установлена'}${w.look ? ` · выход ${esc(String(w.look.number))} (${link(w.look.source[1], w.look.source[0])})` : ''}</p>
      <p class="sources-item__line"><span>Описание:</span> ${w.card ? link(w.card.url, w.card.label) : '—'}</p>
      <p class="sources-item__line"><span>Фото:</span> ${esc(w.photographer || 'фотограф не указан')} · ${link(w.sourceUrl, w.source)}</p>
      <p class="sources-item__line"><span>Условия:</span> ${lic.url ? link(lic.url, w.license) : esc(w.license)}. ${esc(lic.terms)}</p>
    </li>`;
  }).join('');
  const collBox = document.getElementById('sources-collections');
  if (collBox) {
    collBox.innerHTML = getCollections().map((c) => {
      const d = getDesigner(c.designerId);
      return `<div class="sources-group">
        <h3 class="sources-group__title"><a href="collection.html#${esc(c.id)}">${esc(collectionTitle(c))}</a></h3>
        <p class="sources-group__meta">${esc(d ? d.name : '')} · ${esc(collectionSeason(c))}</p>
        <p class="sources-group__label">Принадлежность образов</p>
        <ul>${c.attribution.map(([label, url]) => `<li>${link(url, label)}</li>`).join('')}</ul>
        <p class="sources-group__label">Идея коллекции</p>
        ${c.ideaSources.length ? `<ul>${c.ideaSources.map(([label, url]) => `<li>${link(url, label)}</li>`).join('')}</ul>` : '<p class="sources-group__empty">Источник с описанием идеи не найден.</p>'}
      </div>`;
    }).join('');
  }
  designersBox.innerHTML = FACT_SOURCES.map((g) => {
    const d = getDesigner(g.designerId);
    return `<div class="sources-group">
      <h3 class="sources-group__title"><a href="designer.html#${esc(g.designerId)}">${esc(d ? d.name : g.designerId)}</a></h3>
      <ul>${g.items.map(([label, url]) => `<li>${link(url, label)}</li>`).join('')}</ul>
    </div>`;
  }).join('');
}

/* На страницах дизайнера и коллекции смена #адреса означает другой объект — перерисовываем страницу */
window.addEventListener('hashchange', () => {
  if (document.getElementById('designer-hero') || document.getElementById('collection-hero')) location.reload();
});

/* ---------- Запуск ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initHomePage();
  initGalleryPage();
  initDesignerPage();
  initCollectionPage();
  renderDesignersGrid(document.getElementById('designers-grid'));
  initStats();
  initEraCounts();
  initSourcesPage();
});
