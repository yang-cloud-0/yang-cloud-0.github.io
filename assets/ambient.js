/* 氛围层：季节 × 时段 × 天气。默认跟随本地时间、北方季节和银川实时天气，也可以在「氛围控制台」里手动调节 */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------------- 状态 ---------------- */
  var SEASONS = [
    { id: 'spring', name: '春', desc: '花瓣 · 粉绿' },
    { id: 'summer', name: '夏', desc: '冰晶 · 冰蓝' },
    { id: 'autumn', name: '秋', desc: '落叶 · 琥珀' },
    { id: 'winter', name: '冬', desc: '暖光 · 余烬' }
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
  var W_ICON = { clear: '☀', cloudy: '☁', fog: '〰', rain: '☂', snow: '❄', storm: '⚡' };
  function autoSeason(m) { return m >= 2 && m <= 4 ? 'spring' : m >= 5 && m <= 7 ? 'summer' : m >= 8 && m <= 9 ? 'autumn' : 'winter'; }
  function autoTime(h) { return h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night'; }
  var st = { season: null, time: null, weather: 'auto' };   // null = 自动
  var live = { kind: null, temp: null, ok: false };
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

  /* ---------------- 实时天气（Open-Meteo，地点：银川） ---------------- */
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
      '<span class="amb-ico" aria-hidden="true">☀</span><span class="amb-txt"><b class="amb-time">--:--</b><span class="amb-wx">银川</span></span><span class="amb-caret" aria-hidden="true">⌃</span>' +
    '</button>' +
    '<div class="amb-panel" id="amb-panel" role="dialog" aria-label="氛围控制台" hidden>' +
      '<div class="amb-head"><b>氛围控制台</b><span>季节 × 时段 × 天气，默认跟随真实时间与银川天气</span></div>' +
      '<div class="amb-dial" aria-hidden="true"><svg viewBox="0 0 240 92"><defs><linearGradient id="ambg" x1="0" x2="1"><stop offset="0" stop-color="#3b4a7a"/><stop offset=".22" stop-color="#f3a46b"/><stop offset=".33" stop-color="#ffd36b"/><stop offset=".7" stop-color="#ffd36b"/><stop offset=".8" stop-color="#f08a5d"/><stop offset=".92" stop-color="#5b4f8f"/><stop offset="1" stop-color="#3b4a7a"/></linearGradient></defs>' +
        '<path d="M14 82 A106 72 0 0 1 226 82" fill="none" stroke="url(#ambg)" stroke-width="7" stroke-linecap="round" opacity=".9"/>' +
        '<g class="amb-ticks"></g><circle class="amb-sun" r="9" cx="120" cy="10"/><text class="amb-clock" x="120" y="80" text-anchor="middle">--:--</text></svg></div>' +
      '<div class="amb-row"><span class="amb-lab">时段</span><div class="amb-chips" data-k="time"></div></div>' +
      '<div class="amb-row"><span class="amb-lab">季节</span><div class="amb-chips" data-k="season"></div></div>' +
      '<div class="amb-row"><span class="amb-lab">天气</span><div class="amb-chips" data-k="weather"></div></div>' +
      '<div class="amb-row"><span class="amb-lab">声音</span><div class="amb-snd-row"><button type="button" class="amb-chip amb-snd" aria-pressed="false">♪ 雨声</button><input type="range" class="amb-vol" min="0" max="100" value="55" aria-label="雨声音量"></div></div>' +
      '<p class="amb-foot"><span class="amb-live">读取银川天气…</span><button type="button" class="amb-reset">全部跟随真实</button></p>' +
    '</div>';
  document.body.appendChild(box);
  var pill = $('.amb-pill', box), panel = $('.amb-panel', box);
  var fx = null;

  function chips(k, list) {
    var host = $('.amb-chips[data-k="' + k + '"]', box);
    var html = (k === 'weather' ? '' : '<button type="button" class="amb-chip" data-v="">自动</button>');
    list.forEach(function (o) { html += '<button type="button" class="amb-chip" data-v="' + o.id + '">' + o.name + (o.desc ? '<small>' + o.desc + '</small>' : '') + '</button>'; });
    host.innerHTML = html;
    $$('.amb-chip', host).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.dataset.v;
        if (k === 'weather') st.weather = v; else st[k] = v || null;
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

  function refresh(rebuildFx) {
    apply();
    var d = new Date(), k = scene(), ss = season();
    var hh = st.time ? MID[st.time] : d.getHours() + d.getMinutes() / 60;
    $('.amb-time', box).textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
    var name = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' }[ss];
    var tn = TIMES.filter(function (x) { return x.id === timeK(); })[0].name;
    $('.amb-wx', box).textContent = (W_NAME[k] || '晴') + ' · ' + name + ' · ' + tn + (live.ok && st.weather === 'auto' ? ' · ' + Math.round(live.temp) + '°C' : '');
    $('.amb-ico', box).textContent = W_ICON[k] || '☀';
    var p = arcPos(hh);
    sun.setAttribute('cx', p.x.toFixed(1)); sun.setAttribute('cy', p.y.toFixed(1));
    sun.setAttribute('class', 'amb-sun' + (timeK() === 'night' ? ' moon' : ''));
    clock.textContent = st.time ? tn + '（手动）' : pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' · ' + tn;
    $('.amb-live', box).textContent = live.ok ? '银川实时：' + W_NAME[live.kind] + ' ' + Math.round(live.temp) + '°C · Open-Meteo' : '实时天气暂不可用，按晴天显示';
    $$('.amb-chips', box).forEach(function (host) {
      var kk = host.dataset.k, cur = kk === 'weather' ? st.weather : (st[kk] || '');
      $$('.amb-chip', host).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === cur ? 'true' : 'false'); });
    });
    if (rebuildFx && fx) fx.rebuild();
  }
  setInterval(function () { refresh(false); }, 20000);

  function openPanel(v) {
    panel.hidden = !v; pill.setAttribute('aria-expanded', String(v)); box.classList.toggle('open', v);
  }
  pill.addEventListener('click', function () { openPanel(panel.hidden); });
  document.addEventListener('pointerdown', function (e) { if (!panel.hidden && !box.contains(e.target)) openPanel(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { openPanel(false); pill.focus(); } });
  $('.amb-reset', box).addEventListener('click', function () { st.season = null; st.time = null; st.weather = 'auto'; refresh(true); });

  /* ---------------- 雨声：WebAudio 合成（滤波噪声 + 随机雨滴），点击后才播放 ---------------- */
  var bSnd = $('.amb-snd', box), vol = $('.amb-vol', box);
  var ac = null, master = null, dropTimer = 0, on = false;
  function level() { return (+vol.value / 100) * 0.9; }
  function startSound() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ac) {
      ac = new AC();
      master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      var len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0), last = 0;
      for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = w * 0.5 + last * 3; }
      var src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      var hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 350;
      var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
      var g = ac.createGain(); g.gain.value = 0.32;
      src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(master); src.start();
    }
    ac.resume();
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setTargetAtTime(level(), ac.currentTime, 0.8);
    clearInterval(dropTimer);
    dropTimer = setInterval(function () {
      if (!on || Math.random() < 0.35) return;
      var o = ac.createOscillator(), gg = ac.createGain(), t = ac.currentTime;
      o.type = 'sine'; o.frequency.setValueAtTime(1800 + Math.random() * 2200, t);
      o.frequency.exponentialRampToValueAtTime(400 + Math.random() * 300, t + 0.05);
      gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(0.05 + Math.random() * 0.05, t + 0.004);
      gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
      o.connect(gg); gg.connect(master); o.start(t); o.stop(t + 0.08);
    }, 90);
    on = true; bSnd.setAttribute('aria-pressed', 'true'); bSnd.textContent = '♪ 雨声 开'; box.classList.add('sound');
  }
  function stopSound() {
    on = false; clearInterval(dropTimer);
    if (ac) master.gain.setTargetAtTime(0, ac.currentTime, 0.4);
    bSnd.setAttribute('aria-pressed', 'false'); bSnd.textContent = '♪ 雨声'; box.classList.remove('sound');
  }
  bSnd.addEventListener('click', function () {
    if (on) stopSound(); else startSound();
    try { localStorage.setItem('amb-sound', on ? '1' : '0'); } catch (e) {}
  });
  vol.addEventListener('input', function () { if (on && ac) master.gain.setTargetAtTime(level(), ac.currentTime, 0.1); });
  try {
    if (localStorage.getItem('amb-sound') === '1') {
      window.addEventListener('pointerdown', function once(e) {
        window.removeEventListener('pointerdown', once);
        if (!on && !(e.target.closest && e.target.closest('.amb-snd'))) startSound();
      });
    }
  } catch (e) {}

  /* ---------------- 画布特效 ---------------- */
  if (!reduce) fx = makeFx();
  refresh(true);
  fetch('https://api.open-meteo.com/v1/forecast?latitude=38.49&longitude=106.23&current=temperature_2m,weather_code&timezone=Asia%2FShanghai')
    .then(function (r) { return r.json(); })
    .then(function (j) { if (j && j.current) { live.kind = kind(j.current.weather_code); live.temp = j.current.temperature_2m; live.ok = true; } refresh(true); })
    .catch(function () { refresh(false); });

  function makeFx() {
    var cv = document.createElement('canvas');
    cv.id = 'ambfx'; cv.setAttribute('aria-hidden', 'true');
    var bg = document.getElementById('bgfx');
    if (bg && bg.parentNode) bg.parentNode.insertBefore(cv, bg); else document.body.insertBefore(cv, document.body.firstChild);
    var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W = 0, H = 0;
    var parts = [], deco = [], stars = [], splash = [], flash = 0, curSeason = '';
    function dark() { return root.dataset.theme === 'dark'; }
    function rnd(a, b) { return a + Math.random() * (b - a); }

    function newPart(k, init) {
      if (k === 'snow') return { x: Math.random() * W, y: init ? Math.random() * H : -10, r: rnd(1, 3.2), vy: rnd(0.4, 1.1), ph: Math.random() * 6.28 };
      return { x: Math.random() * (W + 200) - 100, y: init ? Math.random() * H : rnd(-H * 0.3, -10), len: rnd(10, 22), vy: rnd(9, 15) };
    }
    var LEAF = ['232,120,48', '214,82,52', '238,170,60', '196,112,40'];
    var PETAL = ['255,182,206', '255,214,226', '252,160,190', '255,236,240'];
    function newDeco(init) {
      var s = curSeason;
      var d = { x: Math.random() * W, y: init ? Math.random() * H : (s === 'winter' ? H + 10 : -14), s: rnd(4, 8), ph: Math.random() * 6.28, rot: Math.random() * 6.28, vr: rnd(-0.03, 0.03) };
      if (s === 'winter') { d.vy = -rnd(0.25, 0.6); d.s = rnd(1.2, 2.6); }
      else if (s === 'summer') { d.vy = rnd(0.1, 0.3); }
      else if (s === 'autumn') { d.vy = rnd(0.5, 1.0); d.c = LEAF[Math.floor(Math.random() * LEAF.length)]; d.s = rnd(6, 10); }
      else { d.vy = rnd(0.35, 0.75); d.c = PETAL[Math.floor(Math.random() * PETAL.length)]; }
      return d;
    }
    function rebuild() {
      curSeason = season();
      parts = []; deco = []; stars = [];
      var k = scene(), small = W < 720;
      var n = k === 'rain' || k === 'storm' ? (small ? 70 : 150) : k === 'snow' ? (small ? 50 : 110) : 0;
      for (var i = 0; i < n; i++) parts.push(newPart(k === 'snow' ? 'snow' : 'rain', true));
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
      ctx.fillStyle = 'rgba(' + d.c + ',.55)';
      ctx.beginPath();
      ctx.moveTo(0, -d.s);
      ctx.quadraticCurveTo(d.s * 0.8, -d.s * 0.2, 0, d.s);
      ctx.quadraticCurveTo(-d.s * 0.8, -d.s * 0.2, 0, -d.s);
      ctx.fill();
      ctx.strokeStyle = 'rgba(' + d.c + ',.8)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(0, -d.s); ctx.lineTo(0, d.s * 1.3); ctx.stroke();
    }

    function draw(now) {
      var t = now / 1000, k = scene(), dk = dark(), tk = root.dataset.time || 'day', ss = curSeason;
      ctx.clearRect(0, 0, W, H);

      var tint = ss === 'summer' ? '120,210,240' : ss === 'winter' ? '255,170,100' : ss === 'spring' ? '255,170,200' : '240,160,80';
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

      var clearish = k === 'clear' || k === 'cloudy';
      if (tk === 'night') {
        for (var s = 0; s < stars.length; s++) {
          var sr0 = stars[s], a = (clearish ? 1 : 0.35) * (0.25 + 0.35 * Math.sin(t * 1.6 + sr0.ph));
          ctx.fillStyle = dk ? 'rgba(220,230,255,' + a + ')' : 'rgba(70,90,140,' + a * 0.6 + ')';
          ctx.beginPath(); ctx.arc(sr0.x, sr0.y, sr0.r, 0, 6.283); ctx.fill();
        }
        if (clearish) {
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
      } else if (clearish) {
        var sx = tk === 'dawn' ? 160 : tk === 'dusk' ? W - 160 : W - 120, sy = tk === 'day' ? 90 : H * 0.62, srad = ss === 'summer' ? 260 : 300;
        var sc = ss === 'summer' ? '170,230,255' : tk === 'day' ? '255,205,120' : '255,160,110';
        var sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, srad);
        sg.addColorStop(0, 'rgba(' + sc + ',' + (k === 'cloudy' ? 0.12 : 0.24) + ')'); sg.addColorStop(1, 'rgba(' + sc + ',0)');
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
          var cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 240);
          cg.addColorStop(0, dk ? 'rgba(200,210,230,.07)' : 'rgba(130,145,165,' + (k === 'cloudy' ? 0.12 : 0.16) + ')'); cg.addColorStop(1, 'rgba(150,165,185,0)');
          ctx.fillStyle = cg; ctx.fillRect(cx - 240, cy - 240, 480, 480);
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
        d.y += d.vy; d.x += Math.sin(t * 0.8 + d.ph) * (ss === 'autumn' ? 0.9 : 0.4); d.rot += d.vr || 0.01;
        if (d.y > H + 20 || d.y < -20) { deco[i] = newDeco(false); continue; }
        ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot);
        if (ss === 'summer') {
          var ia = 0.25 + 0.25 * Math.sin(t * 2 + d.ph);
          ctx.strokeStyle = dk ? 'rgba(170,235,255,' + ia + ')' : 'rgba(40,150,200,' + ia + ')'; ctx.lineWidth = 1;
          for (var a6 = 0; a6 < 3; a6++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-d.s, 0); ctx.lineTo(d.s, 0); ctx.stroke(); }
        } else if (ss === 'winter') {
          var ea = 0.35 + 0.3 * Math.sin(t * 3 + d.ph);
          var eg = ctx.createRadialGradient(0, 0, 0, 0, 0, d.s * 4);
          eg.addColorStop(0, 'rgba(255,190,110,' + ea + ')'); eg.addColorStop(1, 'rgba(255,150,80,0)');
          ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(0, 0, d.s * 4, 0, 6.283); ctx.fill();
        } else if (ss === 'autumn') leaf(d, t);
        else petal(d);
        ctx.restore();
      }

      if (k === 'rain' || k === 'storm') {
        ctx.strokeStyle = dk ? 'rgba(180,205,235,.42)' : 'rgba(70,100,145,.4)'; ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (var p = 0; p < parts.length; p++) {
          var q = parts[p];
          q.y += q.vy; q.x += q.vy * 0.18;
          if (q.y > H) { if (splash.length < 60) splash.push({ x: q.x, y: H - rnd(2, 30), r: 1, a: 0.5 }); parts[p] = newPart('rain', false); continue; }
          ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.len * 0.18, q.y - q.len);
        }
        ctx.stroke();
        for (var sp = splash.length - 1; sp >= 0; sp--) {
          var o = splash[sp]; o.r += 0.6; o.a -= 0.03;
          if (o.a <= 0) { splash.splice(sp, 1); continue; }
          ctx.strokeStyle = (dk ? 'rgba(180,200,230,' : 'rgba(80,110,150,') + o.a + ')';
          ctx.beginPath(); ctx.ellipse(o.x, o.y, o.r * 2, o.r * 0.6, 0, 0, 6.283); ctx.stroke();
        }
        if (k === 'storm') {
          if (Math.random() < 0.003) flash = 1;
          if (flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + flash * 0.25 + ')'; ctx.fillRect(0, 0, W, H); flash -= 0.06; }
        }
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
    return { rebuild: rebuild };
  }
})();
