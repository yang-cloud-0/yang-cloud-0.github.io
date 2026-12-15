/* 氛围层：季节 × 时段 × 天气。默认跟随本地时间、北方季节和访客所在城市的实时天气（按 IP 粗略定位，失败时用银川），也可以在「氛围控制台」里手动调节 */
(function () {
  'use strict';
  var root = document.documentElement;
  function motionOff() { return root.dataset.motion === 'off'; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------------- 状态 ---------------- */
  var SEASONS = [
    { id: 'spring', name: '春', desc: '粉绿花瓣', icon: '✿' },
    { id: 'summer', name: '夏', desc: '日光水纹', icon: '≈' },
    { id: 'autumn', name: '秋', desc: '琥珀落叶', icon: '❧' },
    { id: 'winter', name: '冬', desc: '冰晶冷光', icon: '❄︎' }
  ];
  var TIMES = [
    { id: 'dawn', name: '清晨', desc: '朝霞' },
    { id: 'day', name: '白天', desc: '日光' },
    { id: 'dusk', name: '黄昏', desc: '晚霞' },
    { id: 'night', name: '夜晚', desc: '星月' }
  ];
  var WEATHERS = [
    { id: 'auto', name: '实时' }, { id: 'clear', name: '晴' }, { id: 'cloudy', name: '多云' },
    { id: 'rain', name: '雨' }, { id: 'snow', name: '雪' }, { id: 'storm', name: '雷雨' }, { id: 'fog', name: '雾' }
  ];
  var W_NAME = { clear: '晴', cloudy: '多云', fog: '雾', rain: '雨', snow: '雪', storm: '雷雨' };
  var W_ICON = { auto: '↻', clear: '☀︎', cloudy: '☁︎', fog: '≋', rain: '☂︎', snow: '❄︎', storm: 'ϟ' };
  var W_DETAIL = { clear: '晴光', cloudy: '层叠云带', fog: '低空薄雾', rain: '斜雨与涟漪', snow: '飘雪', storm: '积雨云与闪电' };
  function autoSeason(m) { return m >= 2 && m <= 4 ? 'spring' : m >= 5 && m <= 7 ? 'summer' : m >= 8 && m <= 9 ? 'autumn' : 'winter'; }
  function autoTime(h) { return h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night'; }
  var st = { season: null, time: null, weather: 'auto', hour: null };   // null = 自动
  var live = { kind: null, temp: null, ok: false, city: '' };
  function season() { return st.season || autoSeason(new Date().getMonth()); }
  function timeK() { return st.time || autoTime(new Date().getHours()); }
  function scene() { return st.weather === 'auto' ? (live.kind || 'clear') : st.weather; }
  function apply() {
    root.dataset.season = season();
    if (st.time) { root.dataset.time = st.time; root.dataset.timeLock = '1'; }
    else { delete root.dataset.timeLock; root.dataset.time = autoTime(new Date().getHours()); }
    root.dataset.weather = scene();
  }
  apply();

  /* ---------------- 实时天气：先按访客 IP 粗略定位到城市，再查 Open-Meteo；定位失败用银川 ---------------- */
  function kind(c) {
    if (c === 0 || c === 1) return 'clear';
    if (c === 2 || c === 3) return 'cloudy';
    if (c === 45 || c === 48) return 'fog';
    if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return 'rain';
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow';
    if (c >= 95) return 'storm';
    return 'cloudy';
  }

  /* ---------------- 氛围控制台 ---------------- */
  var box = document.createElement('div');
  box.className = 'amb';
  box.innerHTML =
    '<button type="button" class="amb-pill" aria-expanded="false" aria-controls="amb-panel" title="打开氛围控制台">' +
      '<span class="amb-txt"><b class="amb-time">--:--</b><span class="amb-wx">定位中</span></span><span class="amb-ico" aria-hidden="true">☀</span>' +
    '</button>' +
    '<div class="amb-panel" id="amb-panel" role="dialog" aria-label="氛围控制台" hidden>' +
      '<div class="amb-head"><div><b>氛围控制台</b><span>拖动弧线光标调时间，下方切换季节、天气和声音</span></div><button type="button" class="amb-close" aria-label="关闭氛围控制台">×</button></div>' +
      '<div class="amb-scene"><div class="amb-scene-art" aria-hidden="true"><i class="amb-horizon"></i><i class="amb-clouds"></i><i class="amb-precip"></i><i class="amb-bolt"></i><i class="amb-season-mark"></i></div>' +
        '<div class="amb-scene-copy" role="status"><b class="amb-scene-name"></b><small class="amb-scene-detail"></small></div></div>' +
      '<div class="amb-dial"><svg viewBox="0 0 240 92" role="slider" tabindex="0" aria-label="拖动太阳调节时间" aria-valuemin="0" aria-valuemax="24" aria-valuenow="12"><defs><linearGradient id="ambg" x1="0" x2="1"><stop offset="0" stop-color="#3b4a7a"/><stop offset=".22" stop-color="#f3a46b"/><stop offset=".33" stop-color="#ffd36b"/><stop offset=".7" stop-color="#ffd36b"/><stop offset=".8" stop-color="#f08a5d"/><stop offset=".92" stop-color="#5b4f8f"/><stop offset="1" stop-color="#3b4a7a"/></linearGradient></defs>' +
        '<path d="M14 82 A106 72 0 0 1 226 82" fill="none" stroke="url(#ambg)" stroke-width="7" stroke-linecap="round" opacity=".9"/>' +
        '<path class="amb-hit" d="M14 82 A106 72 0 0 1 226 82" fill="none" stroke="transparent" stroke-width="34"/><g class="amb-ticks"></g><circle class="amb-sun-halo" r="15" cx="120" cy="10"/><circle class="amb-sun" r="9" cx="120" cy="10"/><text class="amb-clock" x="120" y="80" text-anchor="middle">--:--</text></svg></div>' +
      '<div class="amb-row"><span class="amb-lab">时段</span><div class="amb-chips" data-k="time"></div></div>' +
      '<div class="amb-row"><span class="amb-lab">季节</span><div class="amb-chips" data-k="season" role="group" aria-label="季节"></div></div>' +
      '<div class="amb-row"><span class="amb-lab">天气</span><div class="amb-chips" data-k="weather" role="group" aria-label="天气"></div></div>' +
      '<div class="amb-row"><span class="amb-lab">声音</span><div class="amb-snd-row"><div class="amb-chips amb-snds" data-k="sound"><button type="button" class="amb-chip" data-s="">关</button><button type="button" class="amb-chip" data-s="rain">细雨</button><button type="button" class="amb-chip" data-s="storm">雷雨</button><button type="button" class="amb-chip" data-s="noise">白噪音</button></div><input type="range" class="amb-vol" min="0" max="100" value="55" aria-label="音量"></div></div>' +
      '<p class="amb-foot"><span class="amb-live">正在定位你所在的城市…</span><button type="button" class="amb-reset">全部跟随真实</button></p>' +
    '</div>';
  document.body.appendChild(box);
  var pill = $('.amb-pill', box), panel = $('.amb-panel', box);
  var sceneName = $('.amb-scene-name', box), sceneDetail = $('.amb-scene-detail', box);
  var fx = null;

  function chips(k, list) {
    var host = $('.amb-chips[data-k="' + k + '"]', box);
    var choices = k === 'weather' ? list : [{ id: '', name: '自动', icon: k === 'season' ? '↻' : '' }].concat(list);
    host.innerHTML = choices.map(function (o) {
      var icon = k === 'weather' ? W_ICON[o.id] : o.icon;
      return '<button type="button" class="amb-chip" data-v="' + o.id + '">' +
        (icon ? '<span class="amb-choice-icon" aria-hidden="true">' + icon + '</span>' : '') +
        '<span>' + o.name + '</span>' + (o.desc ? '<small>' + o.desc + '</small>' : '') + '</button>';
    }).join('');
    $$('.amb-chip', host).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.dataset.v;
        if (k === 'weather') st.weather = v; else st[k] = v || null;
        if (k === 'time') st.hour = null;
        refresh(true);
      });
    });
  }
  chips('time', TIMES); chips('season', SEASONS); chips('weather', WEATHERS);

  /* 24 小时弧线：太阳 / 月亮沿弧线移动 */
  var ticks = $('.amb-ticks', box), sun = $('.amb-sun', box), clock = $('.amb-clock', box);
  function arcPos(h) { var a = Math.PI * (1 - h / 24); return { x: 120 + 106 * Math.cos(a), y: 82 - 72 * Math.sin(a) }; }
  [0, 6, 12, 18, 24].forEach(function (h) {
    var p = arcPos(h), t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    var end = h % 24 === 0;
    t.setAttribute('x', (end ? p.x + (h ? -12 : 12) : p.x).toFixed(1)); t.setAttribute('y', (end ? p.y + 4 : p.y + 16).toFixed(1));
    t.setAttribute('text-anchor', end ? (h ? 'end' : 'start') : 'middle'); t.textContent = h + '时'; ticks.appendChild(t);
  });
  var MID = { dawn: 6.5, day: 12.5, dusk: 18.5, night: 22.5 };
  var svg = $('.amb-dial svg', box), halo = $('.amb-sun-halo', box);
  function fmtH(h) { var m = Math.round(h * 60) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function setHour(h) {
    h = Math.max(0, Math.min(23.99, h));
    st.hour = Math.round(h * 4) / 4; var nk = autoTime(Math.floor(st.hour));
    var changed = nk !== st.time; st.time = nk; refresh(changed);
  }
  function hourAt(e) {
    var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 240, y = (e.clientY - r.top) / r.height * 92;
    var a = Math.atan2(Math.max(0, (82 - y) / 72), (x - 120) / 106);
    return 24 * (1 - a / Math.PI);
  }
  var dragging = false;
  svg.addEventListener('pointerdown', function (e) { dragging = true; svg.setPointerCapture(e.pointerId); box.classList.add('dragging'); setHour(hourAt(e)); e.preventDefault(); });
  svg.addEventListener('pointermove', function (e) { if (dragging) setHour(hourAt(e)); });
  function endDrag() { dragging = false; box.classList.remove('dragging'); }
  svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);
  svg.addEventListener('keydown', function (e) {
    var cur = st.hour != null ? st.hour : new Date().getHours();
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { setHour(cur + 0.5); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { setHour(cur - 0.5); e.preventDefault(); }
  });

  function refresh(rebuildFx) {
    apply();
    var d = new Date(), k = scene(), ss = season();
    var hh = st.hour != null ? st.hour : st.time ? MID[st.time] : d.getHours() + d.getMinutes() / 60;
    $('.amb-time', box).textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
    var selectedSeason = SEASONS.find(function (item) { return item.id === ss; });
    var name = selectedSeason.name;
    var label = name + ' · ' + W_NAME[k];
    var detail = selectedSeason.desc + ' / ' + W_DETAIL[k];
    if (sceneName.textContent !== label) sceneName.textContent = label;
    if (sceneDetail.textContent !== detail) sceneDetail.textContent = detail;
    var tn = TIMES.filter(function (x) { return x.id === timeK(); })[0].name;
    $('.amb-wx', box).textContent = (W_NAME[k] || '晴') + ' · ' + name + ' · ' + tn + (live.ok && st.weather === 'auto' ? ' · ' + Math.round(live.temp) + '°C' : '');
    $('.amb-ico', box).textContent = W_ICON[k] || '☀';
    var p = arcPos(hh);
    sun.setAttribute('cx', p.x.toFixed(1)); sun.setAttribute('cy', p.y.toFixed(1));
    halo.setAttribute('cx', p.x.toFixed(1)); halo.setAttribute('cy', p.y.toFixed(1));
    svg.setAttribute('aria-valuenow', hh.toFixed(1)); svg.setAttribute('aria-valuetext', fmtH(hh) + ' ' + tn);
    sun.setAttribute('class', 'amb-sun' + (timeK() === 'night' ? ' moon' : ''));
    clock.textContent = st.hour != null ? fmtH(st.hour) + ' · ' + tn + '（手动）' : st.time ? tn + '（手动）' : pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' · ' + tn;
    $('.amb-live', box).textContent = live.ok ? (live.city || '当地') + '实时：' + W_NAME[live.kind] + ' ' + Math.round(live.temp) + '°C · Open-Meteo' : '实时天气暂不可用';
    $$('.amb-chips', box).forEach(function (host) {
      if (host.dataset.k === 'sound') return;
      var kk = host.dataset.k, cur = kk === 'weather' ? st.weather : (st[kk] || '');
      $$('.amb-chip', host).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === cur ? 'true' : 'false'); });
    });
    if (rebuildFx && fx) fx.rebuild();
  }
  setInterval(function () { refresh(false); }, 20000);

  function openPanel(v) {
    panel.hidden = !v; pill.setAttribute('aria-expanded', String(v)); box.classList.toggle('open', v);
  }
  function closePanel() { openPanel(false); pill.focus(); }
  pill.addEventListener('click', function () { openPanel(panel.hidden); });
  $('.amb-close', box).addEventListener('click', closePanel);
  document.addEventListener('pointerdown', function (e) { if (!panel.hidden && !box.contains(e.target)) openPanel(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) closePanel(); });
  $('.amb-reset', box).addEventListener('click', function () { st.season = null; st.time = null; st.hour = null; st.weather = 'auto'; refresh(true); });

  /* ---------------- 声音：WebAudio 合成的细雨 / 助眠雷雨 / 白噪音，无采样文件，点击后才播放 ---------------- */
  var sndBtns = $$('.amb-snds .amb-chip', box), vol = $('.amb-vol', box);
  var ac = null, master = null, layers = {}, mode = '', thunderT = 0;
  function level() { return (+vol.value / 100) * 0.8; }
  function noiseBuf(kind, secs) {
    var n = Math.floor(ac.sampleRate * secs), buf = ac.createBuffer(2, n, ac.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = buf.getChannelData(ch), b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, br = 0;
      for (var i = 0; i < n; i++) {
        var w = Math.random() * 2 - 1;
        if (kind === 'brown') { br = (br + 0.02 * w) / 1.02; d[i] = br * 3.2; continue; }
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
      }
      var fade = Math.floor(ac.sampleRate * 0.05);   // 首尾交叉淡化，循环处没有咔哒声
      for (var j = 0; j < fade; j++) { var k2 = j / fade; d[j] = d[j] * k2 + d[n - fade + j] * (1 - k2); }
    }
    return buf;
  }
  function layer(buf, filters, gain, lfo) {
    var src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
    var node = src;
    filters.forEach(function (f) { var bq = ac.createBiquadFilter(); bq.type = f[0]; bq.frequency.value = f[1]; if (f[2]) bq.Q.value = f[2]; node.connect(bq); node = bq; });
    var g = ac.createGain(); g.gain.value = 0; node.connect(g);
    var out = ac.createGain(); out.gain.value = 1; g.connect(out); out.connect(master);
    if (lfo) {   // 很慢的起伏，让雨声有远近变化
      var o = ac.createOscillator(), og = ac.createGain(); o.frequency.value = lfo; og.gain.value = 0.22;
      o.connect(og); og.connect(out.gain); o.start();
    }
    src.start(0, Math.random() * 3);
    return { g: g, v: gain };
  }
  function build() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0;
    var comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
    var pink = noiseBuf('pink', 6), brown = noiseBuf('brown', 6);
    layers.rainHi = layer(pink, [['highpass', 900], ['lowpass', 9000], ['peaking', 3800, 0.7]], 0.55, 0.07);   // 清亮的雨幕
    layers.rainLo = layer(brown, [['highpass', 180], ['lowpass', 1400]], 0.35, 0.05);                        // 远处的雨
    layers.rumble = layer(brown, [['lowpass', 160]], 0.5, 0.03);                                            // 雷雨夜的低频底噪
    layers.noise = layer(pink, [['lowpass', 5200], ['highpass', 60]], 0.6, 0);                              // 柔和白噪音（粉红噪声）
    layers.thunderBuf = brown;
    return true;
  }
  var MIX = { rain: { rainHi: 1, rainLo: 0.8 }, storm: { rainHi: 1.15, rainLo: 1.2, rumble: 1 }, noise: { noise: 1 } };
  function thunder() {
    if (mode !== 'storm' || !ac) return;
    var t = ac.currentTime, src = ac.createBufferSource(); src.buffer = layers.thunderBuf;
    var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(700, t); lp.frequency.exponentialRampToValueAtTime(110, t + 5);
    var g = ac.createGain(), pk = 0.5 + Math.random() * 0.5;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(pk, t + 0.35);
    g.gain.exponentialRampToValueAtTime(pk * 0.45, t + 1.4); g.gain.exponentialRampToValueAtTime(pk * 0.6, t + 2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 6.5);
    src.connect(lp); lp.connect(g); g.connect(master); src.start(t, Math.random() * 2); src.stop(t + 7);
    if (fx && fx.flash) fx.flash();
    thunderT = setTimeout(thunder, 14000 + Math.random() * 22000);
  }
  function setMode(m) {
    if (m && !ac && !build()) return;
    mode = m || '';
    if (ac) {
      ac.resume(); var t = ac.currentTime, mix = MIX[mode] || {};
      ['rainHi', 'rainLo', 'rumble', 'noise'].forEach(function (k) { layers[k].g.gain.setTargetAtTime((mix[k] || 0) * layers[k].v, t, 0.9); });
      master.gain.setTargetAtTime(mode ? level() : 0, t, mode ? 0.8 : 0.4);
    }
    clearTimeout(thunderT); if (mode === 'storm') thunderT = setTimeout(thunder, 4000);
    sndBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.s === mode ? 'true' : 'false'); });
    box.classList.toggle('sound', !!mode);
    try { localStorage.setItem('amb-sound', mode); } catch (e) {}
  }
  sndBtns.forEach(function (b) { b.addEventListener('click', function () { setMode(b.dataset.s); }); });
  sndBtns[0].setAttribute('aria-pressed', 'true');
  vol.addEventListener('input', function () { if (mode && ac) master.gain.setTargetAtTime(level(), ac.currentTime, 0.1); });
  try {
    var saved = localStorage.getItem('amb-sound');
    if (saved === '1') saved = 'rain';
    if (saved && MIX[saved]) {
      window.addEventListener('pointerdown', function once(e) {
        window.removeEventListener('pointerdown', once);
        if (!mode && !(e.target.closest && e.target.closest('.amb-snds'))) setMode(saved);
      });
    }
  } catch (e) {}

  /* ---------------- 画布特效 ---------------- */
  if (!motionOff()) fx = makeFx();
  window.addEventListener('portfolio-motion-change', function (e) {
    if (e.detail && e.detail.off) { if (fx && fx.stop) fx.stop(); }
    else { if (!fx) fx = makeFx(); if (fx && fx.rebuild) fx.rebuild(); }
  });
  refresh(true);
  var YC = { lat: 38.49, lon: 106.23, city: '银川' };
  function getJSON(u) { return fetch(u, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function locate() {
    try { var c = JSON.parse(sessionStorage.getItem('amb-geo') || 'null'); if (c && c.lat) return Promise.resolve(c); } catch (e) {}
    function save(g) { try { sessionStorage.setItem('amb-geo', JSON.stringify(g)); } catch (e) {} return g; }
    return getJSON('https://ipwho.is/?lang=zh-CN&fields=success,city,region,latitude,longitude').then(function (j) {
      if (!j || !j.success) throw 0;
      return save({ lat: +j.latitude, lon: +j.longitude, city: j.city || j.region || '' });
    }).catch(function () {
      return getJSON('https://get.geojs.io/v1/ip/geo.json').then(function (j) {
        if (!j || !j.latitude) throw 0;
        return save({ lat: +j.latitude, lon: +j.longitude, city: j.city || j.region || j.country || '' });
      });
    }).catch(function () { return YC; });
  }
  function loadWeather(g) {
    return getJSON('https://api.open-meteo.com/v1/forecast?latitude=' + g.lat.toFixed(2) + '&longitude=' + g.lon.toFixed(2) + '&current=temperature_2m,weather_code&timezone=auto')
      .then(function (j) { if (j && j.current) { live.kind = kind(j.current.weather_code); live.temp = j.current.temperature_2m; live.ok = true; live.city = g.city; } refresh(true); })
      .catch(function () { refresh(false); });
  }
  locate().then(loadWeather);

  function makeFx() {
    var cv = document.createElement('canvas');
    cv.id = 'ambfx'; cv.setAttribute('aria-hidden', 'true');
    var bg = document.getElementById('bgfx');
    if (bg && bg.parentNode) bg.parentNode.insertBefore(cv, bg); else document.body.insertBefore(cv, document.body.firstChild);
    var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W = 0, H = 0;
    var parts = [], deco = [], stars = [], splash = [];
    var curSeason = '', curWeather = '', bolt = null, nextBolt = 0;
    function dark() { return root.dataset.theme === 'dark'; }
    function rnd(a, b) { return a + Math.random() * (b - a); }

    function newPart(k, init) {
      if (k === 'snow') return { x: Math.random() * W, y: init ? Math.random() * H : -10, r: rnd(1, 3.2), vy: rnd(0.4, 1.1), ph: Math.random() * 6.28 };
      var storm = k === 'storm';
      return { x: rnd(-H * (storm ? 0.44 : 0.22), W), y: init ? rnd(0, H) : rnd(-H * 0.22, -10),
        len: storm ? rnd(22, 42) : rnd(12, 25), vy: storm ? rnd(14, 22) : rnd(8, 13) };
    }
    var LEAF = ['232,120,48', '214,82,52', '238,170,60', '196,112,40'];
    var PETAL = ['255,182,206', '255,214,226', '252,160,190', '255,236,240'];
    function newDeco(init) {
      var s = curSeason;
      var d = { x: Math.random() * W, y: init ? Math.random() * H : (s === 'summer' ? H + 16 : -14), s: rnd(4, 8), ph: Math.random() * 6.28, rot: Math.random() * 6.28, vr: rnd(-0.03, 0.03) };
      if (s === 'winter') { d.vy = rnd(0.3, 0.62); d.s = rnd(4.5, 8); }
      else if (s === 'summer') { d.vy = -rnd(0.18, 0.5); d.s = rnd(4, 10); d.rot = d.vr = 0; }
      else if (s === 'autumn') { d.vy = rnd(0.5, 1.0); d.c = LEAF[Math.floor(Math.random() * LEAF.length)]; d.s = rnd(6, 10); }
      else { d.vy = rnd(0.35, 0.75); d.c = PETAL[Math.floor(Math.random() * PETAL.length)]; }
      return d;
    }
    function rebuild() {
      curSeason = season();
      parts = []; deco = []; stars = []; splash = [];
      var k = scene(), small = W < 720;
      if (curWeather !== k) { curWeather = k; bolt = null; nextBolt = performance.now() / 1000 + 0.45; }
      var counts = { rain: small ? 78 : 158, storm: small ? 112 : 216, snow: small ? 50 : 110 };
      for (var i = 0; i < (counts[k] || 0); i++) parts.push(newPart(k, true));
      for (var s = 0; s < (small ? 40 : 90); s++) stars.push({ x: Math.random() * W, y: Math.random() * H * 0.6, r: rnd(0.4, 1.4), ph: Math.random() * 6.28 });
      for (var j = 0; j < (small ? 10 : 22); j++) deco.push(newDeco(true));
    }
    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.floor(W * dpr); cv.height = Math.floor(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuild();
    }
    function petal(d) {
      ctx.fillStyle = 'rgba(' + d.c + ',.62)';
      ctx.beginPath();
      ctx.moveTo(0, -d.s);
      ctx.bezierCurveTo(d.s * 0.9, -d.s * 0.6, d.s * 0.7, d.s * 0.7, 0, d.s);
      ctx.bezierCurveTo(-d.s * 0.7, d.s * 0.7, -d.s * 0.9, -d.s * 0.6, 0, -d.s);
      ctx.fill();
    }
    function leaf(d, t) {
      ctx.scale(Math.cos(t * 1.6 + d.ph), 1);           // 翻转，像在空中打转
      ctx.fillStyle = 'rgba(' + d.c + ',.69)';
      ctx.beginPath();
      ctx.moveTo(0, -d.s);
      ctx.quadraticCurveTo(d.s * 0.8, -d.s * 0.2, 0, d.s);
      ctx.quadraticCurveTo(-d.s * 0.8, -d.s * 0.2, 0, -d.s);
      ctx.fill();
      ctx.strokeStyle = 'rgba(' + d.c + ',.8)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(0, -d.s); ctx.lineTo(0, d.s * 1.3); ctx.stroke();
    }

    function strike(t) {
      if (scene() !== 'storm' || (bolt && t - bolt.started < 8)) return;
      var x = W * rnd(0.52, 0.86);
      var y = Math.min(110, H * 0.15);
      var length = Math.min(150, H * 0.28);
      bolt = { x: x, y: y, length: length, started: t };
      nextBolt = t + rnd(12, 21);
    }

    function drawBolt(t, dk) {
      if (t >= nextBolt) strike(t);
      if (!bolt || t - bolt.started >= 0.65) return;
      var x = bolt.x, y = bolt.y, h = bolt.length;
      ctx.save();
      ctx.globalAlpha = (1 - (t - bolt.started) / 0.65) * 0.75;
      ctx.strokeStyle = dk ? '#e6eeff' : '#fff8dc';
      ctx.shadowColor = dk ? '#748eff' : '#536696';
      ctx.shadowBlur = 11; ctx.lineWidth = 2.3; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 20, y + h * 0.4);
      ctx.lineTo(x - 2, y + h * 0.45); ctx.lineTo(x - 29, y + h);
      ctx.moveTo(x - 14, y + h * 0.67); ctx.lineTo(x - 41, y + h * 0.72); ctx.stroke();
      ctx.restore();
    }

    function draw(now) {
      var t = now / 1000, k = scene(), dk = dark(), tk = root.dataset.time || 'day', ss = curSeason;
      ctx.clearRect(0, 0, W, H);

      var tint = ss === 'summer' ? '117,221,192' : ss === 'winter' ? '165,199,244' : ss === 'spring' ? '255,170,200' : '240,160,80';
      var tg = ctx.createLinearGradient(0, 0, 0, H);
      tg.addColorStop(0, 'rgba(' + tint + ',' + (dk ? 0.07 : 0.09) + ')');
      tg.addColorStop(0.5, 'rgba(' + tint + ',0)');
      ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H);

      if (tk === 'dawn' || tk === 'dusk') {
        var hz = ctx.createLinearGradient(0, H, 0, H * 0.45);
        var hc = tk === 'dawn' ? '255,170,140' : '250,130,90', hc2 = tk === 'dawn' ? '200,170,255' : '170,110,200';
        hz.addColorStop(0, 'rgba(' + hc + ',' + (dk ? 0.12 : 0.16) + ')');
        hz.addColorStop(0.5, 'rgba(' + hc2 + ',' + (dk ? 0.05 : 0.06) + ')');
        hz.addColorStop(1, 'rgba(' + hc2 + ',0)');
        ctx.fillStyle = hz; ctx.fillRect(0, 0, W, H);
      }

      if (tk === 'night') {
        for (var s = 0; s < stars.length; s++) {
          var sr0 = stars[s], a = (k === 'clear' ? 1 : 0.22) * (0.35 + 0.25 * Math.sin(t * 1.6 + sr0.ph));
          ctx.fillStyle = dk ? 'rgba(220,230,255,' + a + ')' : 'rgba(70,90,140,' + a * 0.6 + ')';
          ctx.beginPath(); ctx.arc(sr0.x, sr0.y, sr0.r, 0, 6.283); ctx.fill();
        }
        if (k === 'clear') {
          var mx = W - 140, my = 130, mg = ctx.createRadialGradient(mx, my, 0, mx, my, 120);
          mg.addColorStop(0, dk ? 'rgba(255,244,210,.22)' : 'rgba(150,160,210,.18)'); mg.addColorStop(1, 'rgba(255,244,210,0)');
          ctx.fillStyle = mg; ctx.fillRect(mx - 120, my - 120, 240, 240);
          ctx.save();
          ctx.beginPath(); ctx.arc(mx, my, 22, 0, 6.283); ctx.clip();
          ctx.fillStyle = dk ? 'rgba(255,246,220,.6)' : 'rgba(140,150,200,.42)';
          ctx.fillRect(mx - 22, my - 22, 44, 44);
          ctx.globalCompositeOperation = 'destination-out';
          ctx.beginPath(); ctx.arc(mx + 10, my - 7, 19, 0, 6.283); ctx.fill();
          ctx.restore();
        }
      } else if (k === 'clear') {
        var sx = tk === 'dawn' ? 160 : tk === 'dusk' ? W - 160 : W - 120, sy = tk === 'day' ? 90 : H * 0.62, srad = ss === 'summer' ? 260 : 300;
        var sc = ss === 'summer' ? '255,212,119' : ss === 'winter' ? '198,228,255' : tk === 'day' ? '255,205,120' : '255,160,110';
        var sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, srad);
        sg.addColorStop(0, 'rgba(' + sc + ',.32)'); sg.addColorStop(1, 'rgba(' + sc + ',0)');
        ctx.fillStyle = sg; ctx.fillRect(sx - srad, sy - srad, srad * 2, srad * 2);
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 0.03);
        for (var r = 0; r < 10; r++) {
          ctx.rotate(Math.PI / 5);
          ctx.fillStyle = 'rgba(' + sc + ',0.05)';
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(srad * 0.95, -16); ctx.lineTo(srad * 0.95, 16); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
      if (k === 'cloudy' || k === 'rain' || k === 'storm') {
        for (var c = 0; c < 4; c++) {
          var cx = ((t * (8 + c * 3) + c * 400) % (W + 600)) - 300, cy = 80 + c * 60;
          ctx.save(); ctx.translate(cx, cy); ctx.scale(1.65, 0.46);
          var cg = ctx.createRadialGradient(0, 0, 0, 0, 0, 240);
          cg.addColorStop(0, k === 'storm' ? (dk ? 'rgba(127,139,186,.29)' : 'rgba(95,107,147,.27)') :
            (dk ? 'rgba(164,184,213,.17)' : 'rgba(115,137,163,.21)'));
          cg.addColorStop(1, 'rgba(150,165,185,0)');
          ctx.fillStyle = cg; ctx.fillRect(-240, -240, 480, 480); ctx.restore();
        }
      }
      if (k === 'fog') {
        for (var f2 = 0; f2 < 3; f2++) {
          var fy = H * (0.45 + f2 * 0.18), fx2 = Math.sin(t * 0.1 + f2) * 80;
          var fg = ctx.createLinearGradient(0, fy - 70, 0, fy + 70);
          fg.addColorStop(0, 'rgba(200,205,215,0)'); fg.addColorStop(0.5, dk ? 'rgba(200,205,215,.08)' : 'rgba(160,170,180,.14)'); fg.addColorStop(1, 'rgba(200,205,215,0)');
          ctx.fillStyle = fg; ctx.fillRect(fx2 - 100, fy - 70, W + 200, 140);
        }
      }

      for (var i = 0; i < deco.length; i++) {
        var d = deco[i];
        d.y += d.vy; d.x += Math.sin(t * 0.8 + d.ph) * (ss === 'autumn' ? 0.9 : 0.4); d.rot += d.vr;
        if (d.y > H + 20 || d.y < -20) { deco[i] = newDeco(false); continue; }
        ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot);
        if (ss === 'summer') {
          var ia = 0.31 + 0.18 * Math.sin(t * 1.6 + d.ph);
          ctx.strokeStyle = (dk ? 'rgba(121,237,218,' : 'rgba(28,148,131,') + ia + ')'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.ellipse(0, 0, d.s * 1.6, d.s * 0.52, 0, 0, 6.283); ctx.stroke();
          ctx.fillStyle = dk ? '#ffd18b82' : '#dc861978';
          ctx.beginPath(); ctx.arc(d.s * 0.55, -d.s * 0.65, 1.4, 0, 6.283); ctx.fill();
        } else if (ss === 'winter') {
          var ea = 0.43 + 0.14 * Math.sin(t * 1.7 + d.ph);
          ctx.strokeStyle = (dk ? 'rgba(204,227,252,' : 'rgba(88,132,181,') + ea + ')'; ctx.lineWidth = 1;
          for (var arm = 0; arm < 6; arm++) {
            ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(d.s, 0);
            ctx.moveTo(d.s * 0.45, -d.s * 0.26); ctx.lineTo(d.s * 0.72, 0); ctx.lineTo(d.s * 0.45, d.s * 0.26); ctx.stroke();
          }
        } else if (ss === 'autumn') leaf(d, t);
        else petal(d);
        ctx.restore();
      }

      if (k === 'rain' || k === 'storm') {
        var heavy = k === 'storm', lean = heavy ? 0.44 : 0.22;
        ctx.strokeStyle = heavy ? (dk ? 'rgba(201,212,255,.52)' : 'rgba(87,105,154,.48)') :
          (dk ? 'rgba(157,219,235,.44)' : 'rgba(46,109,137,.42)');
        ctx.lineWidth = heavy ? 1.55 : 1.15;
        ctx.beginPath();
        for (var p = 0; p < parts.length; p++) {
          var q = parts[p];
          q.y += q.vy; q.x += q.vy * lean;
          if (q.y > H || q.x > W + 30) {
            if (q.y > H && q.x > 0 && q.x < W && splash.length < 55) splash.push({ x: q.x, y: H - rnd(5, 45), r: 1, a: 0.5 });
            parts[p] = newPart(k, false); continue;
          }
          ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.len * lean, q.y - q.len);
        }
        ctx.stroke();
        for (var sp = splash.length - 1; sp >= 0; sp--) {
          var o = splash[sp]; o.r += 0.6; o.a -= 0.03;
          if (o.a <= 0) { splash.splice(sp, 1); continue; }
          ctx.strokeStyle = (dk ? 'rgba(180,200,230,' : 'rgba(80,110,150,') + o.a + ')';
          ctx.beginPath(); ctx.ellipse(o.x, o.y, o.r * 2, o.r * 0.6, 0, 0, 6.283); ctx.stroke();
        }
        if (heavy) drawBolt(t, dk);
      } else if (k === 'snow') {
        ctx.fillStyle = dk ? 'rgba(240,246,255,.75)' : 'rgba(120,140,175,.6)';
        for (var n2 = 0; n2 < parts.length; n2++) {
          var fl = parts[n2];
          fl.y += fl.vy; fl.x += Math.sin(t + fl.ph) * 0.5;
          if (fl.y > H + 6) { parts[n2] = newPart('snow', false); continue; }
          ctx.beginPath(); ctx.arc(fl.x, fl.y, fl.r, 0, 6.283); ctx.fill();
        }
      }
    }

    var last = 0;
    function loop(now) {
      requestAnimationFrame(loop);
      if (document.hidden || now - last < 33) return;
      last = now; draw(now);
    }
    window.addEventListener('resize', resize, { passive: true });
    resize();
    requestAnimationFrame(loop);
    return { rebuild: rebuild, flash: function () { strike(performance.now() / 1000); } };
  }
})();
