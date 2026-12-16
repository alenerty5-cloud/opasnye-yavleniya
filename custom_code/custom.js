/* qgis2web custom JavaScript. Loaded after the generated map scripts. */

(function () {
  /* ---------- 1. Стили попапа: рамка, прокрутка, фото ---------- */
  var css = document.createElement("style");
  css.textContent = [
    ".leaflet-popup-content-wrapper { width: 340px; max-width: 90vw; }",
    ".leaflet-popup-content { margin: 10px 12px !important; max-height: 320px; overflow-y: auto; font-size: 12px; }",
    ".leaflet-popup-content td { word-break: break-word; padding: 2px 4px; vertical-align: top; }",
    ".leaflet-popup-content img { max-width: 100% !important; width: auto !important; height: auto !important; }"
  ].join("\n");
  document.head.appendChild(css);

  /* ---------- 2. Привязка значков точек к картинкам из legend ---------- */
  var LAYER_PREFIX = "_16___v15_2_";
  var MAX_NUM = 45;

  var TYPES = [
    "ветровой нагон", "вулкан", "выветривание, абразия",
    "гололедно-изморозевое отложение", "землетрясение",
    "Интенсивный дрейф льда", "карст", "кислотный дождь",
    "крупный град", "лавины", "навалы льда", "наводнение",
    "наледи", "низкая межень", "опасное появление льда",
    "Опасность отрыва льда", "осадка грунта", "очень сильный дождь",
    "очень сильный снег", "Переувлажнение почвы",
    "продолжительные сильные дожди", "раннее ледообразование",
    "сели", "сильный ветер", "сильный ливень", "сильный туман",
    "сжатие льда", "смог", "ураганы", "бури", "смерчи",
    "цунами", "природные пожары"
  ];

  function norm(s) { return s.replace(/[\s,.\-—]+/g, ""); }

  var ICON_URLS = {};

  function findIcon(type) {
    var base = "legend/" + LAYER_PREFIX + encodeURIComponent(norm(type));
    var remaining = MAX_NUM + 1;
    var best = null;

    function done() {
      if (--remaining === 0) {
        if (best !== null) { ICON_URLS[type] = base + best + ".png"; }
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
    var missing = TYPES.filter(function (t) { return !ICON_URLS[t]; });
    if (missing.length) { console.log("[custom] нет картинок у типов:", missing); }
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

  /* ---------- 3. Подстраховка для фото: если не грузится — аккуратная надпись ---------- */
  document.addEventListener("error", function (e) {
    var el = e.target;
    if (el && el.tagName === "IMG" && el.closest && el.closest(".leaflet-popup-content")) {
      el.outerHTML = '<i style="color:#888">фото недоступно</i>';
    }
  }, true);

  TYPES.forEach(findIcon);
})();
