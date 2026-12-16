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

  var ALL_MARKERS = [];

  function applyIcons() {
    var mapObj = window.map || window.map1;
    if (!mapObj || !mapObj.eachLayer) return;
    mapObj.eachLayer(function (layer) {
      if (!layer.eachLayer) return;
      layer.eachLayer(function (m) {
        var props = m.feature && m.feature.properties;
        var t = props && props["Тип"];
        if (!t) return;
        ALL_MARKERS.push({ m: m, type: t, top: props["Топ"] === "да", visible: true });
        if (ICON_URLS[t] && m.setIcon) {
          m.setIcon(L.icon({
            iconUrl: ICON_URLS[t],
            iconSize: [24, 24],
            iconAnchor: [12, 12],
            popupAnchor: [0, -12]
          }));
        }
      });
    });
    initFilterPanel();
  }

  var pending = TYPES.length;
  function checkReady() {
    if (--pending > 0) return;
    var missing = TYPES.filter(function (t) { return !ICON_URLS[t]; });
    if (missing.length) { console.log("[custom] нет картинок у типов:", missing); }
    applyIcons();
  }

  /* ---------- 3. Фильтр: показ через прозрачность, без remove/add ---------- */
  var topOnly = false;
  var typeState = {};
  var statusEl = null;

  function setItemVisible(item, show) {
    if (item.visible === show) return;
    var m = item.m;
    try {
      if (m.setOpacity) { m.setOpacity(show ? 1 : 0); }
      if (m.setStyle) { m.setStyle({ opacity: show ? 1 : 0, fillOpacity: show ? 1 : 0 }); }
      /* у скрытых отбираем попап, чтобы «невидимые» точки не открывались по клику */
      if (show) {
        if (item.popupObj && !m.getPopup()) { m.bindPopup(item.popupObj); }
      } else {
        if (m.getPopup()) { item.popupObj = m.getPopup(); m.unbindPopup(); }
      }
      item.visible = show;
    } catch (e) { console.warn("[custom] видимость:", e); }
  }

  function applyFilter() {
    var visible = 0;
    ALL_MARKERS.forEach(function (item) {
      /* «Только топ» показывает топ-события ВСЕХ типов, выбор типов не учитывается */
      var show = topOnly ? item.top : (typeState[item.type] !== false);
      setItemVisible(item, show);
      if (show) visible++;
    });
    if (statusEl) {
      statusEl.textContent = "Показано: " + visible + " из " + ALL_MARKERS.length;
    }
  }

  function initFilterPanel() {
    if (!ALL_MARKERS.length) return;

    var stats = {};
    ALL_MARKERS.forEach(function (i) {
      if (!stats[i.type]) { stats[i.type] = { total: 0, top: 0 }; }
      stats[i.type].total++;
      if (i.top) { stats[i.type].top++; }
    });

    var list = Object.keys(stats).sort(function (a, b) { return a.localeCompare(b, "ru"); });
    list.forEach(function (t) { typeState[t] = true; });

    var panel = document.createElement("div");
    panel.style.cssText = "position:absolute; left:10px; bottom:30px; z-index:1000;" +
      "background:#fff; border:1px solid #bbb; border-radius:4px; padding:8px 10px;" +
      "font:12px sans-serif; max-height:45vh; overflow-y:auto; width:230px;" +
      "box-shadow:0 1px 4px rgba(0,0,0,.3);";
    panel.innerHTML = '<div style="font-weight:bold; margin-bottom:6px;">Фильтр событий</div>' +
      '<label style="display:block; margin-bottom:4px; cursor:pointer;">' +
      '<input type="checkbox" id="cff-top"> Только топ-события (всех типов)</label>' +
      '<div id="cff-status" style="color:#666; margin-bottom:6px;"></div>';

    statusEl = panel.querySelector("#cff-status");

    var listDiv = document.createElement("div");
    list.forEach(function (t) {
      var lbl = document.createElement("label");
      lbl.style.cssText = "display:flex; align-items:center; margin:1px 0; cursor:pointer;";
      var cb = document.createElement("input");
      cb.type = "checkbox"; cb.checked = true;
      cb.onchange = function () { typeState[t] = cb.checked; applyFilter(); };
      var span = document.createElement("span");
      span.textContent = t + " (" + stats[t].top + "/" + stats[t].total + ")";
      lbl.appendChild(cb); lbl.appendChild(span);
      listDiv.appendChild(lbl);
    });
    panel.appendChild(listDiv);

    var btnRow = document.createElement("div");
    btnRow.style.cssText = "margin-top:6px;";
    var bAll = document.createElement("button");
    bAll.type = "button"; bAll.textContent = "Все";
    bAll.style.cssText = "margin-right:4px; cursor:pointer;";
    bAll.onclick = function () {
      listDiv.querySelectorAll("input").forEach(function (cb) { cb.checked = true; });
      list.forEach(function (t) { typeState[t] = true; });
      applyFilter();
    };
    var bNone = document.createElement("button");
    bNone.type = "button"; bNone.textContent = "Снять все";
    bNone.style.cssText = "cursor:pointer;";
    bNone.onclick = function () {
      listDiv.querySelectorAll("input").forEach(function (cb) { cb.checked = false; });
      list.forEach(function (t) { typeState[t] = false; });
      applyFilter();
    };
    btnRow.appendChild(bAll); btnRow.appendChild(bNone);
    panel.appendChild(btnRow);

    document.body.appendChild(panel);

    panel.querySelector("#cff-top").onchange = function () {
      topOnly = this.checked; applyFilter();
    };

    applyFilter();
  }

  /* ---------- 4. Перерисовать карту после растяжения ---------- */
  window.addEventListener("load", function () {
    setTimeout(function () {
      var mapObj = window.map || window.map1;
      if (mapObj && mapObj.invalidateSize) { mapObj.invalidateSize(); }
    }, 300);
  });

  TYPES.forEach(findIcon);
})();
