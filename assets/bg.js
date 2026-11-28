/* 背景动态点阵：鼠标 / 触摸靠近点亮并连线，点击产生涟漪 */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var canvas = document.getElementById('bgfx');
  if (!canvas || !canvas.getContext || reduce.matches) return;
  var ctx = canvas.getContext('2d');
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  var W = 0, H = 0, pts = [], ripples = [];
  var mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };
  var lastDraw = 0, raf = 0;

  function palette() {
    var dark = document.documentElement.dataset.theme === 'dark';
    return dark ? '152,221,175' : '18,96,69';
  }

  function build() {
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

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
    draw(performance.now());
  }

  var R = 168;          // 鼠标影响半径
  var NEAR = 74;        // 连线上限距离

  function draw(now) {
    var rgb = palette();
    var t = now / 1000;
    ctx.clearRect(0, 0, W, H);

    if (mouse.active) {
      mouse.x += (mouse.tx - mouse.x) * 0.14;
      mouse.y += (mouse.ty - mouse.y) * 0.14;
    }

    // 靠近鼠标的点集合，用于局部连线
    var hot = [];

    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      var dy = p.y + Math.sin(t * 0.55 + p.ph) * 1.3;
      var d = mouse.active ? Math.hypot(p.x - mouse.x, dy - mouse.y) : 1e9;
      var near = d < R;
      var k = near ? 1 - d / R : 0;
      var alpha = near ? 0.15 + k * 0.55 : 0.15;
      var rad = near ? p.r + k * 1.9 : p.r;

      ctx.beginPath();
      ctx.fillStyle = 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')';
      ctx.arc(p.x, dy, rad, 0, Math.PI * 2);
      ctx.fill();

      if (near) hot.push({ x: p.x, y: dy, d: d });
    }

    // 局部连线：热区内的点之间画细线
    ctx.lineWidth = 0.7;
    for (var a = 0; a < hot.length; a++) {
      for (var b = a + 1; b < hot.length; b++) {
        var dist = Math.hypot(hot[a].x - hot[b].x, hot[a].y - hot[b].y);
        if (dist < NEAR) {
          var al = (1 - dist / NEAR) * 0.22;
          ctx.strokeStyle = 'rgba(' + rgb + ',' + al.toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(hot[a].x, hot[a].y);
          ctx.lineTo(hot[b].x, hot[b].y);
          ctx.stroke();
        }
      }
    }

    // 鼠标与最近点之间的牵引线
    if (mouse.active && hot.length) {
      var best = hot[0];
      for (var c = 1; c < hot.length; c++) if (hot[c].d < best.d) best = hot[c];
      if (best.d < R) {
        ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.3 * (1 - best.d / R)).toFixed(3) + ')';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(mouse.x, mouse.y);
        ctx.lineTo(best.x, best.y);
        ctx.stroke();
      }
    }

    // 点击涟漪
    for (var r = ripples.length - 1; r >= 0; r--) {
      var rp = ripples[r];
      rp.rad += 3.4;
      rp.a -= 0.018;
      if (rp.a <= 0) { ripples.splice(r, 1); continue; }
      ctx.strokeStyle = 'rgba(' + rgb + ',' + (rp.a * 0.42).toFixed(3) + ')';
      ctx.lineWidth = 1 + rp.a * 1.6;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.rad, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (document.hidden) return;
    if (now - lastDraw < 33) return; // 约 30fps
    lastDraw = now;
    draw(now);
  }

  window.addEventListener('resize', function () { resize(); }, { passive: true });
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    mouse.tx = e.clientX; mouse.ty = e.clientY;
    if (!mouse.active) { mouse.active = true; mouse.x = e.clientX; mouse.y = e.clientY; }
  }, { passive: true });
  window.addEventListener('pointerleave', function () { mouse.active = false; });
  window.addEventListener('pointerdown', function (e) {
    ripples.push({ x: e.clientX, y: e.clientY, rad: 6, a: 0.9 });
    if (mouse.tx < -9000) { mouse.tx = e.clientX; mouse.ty = e.clientY; }
    mouse.active = true;
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });

  resize();
  raf = requestAnimationFrame(loop);
})();
