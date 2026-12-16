/* qgis2web custom JavaScript. Loaded after the generated map scripts. */
/* Привязка значков точек к картинкам из папки legend (значки из QGIS). */

(function () {
  var LAYER_PREFIX = "_16___v15_2_";   // имя слоя из экспорта
  var MAX_NUM = 45;                    // диапазон поиска номера картинки

  var TYPES = [
    "ветровой нагон",
    "вулкан",
    "выветривание, абразия",
    "гололедно-изморозевое отложение",
    "землетрясение",
    "Интенсивный дрейф льда",
    "карст",
    "кислотный дождь",
    "крупный град",
    "лавины",
    "навалы льда",
    "наводнение",
    "наледи",
    "низкая межень",
    "опасное появление льда",
    "Опасность отрыва льда",
    "осадка грунта",
    "очень сильный дождь",
    "очень сильный снег",
    "Переувлажнение почвы",
    "продолжительные сильные дожди",
    "раннее ледообразование",
    "сели",
    "сильный ветер",
    "сильный ливень",
    "сильный туман",
    "сжатие льда",
    "смог",
    "ураганы",
    "бури",
    "смерчи",
    "цунами",
    "природные пожары"
  ];

  // нормализация имени типа так же, как qgis2web делал это для файлов
  function norm(s) { return s.replace(/[\s,.\-—]+/g, ""); }

  var ICON_URLS = {};

  // ищем файл вида legend/_16___v15_2_<тип><номер>.png, первый найденный номер
  function findIcon(type) {
    var base = "legend/" + LAYER_PREFIX + encodeURIComponent(norm(type));
    var remaining = MAX_NUM + 1;
    var best = null;

    function done() {
      if (--remaining === 0) {
        if (best !== null) {
          ICON_URLS[type] = base + best + ".png";
        }
        checkReady();
      }
    }

    for (var n = 0; n <= MAX_NUM; n++) {
      (function (n) {
        var img = new Image();
        img.onload = function () {
          if (best === null || n < best) { best = n; }
          done();
        };
        img.onerror = done;
        img.src = base + n + ".png";
      })(n);
    }
  }

  var pending = TYPES.length;
  function checkReady() {
    if (--pending > 0) return;
    console.log("[custom] найдены значки для типов:", Object.keys(ICON_URLS));
    applyIcons();
  }

  function applyIcons() {
    var mapObj = window.map || window.map1;
    if (!mapObj || !mapObj.eachLayer) return;
    mapObj.eachLayer(function (layer) {
      if (!layer.eachLayer) return;
      layer.eachLayer(function (m) {
        var t = m.feature && m.feature.properties && m.feature.properties["Тип"];
        if (t && ICON_URLS[t]) {
          m.setIcon(L.icon({
            iconUrl: ICON_URLS[t],
            iconSize: [24, 24],
            iconAnchor: [12, 12],
            popupAnchor: [0, -12]
          }));
        }
      });
    });
  }

  TYPES.forEach(findIcon);
})();
