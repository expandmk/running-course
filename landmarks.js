/* global L */
// 도하 The Pearl·Lusail·Katara·West Bay·Legtaifiya 일대 주요 랜드마크
// 좌표 출처: OpenStreetMap Overpass API (https://overpass-api.de/api/interpreter)
(function (root) {
  'use strict';

  var LIST = [
    // The Pearl (더 펄)
    { name: 'Porto Arabia', ko: '포르토 아라비아', lat: 25.37042, lon: 51.54024, type: 'area' },
    { name: 'Marsa Arabia', ko: '마르사 아라비아', lat: 25.36914, lon: 51.54381, type: 'marina' },
    { name: 'Qanat Quartier', ko: '카나트 카르티에', lat: 25.37768, lon: 51.54487, type: 'area' },
    { name: 'Lido Venezia', ko: '리도 베네치아 비치', lat: 25.38045, lon: 51.54676, type: 'beach' },
    { name: 'Medina Centrale', ko: '메디나 센트랄레', lat: 25.36822, lon: 51.55113, type: 'area' },
    { name: 'Viva Bahriya', ko: '비바 바흐리야', lat: 25.36707, lon: 51.55720, type: 'area' },
    { name: 'Giardino Mall', ko: '지아르디노 몰', lat: 25.37192, lon: 51.55446, type: 'mall' },
    { name: 'Marsa Malaz Kempinski', ko: '마르사 말라즈 켐핀스키', lat: 25.37602, lon: 51.54971, type: 'building' },
    { name: 'Abraj Quartier', ko: '아브라즈 카르티에', lat: 25.37241, lon: 51.53483, type: 'area' },
    { name: 'The Oyster', ko: '더 오이스터', lat: 25.37061, lon: 51.53418, type: 'building' },
    { name: 'Hilton Doha The Pearl', ko: '힐튼 도하 더 펄', lat: 25.37486, lon: 51.53986, type: 'building' },

    // Legtaifiya & West Bay Lagoon (레그타이피야 · 웨스트베이 라군)
    { name: 'Legtaifiya', ko: '레그타이피야', lat: 25.35650, lon: 51.51324, type: 'area' },
    { name: 'Lagoona Mall', ko: '라구나 몰', lat: 25.37653, lon: 51.52506, type: 'mall' },
    { name: 'Zig Zag Tower A', ko: '지그재그 타워', lat: 25.37816, lon: 51.52578, type: 'building' },
    { name: 'Mondrian Doha', ko: '몬드리안 도하', lat: 25.37712, lon: 51.52363, type: 'building' },
    { name: 'The Ritz-Carlton', ko: '리츠칼튼 도하', lat: 25.37938, lon: 51.53184, type: 'building' },
    { name: 'Grand Hyatt', ko: '그랜드 하얏트 도하', lat: 25.37584, lon: 51.52782, type: 'building' },

    // Katara (카타라)
    { name: 'Katara Cultural Village', ko: '카타라 문화마을', lat: 25.36091, lon: 51.52474, type: 'area' },
    { name: 'Katara Beach', ko: '카타라 비치', lat: 25.35878, lon: 51.52866, type: 'beach' },
    { name: 'Katara Amphitheatre', ko: '카타라 원형극장', lat: 25.36016, lon: 51.52646, type: 'building' },
    { name: 'Katara Mosque', ko: '카타라 모스크', lat: 25.35931, lon: 51.52481, type: 'building' },
    { name: 'The Force of Nature II', ko: '자연의 힘 조각상', lat: 25.35994, lon: 51.52704, type: 'monument' },
    { name: 'Galeries Lafayette', ko: '갤러리 라파예트', lat: 25.36179, lon: 51.52368, type: 'mall' },
    { name: 'The Chedi Katara', ko: '더 체디 카타라', lat: 25.36356, lon: 51.52977, type: 'building' },

    // West Bay & Al Qassar (웨스트베이 · 알 카사르)
    { name: 'Doha Sailing Club', ko: '도하 세일링 클럽', lat: 25.35266, lon: 51.53171, type: 'marina' },
    { name: 'The St. Regis Doha', ko: '세인트 레지스 도하', lat: 25.35031, lon: 51.52798, type: 'building' },
    { name: 'InterContinental Doha', ko: '인터컨티넨탈 도하', lat: 25.34801, lon: 51.52954, type: 'building' },
    { name: 'Park 5/6', ko: '5/6 공원', lat: 25.34452, lon: 51.52264, type: 'park' },
    { name: 'Al Wahda Arches', ko: '알 와흐다 아치', lat: 25.33536, lon: 51.51797, type: 'monument' },
    { name: 'Alhazm Mall', ko: '알하즘 몰', lat: 25.33212, lon: 51.49786, type: 'mall' },

    // Lusail (루사일)
    { name: 'Rosewood Doha', ko: '로즈우드 도하', lat: 25.38391, lon: 51.53203, type: 'building' },
    { name: 'Manarat Lusail', ko: '마나라트 루사일', lat: 25.38647, lon: 51.52748, type: 'building' },
    { name: 'Katara Towers', ko: '카타라 타워', lat: 25.38942, lon: 51.53125, type: 'building' },
    { name: 'Al Maha Island', ko: '알 마하 아일랜드', lat: 25.39997, lon: 51.52762, type: 'area' },
    { name: 'Place Vendôme', ko: '플라스 방돔', lat: 25.40444, lon: 51.52054, type: 'mall' },
    { name: 'Waldorf Astoria Lusail', ko: '월도프 아스토리아 루사일', lat: 25.40861, lon: 51.52096, type: 'building' },
    { name: 'Crescent Park', ko: '크레센트 파크', lat: 25.41073, lon: 51.49859, type: 'park' },
    { name: 'Lusail Boulevard', ko: '루사일 불바드', lat: 25.41573, lon: 51.49659, type: 'area' },
    { name: 'Lusail Stadium', ko: '루사일 스타디움', lat: 25.42079, lon: 51.49038, type: 'building' }
  ];

  var META = {
    area:     { color: '#475569', glyph: '◆' },
    park:     { color: '#2e7d32', glyph: '♣' },
    beach:    { color: '#0284c7', glyph: '≈' },
    marina:   { color: '#1d4ed8', glyph: '⚓' },
    mall:     { color: '#b45309', glyph: '▣' },
    building: { color: '#334155', glyph: '▪' },
    monument: { color: '#9f1239', glyph: '★' }
  };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  function injectStyle() {
    if (typeof document === 'undefined' || document.getElementById('lm-style')) return;
    var st = document.createElement('style');
    st.id = 'lm-style';
    st.textContent = [
      '.lm-icon{background:none;border:0;pointer-events:none}',
      '.lm-pt{position:relative;display:inline-flex;align-items:center;gap:3px;transform:translate(-7px,-7px);pointer-events:auto;opacity:.78;transition:opacity .15s}',
      '.lm-pt:hover{opacity:1;z-index:10}',
      '.lm-dot{width:14px;height:14px;border-radius:50%;color:#fff;font:700 8px/14px system-ui,sans-serif;text-align:center;box-shadow:0 1px 2px rgba(0,0,0,.35);border:1.5px solid rgba(255,255,255,.92);flex:none}',
      '.lm-lbl{font:600 10px/1.2 "Gothic A1",system-ui,sans-serif;color:rgba(27,35,41,.86);background:rgba(255,253,248,.76);padding:1px 4px;border-radius:4px;border:1px solid rgba(27,35,41,.14);white-space:nowrap;box-shadow:0 1px 2px rgba(0,0,0,.08);opacity:.75}',
      '.lm-pt:hover .lm-lbl{opacity:1}',
      '.lm-en{display:none;position:absolute;left:17px;bottom:calc(100% + 3px);font:600 10px/1.2 system-ui,sans-serif;color:#fff;background:rgba(27,35,41,.88);padding:2px 6px;border-radius:4px;white-space:nowrap;pointer-events:none;box-shadow:0 1px 4px rgba(0,0,0,.22)}',
      '.lm-pt:hover .lm-en{display:block}',
      '.lm-no-lbl .lm-lbl{display:none}',
      '.leaflet-control-layers.lm-ctrl{font:600 13px/1.4 "Gothic A1",system-ui,sans-serif;border-radius:10px;border:1px solid #ddd2bd;background:rgba(255,253,248,.92);box-shadow:0 1px 5px rgba(0,0,0,.15);padding:6px 10px}',
      '.leaflet-control-layers.lm-ctrl label{display:flex;align-items:center;gap:6px;margin:0;cursor:pointer;font-weight:600;font-size:13px}',
      '.leaflet-control-layers.lm-ctrl label>span{display:inline-flex;align-items:center;gap:6px}',
      '.leaflet-control-layers.lm-ctrl input[type="checkbox"]{width:16px;height:16px;min-height:0;padding:0;margin:0;flex:none;cursor:pointer}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function add(map) {
    if (!map || typeof L === 'undefined') return null;
    injectStyle();

    // 코스 선(overlayPane=400)·마커(markerPane=600) 아래에 배치해 코스 선을 가리지 않음
    var paneName = 'landmarksPane';
    if (!map.getPane(paneName)) {
      var p = map.createPane(paneName);
      p.style.zIndex = 350;
      p.style.pointerEvents = 'none';
    }

    var group = L.layerGroup();
    for (var i = 0; i < LIST.length; i++) {
      var item = LIST[i];
      var m = META[item.type] || META.area;
      var html =
        '<div class="lm-pt" title="' + esc(item.name) + '">' +
          '<span class="lm-dot" style="background:' + m.color + '">' + m.glyph + '</span>' +
          '<span class="lm-lbl">' + esc(item.ko || item.name) + '</span>' +
          '<span class="lm-en">' + esc(item.name) + '</span>' +
        '</div>';
      L.marker([item.lat, item.lon], {
        pane: paneName,
        interactive: false,
        keyboard: false,
        icon: L.divIcon({
          className: 'lm-icon',
          html: html,
          iconSize: [14, 14],
          iconAnchor: [0, 0]
        })
      }).addTo(group);
    }

    group.addTo(map);

    var ctrl = L.control.layers(null, { '랜드마크': group }, {
      position: 'topright',
      collapsed: false
    }).addTo(map);
    if (ctrl.getContainer) ctrl.getContainer().classList.add('lm-ctrl');

    var container = map.getContainer();
    function syncZoom() {
      container.classList.toggle('lm-no-lbl', map.getZoom() < 15);
    }
    syncZoom();
    map.on('zoomend', syncZoom);

    return group;
  }

  root.Landmarks = {
    list: LIST,
    add: add
  };
})(typeof window !== 'undefined' ? window : globalThis);
