/* FORME — аватары дизайнеров: монограмма или портрет.
   Подключается после js/data.js, js/portraits.js и js/main.js.
   Формы аватаров (квадрат, арка, овал, грань) задаёт style.css; здесь — только содержимое. */
(function () {
  function portraitOf(id) {
    if (typeof PORTRAITS === 'undefined') return null;
    const p = PORTRAITS[id];
    return p && p.src && p.author && p.license && p.sourceUrl ? p : null;
  }

  /* Первая буква имени и первая буква последнего слова: Jean Paul Gaultier → JG */
  function monogram(name) {
    const words = String(name)
      .replace(/[«][^»]*[»]/g, ' ')
      .split(/\s+/)
      .filter((w) => /^\p{L}/u.test(w));
    if (!words.length) return '';
    const letters = words.length > 1 ? words[0][0] + words[words.length - 1][0] : words[0][0];
    return letters.toUpperCase();
  }

  function showMonogram(el, d) {
    el.classList.remove('avatar--photo');
    el.textContent = monogram(d.name);
  }

  function enhance(el, d) {
    if (!el || !d) return;
    const p = portraitOf(d.id);
    if (!p) {
      showMonogram(el, d);
      return;
    }
    const img = document.createElement('img');
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    /* Если файл не нашёлся, возвращаем монограмму */
    img.addEventListener('error', () => showMonogram(el, d));
    img.src = p.src;
    el.textContent = '';
    el.classList.add('avatar--photo');
    el.appendChild(img);
  }

  function creditHtml(p) {
    const link = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
    const lic = p.licenseUrl ? link(p.licenseUrl, p.license) : esc(p.license);
    return `${esc(p.author)} · ${link(p.sourceUrl, 'источник')} · ${lic}`;
  }

  function addCredit(hero, d) {
    const p = portraitOf(d.id);
    const box = hero.lastElementChild;
    if (!p || !box) return;
    const note = document.createElement('p');
    note.className = 'avatar-credit';
    note.innerHTML = `Портрет: ${creditHtml(p)}`;
    box.appendChild(note);
  }

  /* Страница «Источники»: отдельный раздел с авторами и лицензиями портретов */
  function renderPortraitSources() {
    const box = document.getElementById('sources-designers');
    if (!box) return;
    const items = DESIGNERS.filter((d) => portraitOf(d.id));
    const block = box.closest('.sources-block');
    if (!items.length || !block) return;
    const section = document.createElement('section');
    section.className = 'sources-block';
    section.setAttribute('aria-labelledby', 'src-portraits');
    section.innerHTML = `
      <h2 class="sources-block__title" id="src-portraits">Портреты дизайнеров</h2>
      <p class="sources-rights-note">Лицензия относится к фотографии, а не к изображённому человеку.</p>
      <ol class="sources-list">${items.map((d) => `<li class="sources-item"><p class="sources-item__title">${esc(d.name)}</p><p class="sources-item__line">${creditHtml(portraitOf(d.id))}</p></li>`).join('')}</ol>`;
    block.insertAdjacentElement('afterend', section);
  }

  function init() {
    document.querySelectorAll('.author-card[href^="designer.html#"]').forEach((card) => {
      const id = card.getAttribute('href').split('#')[1];
      enhance(card.querySelector('.avatar'), getDesigner(id));
    });

    const hero = document.getElementById('designer-hero');
    if (hero) {
      const d = getDesigner((location.hash || '').replace(/^#\/?/, ''));
      if (d) {
        enhance(hero.querySelector('.avatar'), d);
        addCredit(hero, d);
      }
    }

    renderPortraitSources();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
