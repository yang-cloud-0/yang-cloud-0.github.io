/* 氛围层：按季节、本地时间和银川实时天气切换背景元素（雨 / 雪 / 星空 / 冰晶 / 暖光 / 花瓣 / 落叶），并提供可开关的雨声 */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 季节：北方气候，11 月到 2 月按冬季处理 ---------- */
  function seasonOf(m) {
    if (m >= 2 && m <= 4) return 'spring';
    if (m >= 5 && m <= 7) return 'summer';
    if (m >= 8 && m <= 9) return 'autumn';
    return 'winter';
  }
  var SEASON_NAME = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
  var season = seasonOf(new Date().getMonth());
  root.dataset.season = season;

  /* ---------- 天气：Open-Meteo（无需密钥），地点固定为银川 ---------- */
  var W_NAME = { clear: '晴', cloudy: '多云', fog: '雾', rain: '雨', snow: '雪', storm: '雷雨' };
  var W_ICON = { clear: '☀', cloudy: '☁', fog: '〰', rain: '☂', snow: '❄', storm: '⚡' };
  function kind(code) {
    if (code === 0 || code === 1) return 'clear';
    if (code === 2 || code === 3) return 'cloudy';
    if (code === 45 || code === 48) return 'fog';
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
    if (code >= 95) return 'storm';
    return 'cloudy';
  }
  var live = { kind: null, temp: null };
  var mode = 'auto';                       // auto / clear / rain / snow
  var MODES = ['auto', 'clear', 'rain', 'snow'];
  var MODE_NAME = { auto: '实时', clear: '晴', rain: '雨', snow: '雪' };
  function scene() { return mode === 'auto' ? (live.kind || 'clear') : mode; }

  /* ---------- 小组件 ---------- */
  var box = document.createElement('div');
  box.className = 'amb';
  box.innerHTML =
    '<span class="amb-ico" aria-hidden="true">☀</span>' +
    '<span class="amb-txt"><b class="amb-time">--:--</b><span class="amb-wx">银川 · 读取天气…</span></span>' +
    '<button type="button" class="amb-btn amb-scene" title="切换背景天气">场景：实时</button>' +
    '<button type="button" class="amb-btn amb-snd" aria-pressed="false" title="播放 / 关闭雨声">♪ 雨声</button>';
  document.body.appendChild(box);
  var elIco = box.querySelector('.amb-ico'), elTime = box.querySelector('.amb-time'), elWx = box.querySelector('.amb-wx');
  var bScene = box.querySelector('.amb-scene'), bSnd = box.querySelector('.amb-snd');

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function render() {
    var d = new Date(), k = scene();
    elTime.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
    var wx = live.kind ? W_NAME[live.kind] + (live.temp != null ? ' ' + Math.round(live.temp) + '°C' : '') : '天气未知';
    elWx.textContent = '银川 · ' + wx + ' · ' + SEASON_NAME[season] + '季' + (mode === 'auto' ? '' : ' · 演示' + MODE_NAME[mode]);
    elIco.textContent = W_ICON[k] || '☀';
    root.dataset.weather = k;
    bScene.textContent = '场景：' + MODE_NAME[mode];
  }
  setInterval(render, 20000);
  render();

  fetch('https://api.open-meteo.com/v1/forecast?latitude=38.49&longitude=106.23&current=temperature_2m,weather_code&timezone=Asia%2FShanghai')
    .then(function (r) { return r.json(); })
    .then(function (j) {
      if (j && j.current) { live.kind = kind(j.current.weather_code); live.temp = j.current.temperature_2m; }
      render(); rebuild();
    })
    .catch(function () { render(); });

  bScene.addEventListener('click', function () {
    mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
    render(); rebuild();
  });

  /* ---------- 雨声：WebAudio 合成（滤波噪声 + 随机雨滴），需用户点击才会播放 ---------- */
  var ac = null, master = null, dropTimer = 0, on = false;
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
    master.gain.setTargetAtTime(0.5, ac.currentTime, 0.8);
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
    on = true; bSnd.setAttribute('aria-pressed', 'true'); bSnd.textContent = '♪ 雨声 开';
  }
  function stopSound() {
    on = false; clearInterval(dropTimer);
    if (ac) master.gain.setTargetAtTime(0, ac.currentTime, 0.4);
    bSnd.setAttribute('aria-pressed', 'false'); bSnd.textContent = '♪ 雨声';
  }
  bSnd.addEventListener('click', function () {
    if (on) { stopSound(); try { localStorage.setItem('amb-sound', '0'); } catch (e) {} }
    else { startSound(); try { localStorage.setItem('amb-sound', '1'); } catch (e) {} }
  });
  /* 上次开着雨声：浏览器不允许自动播放，等访客第一次点击页面时再接上 */
  try {
    if (localStorage.getItem('amb-sound') === '1') {
      window.addEventListener('pointerdown', function once(e) {
        window.removeEventListener('pointerdown', once);
        if (!on && !(e.target.closest && e.target.closest('.amb-snd'))) startSound();
      });
    }
  } catch (e) {}

  if (reduce) return;

  /* ---------- 画布 ---------- */
  var cv = document.createElement('canvas');
  cv.id = 'ambfx'; cv.setAttribute('aria-hidden', 'true');
  var bg = document.getElementById('bgfx');
  if (bg && bg.parentNode) bg.parentNode.insertBefore(cv, bg); else document.body.insertBefore(cv, document.body.firstChild);
  var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W = 0, H = 0;
  var parts = [], deco = [], stars = [], splash = [], flash = 0;

  function dark() { return root.dataset.theme === 'dark'; }
  function night() { var t = root.dataset.time; return t === 'night' || t === 'dusk'; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function rebuild() {
    parts = []; deco = []; stars = [];
    var k = scene(), small = W < 720;
    var n = k === 'rain' || k === 'storm' ? (small ? 70 : 150) : k === 'snow' ? (small ? 50 : 110) : 0;
    for (var i = 0; i < n; i++) parts.push(newPart(k, true));
    if ((k === 'clear' || k === 'cloudy') && night()) {
      for (var s = 0; s < (small ? 40 : 90); s++) stars.push({ x: Math.random() * W, y: Math.random() * H * 0.6, r: rnd(0.4, 1.4), ph: Math.random() * 6.28 });
    }
    var dn = small ? 10 : 22;
    for (var j = 0; j < dn; j++) deco.push(newDeco(true));
  }
  function newPart(k, init) {
    if (k === 'snow') return { k: 'snow', x: Math.random() * W, y: init ? Math.random() * H : -10, r: rnd(1, 3.2), vy: rnd(0.4, 1.1), ph: Math.random() * 6.28 };
    return { k: 'rain', x: Math.random() * (W + 200) - 100, y: init ? Math.random() * H : rnd(-H * 0.3, -10), len: rnd(10, 22), vy: rnd(9, 15) };
  }
  /* 季节点缀：夏 冰晶、冬 暖光余烬、春 花瓣、秋 落叶 */
  function newDeco(init) {
    var d = { x: Math.random() * W, y: init ? Math.random() * H : (season === 'winter' ? H + 10 : -10), s: rnd(3, 7), ph: Math.random() * 6.28, rot: Math.random() * 6.28 };
    if (season === 'winter') { d.vy = -rnd(0.25, 0.6); d.s = rnd(1.2, 2.6); }
    else if (season === 'summer') { d.vy = rnd(0.1, 0.3); }
    else { d.vy = rnd(0.35, 0.8); }
    return d;
  }

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.floor(W * dpr); cv.height = Math.floor(H * dpr);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rebuild();
  }

  function draw(now) {
    var t = now / 1000, k = scene(), dk = dark();
    ctx.clearRect(0, 0, W, H);

    /* 季节色调：夏天偏冰蓝，冬天偏暖橙 */
    var tint = season === 'summer' ? '120,210,240' : season === 'winter' ? '255,170,100' : season === 'spring' ? '255,170,200' : '240,170,90';
    var tg = ctx.createLinearGradient(0, 0, 0, H);
    tg.addColorStop(0, 'rgba(' + tint + ',' + (dk ? 0.07 : 0.09) + ')');
    tg.addColorStop(0.5, 'rgba(' + tint + ',0)');
    ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H);

    /* 晴天白天：右上角太阳光晕；夜里：月亮与星星 */
    if (k === 'clear' || k === 'cloudy') {
      if (night()) {
        for (var s = 0; s < stars.length; s++) {
          var st = stars[s], a = 0.25 + 0.35 * Math.sin(t * 1.6 + st.ph);
          ctx.fillStyle = dk ? 'rgba(220,230,255,' + a + ')' : 'rgba(70,90,140,' + a * 0.6 + ')';
          ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 6.283); ctx.fill();
        }
        var mx = W - 140, my = 130;
        var mg = ctx.createRadialGradient(mx, my, 0, mx, my, 120);
        mg.addColorStop(0, dk ? 'rgba(255,244,210,.22)' : 'rgba(150,160,210,.18)'); mg.addColorStop(1, 'rgba(255,244,210,0)');
        ctx.fillStyle = mg; ctx.fillRect(mx - 120, my - 120, 240, 240);
        ctx.fillStyle = dk ? 'rgba(255,246,220,.5)' : 'rgba(140,150,200,.35)';
        ctx.beginPath(); ctx.arc(mx, my, 22, 0, 6.283); ctx.fill();
      } else {
        var sx = W - 120, sy = 90, sr = season === 'summer' ? 260 : 300;
        var sc = season === 'summer' ? '170,230,255' : '255,200,120';
        var sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
        sg.addColorStop(0, 'rgba(' + sc + ',' + (k === 'cloudy' ? 0.12 : 0.24) + ')'); sg.addColorStop(1, 'rgba(' + sc + ',0)');
        ctx.fillStyle = sg; ctx.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 0.03);
        for (var r = 0; r < 10; r++) {
          ctx.rotate(Math.PI / 5);
          ctx.fillStyle = 'rgba(' + sc + ',0.05)';
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sr * 0.95, -16); ctx.lineTo(sr * 0.95, 16); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
      if (k === 'cloudy') {
        for (var c = 0; c < 4; c++) {
          var cx = ((t * (8 + c * 3) + c * 400) % (W + 600)) - 300, cy = 80 + c * 60;
          var cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 220);
          cg.addColorStop(0, dk ? 'rgba(200,210,230,.07)' : 'rgba(150,165,185,.12)'); cg.addColorStop(1, 'rgba(150,165,185,0)');
          ctx.fillStyle = cg; ctx.fillRect(cx - 220, cy - 220, 440, 440);
        }
      }
    }
    if (k === 'fog') {
      var fg = ctx.createLinearGradient(0, H * 0.4, 0, H);
      fg.addColorStop(0, 'rgba(200,205,215,0)'); fg.addColorStop(1, dk ? 'rgba(200,205,215,.1)' : 'rgba(160,170,180,.16)');
      ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);
    }

    /* 季节点缀 */
    for (var i = 0; i < deco.length; i++) {
      var d = deco[i];
      d.y += d.vy; d.x += Math.sin(t * 0.8 + d.ph) * 0.4; d.rot += 0.01;
      if (d.y > H + 20 || d.y < -20) deco[i] = newDeco(false);
      ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot);
      if (season === 'summer') {
        var ia = 0.25 + 0.25 * Math.sin(t * 2 + d.ph);
        ctx.strokeStyle = dk ? 'rgba(170,235,255,' + ia + ')' : 'rgba(40,150,200,' + ia + ')'; ctx.lineWidth = 1;
        for (var a6 = 0; a6 < 3; a6++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-d.s, 0); ctx.lineTo(d.s, 0); ctx.stroke(); }
      } else if (season === 'winter') {
        var ea = 0.35 + 0.3 * Math.sin(t * 3 + d.ph);
        var eg = ctx.createRadialGradient(0, 0, 0, 0, 0, d.s * 4);
        eg.addColorStop(0, 'rgba(255,190,110,' + ea + ')'); eg.addColorStop(1, 'rgba(255,150,80,0)');
        ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(0, 0, d.s * 4, 0, 6.283); ctx.fill();
      } else {
        ctx.fillStyle = season === 'spring' ? 'rgba(255,170,200,.45)' : 'rgba(220,140,60,.42)';
        ctx.beginPath(); ctx.ellipse(0, 0, d.s, d.s * 0.55, 0, 0, 6.283); ctx.fill();
      }
      ctx.restore();
    }

    /* 雨 / 雪 */
    if (k === 'rain' || k === 'storm') {
      ctx.strokeStyle = dk ? 'rgba(180,205,235,.42)' : 'rgba(70,100,145,.4)'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (var p = 0; p < parts.length; p++) {
        var q = parts[p];
        q.y += q.vy; q.x += q.vy * 0.18;
        if (q.y > H) {
          if (splash.length < 60) splash.push({ x: q.x, y: H - rnd(2, 30), r: 1, a: 0.5 });
          parts[p] = newPart('rain', false); continue;
        }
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
      ctx.fillStyle = dk ? 'rgba(240,246,255,.7)' : 'rgba(130,150,180,.55)';
      for (var n2 = 0; n2 < parts.length; n2++) {
        var f = parts[n2];
        f.y += f.vy; f.x += Math.sin(t + f.ph) * 0.5;
        if (f.y > H + 6) { parts[n2] = newPart('snow', false); continue; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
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
})();
