/* FORME — портреты дизайнеров.
   Если для дизайнера есть запись, на его карточке и странице вместо монограммы показывается фотография.
   Ключ — id дизайнера из js/data.js. Файлы кладутся в images/portraits/.
   Запись добавляем только когда автор и лицензия проверены по странице файла на Wikimedia Commons.

   Формат записи (все поля обязательны):
   kawakubo: {
     src: 'images/portraits/rei-kawakubo.jpg',
     author: 'Имя автора',
     license: 'CC BY-SA 4.0',
     licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
     sourceUrl: 'https://commons.wikimedia.org/wiki/File:…',
   },
*/
const PORTRAITS = {};
