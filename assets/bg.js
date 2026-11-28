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
  var lastDraw = 0, raf = 0, scrollY = 0;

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
  var COLORS = ['18,96,69', '37,73,108', '75,57,107', '101,73,31'];

  function palette() {
    return document.documentElement.dataset.theme === 'dark' ? '152,221,175' : '18,96,69';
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
    if (W < 780) return;                 // 小屏不铺文字雨，保证性能与干净
    var colW = W < 1100 ? 140 : 168;
    var cols = Math.floor(W / colW);
    for (var i = 0; i < cols; i++) {
      var items = [];
      var y0 = Math.random() * (H + 200) - 100;   // 初始铺满整屏，避免开场空白
      for (var k = 0; k < 6; k++) {
        items.push({ t: WORDS[(i * 5 + k * 3) % WORDS.length], y: y0 + k * 38 });
      }
      rain.push({
        x: i * colW + 14 + Math.random() * 18,
        items: items,
        speed: 0.35 + Math.random() * 0.55,
        color: COLORS[i % COLORS.length]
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

  function draw(now) {
    var rgb = palette();
    var t = now / 1000;
    ctx.clearRect(0, 0, W, H);

    if (mouse.active) {
      mouse.x += (mouse.tx - mouse.x) * 0.14;
      mouse.y += (mouse.ty - mouse.y) * 0.14;
    }

    /* ---- 文字雨：整列缓慢下落，鼠标附近提亮 ---- */
    ctx.font = '12px ui-monospace, "Cascadia Code", Consolas, monospace';
    ctx.textBaseline = 'top';
    var offset = scrollY * 0.04;
    for (var c = 0; c < rain.length; c++) {
      var col = rain[c];
      col.items.forEach(function (item) {
        item.y += col.speed;
        if (item.y > H + 40) item.y = -60;
        var yy = item.y - offset;
        if (yy < -24 || yy > H + 24) return;
        var d = mouse.active ? Math.hypot(col.x - mouse.x, yy - mouse.y) : 1e9;
        var hot = d < 250 ? (1 - d / 250) : 0;
        var a = 0.135 + hot * 0.22;
        ctx.fillStyle = 'rgba(' + col.color + ',' + a.toFixed(3) + ')';
        ctx.fillText(item.t, col.x, yy);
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
      var alpha = near ? 0.14 + k * 0.5 : 0.13;
      var rad = near ? p.r + k * 1.7 : p.r;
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
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (document.hidden) return;
    if (now - lastDraw < 33) return;
    lastDraw = now;
    draw(now);
  }

  window.addEventListener('resize', function () { resize(); }, { passive: true });
  window.addEventListener('scroll', function () { scrollY = window.scrollY || 0; }, { passive: true });
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    mouse.tx = e.clientX; mouse.ty = e.clientY;
    if (!mouse.active) { mouse.active = true; mouse.x = e.clientX; mouse.y = e.clientY; }
  }, { passive: true });
  window.addEventListener('pointerleave', function () { mouse.active = false; });
  window.addEventListener('pointerdown', function (e) {
    ripples.push({ x: e.clientX, y: e.clientY, rad: 6, a: 0.9 });
    mouse.active = true;
    mouse.tx = e.clientX; mouse.ty = e.clientY;
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });

  resize();
  raf = requestAnimationFrame(loop);
})();
