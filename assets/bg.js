/* 背景层：代码文字雨（Java / 项目逻辑短语）+ 可交互点阵 + 点击涟漪 */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var canvas = document.getElementById('bgfx');
  if (!canvas || !canvas.getContext || reduce.matches) return;
  var ctx = canvas.getContext('2d');
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  var W = 0, H = 0, pts = [], rain = [], ripples = [];
  var mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };
  var lastDraw = 0, raf = 0, scrollY = 0, sparks = [], floats = [], streaks = [], nextStreak = 0, lastMove = 0;

  /* 文字雨文案：全部为真实技术动作与项目事实，无占位乱码 */
  var WORDS = [
    'Spring Boot 启动',
    'MyBatis 映射 SQL',
    'MySQL 联合索引',
    'EXPLAIN 命中索引',
    'Redis SETNX 去重',
    'JWT 鉴权链路',
    '状态机 CAS 更新',
    '唯一索引兜底',
    'PageHelper 分页',
    'Vue 3 组件渲染',
    'axios 统一返回码',
    'FastAPI 接口',
    'SSE 流式返回',
    '大模型生成 SQL',
    '只读账号执行',
    '单条 SELECT 放行',
    'LIMIT 100 截断',
    '40 题回归评测',
    '结果正确 31 / 40',
    '10 线程 1 条入库',
    '请求 ID 幂等',
    'RabbitMQ 超时升级',
    'Docker Compose 起服务',
    'Nginx 反向代理',
    '日志表可追溯',
    '接口按角色校验'
  ];
  /* AI 时代能力短语：更醒目，点击时从点击处浮起 */
  var ABIL = ['需求拆成验收条目', '审读 AI 生成的代码', '用测试证明可用', '端到端交付上线', '手写 Agent 工具循环', '统一流式事件', '评测驱动迭代', 'README 可交接', '定位到表和接口', '并发一致性兜底'];
  var COLORS = ['18,96,69', '37,73,108', '75,57,107', '101,73,31'];
  /* 鼠标划过时浮现的 AI 模型、框架与概念 */
  var AI_TERMS = ['Transformer', 'Self-Attention', 'GPT', 'Claude', 'Gemini', 'LLaMA', 'Qwen', 'DeepSeek', 'MoE', 'RAG', 'Embedding', 'LoRA', 'RLHF', 'Diffusion', 'CNN', 'RNN', 'ResNet', 'ViT', 'BERT', 'PyTorch', 'TensorFlow', 'LangChain', 'LangGraph', 'MCP', 'Function Calling', 'Agent', 'Tokenizer', 'KV Cache', 'Softmax', 'Backprop'];
  var terms = [], lastTerm = 0, termIdx = Math.floor(Math.random() * 30), net = null;
  function hsl(h, s, l, a) { return 'hsla(' + (h % 360).toFixed(0) + ',' + s + '%,' + l + '%,' + a + ')'; }

  /* 随本地时段（html[data-time]）切换的色板：清晨暖、白天墨绿、黄昏橙、夜晚蓝 */
  function timeKey() {
    return document.documentElement.dataset.time || 'day';
  }
  var PALETTES = {
    light: { dawn: '146,100,84', day: '18,96,69', dusk: '150,86,54', night: '46,76,118' },
    dark: { dawn: '232,186,148', day: '152,221,175', dusk: '244,184,140', night: '150,196,235' }
  };
  var RAIN = {
    light: {
      dawn: ['146,100,84', '122,96,122', '96,110,140', '132,96,72'],
      day: ['18,96,69', '37,73,108', '75,57,107', '101,73,31'],
      dusk: ['150,86,54', '122,72,96', '96,82,120', '140,96,60'],
      night: ['46,76,118', '40,60,96', '62,52,108', '36,72,88']
    },
    dark: {
      dawn: ['212,168,132', '186,166,212', '150,188,212', '212,184,132'],
      day: ['152,221,175', '150,186,212', '194,168,212', '212,194,150'],
      dusk: ['244,184,140', '212,150,184', '168,158,212', '244,204,150'],
      night: ['150,196,235', '132,168,212', '176,158,212', '148,212,204']
    }
  };

  function isDark() { return document.documentElement.dataset.theme === 'dark'; }

  function palette() {
    var p = (isDark() ? PALETTES.dark : PALETTES.light)[timeKey()];
    return p || (isDark() ? '152,221,175' : '18,96,69');
  }

  function rainColors() {
    var set = (isDark() ? RAIN.dark : RAIN.light)[timeKey()];
    return set || COLORS;
  }

  function speedMul() {
    var k = timeKey();
    return k === 'night' ? 0.82 : k === 'dawn' ? 0.9 : k === 'dusk' ? 0.94 : 1.06;
  }

  function buildDots() {
    pts = [];
    var gap = W < 720 ? 34 : W < 1100 ? 42 : 48;
    var jitter = gap * 0.22;
    for (var y = gap; y < H + gap; y += gap) {
      for (var x = gap; x < W + gap; x += gap) {
        pts.push({
          x: x + (Math.random() * jitter * 2 - jitter),
          y: y + (Math.random() * jitter * 2 - jitter),
          r: 0.85 + Math.random() * 0.55,
          ph: Math.random() * Math.PI * 2
        });
      }
    }
  }

  function buildRain() {
    rain = [];
    if (W < 780) return;                 // 小屏不铺文字雨，避免压住正文
    var RCOL = rainColors();
    var sm = speedMul();
    var colW = W < 1100 ? 190 : 230;
    var cols = Math.floor(W / colW);
    for (var i = 0; i < cols; i++) {
      var items = [];
      var y0 = Math.random() * (H + 200) - 100;   // 初始铺满整屏，避免开场空白
      var yy0 = y0;
      for (var k = 0; k < 4; k++) {
        var ab = (i + k) % 4 === 1;
        items.push({ t: ab ? ABIL[(i * 3 + k) % ABIL.length] : WORDS[(i * 5 + k * 3) % WORDS.length], y: yy0, ab: ab });
        yy0 += 120 + Math.random() * 220;     // 间距随机拉开，避免扎堆
      }
      rain.push({
        x: i * colW + 10 + Math.random() * (colW * 0.45),
        items: items,
        speed: (0.35 + Math.random() * 0.55) * sm,
        color: RCOL[i % RCOL.length],
        hue: (i * 57) % 360
      });
    }
  }

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildDots();
    buildRain();
    draw(performance.now());
  }

  var R = 168, NEAR = 74;

  /* 缓慢漂移的天光：清晨暖橙、白天淡绿、黄昏橙红、夜晚蓝紫 */
  var GLOW = {
    light: { dawn: '255,190,150', day: '140,200,160', dusk: '255,170,120', night: '150,170,230' },
    dark: { dawn: '255,170,120', day: '120,200,150', dusk: '255,150,100', night: '120,140,235' }
  };

  function draw(now) {
    var rgb = palette();
    var t = now / 1000;
    ctx.clearRect(0, 0, W, H);

    var gk = timeKey();
    var gcol = (isDark() ? GLOW.dark : GLOW.light)[gk] || '140,200,160';
    var gx = W * (0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.03)));
    var gy = H * (0.12 + 0.1 * Math.cos(t * 0.021));
    var gr = Math.max(W, H) * 0.52;
    var gg = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
    gg.addColorStop(0, 'rgba(' + gcol + ',' + (isDark() ? 0.1 : 0.065) + ')');
    gg.addColorStop(1, 'rgba(' + gcol + ',0)');
    ctx.fillStyle = gg;
    ctx.fillRect(0, 0, W, H);

    /* ---- 极光色块：三团色光缓慢漂移，色相随时间连续变化 ---- */
    var dk = isDark(), base = { dawn: 20, day: 150, dusk: 15, night: 225 }[gk] || 150;
    var sea = document.documentElement.dataset.season;
    if (sea === 'summer') base = 185; else if (sea === 'winter') base = 22; else if (sea === 'spring') base = 330;
    for (var bI = 0; bI < 3; bI++) {
      var hu = base + bI * 70 + t * 4;
      var bx = W * (0.5 + 0.42 * Math.sin(t * (0.021 + bI * 0.007) + bI * 2.1));
      var by = H * (0.5 + 0.38 * Math.cos(t * (0.017 + bI * 0.005) + bI * 1.3));
      var br = Math.max(W, H) * (0.34 + 0.06 * Math.sin(t * 0.05 + bI));
      var bg2 = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      bg2.addColorStop(0, hsl(hu, dk ? 70 : 75, dk ? 55 : 62, dk ? 0.09 : 0.075));
      bg2.addColorStop(1, hsl(hu, 70, 60, 0));
      ctx.fillStyle = bg2;
      ctx.fillRect(0, 0, W, H);
    }

    /* ---- 空闲时的流星：一段时间不操作就偶尔划过 ---- */
    if (now > nextStreak) {
      nextStreak = now + 3500 + Math.random() * 5000;
      if (now - lastMove > 1500) streaks.push({ x: Math.random() * W * 0.8, y: Math.random() * H * 0.4, vx: 7 + Math.random() * 4, vy: 2.5 + Math.random() * 2, a: 1, hu: base + Math.random() * 120 });
    }
    for (var sI = streaks.length - 1; sI >= 0; sI--) {
      var st = streaks[sI];
      st.x += st.vx; st.y += st.vy; st.a -= 0.012;
      if (st.a <= 0 || st.x > W + 60) { streaks.splice(sI, 1); continue; }
      var lg = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 16, st.y - st.vy * 16);
      lg.addColorStop(0, hsl(st.hu, 85, dk ? 75 : 55, st.a * 0.7));
      lg.addColorStop(1, hsl(st.hu, 85, 60, 0));
      ctx.strokeStyle = lg; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(st.x, st.y); ctx.lineTo(st.x - st.vx * 16, st.y - st.vy * 16); ctx.stroke();
    }

    if (mouse.active) {
      mouse.x += (mouse.tx - mouse.x) * 0.14;
      mouse.y += (mouse.ty - mouse.y) * 0.14;
    }

    /* ---- 文字雨：整列缓慢下落，鼠标附近提亮 ---- */
    var FONT = '13px ui-monospace, "Cascadia Code", Consolas, monospace';
    var FONTB = '600 14px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textBaseline = 'top';
    var offset = scrollY * 0.04;
    for (var c = 0; c < rain.length; c++) {
      var col = rain[c];
      col.items.forEach(function (item) {
        item.y += col.speed;
        if (item.y > H + 40) item.y = -60 - Math.random() * 260;
        var yy = item.y - offset;
        if (yy < -24 || yy > H + 24) return;
        var d = mouse.active ? Math.hypot(col.x - mouse.x, yy - mouse.y) : 1e9;
        var hot = d < 250 ? (1 - d / 250) : 0;
        var a = (timeKey() === 'night' ? 0.19 : timeKey() === 'dusk' ? 0.175 : 0.155) + hot * 0.35;
        var dxm = 0;
        if (hot > 0) dxm = (col.x - mouse.x) * hot * 0.12;   // 靠近鼠标时轻轻让开
        if (item.ab) {
          ctx.font = FONTB;
          ctx.fillStyle = hsl(col.hue + t * 8, dk ? 75 : 65, dk ? 72 : 40, Math.min(0.62, a * 1.55));
        } else {
          ctx.font = FONT;
          ctx.fillStyle = 'rgba(' + col.color + ',' + a.toFixed(3) + ')';
        }
        ctx.fillText(item.t, col.x + dxm, yy);
      });
    }

    /* ---- 鼠标光斑 ---- */
    if (mouse.active) {
      var glow = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 230);
      glow.addColorStop(0, 'rgba(' + rgb + ',0.055)');
      glow.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = glow;
      ctx.fillRect(mouse.x - 230, mouse.y - 230, 460, 460);
    }

    /* ---- 点阵 ---- */
    var hotPts = [];
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      var dy = p.y + Math.sin(t * 0.55 + p.ph) * 1.3;
      var d = mouse.active ? Math.hypot(p.x - mouse.x, dy - mouse.y) : 1e9;
      var near = d < R;
      var k = near ? 1 - d / R : 0;
      var tw = timeKey() === 'night' ? Math.sin(t * 1.7 + p.ph) * 0.07 : 0;
      var alpha = near ? 0.14 + k * 0.5 : 0.13 + tw;
      var rad = near ? p.r + k * 1.7 : p.r + (timeKey() === 'night' ? Math.max(0, tw) * 1.4 : 0);
      ctx.beginPath();
      ctx.fillStyle = 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')';
      ctx.arc(p.x, dy, rad, 0, Math.PI * 2);
      ctx.fill();
      if (near) hotPts.push({ x: p.x, y: dy, d: d });
    }

    /* ---- 局部连线 ---- */
    ctx.lineWidth = 0.7;
    for (var a = 0; a < hotPts.length; a++) {
      for (var b = a + 1; b < hotPts.length; b++) {
        var dist = Math.hypot(hotPts[a].x - hotPts[b].x, hotPts[a].y - hotPts[b].y);
        if (dist < NEAR) {
          ctx.strokeStyle = 'rgba(' + rgb + ',' + ((1 - dist / NEAR) * 0.2).toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(hotPts[a].x, hotPts[a].y);
          ctx.lineTo(hotPts[b].x, hotPts[b].y);
          ctx.stroke();
        }
      }
    }

    /* ---- 鼠标牵引线 ---- */
    if (mouse.active && hotPts.length) {
      var best = hotPts[0];
      for (var c2 = 1; c2 < hotPts.length; c2++) if (hotPts[c2].d < best.d) best = hotPts[c2];
      if (best.d < R) {
        ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.28 * (1 - best.d / R)).toFixed(3) + ')';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(mouse.x, mouse.y);
        ctx.lineTo(best.x, best.y);
        ctx.stroke();
      }
    }

    /* ---- 涟漪 ---- */
    for (var r = ripples.length - 1; r >= 0; r--) {
      var rp = ripples[r];
      rp.rad += 3.4;
      rp.a -= 0.018;
      if (rp.a <= 0) { ripples.splice(r, 1); continue; }
      ctx.strokeStyle = 'rgba(' + rgb + ',' + (rp.a * 0.4).toFixed(3) + ')';
      ctx.lineWidth = 1 + rp.a * 1.6;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    /* ---- 鼠标附近的小型神经网络：3-4-3-2 层，信号沿连线流动 ---- */
    var idle = now - lastMove;
    if (mouse.active && idle < 2200) {
      var fadeN = Math.max(0, Math.min(1, 1 - (idle - 1200) / 1000));
      if (!net) net = { L: [3, 4, 3, 2] };
      var L = net.L, gapX = 34, spanY = 30, cxN = mouse.x + 26, cyN = mouse.y + 18;
      var nodes = [];
      for (var li = 0; li < L.length; li++) {
        var col2 = [];
        for (var ni = 0; ni < L[li]; ni++) col2.push({ x: cxN + li * gapX, y: cyN + (ni - (L[li] - 1) / 2) * spanY * 0.9 + Math.sin(t * 2 + li + ni) * 2 });
        nodes.push(col2);
      }
      var hueN = (t * 40) % 360;
      ctx.lineWidth = 0.8;
      for (var l2 = 0; l2 < nodes.length - 1; l2++) {
        for (var u = 0; u < nodes[l2].length; u++) {
          for (var w = 0; w < nodes[l2 + 1].length; w++) {
            var A = nodes[l2][u], B = nodes[l2 + 1][w];
            ctx.strokeStyle = hsl(hueN + l2 * 50, 80, dk ? 70 : 48, 0.22 * fadeN);
            ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
            var ph = (t * 1.6 + u * 0.37 + w * 0.61 + l2 * 0.5) % 1;
            ctx.fillStyle = hsl(hueN + l2 * 50 + 30, 90, dk ? 75 : 50, 0.8 * fadeN);
            ctx.beginPath(); ctx.arc(A.x + (B.x - A.x) * ph, A.y + (B.y - A.y) * ph, 1.4, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      for (var l3 = 0; l3 < nodes.length; l3++) {
        for (var v2 = 0; v2 < nodes[l3].length; v2++) {
          var N = nodes[l3][v2];
          ctx.fillStyle = isDark() ? 'rgba(17,26,22,' + fadeN + ')' : 'rgba(255,255,255,' + fadeN + ')';
          ctx.strokeStyle = hsl(hueN + l3 * 50, 80, dk ? 70 : 45, 0.85 * fadeN);
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(N.x, N.y, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
      ctx.lineWidth = 0.8;
    }

    /* ---- 浮现的 AI 名词：沿鼠标轨迹冒出，慢慢上飘淡出 ---- */
    ctx.textAlign = 'center';
    for (var tI = terms.length - 1; tI >= 0; tI--) {
      var tm = terms[tI];
      tm.x += tm.vx; tm.y += tm.vy; tm.a -= 0.008;
      if (tm.a <= 0) { terms.splice(tI, 1); continue; }
      var sc2 = Math.min(1, (1 - tm.a) * 6);
      ctx.font = '600 ' + (11 + sc2 * 2).toFixed(1) + 'px ui-monospace, "Cascadia Code", Consolas, monospace';
      ctx.fillStyle = hsl(tm.hu, 85, dk ? 74 : 42, Math.min(0.9, tm.a));
      ctx.fillText(tm.t, tm.x, tm.y);
    }
    ctx.textAlign = 'start';

    /* ---- 彩色火花（点击迸发） ---- */
    for (var q = sparks.length - 1; q >= 0; q--) {
      var sp = sparks[q];
      sp.x += sp.vx; sp.y += sp.vy; sp.vx *= 0.96; sp.vy = sp.vy * 0.96 + 0.03; sp.a -= sp.fade;
      if (sp.a <= 0) { sparks.splice(q, 1); continue; }
      ctx.fillStyle = hsl(sp.hu, 85, dk ? 70 : 52, sp.a);
      ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); ctx.fill();
    }

    /* ---- 点击浮起的能力短语 ---- */
    ctx.textAlign = 'center';
    for (var fI = floats.length - 1; fI >= 0; fI--) {
      var fl = floats[fI];
      fl.y -= 0.7; fl.a -= 0.009;
      if (fl.a <= 0) { floats.splice(fI, 1); continue; }
      ctx.font = '700 15px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = hsl(fl.hu, 80, dk ? 75 : 40, Math.min(1, fl.a * 1.4));
      ctx.fillText(fl.t, fl.x, fl.y);
    }
    ctx.textAlign = 'start';
  }

  var lastTime = timeKey();
  var lastTheme = document.documentElement.dataset.theme || '';
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (document.hidden) return;
    if (timeKey() !== lastTime || (document.documentElement.dataset.theme || '') !== lastTheme) {
      lastTime = timeKey();
      lastTheme = document.documentElement.dataset.theme || '';
      buildRain();
    }
    if (now - lastDraw < 33) return;
    lastDraw = now;
    draw(now);
  }

  window.addEventListener('resize', function () { resize(); }, { passive: true });
  window.addEventListener('scroll', function () { scrollY = window.scrollY || 0; }, { passive: true });
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    mouse.tx = e.clientX; mouse.ty = e.clientY;
    lastMove = performance.now();
    if (!mouse.active) { mouse.active = true; mouse.x = e.clientX; mouse.y = e.clientY; }
    var nowT = performance.now(), dm = Math.hypot(e.movementX || 0, e.movementY || 0);
    if (nowT - lastTerm > 260 && dm > 2 && terms.length < 9) {
      lastTerm = nowT;
      var ang2 = Math.random() * Math.PI * 2;
      terms.push({ t: AI_TERMS[termIdx++ % AI_TERMS.length], x: e.clientX - 30 + Math.cos(ang2) * 20, y: e.clientY - 16, vx: Math.cos(ang2) * 0.25, vy: -0.35 - Math.random() * 0.3, a: 1, hu: (nowT / 25) % 360 });
    }
  }, { passive: true });
  window.addEventListener('pointerleave', function () { mouse.active = false; });
  window.addEventListener('pointerdown', function (e) {
    ripples.push({ x: e.clientX, y: e.clientY, rad: 6, a: 0.9 });
    lastMove = performance.now();
    var h0 = Math.random() * 360;
    for (var n = 0; n < 26; n++) {
      var ang = Math.PI * 2 * n / 26, v = 2 + Math.random() * 3.5;
      sparks.push({ x: e.clientX, y: e.clientY, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, r: 1.4 + Math.random() * 2, a: 0.95, fade: 0.02, hu: h0 + n * 9 });
    }
    var tgt = e.target;
    if (!(tgt.closest && tgt.closest('a,button,input,textarea,select,summary,dialog,video,label'))) {
      floats.push({ t: ABIL[Math.floor(Math.random() * ABIL.length)], x: e.clientX, y: e.clientY - 14, a: 1, hu: h0 });
      if (floats.length > 6) floats.shift();
    }
    mouse.active = true;
    mouse.tx = e.clientX; mouse.ty = e.clientY;
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });

  resize();
  raf = requestAnimationFrame(loop);
})();
