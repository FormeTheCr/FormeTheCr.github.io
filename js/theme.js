/* FORME — тема оформления.
   Подключается в <head> синхронно, чтобы тема ставилась до отрисовки страницы. */
(function () {
  'use strict';

  var KEY = 'forme_theme';
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function isTheme(v) {
    return v === 'dark' || v === 'light';
  }

  /* Доступ к хранилищу может быть закрыт (приватный режим, запрет cookies) */
  function read() {
    try {
      var v = window.localStorage.getItem(KEY);
      return isTheme(v) ? v : null;
    } catch (e) {
      return null;
    }
  }

  function write(v) {
    try {
      window.localStorage.setItem(KEY, v);
    } catch (e) {
      /* тема работает на текущей странице, но не сохранится */
    }
  }

  function system() {
    return media && media.matches ? 'dark' : 'light';
  }

  function apply(theme) {
    root.setAttribute('data-theme', theme);
  }

  function get() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function set(theme) {
    if (!isTheme(theme)) return;
    apply(theme);
    write(theme);
  }

  /* 1. Ставим тему сразу: сохранённая, иначе системная */
  apply(read() || system());

  /* 2. Пока пользователь сам не выбрал тему, следуем за системной */
  if (media) {
    var onSystemChange = function (e) {
      if (!read()) apply(e.matches ? 'dark' : 'light');
    };
    if (media.addEventListener) media.addEventListener('change', onSystemChange);
    else if (media.addListener) media.addListener(onSystemChange);
  }

  /* 3. Выбор в одной вкладке сразу применяется в остальных */
  window.addEventListener('storage', function (e) {
    if (e.key === KEY && isTheme(e.newValue)) apply(e.newValue);
  });

  window.FormeTheme = { get: get, set: set };
})();
