/* qgis2web custom JavaScript. Loaded after the generated map scripts. */

(function () {
  /* ---------- 1. Стили: попапы + карта на всю страницу ---------- */
  var css = document.createElement("style");
  css.textContent = [
    "html, body { width: 100% !important; height: 100% !important; margin: 0 !important; padding: 0 !important; overflow: hidden; }",
    "#map { width: 100vw !important; height: 100vh !important; position: fixed !important; top: 0; left: 0; }",
    ".leaflet-popup-content-wrapper { width: 340px; max-width: 90vw; }",
    ".leaflet-popup-content { margin: 10px 12px !important; max-height: 320px; overflow-y: auto; font-size: 12px; }",
    ".leaflet-popup-content td { word-break: break-word; padding: 2px 4px; vertical-align: top; }",
    ".leaflet-popup-content img { max-width: 100% !important; width: auto !important; height: auto !important; }"
  ].join("\n");
  document.head.appendChild(css);

  /* ---------- 2. Значки точек из legend ---------- */
  var LAYER_PREFIX = "_16___v15_2_";
  var MAX_NUM = 45;

  var TYPES = [
    "ветровой нагон", "вулкан", "выветривание, абразия",
    "гололедно-изморозевое отложение", "землетрясение",
    "Интенсивный дрейф льда", "карст", "кислотный дождь",
    "крупный град", "лавины", "навалы льда", "наводнение",
    "наледи",
