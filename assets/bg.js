/* 背景层：
 * 1. 文字雨：真实项目里的技术动作 + AI 时代能力短语
 * 2. 论文结构图轮播：奠基与前沿论文的核心结构（自绘示意图，非论文原图），数据沿箭头流动
 * 3. 鼠标悬停：注意力透镜，鼠标当 Query，给附近的文字雨算 softmax 权重并连线
 * 4. 点击：扩散去噪，一团噪点逐步还原成一句能力短语
 */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var canvas = document.getElementById('bgfx');
  if (!canvas || !canvas.getContext || reduce.matches) return;
  var ctx = canvas.getContext('2d');
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  var W = 0, H = 0, pts = [], rain = [], ripples = [], dens = [];
  var mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };
  var lastDraw = 0, raf = 0, scrollY = 0, streaks = [], nextStreak = 0, lastMove = 0;
  var root = document.documentElement;

  /* 文字雨文案：全部来自页面里真实的项目与做法 */
  var WORDS = [
    'Spring Boot 启动', 'MyBatis 映射 SQL', 'MySQL 联合索引', 'EXPLAIN 命中索引', 'Redis SETNX 去重',
    'JWT 鉴权链路', '状态机 CAS 更新', '唯一索引兜底', 'PageHelper 分页', 'Vue 3 组件渲染',
    'axios 统一返回码', 'FastAPI 接口', 'SSE 流式返回', '大模型生成 SQL', '只读账号执行',
    '单条 SELECT 放行', 'LIMIT 100 截断', '40 题回归评测', '结果正确 31 / 40', '10 线程 1 条入库',
    '请求 ID 幂等', 'RabbitMQ 超时升级', 'Docker Compose 起服务', 'Nginx 反向代理', '日志表可追溯',
    '接口按角色校验', 'Redisson 分布式锁', '@Version 乐观锁', '32 个测试用例', 'ReAct 工具循环',
    'tool_call 解析执行', 'OpenAI / Anthropic 流式', '3 类事件统一', 'Claude Code 协作', 'Codex 辅助排障',
    'TapTap 测试上线', 'Lua 游戏逻辑', 'README 启动说明', '16 个断言', 'git diff 逐行审'
  ];
  var ABIL = ['需求拆成验收条目', '审读 AI 生成的代码', '用测试证明可用', '端到端交付上线', '手写 Agent 工具循环',
    '统一流式事件', '评测驱动迭代', 'README 可交接', '定位到表和接口', '并发一致性兜底', 'AI 负责快，我负责对'];
  function hsl(h, s, l, a) { return 'hsla(' + (((h % 360) + 360) % 360).toFixed(0) + ',' + s + '%,' + l + '%,' + a + ')'; }
  function timeKey() { return root.dataset.time || 'day'; }
  function isDark() { return root.dataset.theme === 'dark'; }
  var PALETTES = {
    light: { dawn: '146,100,84', day: '18,96,69', dusk: '150,86,54', night: '46,76,118' },
    dark: { dawn: '232,186,148', day: '152,221,175', dusk: '244,184,140', night: '150,196,235' }
  };
  var RAIN = {
    light: {
      dawn: ['136,84,64', '110,80,120', '74,96,140', '126,86,52'],
      day: ['14,92,64', '30,66,112', '74,50,118', '104,70,20'],
      dusk: ['150,76,40', '120,60,92', '84,72,126', '138,88,40'],
      night: ['36,70,124', '34,56,104', '66,48,120', '28,80,96']
    },
    dark: {
      dawn: ['232,184,148', '200,180,232', '160,204,232', '232,200,140'],
      day: ['160,232,186', '160,200,232', '206,180,236', '232,212,160'],
      dusk: ['250,196,150', '230,164,200', '182,170,236', '250,214,160'],
      night: ['164,208,246', '146,182,232', '190,170,236', '160,228,216']
    }
  };
  function palette() { return (isDark() ? PALETTES.dark : PALETTES.light)[timeKey()] || '18,96,69'; }
  function rainColors() { return (isDark() ? RAIN.dark : RAIN.light)[timeKey()] || RAIN.light.day; }
  function speedMul() { var k = timeKey(); return k === 'night' ? 0.82 : k === 'dawn' ? 0.9 : k === 'dusk' ? 0.94 : 1.06; }
  function seasonHue() {
    var sea = root.dataset.season, base = { dawn: 20, day: 150, dusk: 15, night: 225 }[timeKey()] || 150;
    return sea === 'summer' ? 185 : sea === 'winter' ? 22 : sea === 'spring' ? 330 : sea === 'autumn' ? 30 : base;
  }

  function buildDots() {
    pts = [];
    var gap = W < 720 ? 34 : W < 1100 ? 42 : 48, jitter = gap * 0.22;
    for (var y = gap; y < H + gap; y += gap)
      for (var x = gap; x < W + gap; x += gap)
        pts.push({ x: x + (Math.random() * 2 - 1) * jitter, y: y + (Math.random() * 2 - 1) * jitter, r: 0.85 + Math.random() * 0.55, ph: Math.random() * 6.283 });
  }

  var wIdx = 0, aIdx = 0;
  function nextItem(ab) { return ab ? ABIL[aIdx++ % ABIL.length] : WORDS[wIdx++ % WORDS.length]; }
  function buildRain() {
    rain = [];
    if (W < 780) return;                 // 小屏不铺文字雨，避免压住正文
    var RCOL = rainColors(), sm = speedMul();
    var colW = W < 1100 ? 165 : 190, cols = Math.floor(W / colW);
    wIdx = Math.floor(Math.random() * WORDS.length);
    for (var i = 0; i < cols; i++) {
      var items = [], yy = Math.random() * 160 - 160;
      for (var k = 0; k < 7; k++) {
        var ab = Math.random() < 0.24;
        items.push({ t: nextItem(ab), y: yy, ab: ab, att: 0 });
        yy += 96 + Math.random() * 170;
      }
      rain.push({ x: i * colW + 8 + Math.random() * (colW * 0.4), items: items, span: yy + 60, speed: (0.32 + Math.random() * 0.5) * sm, color: RCOL[i % RCOL.length], hue: (i * 57) % 360 });
    }
  }

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildDots(); buildRain(); placeSpec();
    draw(performance.now());
  }

  /* ================= 论文结构图轮播 ================= */
  /* 每张都是按论文核心思想自绘的示意图，画布坐标 360 × 230 */
  var ink = '0,0,0', inkA = 0.2, hueS = 150;
  function S(a) { return 'rgba(' + ink + ',' + (inkA * a).toFixed(3) + ')'; }
  function C(dh, a) { return hsl(hueS + dh, 75, isDark() ? 70 : 42, inkA * a * 1.6); }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function box(x, y, w, h, label, dh, fill) {
    rr(x, y, w, h, 5);
    if (fill) { ctx.fillStyle = C(dh || 0, 0.35); ctx.fill(); }
    ctx.strokeStyle = C(dh || 0, 1); ctx.lineWidth = 1.2; ctx.stroke();
    if (label) { ctx.fillStyle = S(1.6); ctx.font = '600 10.5px ui-monospace, Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, x + w / 2, y + h / 2 + 0.5); }
  }
  function txt(s, x, y, size, a, align) { ctx.fillStyle = S(a || 1.4); ctx.font = (size || 10) + 'px ui-monospace, Consolas, monospace'; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); }
  function arrow(x1, y1, x2, y2, t, dh) {
    ctx.strokeStyle = S(1.1); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    var a = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - 6 * Math.cos(a - 0.45), y2 - 6 * Math.sin(a - 0.45)); ctx.lineTo(x2 - 6 * Math.cos(a + 0.45), y2 - 6 * Math.sin(a + 0.45)); ctx.closePath(); ctx.fillStyle = S(1.1); ctx.fill();
    if (t != null) { var p = (t % 1 + 1) % 1; ctx.fillStyle = C(dh || 40, 2.4); ctx.beginPath(); ctx.arc(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p, 2.4, 0, 6.283); ctx.fill(); }
  }
  function curve(x1, y1, cx, cy, x2, y2, t, dh) {
    ctx.strokeStyle = S(1.1); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
    if (t != null) { var p = (t % 1 + 1) % 1, q = 1 - p; ctx.fillStyle = C(dh || 40, 2.4); ctx.beginPath(); ctx.arc(q * q * x1 + 2 * q * p * cx + p * p * x2, q * q * y1 + 2 * q * p * cy + p * p * y2, 2.4, 0, 6.283); ctx.fill(); }
  }
  function noisy(seed, i) { var v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); }

  var SPECS = [
    { venue: 'NeurIPS 2017', title: 'Attention Is All You Need', name: 'Transformer', gist: '每个词直接看全句，按相关度加权汇总', draw: function (t) {
      [[30, 'Encoder'], [200, 'Decoder']].forEach(function (c, ci) {
        var x = c[0], top = ci ? 22 : 62;
        rr(x - 8, top - 8, 146, 200 - top + 8, 10); ctx.strokeStyle = S(0.7); ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
        txt(c[1] + ' × N', x + 65, 218, 10, 1.2);
        var rows = ci ? ['Linear + Softmax', 'Feed Forward', 'Cross-Attention', 'Masked Self-Attn'] : ['Feed Forward', 'Add & Norm', 'Multi-Head Attn'];
        rows.forEach(function (r, i) { box(x, top + i * 38, 130, 26, r, ci * 60 + i * 25, i === rows.length - 1); });
        for (var i = rows.length - 1; i > 0; i--) arrow(x + 65, top + i * 38, x + 65, top + i * 38 - 12, t * 1.2 - i * 0.2, ci * 60);
        arrow(x + 65, 200, x + 65, top + (rows.length - 1) * 38 + 26, t * 1.2, ci * 60);
      });
      curve(160, 75, 180, 120, 200, 98, t * 0.9, 120);
      txt('Q K V', 180, 136, 9, 1.2);
    } },
    { venue: 'CVPR 2016', title: 'Deep Residual Learning', name: 'ResNet', gist: '只学残差 F(x)，原输入 x 直接抄近路加回去', draw: function (t) {
      box(120, 20, 120, 26, 'weight layer', 0, true); txt('ReLU', 180, 64, 10, 1.4);
      box(120, 82, 120, 26, 'weight layer', 30, true);
      ctx.strokeStyle = C(80, 1); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(180, 146, 12, 0, 6.283); ctx.stroke(); txt('+', 180, 146, 16, 2);
      arrow(180, 2, 180, 20, t, 0); arrow(180, 46, 180, 56, null); arrow(180, 70, 180, 82, null); arrow(180, 108, 180, 134, t + 0.5, 30); arrow(180, 158, 180, 196, t, 80);
      ctx.strokeStyle = C(80, 1.4); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(180, 8); ctx.lineTo(300, 8); ctx.lineTo(300, 146); ctx.lineTo(194, 146); ctx.stroke();
      var p = (t * 0.8) % 1, L = 120 + 138 + 106, d = p * L, px, py;
      if (d < 120) { px = 180 + d; py = 8; } else if (d < 258) { px = 300; py = 8 + d - 120; } else { px = 300 - (d - 258); py = 146; }
      ctx.fillStyle = C(80, 2.6); ctx.beginPath(); ctx.arc(px, py, 2.6, 0, 6.283); ctx.fill();
      txt('identity x', 330, 80, 10, 1.4); txt('F(x)', 92, 64, 11, 1.4); txt('F(x) + x', 236, 176, 11, 1.6);
    } },
    { venue: 'NeurIPS 2014', title: 'Generative Adversarial Nets', name: 'GAN', gist: '生成器造假、判别器打假，两边对抗着一起变强', draw: function (t) {
      txt('z ~ noise', 34, 60, 10, 1.4);
      for (var i = 0; i < 16; i++) { ctx.fillStyle = C(i * 9, 1.4); ctx.fillRect(14 + (i % 4) * 10, 76 + Math.floor(i / 4) * 10, 8 * noisy(i, Math.floor(t * 3)), 8); }
      box(80, 82, 70, 34, 'G', 0, true); arrow(56, 99, 80, 99, t, 0); arrow(150, 99, 196, 99, t + 0.3, 40); txt('G(z)', 173, 88, 9, 1.3);
      txt('real x', 172, 166, 10, 1.4); arrow(196, 160, 222, 120, t + 0.6, 200);
      box(222, 82, 70, 34, 'D', 60, true); arrow(292, 99, 316, 99, t, 60);
      var real = Math.sin(t * 2) > 0; txt(real ? 'real?' : 'fake?', 338, 99, 11, 2);
      curve(257, 116, 190, 200, 115, 116, t * 0.7, 300); txt('梯度回传', 186, 202, 10, 1.3);
    } },
    { venue: 'NeurIPS 2020', title: 'Denoising Diffusion Probabilistic Models', name: 'DDPM', gist: '先一步步加噪成纯噪声，再学会一步步去噪还原', draw: function (t) {
      for (var s = 0; s < 5; s++) {
        var x = 14 + s * 70, y = 70, lvl = s / 4;
        rr(x, y, 54, 54, 6); ctx.strokeStyle = S(1); ctx.lineWidth = 1; ctx.stroke();
        for (var i = 0; i < 36; i++) {
          var a = i / 36 * 6.283, cx = x + 27 + Math.cos(a) * 16, cy = y + 27 + Math.sin(a) * 16;
          var nx = x + 4 + noisy(i, s * 7 + Math.floor(t * 2)) * 46, ny = y + 4 + noisy(i + 40, s * 7 + Math.floor(t * 2)) * 46;
          ctx.fillStyle = C(i * 6, 1.5); ctx.beginPath(); ctx.arc(cx + (nx - cx) * lvl, cy + (ny - cy) * lvl, 1.6, 0, 6.283); ctx.fill();
        }
        txt('x' + ['0', '1', 't', '…', 'T'][s], x + 27, y + 66, 10, 1.4);
        if (s < 4) { curve(x + 48, y - 4, x + 62, y - 30, x + 76, y - 4, t + s * 0.1, 0); curve(x + 76, y + 58, x + 62, y + 84, x + 48, y + 58, t * 1.1 + s * 0.15, 200); }
      }
      txt('q(x_t | x_{t-1})  加噪 →', 180, 26, 10, 1.4); txt('← 去噪  p_θ(x_{t-1} | x_t)', 180, 178, 10, 1.6);
    } },
    { venue: 'ICLR 2021', title: 'An Image is Worth 16x16 Words', name: 'ViT', gist: '把图片切成小块当“词”，直接送进 Transformer', draw: function (t) {
      for (var i = 0; i < 9; i++) { var x = 14 + (i % 3) * 22, y = 50 + Math.floor(i / 3) * 22; ctx.fillStyle = C(i * 30, 0.8); ctx.fillRect(x, y, 20, 20); }
      txt('patches', 47, 130, 10, 1.3); arrow(84, 83, 106, 83, t, 0);
      for (var j = 0; j < 10; j++) { var tx = 110 + j * 22; rr(tx, 72, 18, 22, 3); ctx.fillStyle = j ? C(j * 30, 0.8) : C(180, 1.4); ctx.fill(); txt(j ? '' + j : '*', tx + 9, 83, 9, 1.6); arrow(tx + 9, 72, tx + 9, 56, t - j * 0.08, j * 30); }
      txt('[CLS] + 位置编码', 210, 110, 10, 1.3);
      box(106, 22, 230, 30, 'Transformer Encoder', 60, true);
      arrow(121, 22, 121, 8, null); box(140, -6, 90, 20, 'MLP Head → 类别', 120, false);
    } },
    { venue: 'ICML 2021', title: 'Learning Transferable Visual Models (CLIP)', name: 'CLIP', gist: '图和文字各自编码，配对的那一格相似度最高', draw: function (t) {
      box(110, 4, 120, 24, 'Text Encoder', 0, true);
      box(4, 70, 80, 24, 'Image Enc.', 140, true);
      var hot = Math.floor(t * 1.2) % 4;
      for (var r = 0; r < 4; r++) {
        txt('T' + (r + 1), 130 + r * 30, 42, 10, 1.4); txt('I' + (r + 1), 96, 66 + r * 30, 10, 1.4);
        for (var c = 0; c < 4; c++) {
          var on = r === c, x = 116 + c * 30, y = 52 + r * 30;
          rr(x, y, 26, 26, 4); ctx.fillStyle = on ? C(r * 40, r === hot ? 3 : 1.6) : S(0.25); ctx.fill();
          if (on) txt('I·T', x + 13, y + 13, 8, 2);
        }
      }
      txt('对角线 = 正确配对', 300, 110, 10, 1.4); txt('对比学习', 300, 128, 10, 1.2);
    } },
    { venue: 'ICLR 2022', title: 'LoRA: Low-Rank Adaptation', name: 'LoRA', gist: '原权重冻住不动，只训练旁边两块很小的矩阵', draw: function (t) {
      box(40, 40, 120, 110, '', 0, false); txt('W  (冻结)', 100, 88, 12, 1.6); txt('d × d', 100, 108, 10, 1.2);
      ctx.fillStyle = S(0.5); ctx.font = '13px sans-serif'; ctx.fillText('❄', 100, 60);
      ctx.beginPath(); ctx.moveTo(200, 150); ctx.lineTo(300, 150); ctx.lineTo(270, 112); ctx.lineTo(230, 112); ctx.closePath(); ctx.fillStyle = C(80, 0.6); ctx.fill(); ctx.strokeStyle = C(80, 1.2); ctx.stroke(); txt('A  (r)', 250, 134, 10, 1.6);
      ctx.beginPath(); ctx.moveTo(230, 82); ctx.lineTo(270, 82); ctx.lineTo(300, 44); ctx.lineTo(200, 44); ctx.closePath(); ctx.fillStyle = C(140, 0.6); ctx.fill(); ctx.strokeStyle = C(140, 1.2); ctx.stroke(); txt('B', 250, 62, 10, 1.6);
      arrow(250, 112, 250, 84, t, 80);
      arrow(100, 200, 100, 150, t, 0); arrow(170, 200, 250, 152, t + 0.2, 80); txt('x', 136, 210, 12, 1.6);
      arrow(100, 40, 160, 10, t + 0.4, 0); arrow(250, 44, 196, 10, t + 0.6, 140); txt('h = Wx + BAx', 178, 4, 11, 1.8);
    } },
    { venue: 'NeurIPS 2020', title: 'Retrieval-Augmented Generation', name: 'RAG', gist: '先去资料库检索相关段落，再带着证据生成答案', draw: function (t) {
      box(4, 90, 60, 28, 'Query', 0, true); arrow(64, 104, 96, 104, t, 0);
      box(96, 90, 76, 28, 'Retriever', 40, true);
      ctx.strokeStyle = C(80, 1); ctx.beginPath(); ctx.ellipse(134, 168, 32, 8, 0, 0, 6.283); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(102, 168); ctx.lineTo(102, 196); ctx.ellipse(134, 196, 32, 8, 0, Math.PI, 0, true); ctx.lineTo(166, 168); ctx.stroke(); txt('向量索引', 134, 186, 9, 1.3);
      arrow(134, 158, 134, 118, t + 0.3, 80);
      for (var i = 0; i < 3; i++) { rr(196 + i * 5, 72 + i * 8, 46, 32, 3); ctx.fillStyle = C(i * 20 + 100, 0.5); ctx.fill(); ctx.strokeStyle = S(1); ctx.stroke(); }
      txt('top-k', 228, 128, 10, 1.3); arrow(172, 104, 196, 96, t + 0.5, 40);
      box(266, 82, 84, 30, 'Generator', 160, true); arrow(252, 96, 266, 96, t + 0.7, 160);
      arrow(308, 82, 308, 40, t + 0.9, 200); txt('有出处的答案', 308, 28, 10, 1.6);
    } },
    { venue: 'ICLR 2023', title: 'ReAct: Reasoning + Acting', name: 'ReAct', gist: '想一步、调一次工具、看结果，再接着想', draw: function (t) {
      ctx.strokeStyle = S(0.8); ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.arc(180, 110, 78, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
      box(140, 94, 80, 32, 'LLM', 0, true);
      var nodes = [['Thought', 0], ['Action', 120], ['Observation', 240]];
      nodes.forEach(function (n, i) {
        var a = -Math.PI / 2 + i * 2.094, x = 180 + Math.cos(a) * 78, y = 110 + Math.sin(a) * 78;
        var on = Math.floor(t * 0.9) % 3 === i;
        box(x - 44, y - 13, 88, 26, n[0], n[1], on);
      });
      var p = (t * 0.3) % 1, aa = -Math.PI / 2 + p * 6.283;
      ctx.fillStyle = C(60, 3); ctx.beginPath(); ctx.arc(180 + Math.cos(aa) * 78, 110 + Math.sin(aa) * 78, 3, 0, 6.283); ctx.fill();
      txt('循环直到给出答案', 180, 216, 10, 1.4);
    } },
    { venue: 'ICLR 2017', title: 'Sparsely-Gated Mixture-of-Experts', name: 'MoE', gist: '路由器只挑几个专家干活，参数多但算得省', draw: function (t) {
      box(140, 190, 80, 24, 'token', 0, true); arrow(180, 190, 180, 162, t, 0);
      box(130, 136, 100, 26, 'Router', 40, true);
      var pick = Math.floor(t * 1.1) % 4;
      for (var i = 0; i < 4; i++) {
        var x = 14 + i * 88, on = i === pick || i === (pick + 2) % 4;
        box(x, 60, 70, 34, 'Expert ' + (i + 1), i * 40 + 80, on);
        if (on) { arrow(180, 136, x + 35, 94, t + i * 0.1, i * 40 + 80); arrow(x + 35, 60, 180, 22, t + 0.5, i * 40 + 80); }
      }
      box(130, -4, 100, 24, '加权合并', 200, false); txt('top-2', 268, 128, 10, 1.4);
    } },
    { venue: 'NeurIPS 2012', title: 'ImageNet Classification with Deep CNNs', name: 'AlexNet', gist: '卷积层一层层提特征，越深越抽象', draw: function (t) {
      var specs = [[10, 96, 22], [60, 76, 34], [112, 58, 44], [160, 44, 50], [204, 34, 54]];
      specs.forEach(function (s, i) {
        var x = s[0], h = s[1], d = s[2] * 0.4, y = 110 - h / 2;
        ctx.strokeStyle = C(i * 35, 1.2); ctx.fillStyle = C(i * 35, 0.35); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.rect(x, y, 14, h); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + d, y - d * 0.6); ctx.lineTo(x + d + 14, y - d * 0.6); ctx.lineTo(x + 14, y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 14, y + h); ctx.lineTo(x + 14 + d, y + h - d * 0.6); ctx.lineTo(x + 14 + d, y - d * 0.6); ctx.stroke();
        if (i < 4) arrow(x + 16 + d, 110, specs[i + 1][0] - 2, 110, t - i * 0.15, i * 35);
      });
      for (var j = 0; j < 3; j++) { ctx.fillStyle = C(200 + j * 20, 1.2); ctx.fillRect(270 + j * 18, 70, 8, 80); }
      arrow(250, 110, 268, 110, t - 0.7, 180);
      txt('conv', 120, 190, 10, 1.3); txt('FC → 1000 类', 296, 170, 10, 1.4);
    } }
  ];
  var spec = { i: Math.floor(Math.random() * SPECS.length), start: 0, x: 0, y: 0, sc: 1, leaving: 0 };
  var SPEC_MS = 11000;
  /* 判断屏幕上某点是不是“空背景”：透明底、没有直接文字的容器 */
  var bgCache = null;
  function isBgEl(el) {
    if (!el) return true;
    if (bgCache && bgCache.has(el)) return bgCache.get(el);
    var ok = true, tag = el.tagName;
    if (/^(IMG|VIDEO|CANVAS|SVG|BUTTON|A|INPUT|P|H1|H2|H3|H4|LI|DT|DD|PRE|CODE|SPAN|B|STRONG|SMALL|LABEL|TEXTAREA|SELECT)$/.test(tag)) ok = false;
    else if (tag !== 'HTML' && tag !== 'BODY') {
      var cs = getComputedStyle(el), bgc = cs.backgroundColor;
      if (cs.backgroundImage !== 'none' || !(bgc === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(bgc))) ok = false;
      else for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) { ok = false; break; }
      if (ok && el.parentElement) ok = isBgEl(el.parentElement);   // 祖先有底色（卡片、终端窗口）也不算空白
    }
    if (bgCache) bgCache.set(el, ok);
    return ok;
  }
  function emptiness(x, y, w, h) {
    var good = 0, n = 0;
    for (var i = 0; i < 7; i++) for (var j = 0; j < 6; j++) {
      var px = x + (i + 0.5) * w / 7, py = y + (j + 0.5) * h / 6; n++;
      if (px < 0 || py < 0 || px > W || py > H) continue;
      if (isBgEl(document.elementFromPoint(px, py))) good++;
    }
    return good / n;
  }
  /* 每次换图都找当前屏幕上最空的一块地方放，尽量不压住正文 */
  function placeSpec() {
    var sc = W < 780 ? Math.min(0.78, (W - 24) / 390) : W < 1200 ? 0.85 : W < 1700 ? 0.92 : 1.05;
    spec.sc = sc;
    var w = 380 * sc, h = 280 * sc, best = -1, bx = 16, by = H - h - 20;
    bgCache = new Map();
    var xs = W < 780 ? [12] : [16, W * 0.25 - w / 2, W * 0.5 - w / 2, W * 0.75 - w / 2, W - w - 16];
    var ys = [80, H * 0.3, H * 0.5 - h / 2, H * 0.62, H - h - 20];
    xs.forEach(function (x) { ys.forEach(function (y) {
      x = Math.max(8, Math.min(W - w - 8, x)); y = Math.max(76, Math.min(H - h - 16, y));
      var sc2 = emptiness(x, y, w, h) + Math.random() * 0.04;
      if (sc2 > best) { best = sc2; bx = x; by = y; }
    }); });
    bgCache = null;
    spec.x = bx; spec.y = by; spec.ok = best >= 0.7;   // 找不到足够空的位置就先不显示，等滚动后再找
  }
  var scrollT = 0;
  window.addEventListener('scroll', function () {
    clearTimeout(scrollT);
    scrollT = setTimeout(function () { if (!spec.leaving) spec.leaving = performance.now(); }, 500);
  }, { passive: true });
  function drawSpec(now) {
    if (!spec.start) spec.start = now;
    var el = now - spec.start;
    if (el > SPEC_MS) { spec.i = (spec.i + 1) % SPECS.length; spec.start = now; el = 0; placeSpec(); }
    var fade = Math.min(1, el / 1200, (SPEC_MS - el) / 1200);
    if (spec.leaving) {   // 滚动后换个空位置：先淡出再淡入
      var lv = 1 - (now - spec.leaving) / 450;
      if (lv <= 0) { spec.leaving = 0; placeSpec(); spec.start = now - 200; return; }
      fade = Math.min(fade, lv);
    }
    if (fade <= 0 || !spec.ok) return;
    if (W < 780) fade *= 0.75;
    var dk = isDark(), sp = SPECS[spec.i], t = now / 1000;
    ink = dk ? '226,236,232' : '24,38,46'; inkA = (dk ? 0.24 : 0.2) * fade; hueS = seasonHue() + 40;
    var wob = Math.sin(t * 0.3) * 4;
    ctx.save();
    ctx.translate(spec.x, spec.y + wob); ctx.scale(spec.sc, spec.sc);
    /* 标题：会议 + 论文名 + 一句话核心理解 */
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.font = '700 11px ui-monospace, Consolas, monospace'; ctx.fillStyle = C(0, 2.2); ctx.fillText(sp.venue + '  ·  ' + sp.name, 0, 0);
    ctx.font = '600 14px "PingFang SC", "Microsoft YaHei", sans-serif'; ctx.fillStyle = S(2.4); ctx.fillText(sp.title, 0, 20);
    ctx.font = '12.5px "PingFang SC", "Microsoft YaHei", sans-serif'; ctx.fillStyle = S(2); ctx.fillText('核心：' + sp.gist, 0, 39);
    ctx.translate(10, 56);
    sp.draw(t * 0.55);
    ctx.restore();
    /* 进度点 */
    ctx.save(); ctx.translate(spec.x, spec.y + wob + 270 * spec.sc);
    for (var d = 0; d < SPECS.length; d++) { ctx.fillStyle = d === spec.i ? C(0, 2.4) : S(0.8); ctx.beginPath(); ctx.arc(4 + d * 10, 0, d === spec.i ? 3 : 2, 0, 6.283); ctx.fill(); }
    ctx.restore();
  }

  /* ================= 点击：扩散去噪成一句能力短语 ================= */
  var sampler = document.createElement('canvas'), sctx = sampler.getContext('2d');
  function textPoints(s) {
    var fs = W < 780 ? 22 : 28;
    sctx.font = '800 ' + fs + 'px "PingFang SC", "Microsoft YaHei", sans-serif';
    var w = Math.ceil(sctx.measureText(s).width) + 8, h = fs + 10;
    sampler.width = w; sampler.height = h;
    sctx.font = '800 ' + fs + 'px "PingFang SC", "Microsoft YaHei", sans-serif'; sctx.textBaseline = 'middle'; sctx.fillStyle = '#000';
    sctx.fillText(s, 4, h / 2);
    var data = sctx.getImageData(0, 0, w, h).data, out = [], step = 2;
    for (var y = 0; y < h; y += step) for (var x = 0; x < w; x += step) if (data[(y * w + x) * 4 + 3] > 140) out.push([x - w / 2, y - h / 2]);
    while (out.length > 520) out.splice(Math.floor(Math.random() * out.length), 1);
    return { pts: out, w: w };
  }
  function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) * 1.4; }
  function spawnDenoise(x, y) {
    var phrase = ABIL[Math.floor(Math.random() * ABIL.length)], tp = textPoints(phrase);
    var cx = Math.max(tp.w / 2 + 10, Math.min(W - tp.w / 2 - 10, x)), cy = Math.max(70, y - 10);
    var ps = tp.pts.map(function (p) { return { tx: cx + p[0], ty: cy + p[1], nx: cx + gauss() * 120, ny: cy + gauss() * 70, j: Math.random() * 6.283 }; });
    dens.push({ ps: ps, born: performance.now(), hue: Math.random() * 360, cx: cx, cy: cy, w: tp.w });
    if (dens.length > 2) dens.shift();
  }
  function drawDenoise(now) {
    var dk = isDark();
    for (var i = dens.length - 1; i >= 0; i--) {
      var D = dens[i], el = (now - D.born) / 1000;
      if (el > 4.2) { dens.splice(i, 1); continue; }
      var k = Math.min(1, el / 1.6), e = 1 - Math.pow(1 - k, 3);      // 去噪进度
      var alpha = el < 3.2 ? 1 : 1 - (el - 3.2);
      var resid = (1 - e) * 1;
      for (var j = 0; j < D.ps.length; j++) {
        var p = D.ps[j], x = p.nx + (p.tx - p.nx) * e + Math.sin(now / 90 + p.j) * 6 * resid, y = p.ny + (p.ty - p.ny) * e + Math.cos(now / 110 + p.j) * 6 * resid;
        if (el > 3.2) y -= (el - 3.2) * 18;
        ctx.fillStyle = hsl(D.hue + (p.tx - D.cx) * 0.6, 85, dk ? 70 : 46, alpha * (0.45 + 0.55 * e));
        ctx.fillRect(x - 1, y - 1, 2.1, 2.1);
      }
      var step = Math.round(1000 * (1 - e));
      ctx.font = '600 11px ui-monospace, Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillStyle = hsl(D.hue, 60, dk ? 75 : 40, alpha * 0.85);
      ctx.fillText(step > 0 ? 'denoising  t = ' + step + ' → 0' : 'x₀  ·  去噪完成', D.cx, D.cy + 26);
    }
  }

  /* ================= 主绘制 ================= */
  function draw(now) {
    var rgb = palette(), t = now / 1000, dk = isDark(), gk = timeKey();
    ctx.clearRect(0, 0, W, H);

    /* 极光色块：三团色光缓慢漂移，色相随季节和时间变化 */
    var base = seasonHue();
    for (var bI = 0; bI < 3; bI++) {
      var hu = base + bI * 70 + t * 4;
      var bx = W * (0.5 + 0.42 * Math.sin(t * (0.021 + bI * 0.007) + bI * 2.1));
      var by = H * (0.5 + 0.38 * Math.cos(t * (0.017 + bI * 0.005) + bI * 1.3));
      var br = Math.max(W, H) * (0.34 + 0.06 * Math.sin(t * 0.05 + bI));
      var g2 = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      g2.addColorStop(0, hsl(hu, dk ? 70 : 75, dk ? 55 : 62, dk ? 0.09 : 0.075));
      g2.addColorStop(1, hsl(hu, 70, 60, 0));
      ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
    }

    /* 空闲时的流星 */
    if (now > nextStreak) {
      nextStreak = now + 3500 + Math.random() * 5000;
      if (now - lastMove > 1500) streaks.push({ x: Math.random() * W * 0.8, y: Math.random() * H * 0.4, vx: 7 + Math.random() * 4, vy: 2.5 + Math.random() * 2, a: 1, hu: base + Math.random() * 120 });
    }
    for (var sI = streaks.length - 1; sI >= 0; sI--) {
      var st = streaks[sI];
      st.x += st.vx; st.y += st.vy; st.a -= 0.012;
      if (st.a <= 0 || st.x > W + 60) { streaks.splice(sI, 1); continue; }
      var lg = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 16, st.y - st.vy * 16);
      lg.addColorStop(0, hsl(st.hu, 85, dk ? 75 : 55, st.a * 0.7)); lg.addColorStop(1, hsl(st.hu, 85, 60, 0));
      ctx.strokeStyle = lg; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(st.x, st.y); ctx.lineTo(st.x - st.vx * 16, st.y - st.vy * 16); ctx.stroke();
    }

    drawSpec(now);

    if (mouse.active) { mouse.x += (mouse.tx - mouse.x) * 0.16; mouse.y += (mouse.ty - mouse.y) * 0.16; }
    var idle = now - lastMove, lens = mouse.active && mouse.bg ? Math.max(0, Math.min(1, 1 - (idle - 1600) / 900)) : 0;

    /* 点阵：鼠标附近变成指向鼠标的小箭头（梯度场） */
    var R = 150;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], dy = p.y + Math.sin(t * 0.55 + p.ph) * 1.3;
      var dx = mouse.x - p.x, dyy = mouse.y - dy, d = lens ? Math.hypot(dx, dyy) : 1e9;
      if (d < R && d > 8) {
        var k = (1 - d / R) * lens, len = 4 + k * 9, ux = dx / d, uy = dyy / d;
        ctx.strokeStyle = hsl(base + 40 + k * 120, 80, dk ? 70 : 45, 0.18 + k * 0.5); ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(p.x - ux * len / 2, dy - uy * len / 2); ctx.lineTo(p.x + ux * len / 2, dy + uy * len / 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(p.x + ux * len / 2, dy + uy * len / 2, 1.3, 0, 6.283); ctx.fillStyle = ctx.strokeStyle; ctx.fill();
      } else {
        var tw = gk === 'night' ? Math.sin(t * 1.7 + p.ph) * 0.07 : 0;
        ctx.beginPath(); ctx.fillStyle = 'rgba(' + rgb + ',' + (0.13 + tw).toFixed(3) + ')';
        ctx.arc(p.x, dy, p.r, 0, 6.283); ctx.fill();
      }
    }

    /* 文字雨 */
    var FONT = '500 13.5px ui-monospace, "Cascadia Code", Consolas, monospace';
    var FONTB = '700 15px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textBaseline = 'top'; ctx.textAlign = 'left';
    var offset = scrollY * 0.04, baseA = dk ? 0.3 : (gk === 'night' ? 0.3 : 0.27), cand = [];
    for (var c = 0; c < rain.length; c++) {
      var col = rain[c];
      for (var q = 0; q < col.items.length; q++) {
        var item = col.items[q];
        item.y += col.speed;
        if (item.y > H + 40) { item.y -= col.span; item.ab = Math.random() < 0.24; item.t = nextItem(item.ab); }
        var yy = item.y - offset;
        if (yy < -24 || yy > H + 24) continue;
        var att = item.att || 0;
        if (item.ab) {
          ctx.font = FONTB;
          ctx.fillStyle = hsl(col.hue + t * 8, dk ? 78 : 70, dk ? 74 : 38, Math.min(0.9, 0.5 + att * 0.5));
        } else {
          ctx.font = FONT;
          ctx.fillStyle = att > 0.02 ? hsl(base + 60 + att * 100, 80, dk ? 72 : 38, Math.min(0.95, baseA + att * 0.9)) : 'rgba(' + col.color + ',' + baseA + ')';
        }
        ctx.fillText(item.t, col.x, yy);
        if (lens) {
          var wTxt = item.t.length * (item.ab ? 15 : 8.5), mx = col.x + wTxt / 2, my = yy + 8, dd = Math.hypot(mx - mouse.x, my - mouse.y);
          if (dd < 230) cand.push({ it: item, x: mx, y: my, d: dd, w: wTxt });
        }
        item.att = att * 0.9;
      }
    }

    /* 注意力透镜：鼠标是 Query，附近文字是 Key，softmax 后按权重连线 */
    if (lens && cand.length) {
      cand.sort(function (a, b) { return a.d - b.d; });
      cand = cand.slice(0, 5);
      var sum = 0;
      cand.forEach(function (o) { o.s = Math.exp(-o.d / 70); sum += o.s; });
      cand.forEach(function (o, idx) {
        o.p = o.s / sum; o.it.att = Math.max(o.it.att, o.p * lens);
        var cxm = (mouse.x + o.x) / 2 + (o.y - mouse.y) * 0.18, cym = (mouse.y + o.y) / 2 - (o.x - mouse.x) * 0.18;
        ctx.strokeStyle = hsl(base + 60 + idx * 40, 85, dk ? 70 : 48, (0.15 + o.p * 0.75) * lens);
        ctx.lineWidth = 0.6 + o.p * 4;
        ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.quadraticCurveTo(cxm, cym, o.x, o.y); ctx.stroke();
        var ph = (t * 0.9 + idx * 0.21) % 1, qq = 1 - ph;
        ctx.fillStyle = hsl(base + 60 + idx * 40, 90, dk ? 75 : 50, 0.9 * lens);
        ctx.beginPath(); ctx.arc(qq * qq * o.x + 2 * qq * ph * cxm + ph * ph * mouse.x, qq * qq * o.y + 2 * qq * ph * cym + ph * ph * mouse.y, 1.5 + o.p * 2.5, 0, 6.283); ctx.fill();
      });
      /* 权重直接标在被关注的词后面：小条 + 百分比 */
      ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      cand.forEach(function (o, idx) {
        var ex = o.x + o.w / 2 + 6, ey = o.y;
        ctx.fillStyle = dk ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.07)'; ctx.fillRect(ex, ey - 2, 34, 4);
        ctx.fillStyle = hsl(base + 60 + idx * 40, 85, dk ? 66 : 46, 0.95 * lens); ctx.fillRect(ex, ey - 2, 34 * o.p, 4);
        ctx.font = '700 10px ui-monospace, Consolas, monospace'; ctx.fillStyle = hsl(base + 60 + idx * 40, 70, dk ? 75 : 36, 0.9 * lens);
        ctx.fillText((o.p * 100).toFixed(0) + '%', ex + 38, ey);
      });
      ctx.font = '600 10px ui-monospace, Consolas, monospace'; ctx.fillStyle = hsl(base + 60, 60, dk ? 72 : 38, 0.7 * lens);
      ctx.fillText('q = 鼠标 · softmax(q·kᵀ/√d)', mouse.x + 12, mouse.y + 18);
    }

    /* 点击涟漪 */
    for (var r = ripples.length - 1; r >= 0; r--) {
      var rp = ripples[r];
      rp.rad += 3.4; rp.a -= 0.02;
      if (rp.a <= 0) { ripples.splice(r, 1); continue; }
      ctx.strokeStyle = hsl(base + 60, 70, dk ? 70 : 45, rp.a * 0.45); ctx.lineWidth = 1 + rp.a * 1.6;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.rad, 0, 6.283); ctx.stroke();
    }

    drawDenoise(now);
  }

  var lastTime = timeKey(), lastTheme = root.dataset.theme || '';
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (document.hidden) return;
    if (timeKey() !== lastTime || (root.dataset.theme || '') !== lastTheme) { lastTime = timeKey(); lastTheme = root.dataset.theme || ''; buildRain(); }
    if (now - lastDraw < 33) return;
    lastDraw = now;
    draw(now);
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('scroll', function () { scrollY = window.scrollY || 0; }, { passive: true });
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    mouse.tx = e.clientX; mouse.ty = e.clientY; lastMove = performance.now();
    mouse.bg = isBgEl(e.target);   // 只在空白背景上显示注意力透镜，不挡正文
    if (!mouse.active) { mouse.active = true; mouse.x = e.clientX; mouse.y = e.clientY; }
  }, { passive: true });
  document.addEventListener('pointerleave', function () { mouse.active = false; });
  window.addEventListener('pointerdown', function (e) {
    ripples.push({ x: e.clientX, y: e.clientY, rad: 6, a: 0.9 });
    var tgt = e.target;
    if (isBgEl(tgt) && !(tgt.closest && tgt.closest('dialog,.amb,.game-dock'))) spawnDenoise(e.clientX, e.clientY);
  }, { passive: true });

  resize();
  raf = requestAnimationFrame(loop);
})();
