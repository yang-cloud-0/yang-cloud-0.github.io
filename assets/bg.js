/* 背景层：
 * 1. 文字雨：真实项目里的技术动作 + AI 时代能力短语
 * 2. 论文结构图轮播：奠基与前沿论文的核心结构（自绘示意图，非论文原图），数据沿箭头流动
 * 3. 鼠标悬停：注意力透镜，鼠标当 Query，给附近的文字雨算 softmax 权重并连线
 * 4. 点击：扩散去噪，一团噪点逐步还原成一句能力短语
 */
(function () {
  'use strict';
  var root = document.documentElement;
  var canvas = document.getElementById('bgfx');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  var W = 0, H = 0, pts = [], rain = [], ripples = [];
  var mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };
  var lastDraw = 0, raf = 0, scrollY = 0, streaks = [], nextStreak = 0, lastMove = 0;

  /* 文字雨文案：全部来自页面里真实的项目与做法 */
  var WORDS = [
    'Java 反射 / 注解', 'LinkedHashMap 保序', 'ThreadPoolExecutor', 'Spring AOP 代理', '@Transactional 回滚',
    'TCP / HTTP / SSE', 'MCP 工具协议', 'LangGraph 状态图', 'Spring Boot 启动', 'MyBatis 映射 SQL',
    'MySQL 联合索引', 'EXPLAIN 命中索引', 'Redis SETNX 去重', 'JWT 鉴权链路', '状态机 CAS 更新',
    '唯一索引兜底', 'PageHelper 分页', 'Vue 3 组件渲染', 'axios 统一返回码', 'FastAPI 接口',
    'SSE 流式返回', '大模型生成 SQL', '只读账号执行', '单条 SELECT 放行', 'LIMIT 100 截断',
    '40 题回归评测', '逐题复算 SQL', '10 线程 1 条入库', '请求 ID 幂等', 'RabbitMQ 超时升级',
    'Docker Compose 起服务', 'Nginx 反向代理', '日志表可追溯', '接口按角色校验', 'Redisson 分布式锁',
    '@Version 乐观锁', '32 个测试用例', 'ReAct 工具循环', 'tool_call 解析执行', 'OpenAI / Anthropic 流式',
    '3 类事件统一', 'Claude Code 协作', 'Codex 辅助排障', 'TapTap 测试上线', 'Lua 游戏逻辑',
    'README 启动说明', '16 个断言', 'git diff 逐行审', 'Cocos Creator 3.8', '机器人整局回归',
    '检索字段与指标口径', 'SQL 结果逐题比对', '超时自动升级', '非法状态跳转拒绝', '4 坐席抢 1 单',
    '工具结果回到上下文', 'text / tool / done 事件', '先写验收标准', 'Prompt 只给只读权限', '回归测试再合并'
  ];
  var ABIL = [
    '定义可验收问题', '划定模型权限边界', '沿调用链定位根因', '独立反例验证', '计算成本与取舍', '对交付结果担责',
    '需求拆成验收条目', '审读 AI 生成的代码', '用测试证明可用', '端到端交付上线', '评测驱动迭代', 'AI 负责快，我负责对'
  ];
  /* 点击出现的短语：前 6 条按重点顺序，之后打乱轮换，一轮内不重复 */
  var KEY_CLICK = ['AI 负责快，我负责对', '32 个测试用例全部通过', '问数原题本轮 39 / 40', '10 个并发只入库 1 条', '两款游戏已上线可玩', '回放 ReAct 工具循环'];
  var MORE_CLICK = ['需求先拆成验收条目', '逐行审读 AI 的 diff', 'Redisson 锁 + @Version 兜底', '超时工单自动升级', '非法状态跳转被拒绝',
    '大模型只给建议，规则兜底', 'SQL 只读账号 + LIMIT 100', '40 道题自建评测集', 'OpenAI / Anthropic 统一 3 类事件', '流式输出按 token 渲染',
    'Docker Compose + Nginx 部署', 'TapTap 测试上线', '16 条运行时断言', '机器人整局回归', '网页直接试玩听雨破墨',
    'README 写清启动方式', '定位到具体表和接口', 'Claude Code / Codex 日常协作', '先写边界，再让 AI 动手', '结论靠数据，不靠感觉',
    '能讲清每一层为什么', '换人接手不用再问', '评测驱动迭代', 'Vue 3 + Spring Boot 全链路',
    'ICICML 会议最佳海报奖', '蓝桥杯研究生组省赛二等奖', '研一学业奖学金二等（当年最高可获）', '软件设计师（中级）', '宁夏大学 · 计算机技术硕士',
    '问题先复现，再定位', '处理过程写进记录', 'RabbitMQ 死信队列', 'Redis SETNX 请求去重', 'JWT 按角色校验接口',
    'FastAPI + SSE 流式返回', 'Pydantic 校验参数', 'asyncio 并发调用', 'LangGraph 编排 Agent', 'RAG 检索再生成',
    'Function Calling 分发工具', 'NL2SQL 先选字段再写 SQL', '接入国产兼容模型', '在售菜品不能删除', '购物车金额实时联动'];
  var clickQ = [], clickN = 0;
  function nextClick() {
    if (clickN < KEY_CLICK.length) return KEY_CLICK[clickN++];
    if (!clickQ.length) { clickQ = MORE_CLICK.concat(KEY_CLICK).slice(); for (var i = clickQ.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), tmp = clickQ[i]; clickQ[i] = clickQ[j]; clickQ[j] = tmp; } }
    return clickQ.pop();
  }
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
    return sea === 'summer' ? 185 : sea === 'winter' ? 215 : sea === 'spring' ? 330 : sea === 'autumn' ? 30 : base;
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
    var RCOL = rainColors(), sm = speedMul();
    var mobile = W < 780;                // 手机：列更少、更淡、更小，不压正文
    var colW = mobile ? Math.max(120, W / 3) : W < 1100 ? 165 : 190, cols = Math.max(2, Math.floor(W / colW));
    if (mobile) colW = W / cols;
    wIdx = Math.floor(Math.random() * WORDS.length);
    for (var i = 0; i < cols; i++) {
      var items = [], yy = Math.random() * 160 - 160;
      for (var k = 0; k < (mobile ? 5 : 7); k++) {
        var ab = Math.random() < 0.24;
        items.push({ t: nextItem(ab), y: yy, ab: ab, att: 0 });
        yy += (mobile ? 130 : 96) + Math.random() * 170;
      }
      rain.push({ x: i * colW + 6 + Math.random() * (colW * (mobile ? 0.15 : 0.4)), items: items, span: yy + 60, speed: (0.32 + Math.random() * 0.5) * sm, color: RCOL[i % RCOL.length], hue: (i * 57) % 360 });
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
    rr(x, y, w, h, 7);
    if (fill) { ctx.fillStyle = C(dh || 0, 0.23); ctx.fill(); }
    ctx.strokeStyle = C(dh || 0, 0.85); ctx.lineWidth = 1.2; ctx.stroke();
    if (label) { ctx.fillStyle = S(1.6); ctx.font = '700 11.5px system-ui, "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, x + w / 2, y + h / 2 + 0.5, w - 8); }
  }
  function txt(s, x, y, size, a, align) { ctx.fillStyle = S(a || 1.4); ctx.font = '600 ' + (size || 10) + 'px system-ui, "Microsoft YaHei", sans-serif'; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); }
  function stage(x, y, w, h, title, note, hue) {
    box(x, y, w, h, '', hue, true);
    txt(title, x + w / 2, y + h * (note ? 0.34 : 0.5), 14, 1.45);
    if (note) txt(note, x + w / 2, y + h * 0.73, 11, 0.95);
  }
  function arrowHead(x, y, angle) {
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x - 7 * Math.cos(angle - 0.47), y - 7 * Math.sin(angle - 0.47));
    ctx.lineTo(x - 7 * Math.cos(angle + 0.47), y - 7 * Math.sin(angle + 0.47));
    ctx.closePath(); ctx.fillStyle = S(1.1); ctx.fill();
  }
  function arrow(x1, y1, x2, y2, t, dh) {
    ctx.strokeStyle = S(1.1); ctx.lineWidth = 1.25; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    arrowHead(x2, y2, Math.atan2(y2 - y1, x2 - x1));
    if (t != null) { var p = (t % 1 + 1) % 1; ctx.fillStyle = C(dh || 40, 2.4); ctx.beginPath(); ctx.arc(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p, 2.4, 0, 6.283); ctx.fill(); }
  }
  function curve(x1, y1, cx, cy, x2, y2, t, dh) {
    ctx.strokeStyle = S(1.1); ctx.lineWidth = 1.25; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
    if (t != null) { arrowHead(x2, y2, Math.atan2(y2 - cy, x2 - cx)); var p = (t % 1 + 1) % 1, q = 1 - p; ctx.fillStyle = C(dh || 40, 2.4); ctx.beginPath(); ctx.arc(q * q * x1 + 2 * q * p * cx + p * p * x2, q * q * y1 + 2 * q * p * cy + p * p * y2, 2.4, 0, 6.283); ctx.fill(); }
  }
  function noisy(seed, i) { var v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); }

  var SPECS = [
    { venue: 'NeurIPS 2017', title: 'Attention Is All You Need', name: 'Transformer', source: 'https://arxiv.org/abs/1706.03762', gist: '编码器用双向自注意力编码源序列；解码器屏蔽未来位置，再用交叉注意力读取编码结果。', draw: function (t) {
      txt('源序列嵌入＋位置', 76, 10, 13); txt('右移目标嵌入＋位置', 282, 10, 13);
      [[4, 151, 116], [204, 152, 169]].forEach(function (group) {
        rr(group[0], 31, group[1], group[2], 10);
        ctx.strokeStyle = S(0.66); ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
      });
      txt('编码器 × N', 79, 43, 12); txt('解码器 × N', 280, 43, 12);
      stage(12, 55, 135, 33, '多头自注意力', '残差＋层归一化', 0);
      stage(12, 105, 135, 33, '前馈网络', '残差＋层归一化', 0);
      stage(212, 55, 136, 33, '掩码自注意力', '残差＋层归一化', 115);
      stage(212, 105, 136, 33, '交叉注意力', '残差＋层归一化', 115);
      stage(212, 155, 136, 33, '前馈网络', '残差＋层归一化', 115);
      arrow(80, 18, 80, 30, t, 0); arrow(280, 18, 280, 30, t, 115);
      arrow(80, 88, 80, 105, t + 0.2, 0);
      arrow(280, 88, 280, 105, t + 0.2, 115); txt('Q', 293, 96, 11);
      arrow(147, 121, 212, 121, t + 0.4, 40); txt('K, V', 178, 110, 11);
      arrow(280, 138, 280, 155, t + 0.6, 115);
      arrow(280, 188, 280, 207, null); box(210, 207, 140, 21, '线性层＋Softmax', 168, true);
    } },
    { venue: 'CVPR 2016', title: 'Deep Residual Learning for Image Recognition', name: 'ResNet', source: 'https://arxiv.org/abs/1512.03385', gist: '残差分支学习 F(x)，尺寸相同时让输入 x 沿恒等捷径相加。', draw: function (t) {
      box(120, 20, 120, 26, 'weight layer', 0, true); txt('ReLU', 180, 64, 10, 1.4);
      box(120, 82, 120, 26, 'weight layer', 30, true);
      ctx.strokeStyle = C(80, 1); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(180, 146, 12, 0, 6.283); ctx.stroke(); txt('+', 180, 146, 16, 2);
      arrow(180, 2, 180, 20, t, 0); arrow(180, 46, 180, 56, null); arrow(180, 70, 180, 82, null); arrow(180, 108, 180, 134, t + 0.5, 30); arrow(180, 158, 180, 196, t, 80);
      ctx.strokeStyle = C(80, 1.4); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(180, 8); ctx.lineTo(300, 8); ctx.lineTo(300, 146); ctx.lineTo(194, 146); ctx.stroke();
      arrowHead(194, 146, Math.PI);
      var p = (t * 0.8) % 1, L = 120 + 138 + 106, d = p * L, px, py;
      if (d < 120) { px = 180 + d; py = 8; } else if (d < 258) { px = 300; py = 8 + d - 120; } else { px = 300 - (d - 258); py = 146; }
      ctx.fillStyle = C(80, 2.6); ctx.beginPath(); ctx.arc(px, py, 2.6, 0, 6.283); ctx.fill();
      txt('identity x', 330, 80, 10, 1.4); txt('F(x)', 92, 64, 11, 1.4); txt('F(x) + x', 236, 176, 11, 1.6);
    } },
    { venue: 'NeurIPS 2014', title: 'Generative Adversarial Nets', name: 'GAN', source: 'https://arxiv.org/abs/1406.2661', gist: '判别器学习区分真实与生成样本，生成器利用反馈学习生成更像真实数据的样本。', draw: function (t) {
      txt('z ~ noise', 34, 60, 10, 1.4);
      for (var i = 0; i < 16; i++) { ctx.fillStyle = C(i * 9, 1.4); ctx.fillRect(14 + (i % 4) * 10, 76 + Math.floor(i / 4) * 10, 8 * noisy(i, Math.floor(t * 3)), 8); }
      box(80, 82, 70, 34, 'G', 0, true); arrow(56, 99, 80, 99, t, 0); arrow(150, 99, 222, 99, t + 0.3, 40); txt('G(z)', 183, 88, 9, 1.3);
      txt('真实样本 x', 168, 166, 10, 1.4); arrow(195, 160, 237, 116, t + 0.6, 200);
      box(222, 82, 70, 34, 'D', 60, true); arrow(292, 99, 315, 99, t, 60);
      txt('真伪评分', 332, 77, 10, 1.5);
      curve(257, 116, 190, 200, 115, 116, t * 0.7, 300); txt('梯度回传', 186, 202, 10, 1.3);
    } },
    { venue: 'NeurIPS 2020', title: 'Denoising Diffusion Probabilistic Models', name: 'DDPM', source: 'https://arxiv.org/abs/2006.11239', gist: '训练时给样本逐步加噪以学习逆过程，生成时从高斯噪声逐步去噪得到新样本。', draw: function (t) {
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
    { venue: 'ICLR 2021', title: 'An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale', name: 'ViT', source: 'https://arxiv.org/abs/2010.11929', gist: '图像块经线性投影成序列，加入分类标记和位置嵌入，再用 Transformer 编码。', draw: function (t) {
      for (var i = 0; i < 9; i++) { var x = 18 + (i % 3) * 19, y = 17 + Math.floor(i / 3) * 19; ctx.fillStyle = C(i * 30, 0.65); ctx.fillRect(x, y, 17, 17); }
      txt('切分图像块', 46, 86, 12);
      arrow(80, 44, 120, 44, t, 0);
      stage(120, 19, 224, 50, '图像块线性投影', '前置 [CLS]，加入位置嵌入', 0);
      arrow(232, 69, 232, 104, t + 0.25, 60);
      stage(120, 104, 224, 43, 'Transformer 编码器', '', 60);
      arrow(232, 147, 232, 172, t + 0.5, 120);
      stage(120, 172, 224, 44, '分类头', '读取编码后的 [CLS] 表征', 120);
    } },
    { venue: 'ICML 2021', title: 'Learning Transferable Visual Models From Natural Language Supervision', name: 'CLIP', source: 'https://arxiv.org/abs/2103.00020', gist: '分别编码图像和文本，用对比损失提高配对相似度并区分批内错配。', draw: function (t) {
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
    { venue: 'ICLR 2022', title: 'LoRA: Low-Rank Adaptation of Large Language Models', name: 'LoRA', source: 'https://arxiv.org/abs/2106.09685', gist: '冻结预训练权重 W₀，只训练低秩矩阵 A、B，缩放后把 BA 的增量加到原权重。', draw: function (t) {
      txt('输入 x', 180, 11, 15, 1.55);
      curve(168, 23, 89, 25, 89, 55, t, 115);
      curve(192, 23, 272, 25, 272, 55, t, 30);
      stage(19, 55, 140, 42, 'W₀ · 冻结', 'd_out × d_in', 115);
      stage(202, 55, 140, 42, 'A · 降到秩 r', 'r × d_in', 30);
      stage(202, 116, 140, 42, 'B · 投影回输出维', 'd_out × r', 30);
      arrow(272, 97, 272, 116, t + 0.2, 30);
      curve(89, 97, 89, 177, 166, 177, t + 0.3, 115);
      curve(272, 158, 270, 177, 194, 177, t + 0.5, 30);
      txt('× α/r', 276, 174, 11, 1.2, 'left');
      ctx.beginPath(); ctx.arc(180, 177, 13, 0, 6.283); ctx.strokeStyle = S(1.1); ctx.stroke();
      txt('+', 180, 177, 17, 1.55);
      arrow(180, 190, 180, 204, null);
      txt('h = W₀x + (α/r)BAx', 180, 218, 16, 1.55);
    } },
    { venue: 'NeurIPS 2020', title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', name: 'RAG', source: 'https://arxiv.org/abs/2005.11401', gist: '从外部索引检索候选段落，生成器结合问题与段落生成，再按检索概率聚合。', draw: function (t) {
      stage(10, 14, 112, 36, '输入 x', '', 0);
      stage(10, 82, 112, 40, '检索器', '查询向量匹配', 30);
      stage(10, 154, 112, 36, '稠密向量索引', '', 30);
      stage(145, 82, 124, 40, 'Top-k 段落 z', '及检索概率 p(z|x)', 75);
      stage(207, 145, 144, 43, '生成器', '以 x、z 为条件', 135);
      arrow(66, 50, 66, 82, t, 0); arrow(66, 154, 66, 122, t + 0.2, 30);
      arrow(122, 102, 145, 102, t + 0.4, 75);
      curve(122, 32, 334, 12, 334, 145, t + 0.2, 0);
      curve(207, 122, 207, 135, 241, 145, t + 0.6, 75);
      arrow(279, 188, 279, 208, t + 0.8, 135);
      txt('按检索概率聚合输出', 272, 220, 13, 1.45);
    } },
    { venue: 'ICLR 2023', title: 'ReAct: Synergizing Reasoning and Acting in Language Models', name: 'ReAct', source: 'https://arxiv.org/abs/2210.03629', gist: '交替执行推理与行动，把工具或环境返回的观察加入上下文，再据此决定下一步。', draw: function (t) {
      txt('任务＋当前上下文', 180, 18, 14, 1.45);
      arrow(180, 30, 180, 49, t, 0);
      stage(112, 49, 136, 45, '推理', 'Thought · 分析与规划', 0);
      stage(212, 123, 136, 47, '行动', 'Action · 工具或环境', 115);
      stage(12, 123, 136, 47, '观察', 'Observation · 返回结果', 65);
      curve(224, 94, 273, 100, 280, 123, t + 0.2, 115);
      arrow(212, 146, 148, 146, t + 0.4, 65);
      curve(78, 123, 70, 100, 132, 94, t + 0.6, 0);
      curve(280, 170, 270, 195, 221, 198, t + 0.8, 115);
      txt('完成 · 返回答案', 172, 198, 13, 1.45);
    } },
    { venue: 'ICLR 2017', title: 'Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer', name: 'MoE', source: 'https://arxiv.org/abs/1701.06538', gist: '门控网络为每个输入选少数专家，按门控权重合并它们的输出。', draw: function (t) {
      box(140, 190, 80, 24, 'token', 0, true); arrow(180, 190, 180, 162, t, 0);
      box(130, 136, 100, 26, 'Router', 40, true);
      var pick = Math.floor(t * 1.1) % 4;
      for (var i = 0; i < 4; i++) {
        var x = 14 + i * 88, on = i === pick || i === (pick + 2) % 4;
        box(x, 60, 70, 34, 'Expert ' + (i + 1), i * 40 + 80, on);
        if (on) { arrow(180, 136, x + 35, 94, t + i * 0.1, i * 40 + 80); arrow(x + 35, 60, 180, 22, t + 0.5, i * 40 + 80); }
      }
      box(130, 2, 100, 20, '门控加权合并', 200, false); txt('top-2 示意', 268, 128, 10, 1.4);
    } },
    { venue: 'NeurIPS 2012', title: 'ImageNet Classification with Deep Convolutional Neural Networks', name: 'AlexNet', source: 'https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html', gist: '用多层卷积提取图像特征，再通过全连接层预测 ImageNet 的 1000 个类别。', draw: function (t) {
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
    } },
    { venue: 'NAACL 2019', title: 'BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding', name: 'BERT', source: 'https://arxiv.org/abs/1810.04805', gist: '掩码语言模型用双向上下文预测被选中的原始 token，这里画出替换为 [MASK] 的一例。', draw: function (t) {
      var toks = ['[CLS]', '我', '读', '[MASK]', '再', '提交'], hot = 3;
      toks.forEach(function (w, i) {
        var x = 6 + i * 58; rr(x, 168, 52, 24, 4); ctx.fillStyle = i === hot ? C(40, 1.6) : S(0.3); ctx.fill(); txt(w, x + 26, 180, 10, 1.6);
        arrow(x + 26, 168, x + 26, 130, t - i * 0.06, i * 25);
      });
      box(4, 80, 350, 48, 'Transformer Encoder（双向）', 60, true);
      for (var a = 0; a < 6; a++) for (var b = 0; b < 6; b++) if (a !== b && (a + b + Math.floor(t * 2)) % 5 === 0) curve(32 + a * 58, 132, (32 + a * 58 + 32 + b * 58) / 2, 150, 32 + b * 58, 132, null);
      arrow(209, 80, 209, 44, t, 40); box(160, 14, 98, 28, '预测：代码', 40, true);
    } },
    { venue: 'NeurIPS 2020', title: 'Language Models are Few-Shot Learners', name: 'GPT-3', source: 'https://arxiv.org/abs/2005.14165', gist: '把少量任务示例放入提示，模型在推理时利用上下文，权重无需更新。', draw: function (t) {
      rr(4, 10, 196, 190, 8); ctx.strokeStyle = S(1); ctx.lineWidth = 1; ctx.stroke(); txt('Prompt', 34, 26, 10, 1.6);
      var rows = [['苹果 →', 'apple'], ['猫 →', 'cat'], ['书 →', 'book'], ['代码 →', '?']];
      rows.forEach(function (r, i) {
        var y = 56 + i * 36, show = i < 3 || Math.floor(t * 1.2) % 2;
        txt(r[0], 52, y, 11, 1.7); txt(i < 3 ? r[1] : (show ? 'code' : '?'), 140, y, 11, i < 3 ? 1.4 : 2.4);
        if (i === 2) { ctx.strokeStyle = S(0.6); ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(14, y + 18); ctx.lineTo(190, y + 18); ctx.stroke(); ctx.setLineDash([]); }
      });
      arrow(200, 104, 236, 104, t, 0); box(236, 84, 70, 40, 'GPT', 60, true); arrow(306, 104, 346, 104, t + 0.4, 60);
      txt('in-context learning', 280, 160, 10, 1.4); txt('175B 参数', 271, 66, 10, 1.3);
    } },
    { venue: 'NeurIPS 2022', title: 'Training Language Models to Follow Instructions with Human Feedback', name: 'InstructGPT', source: 'https://arxiv.org/abs/2203.02155', gist: '用示范做监督微调，用人工排序训练奖励模型，再通过 PPO 按奖励优化策略。', draw: function (t) {
      var step = Math.floor(t * 0.8) % 3;
      box(4, 20, 104, 60, '', 0, step === 0); txt('① SFT', 56, 38, 11, 1.8); txt('人写示范答案', 56, 60, 9, 1.4);
      box(128, 20, 104, 60, '', 60, step === 1); txt('② 奖励模型', 180, 38, 11, 1.8); txt('A > C > B 排序', 180, 60, 9, 1.4);
      box(252, 20, 104, 60, '', 120, step === 2); txt('③ PPO', 304, 38, 11, 1.8); txt('按奖励更新策略', 304, 60, 9, 1.4);
      arrow(108, 50, 128, 50, t, 0); arrow(232, 50, 252, 50, t + 0.4, 60);
      box(150, 130, 60, 30, 'Policy', 120, true); box(286, 130, 60, 30, 'RM', 60, true);
      curve(210, 140, 248, 116, 286, 140, t * 1.2, 120); txt('回答', 248, 112, 9, 1.3);
      curve(286, 154, 248, 184, 210, 154, t * 1.2 + 0.5, 60); txt('奖励分', 248, 186, 9, 1.3);
      txt('对齐人类偏好', 70, 150, 11, 1.5);
    } },
    { venue: 'NeurIPS 2022', title: 'Chain-of-Thought Prompting Elicits Reasoning in Large Language Models', name: 'CoT', source: 'https://arxiv.org/abs/2201.11903', gist: '在提示中给出带中间推理的示例，引导模型先生成推理步骤，再给出答案。', draw: function (t) {
      box(4, 90, 70, 30, '新问题', 0, true);
      txt('提示示例：问题 → 推理过程 → 答案', 156, 19, 12, 1.4);
      var n = Math.floor(t * 1.5) % 5;
      ['步骤 1', '步骤 2', '步骤 3'].forEach(function (s, i) { box(98 + i * 70, 50 + i * 30, 60, 26, s, 40 + i * 30, i < n); });
      arrow(74, 100, 98, 66, t, 40); arrow(158, 66, 168, 92, t + 0.3, 70); arrow(228, 96, 238, 122, t + 0.6, 100);
      box(284, 150, 70, 30, '答案', 160, n >= 4); arrow(298, 136, 314, 150, t + 0.9, 160);
      txt('模型在作答时生成推理步骤', 180, 202, 11, 1.2);
    } },
    { venue: 'MICCAI 2015', title: 'U-Net: Convolutional Networks for Biomedical Image Segmentation', name: 'U-Net', source: 'https://arxiv.org/abs/1505.04597', gist: '下采样提取上下文，上采样逐级恢复分辨率，同时拼接同尺度的编码特征。', draw: function (t) {
      txt('下采样', 52, 19, 13); txt('上采样', 309, 19, 13);
      var levels = [[18, 42], [63, 90], [108, 138]];
      levels.forEach(function (level, i) {
        var x = level[0], y = level[1], right = 320 - x;
        box(x, y, 40, 27, '', 0, true); box(right, y, 40, 27, '', 135, true);
        ctx.setLineDash([4, 4]); arrow(x + 40, y + 13, right, y + 13, null); ctx.setLineDash([]);
        var nextX = i < 2 ? levels[i + 1][0] + 20 : 180;
        var nextY = i < 2 ? levels[i + 1][1] : 190;
        arrow(x + 20, y + 27, nextX, nextY, t - i * 0.2, 0);
        arrow(360 - nextX, nextY, right + 20, y + 27, t + i * 0.2, 135);
      });
      box(146, 190, 68, 28, '瓶颈层', 60, true);
      txt('同尺度特征裁剪后拼接', 180, 42, 11, 1.4);
    } },
    { venue: 'NeurIPS 2022', title: 'FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness', name: 'FlashAttention', source: 'https://arxiv.org/abs/2205.14135', gist: '分块读入 Q、K、V，在线归一化 softmax，减少显存往返且不近似注意力。', draw: function (t) {
      box(4, 20, 120, 170, '', 0, false); txt('HBM 显存', 64, 34, 10, 1.6);
      for (var i = 0; i < 16; i++) { var x = 16 + (i % 4) * 25, y = 50 + Math.floor(i / 4) * 32; rr(x, y, 21, 26, 3); ctx.fillStyle = i === Math.floor(t * 2) % 16 ? C(60, 3) : C(i * 10, 0.6); ctx.fill(); }
      box(220, 60, 130, 90, '', 120, true); txt('SRAM（片上）', 285, 76, 11, 1.6); txt('QKᵀ / √dₖ', 285, 100, 11, 1.6); txt('在线 softmax 后聚合 V', 285, 124, 10, 1.4);
      arrow(124, 90, 220, 90, t, 60); arrow(220, 124, 124, 124, t + 0.5, 120);
      txt('读一块', 172, 80, 9, 1.3); txt('写结果', 172, 138, 9, 1.3); txt('结果精确，不是近似', 285, 176, 10, 1.4);
    } },
    { venue: 'ICLR 2015', title: 'Adam: A Method for Stochastic Optimization', name: 'Adam', source: 'https://arxiv.org/abs/1412.6980', gist: '估计并校正梯度的一阶矩和二阶原点矩，为每个参数自适应地调整更新。', draw: function (t) {
      for (var k = 1; k < 6; k++) { ctx.strokeStyle = C(k * 20, 0.9); ctx.beginPath(); ctx.ellipse(110, 110, k * 20, k * 10, -0.4, 0, 6.283); ctx.stroke(); }
      var px = 200, py = 40, steps = Math.floor(t * 6) % 22;
      ctx.fillStyle = C(60, 2.6);
      for (var s = 0; s < steps; s++) { var nx = px + (110 - px) * 0.18, ny = py + (110 - py) * 0.18 + (s < 6 ? (s % 2 ? 6 : -6) * (1 - s / 6) : 0); ctx.strokeStyle = C(60, 1.6); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke(); px = nx; py = ny; ctx.beginPath(); ctx.arc(px, py, 2, 0, 6.283); ctx.fill(); }
      txt('m = β₁m + (1−β₁)g', 290, 60, 10, 1.6); txt('v = β₂v + (1−β₂)g²', 290, 84, 10, 1.6); txt('θ −= η·m̂ / (√v̂ + ε)', 290, 116, 10, 1.9);
    } },
    { venue: 'COLM 2024', title: 'Mamba: Linear-Time Sequence Modeling with Selective State Spaces', name: 'Mamba', source: 'https://arxiv.org/abs/2312.00752', gist: '让 Δ、B、C 随输入变化，选择要保留或读取的信息，序列计算量随长度线性增长。', draw: function (t) {
      for (var i = 0; i < 5; i++) {
        var x = 20 + i * 68, on = Math.floor(t * 1.5) % 5 === i;
        box(x, 80, 48, 34, 'h' + (i + 1), i * 30, on);
        txt('x' + (i + 1), x + 24, 190, 10, 1.5); arrow(x + 24, 180, x + 24, 114, t - i * 0.2, i * 30);
        txt('y' + (i + 1), x + 24, 20, 10, 1.5); arrow(x + 24, 80, x + 24, 30, t - i * 0.2 + 0.5, i * 30);
        if (i < 4) arrow(x + 48, 97, x + 68, 97, t - i * 0.2, 120);
      }
      txt('h_t = Ā h_{t−1} + B̄ x_t     Δ、B、C 由输入决定', 180, 146, 9, 1.5);
    } },
    { venue: 'NeurIPS 2014', title: 'Sequence to Sequence Learning with Neural Networks', name: 'Seq2Seq', source: 'https://arxiv.org/abs/1409.3215', gist: '一个 LSTM 把输入序列编码成固定长度向量，另一个 LSTM 逐步生成输出序列。', draw: function (t) {
      ['我', '写', '代码'].forEach(function (w, i) { var x = 6 + i * 52; box(x, 90, 40, 30, 'LSTM', 0, true); txt(w, x + 20, 150, 11, 1.6); arrow(x + 20, 140, x + 20, 120, t - i * 0.2, 0); if (i < 2) arrow(x + 40, 105, x + 52, 105, t - i * 0.2, 0); });
      ctx.fillStyle = C(80, 2.2); ctx.beginPath(); ctx.arc(176, 105, 9, 0, 6.283); ctx.fill(); txt('c', 176, 84, 10, 1.6);
      arrow(146, 105, 166, 105, t, 80); arrow(186, 105, 206, 105, t + 0.4, 80);
      ['I', 'write', 'code'].forEach(function (w, i) { var x = 206 + i * 52; box(x, 90, 40, 30, 'LSTM', 140, true); txt(w, x + 20, 60, 11, 1.6); arrow(x + 20, 90, x + 20, 70, t - i * 0.2 + 0.6, 140); if (i < 2) arrow(x + 40, 105, x + 52, 105, t + i * 0.2, 140); });
      txt('编码器', 74, 182, 10, 1.3); txt('解码器', 284, 182, 10, 1.3);
    } },
    { venue: 'ICLR 2013 Workshop', title: 'Efficient Estimation of Word Representations in Vector Space', name: 'Word2Vec', source: 'https://arxiv.org/abs/1301.3781', gist: '从词的上下文学习向量表示，部分语义类比可以用向量运算表示。', draw: function (t) {
      var O = [40, 190], P = { 国王: [150, 60], 男人: [120, 150], 女人: [230, 160], 女王: [260, 70] };
      Object.keys(P).forEach(function (k, i) { var p = P[k]; arrow(O[0], O[1], p[0], p[1], t + i * 0.25, i * 50); txt(k, p[0] + 10, p[1] - 10, 11, 1.8); });
      ctx.strokeStyle = C(160, 1.6); ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(120, 150); ctx.lineTo(230, 160); ctx.moveTo(150, 60); ctx.lineTo(260, 70); ctx.stroke(); ctx.setLineDash([]);
      txt('国王 − 男人 + 女人 ≈ 女王', 200, 16, 11, 2);
    } },
    { venue: 'ICML 2015', title: 'Batch Normalization: Accelerating Deep Network Training by Reducing Internal Covariate Shift', name: 'BatchNorm', source: 'https://arxiv.org/abs/1502.03167', gist: '训练时按小批量标准化特征，再应用可学习的缩放与平移。', draw: function (t) {
      for (var i = 0; i < 24; i++) { var v = noisy(i, 3) * 2 - 1, sh = Math.sin(t * 2 + i) * 4; ctx.fillStyle = C(i * 8, 1.2); ctx.fillRect(14 + i * 5, 140 - (v * 50 + 40) + sh, 4, 4); }
      txt('分布乱飘', 74, 190, 10, 1.4);
      arrow(140, 110, 196, 110, t, 60); box(150, 76, 40, 26, 'BN', 60, true);
      ctx.strokeStyle = C(120, 1.6); ctx.beginPath();
      for (var x = 0; x <= 120; x += 3) { var z = (x - 60) / 20, y = 150 - 70 * Math.exp(-z * z / 2); x ? ctx.lineTo(210 + x, y) : ctx.moveTo(210 + x, y); }
      ctx.stroke(); txt('μ = 0, σ = 1 → γx̂ + β', 270, 176, 10, 1.6);
    } },
    { venue: 'CVPR 2016', title: 'You Only Look Once: Unified, Real-Time Object Detection', name: 'YOLO', source: 'https://arxiv.org/abs/1506.02640', gist: '一次网络前向，为各网格预测边界框、置信度和条件类别概率。', draw: function (t) {
      rr(10, 10, 200, 190, 4); ctx.strokeStyle = S(1.2); ctx.stroke();
      ctx.strokeStyle = S(0.5); for (var i = 1; i < 7; i++) { ctx.beginPath(); ctx.moveTo(10 + i * 200 / 7, 10); ctx.lineTo(10 + i * 200 / 7, 200); ctx.moveTo(10, 10 + i * 190 / 7); ctx.lineTo(210, 10 + i * 190 / 7); ctx.stroke(); }
      var cell = Math.floor(t * 1.5) % 3, bx = [[40, 40, 70, 90], [120, 90, 70, 80], [60, 130, 90, 55]][cell];
      ctx.strokeStyle = C(cell * 60, 3); ctx.lineWidth = 2; ctx.strokeRect(bx[0], bx[1], bx[2], bx[3]); ctx.lineWidth = 1;
      txt(['人 0.92', '狗 0.88', '车 0.81'][cell], bx[0] + 30, bx[1] - 8, 10, 2.2);
      txt('S×S 网格', 280, 40, 11, 1.6); txt('每格预测 B 个框', 280, 70, 10, 1.4); txt('(x, y, w, h, conf)', 280, 92, 10, 1.4); txt('+ 类别概率', 280, 114, 10, 1.4); txt('一次前向 → 实时', 280, 160, 11, 1.8);
    } },
    { venue: 'CVPR 2022', title: 'High-Resolution Image Synthesis with Latent Diffusion Models', name: '潜空间扩散', source: 'https://arxiv.org/abs/2112.10752', gist: '在压缩潜空间训练扩散模型。文生图时从潜变量噪声开始去噪，再解码为像素。', draw: function (t) {
      stage(116, 10, 128, 38, '文本提示', '编码为条件', 125);
      stage(8, 91, 94, 44, '潜空间噪声', 'z_T', 0);
      stage(116, 91, 128, 44, 'U-Net 去噪', '重复 T 步，得到 z₀', 50);
      stage(258, 91, 94, 44, 'VAE 解码', '潜变量 → 像素', 100);
      arrow(180, 48, 180, 91, t, 125); txt('交叉注意力', 192, 69, 10, 1.25, 'left');
      arrow(102, 113, 116, 113, t + 0.2, 0); arrow(244, 113, 258, 113, t + 0.6, 100);
      arrow(305, 135, 305, 172, t + 0.8, 100); stage(258, 172, 94, 36, '生成图像', '', 100);
      txt('文生图推理流程', 118, 198, 13, 1.25);
    } },
    { venue: 'NeurIPS 2023', title: 'Direct Preference Optimization: Your Language Model is Secretly a Reward Model', name: 'DPO', source: 'https://arxiv.org/abs/2305.18290', gist: '用偏好样本对优化策略，提高优选答案相对参考策略的对数概率优势。', draw: function (t) {
      box(4, 30, 90, 30, '提示 x', 0, true);
      box(130, 6, 110, 30, '偏好 y_w  ✓', 120, true); box(130, 56, 110, 30, '不偏好 y_l  ✗', 330, false);
      arrow(94, 40, 130, 22, t, 120); arrow(94, 50, 130, 70, t + 0.3, 330);
      box(110, 130, 150, 34, 'Policy π_θ', 60, true); arrow(185, 86, 185, 130, t + 0.5, 60);
      txt('拉高 y_w、压低 y_l 的相对概率', 185, 186, 10, 1.6); txt('参考模型 π_ref 防止跑偏', 185, 206, 9, 1.3);
      ctx.strokeStyle = S(0.6); ctx.setLineDash([4, 4]); ctx.strokeRect(278, 120, 76, 52); ctx.setLineDash([]); txt('无需 RM', 316, 140, 10, 1.4); txt('无需 PPO', 316, 158, 10, 1.4);
    } },
    { venue: 'NeurIPS 2023', title: 'Toolformer: Language Models Can Teach Themselves to Use Tools', name: 'Toolformer', source: 'https://arxiv.org/abs/2302.04761', gist: '训练时筛选有助于预测后文的 API 调用，推理时把工具结果插回序列后继续生成。', draw: function (t) {
      var parts = ['总价是', '[Calc(39×2)', '→ 78]', '元'], xs = [8, 70, 182, 248];
      parts.forEach(function (p, i) { rr(xs[i] - 4, 40, i === 1 ? 110 : i === 2 ? 60 : 56, 28, 4); ctx.fillStyle = i === 1 || i === 2 ? C(i * 60, 1.4) : S(0.3); ctx.fill(); txt(p, xs[i] + (i === 1 ? 51 : i === 2 ? 26 : 24), 54, 11, 1.8); });
      box(90, 130, 80, 30, 'Calculator', 60, true); box(190, 130, 70, 30, 'Search', 100, false); box(280, 130, 70, 30, 'QA', 140, false);
      arrow(125, 68, 130, 130, t, 60); arrow(150, 130, 200, 68, t + 0.5, 120);
      txt('只保留让后文更好预测的调用', 180, 196, 10, 1.6);
    } },
    { venue: 'ICCV 2023', title: 'Segment Anything', name: 'SAM', source: 'https://arxiv.org/abs/2304.02643', gist: '分别编码图像和点、框等提示，掩码解码器结合两者预测分割掩码。', draw: function (t) {
      box(4, 70, 80, 30, 'Image Enc.', 0, true); box(4, 130, 80, 30, 'Prompt Enc.', 60, true);
      arrow(84, 85, 140, 105, t, 0); arrow(84, 145, 140, 115, t + 0.3, 60);
      box(140, 92, 80, 34, 'Mask Dec.', 120, true); arrow(220, 109, 244, 109, t + 0.6, 120);
      rr(244, 40, 110, 140, 6); ctx.strokeStyle = S(1); ctx.stroke();
      var k = Math.floor(t) % 3, cx = [280, 320, 300][k], cy = [90, 140, 110][k];
      ctx.fillStyle = C(k * 80 + 40, 1.6); ctx.beginPath(); ctx.ellipse(cx, cy, 26, 18 + k * 4, 0.3, 0, 6.283); ctx.fill();
      ctx.fillStyle = C(0, 3); ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 6.283); ctx.fill(); txt('点提示', 186, 60, 10, 1.4); txt('SA-1B · 逾 10 亿掩码', 300, 196, 9, 1.3);
    } },
  ];
  var spec = { i: Math.floor(Math.random() * SPECS.length), start: 0, x: 0, y: 0, sc: 1, moved: 0, leaving: 0 };
  var SPEC_MS = 7000, SPEC_FADE = 450, SPEC_W = 384, SPEC_H = 311;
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
  /* 在足够空的区域轮换位置，空间不够时优先保证正文可读。 */
  function placeSpec(move) {
    var preferred = W < 780 ? Math.min(0.72, (W - 24) / SPEC_W) : W < 1200 ? 0.82 : W < 1700 ? 0.92 : 1;
    var candidates = [];
    bgCache = new Map();
    for (var sc of [preferred, preferred * 0.88]) {
      var w = SPEC_W * sc, h = SPEC_H * sc;
      if (W < w + 24 || H < h + 96) continue;
      for (var col = 0; col <= 4; col++) for (var row = 0; row <= 3; row++) {
        var x = 12 + (W - w - 24) * col / 4;
        var y = 76 + (H - h - 92) * row / 3;
        var clear = emptiness(x, y, w, h);
        if (clear < 0.93) continue;
        var distance = Math.hypot(x + w / 2 - spec.x - SPEC_W * spec.sc / 2,
          y + h / 2 - spec.y - SPEC_H * spec.sc / 2);
        candidates.push({ x: x, y: y, sc: sc, score: clear + sc * 0.12 + (move ? Math.min(distance / 500, 1) * 0.08 : 0) });
      }
    }
    bgCache = null;
    candidates.sort(function (a, b) { return b.score - a.score; });
    var next = candidates[0];
    spec.ok = Boolean(next);
    if (next) { spec.x = next.x; spec.y = next.y; spec.sc = next.sc; }
  }
  var scrollT = 0;
  window.addEventListener('scroll', function () {
    clearTimeout(scrollT);
    scrollT = setTimeout(function () {
      if (spec.ok && emptiness(spec.x, spec.y, SPEC_W * spec.sc, SPEC_H * spec.sc) >= 0.93) return;
      if (!spec.leaving) spec.leaving = performance.now();
    }, 200);
  }, { passive: true });
  function drawSpecSummary(text) {
    ctx.font = '600 12px system-ui, "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = S(1.55);
    var line = '', y = 41;
    for (var char of text) {
      if (ctx.measureText(line + char).width > SPEC_W - 32) {
        ctx.fillText(line, 16, y);
        y += 16;
        line = '';
      }
      line += char;
    }
    ctx.fillText(line, 16, y);
  }
  function drawSpec(now) {
    if (!spec.start) spec.start = now;
    var el = now - spec.start;
    if (el >= SPEC_MS) {
      var advances = Math.floor(el / SPEC_MS);
      spec.i = (spec.i + advances) % SPECS.length;
      spec.start += advances * SPEC_MS;
      el = now - spec.start;
      spec.leaving = 0;
      placeSpec(true);
    }
    var fade = Math.min(1, el / SPEC_FADE, (SPEC_MS - el) / SPEC_FADE);
    if (spec.leaving) {   // 滚动后换个空位置：先淡出再淡入
      var lv = 1 - (now - spec.leaving) / SPEC_FADE;
      if (lv <= 0) { spec.leaving = 0; placeSpec(false); spec.moved = now; return; }
      fade = Math.min(fade, lv);
    }
    if (spec.moved) fade = Math.min(fade, (now - spec.moved) / SPEC_FADE);
    if (fade <= 0 || !spec.ok) return;
    var dk = isDark(), sp = SPECS[spec.i], t = now / 1000;
    ink = dk ? '232,242,242' : '29,45,54'; inkA = 0.55; hueS = seasonHue() + 40;
    ctx.save();
    ctx.translate(spec.x, spec.y); ctx.scale(spec.sc, spec.sc); ctx.globalAlpha = 0.82 * fade;
    rr(0, 0, SPEC_W, SPEC_H, 15);
    ctx.fillStyle = dk ? '#142127' : '#f9fcfd'; ctx.fill();
    ctx.strokeStyle = S(0.38); ctx.lineWidth = 1; ctx.stroke();
    txt(sp.name, 16, 21, 16, 1.8, 'left');
    txt(sp.venue, SPEC_W - 16, 21, 11, 1.2, 'right');
    drawSpecSummary(sp.gist);
    ctx.translate(12, 69);
    sp.draw(t * 0.55);
    ctx.fillStyle = C(0, 0.78); ctx.fillRect(4, 233, (SPEC_W - 32) * el / SPEC_MS, 2);
    ctx.restore();
  }
  function isOverSpec(x, y) {
    return spec.ok && x >= spec.x && y >= spec.y && x <= spec.x + SPEC_W * spec.sc && y <= spec.y + SPEC_H * spec.sc;
  }

  /* ================= 鼠标透镜的几种模式 ================= */
  var LENS_MODES = ['attn', 'conv', 'gd', 'topp', 'cos', 'dropout'];
  var labelPos = null, lensMode = 0, modeStart = 0, convTrail = [], dropSeed = 0, dropAt = 0;
  var SOBEL = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
  function lensLabel(s, a, base, dk) {
    ctx.font = '600 10.5px ui-monospace, Consolas, monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    var w = ctx.measureText(s).width + 14, x, y, now = performance.now();
    /* 找一个不被正文卡片挡住的位置放标签：右下、左下、正上、正下，300ms 重新算一次 */
    if (!labelPos || now - labelPos.t > 300 || labelPos.w !== Math.round(w)) {
      var opts = [[mouse.x + 14, mouse.y + 22], [mouse.x - w - 14, mouse.y + 22], [mouse.x - w / 2, mouse.y - 28], [mouse.x - w / 2, mouse.y + 44], [mouse.x + 14, mouse.y - 28]], pick = opts[0];
      for (var i = 0; i < opts.length; i++) {
        var o = opts[i];
        if (o[0] < 4 || o[0] + w > W - 4 || o[1] < 80 || o[1] > H - 12) continue;
        if (isBgEl(document.elementFromPoint(o[0] + 2, o[1])) && isBgEl(document.elementFromPoint(o[0] + w - 2, o[1])) && isBgEl(document.elementFromPoint(o[0] + w / 2, o[1]))) { pick = o; break; }
      }
      labelPos = { x: pick[0] - mouse.x, y: pick[1] - mouse.y, t: now, w: Math.round(w) };
    }
    x = mouse.x + labelPos.x; y = mouse.y + labelPos.y;
    rr(x, y - 9, w, 18, 9); ctx.fillStyle = dk ? 'rgba(16,24,22,' + (0.7 * a) + ')' : 'rgba(255,255,255,' + (0.78 * a) + ')'; ctx.fill();
    ctx.fillStyle = hsl(base + 60, 65, dk ? 74 : 34, 0.95 * a); ctx.fillText(s, x + 7, y + 0.5);
  }
  function weightsOn(cand, a, base, dk, fmt) {
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    cand.forEach(function (o, idx) {
      var ex = o.x + o.w / 2 + 6, ey = o.y;
      ctx.fillStyle = dk ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.07)'; ctx.fillRect(ex, ey - 2, 34, 4);
      ctx.fillStyle = hsl(base + 60 + idx * 40, 85, dk ? 66 : 46, (o.dim ? 0.3 : 0.95) * a); ctx.fillRect(ex, ey - 2, 34 * Math.min(1, o.p), 4);
      ctx.font = '700 10px ui-monospace, Consolas, monospace'; ctx.fillStyle = hsl(base + 60 + idx * 40, 70, dk ? 75 : 36, (o.dim ? 0.35 : 0.9) * a);
      ctx.fillText(fmt(o, idx), ex + 38, ey);
    });
  }
  function drawLens(mode, cand, t, now, a, base, dk) {
    var mx = mouse.x, my = mouse.y, i;
    if (mode === 'attn' || mode === 'topp' || mode === 'cos') {
      if (!cand.length) { lensLabel(mode === 'attn' ? 'Attention · 靠近文字雨试试' : mode === 'topp' ? 'Top-p 采样 · 靠近文字雨试试' : 'Embedding · 靠近文字雨试试', a, base, dk); return; }
      var sum = 0;
      cand.forEach(function (o, k) { o.s = Math.exp(-o.d / 70); sum += o.s; });
      cand.forEach(function (o) { o.p = o.s / sum; o.dim = false; });
      if (mode === 'topp') {             // 按概率排序，累计到 0.9 为止，之外的变灰；采样结果每秒换一次
        var acc = 0; cand.forEach(function (o) { o.dim = acc >= 0.9; acc += o.p; });
        var live = cand.filter(function (o) { return !o.dim; }), pick = live[Math.floor(now / 1000) % live.length];
        cand.forEach(function (o, idx) {
          o.it.att = Math.max(o.it.att, (o === pick ? 1 : o.dim ? 0 : 0.35) * a);
          ctx.strokeStyle = hsl(base + 60 + idx * 40, 85, dk ? 70 : 48, (o.dim ? 0.08 : o === pick ? 0.9 : 0.3) * a);
          ctx.lineWidth = o === pick ? 2.4 : 1; ctx.setLineDash(o.dim ? [3, 4] : []);
          ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(o.x, o.y); ctx.stroke(); ctx.setLineDash([]);
        });
        weightsOn(cand, a, base, dk, function (o) { return o.dim ? '截断' : (o.p).toFixed(2); });
        lensLabel('Top-p 0.9 → ' + (pick ? pick.it.t.slice(0, 6) : ''), a, base, dk);
        return;
      }
      if (mode === 'cos') {              // 鼠标当原点，附近的词当向量，标出与最近那个词的余弦相似度
        var ref = cand[0], rx = ref.x - mx, ry = ref.y - my, rl = Math.hypot(rx, ry) || 1;
        cand.forEach(function (o, idx) {
          var vx = o.x - mx, vy = o.y - my, vl = Math.hypot(vx, vy) || 1, cs = (vx * rx + vy * ry) / (vl * rl);
          o.p = (cs + 1) / 2; o.cs = cs; o.it.att = Math.max(o.it.att, o.p * 0.7 * a);
          ctx.strokeStyle = hsl(base + 60 + idx * 40, 85, dk ? 70 : 48, 0.75 * a); ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(o.x, o.y); ctx.stroke();
          var ang = Math.atan2(vy, vx); ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x - 7 * Math.cos(ang - 0.4), o.y - 7 * Math.sin(ang - 0.4)); ctx.lineTo(o.x - 7 * Math.cos(ang + 0.4), o.y - 7 * Math.sin(ang + 0.4)); ctx.closePath(); ctx.fillStyle = ctx.strokeStyle; ctx.fill();
          if (idx) { var a0 = Math.atan2(ry, rx), r0 = 26 + idx * 9; ctx.strokeStyle = hsl(base + 60 + idx * 40, 70, 55, 0.4 * a); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(mx, my, r0, Math.min(a0, ang), Math.max(a0, ang)); ctx.stroke(); }
        });
        weightsOn(cand, a, base, dk, function (o, idx) { return idx ? 'cos ' + o.cs.toFixed(2) : '基准'; });
        lensLabel('Embedding · 余弦相似度', a, base, dk);
        return;
      }
      cand.forEach(function (o, idx) {   // 注意力：鼠标是 Query，附近文字是 Key
        o.it.att = Math.max(o.it.att, o.p * a);
        var cxm = (mx + o.x) / 2 + (o.y - my) * 0.18, cym = (my + o.y) / 2 - (o.x - mx) * 0.18;
        ctx.strokeStyle = hsl(base + 60 + idx * 40, 85, dk ? 70 : 48, (0.15 + o.p * 0.75) * a);
        ctx.lineWidth = 0.6 + o.p * 4;
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.quadraticCurveTo(cxm, cym, o.x, o.y); ctx.stroke();
        var ph = (t * 0.9 + idx * 0.21) % 1, qq = 1 - ph;
        ctx.fillStyle = hsl(base + 60 + idx * 40, 90, dk ? 75 : 50, 0.9 * a);
        ctx.beginPath(); ctx.arc(qq * qq * o.x + 2 * qq * ph * cxm + ph * ph * mx, qq * qq * o.y + 2 * qq * ph * cym + ph * ph * my, 1.5 + o.p * 2.5, 0, 6.283); ctx.fill();
      });
      weightsOn(cand, a, base, dk, function (o) { return (o.p * 100).toFixed(0) + '%'; });
      lensLabel('Attention · softmax(qkᵀ/√d)', a, base, dk);
      return;
    }
    if (mode === 'conv') {               // 3×3 卷积核跟着鼠标在网格上滑，划过的地方留下特征图
      var g = 16, cx0 = Math.round(mx / g) * g, cy0 = Math.round(my / g) * g;
      var last = convTrail[convTrail.length - 1];
      if (!last || last.x !== cx0 || last.y !== cy0) { convTrail.push({ x: cx0, y: cy0, v: Math.abs(Math.sin(cx0 * 0.07) + Math.cos(cy0 * 0.05)), b: now }); if (convTrail.length > 60) convTrail.shift(); }
      convTrail.forEach(function (c) {
        var age = (now - c.b) / 2500; if (age > 1) return;
        ctx.fillStyle = hsl(base + 40 + c.v * 80, 75, dk ? 60 : 55, (1 - age) * 0.35 * a); ctx.fillRect(c.x - g / 2 + 1, c.y - g / 2 + 1, g - 2, g - 2);
      });
      for (i = 0; i < 9; i++) {
        var gx = cx0 + ((i % 3) - 1) * g, gy = cy0 + (Math.floor(i / 3) - 1) * g, w = SOBEL[i];
        ctx.fillStyle = w > 0 ? hsl(base + 120, 70, 55, 0.18 * w * a) : w < 0 ? hsl(base + 300, 70, 55, -0.18 * w * a) : 'rgba(0,0,0,0)';
        ctx.fillRect(gx - g / 2, gy - g / 2, g, g);
        ctx.strokeStyle = hsl(base + 60, 70, dk ? 70 : 40, 0.6 * a); ctx.lineWidth = 1; ctx.strokeRect(gx - g / 2, gy - g / 2, g, g);
        ctx.font = '9px ui-monospace, Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = hsl(base + 60, 60, dk ? 80 : 30, 0.85 * a); ctx.fillText(String(w), gx, gy + 0.5);
      }
      lensLabel('Conv 3×3 · Sobel 边缘核', a, base, dk);
      return;
    }
    if (mode === 'gd') {                 // 梯度下降：等高线 + 一步步走向最低点（窄长的碗会来回震荡）
      var ox = mx + 70, oy = my + 34;
      for (i = 1; i < 6; i++) { ctx.strokeStyle = hsl(base + 40 + i * 20, 70, dk ? 65 : 50, (0.42 - i * 0.05) * a); ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(ox, oy, i * 22, i * 9, 0.3, 0, 6.283); ctx.stroke(); }
      var px = mx, py = my, n = Math.floor(now / 160) % 26, eta = 0.3;
      for (i = 0; i < n; i++) {
        var dx = px - ox, dy = py - oy, c = Math.cos(0.3), s = Math.sin(0.3), u = dx * c + dy * s, v = -dx * s + dy * c;
        u -= eta * 0.5 * u; v -= eta * 5.5 * v;   // 两个方向曲率差很多
        var nx = ox + u * c - v * s, ny = oy + u * s + v * c;
        ctx.strokeStyle = hsl(base + 100, 85, dk ? 70 : 45, 0.8 * a); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
        px = nx; py = ny; ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(px, py, 1.8, 0, 6.283); ctx.fill();
      }
      ctx.fillStyle = hsl(base + 160, 85, 55, 0.9 * a); ctx.beginPath(); ctx.arc(ox, oy, 3, 0, 6.283); ctx.fill();
      lensLabel('θ ← θ − η∇L · 第 ' + n + ' 步', a, base, dk);
      return;
    }
    if (mode === 'dropout') {            // Dropout：附近的神经元每隔一会儿随机关掉一部分
      if (now - dropAt > 500) { dropAt = now; dropSeed++; }
      lensLabel('Dropout p = 0.3', a, base, dk);
    }
  }
  function droppedPt(i) { var v = Math.sin(i * 91.7 + dropSeed * 13.3) * 43758.5; return v - Math.floor(v) < 0.3; }

  /* ================= 点击：扩散去噪成一句能力短语 ================= */
  var sampler = document.createElement('canvas'), sctx = sampler.getContext('2d');
  var denoise = null, SAMPLE_SCALE = 2, SAMPLE_STEP = 3;
  function textPoints(s) {
    var fs = W < 780 ? 22 : 28;
    var family = ' "PingFang SC", "Microsoft YaHei", sans-serif';
    sctx.font = '800 ' + fs + 'px' + family;
    fs = Math.min(fs, Math.floor(fs * (W - 44) / sctx.measureText(s).width));
    var font = '800 ' + fs + 'px' + family;
    sctx.font = font;
    var w = Math.ceil(sctx.measureText(s).width) + 12, h = fs + 12;
    sampler.width = w * SAMPLE_SCALE; sampler.height = h * SAMPLE_SCALE;
    sctx.scale(SAMPLE_SCALE, SAMPLE_SCALE);
    sctx.font = font; sctx.textBaseline = 'middle'; sctx.fillStyle = '#000';
    sctx.fillText(s, 6, h / 2);
    var pixels = sctx.getImageData(0, 0, sampler.width, sampler.height).data;
    var points = [];
    for (var y = 0; y + SAMPLE_STEP <= sampler.height; y += SAMPLE_STEP) {
      for (var x = 0; x + SAMPLE_STEP <= sampler.width; x += SAMPLE_STEP) {
        var coverage = 0;
        for (var row = 0; row < SAMPLE_STEP; row++) {
          for (var col = 0; col < SAMPLE_STEP; col++) {
            coverage += pixels[((y + row) * sampler.width + x + col) * 4 + 3];
          }
        }
        if (coverage >= 0.34 * 255 * SAMPLE_STEP * SAMPLE_STEP) {
          points.push([(x + SAMPLE_STEP / 2) / SAMPLE_SCALE, (y + SAMPLE_STEP / 2) / SAMPLE_SCALE]);
        }
      }
    }
    return { points: points, w: w, h: h };
  }
  function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) * 1.4; }
  function spawnDenoise(x, y) {
    var tp = textPoints(nextClick()), movingCount = Math.min(tp.points.length, 900);
    var cx = Math.max(tp.w / 2 + 16, Math.min(W - tp.w / 2 - 16, x)), cy = Math.max(92, Math.min(H - 50, y - 10));
    var initialY = cy, left = cx - tp.w / 2;
    var best = emptiness(left, cy - tp.h / 2, tp.w, tp.h);
    if (best < 1) {
      [-36, 36, -72, 72].forEach(function (offset) {
        var nearbyY = initialY + offset;
        if (nearbyY < 92 || nearbyY > H - 50) return;
        var score = emptiness(left, nearbyY - tp.h / 2, tp.w, tp.h) - Math.abs(offset) / 600;
        if (score > best) { cy = nearbyY; best = score; }
      });
    }
    var moving = Array.from({ length: movingCount }, function (_, i) {
      var point = tp.points[Math.floor(i * tp.points.length / movingCount)];
      return { x: point[0], y: point[1], nx: cx + gauss() * 120, ny: initialY + gauss() * 70, j: Math.random() * 6.283 };
    });
    denoise = { moving: moving, mask: tp, born: performance.now(), hue: Math.random() * 360, cx: cx, cy: cy };
  }
  function particleColor(D, x, dk, opacity) {
    return hsl(D.hue + (x / D.mask.w) * 230, 87, dk ? 68 : 35, opacity);
  }
  function renderParticleMask(D, dk) {
    var mask = D.mask, layer = document.createElement('canvas');
    layer.width = mask.w * SAMPLE_SCALE; layer.height = mask.h * SAMPLE_SCALE;
    var paint = layer.getContext('2d');
    paint.scale(SAMPLE_SCALE, SAMPLE_SCALE);
    // 用同一份粒子蒙版加一圈浅色或深色边缘，避免笔画淹没在背景里。
    paint.fillStyle = dk ? 'rgba(4, 14, 28, .55)' : 'rgba(255, 254, 248, .64)';
    mask.points.forEach(function (p) { paint.fillRect(p[0] - 1.25, p[1] - 1.25, 2.5, 2.5); });
    mask.points.forEach(function (p) {
      paint.fillStyle = particleColor(D, p[0], dk, 1);
      paint.fillRect(p[0] - 0.6, p[1] - 0.6, 1.2, 1.2);
    });
    return layer;
  }
  function drawDenoise(now) {
    var D = denoise;
    if (!D) return;
    var el = Math.max(0, (now - D.born) / 1000), dk = isDark();
    if (el >= 4.2) { denoise = null; return; }
    var progress = Math.min(1, el / 0.95), eased = 1 - Math.pow(1 - progress, 3);
    var settled = Math.min(1, Math.max(0, (progress - 0.7) / 0.3));
    var left = D.cx - D.mask.w / 2, top = D.cy - D.mask.h / 2;

    if (progress < 1) {
      var drift = 6 * (1 - eased);
      for (var i = 0; i < D.moving.length; i++) {
        var p = D.moving[i];
        var x = p.nx + (left + p.x - p.nx) * eased + Math.sin(now / 90 + p.j) * drift;
        var y = p.ny + (top + p.y - p.ny) * eased + Math.cos(now / 110 + p.j) * drift;
        ctx.fillStyle = particleColor(D, p.x, dk, (1 - settled) * (0.45 + 0.55 * eased));
        ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
      }
      ctx.font = '600 11px ui-monospace, Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillStyle = hsl(D.hue, 60, dk ? 75 : 30, (1 - settled) * 0.9);
      ctx.fillText('去噪中 · ' + Math.round(progress * 100) + '%', D.cx, D.cy + 26);
    }
    if (settled > 0) {
      if (!D.layer || D.dark !== dk) { D.layer = renderParticleMask(D, dk); D.dark = dk; }
      var fade = Math.max(0, el - 3.2);
      ctx.save();
      ctx.globalAlpha = settled * (1 - fade);
      ctx.drawImage(D.layer, left, top - fade * 12, D.mask.w, D.mask.h);
      ctx.restore();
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

    if (mouse.active) { mouse.x += (mouse.tx - mouse.x) * 0.16; mouse.y += (mouse.ty - mouse.y) * 0.16; }
    var idle = now - lastMove, lens = mouse.active && mouse.bg && !isOverSpec(mouse.x, mouse.y) ? Math.max(0, Math.min(1, 1 - (idle - 1600) / 900)) : 0;

    /* 点阵：鼠标附近变成指向鼠标的小箭头（梯度场） */
    var R = 150;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], dy = p.y + Math.sin(t * 0.55 + p.ph) * 1.3;
      var dx = mouse.x - p.x, dyy = mouse.y - dy, d = lens ? Math.hypot(dx, dyy) : 1e9;
      var lm = LENS_MODES[lensMode];
      if (d < R && lm === 'dropout') {
        var kd = (1 - d / R) * lens, off = droppedPt(i);
        ctx.beginPath(); ctx.arc(p.x, dy, 2.2 + kd * 2.4, 0, 6.283);
        if (off) { ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.15 + kd * 0.3).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.stroke(); ctx.beginPath(); ctx.moveTo(p.x - 3, dy - 3); ctx.lineTo(p.x + 3, dy + 3); ctx.moveTo(p.x + 3, dy - 3); ctx.lineTo(p.x - 3, dy + 3); ctx.stroke(); }
        else { ctx.fillStyle = hsl(base + 60 + kd * 100, 80, dk ? 68 : 48, 0.25 + kd * 0.6); ctx.fill(); }
      } else if (d < R && d > 8 && lm === 'gd') {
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
    var mob = W < 780;
    var FONT = mob ? '500 11px ui-monospace, Consolas, monospace' : '500 13.5px ui-monospace, "Cascadia Code", Consolas, monospace';
    var FONTB = mob ? '700 12px "PingFang SC", "Microsoft YaHei", sans-serif' : '700 15px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textBaseline = 'top'; ctx.textAlign = 'left';
    var offset = scrollY * 0.04, baseA = (dk ? 0.40 : (gk === 'night' ? 0.39 : 0.37)) * (mob ? 0.62 : 1), cand = [];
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
          ctx.fillStyle = hsl(col.hue + t * 8, dk ? 78 : 70, dk ? 74 : 38, Math.min(0.9, (mob ? 0.3 : 0.5) + att * 0.5));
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

    drawSpec(now);

    /* 鼠标透镜：每 7 秒或每次重新移动时换一种 AI 核心概念的可视化 */
    if (lens) {
      if (!modeStart) modeStart = now;
      if (now - modeStart > 7000) { lensMode = (lensMode + 1) % LENS_MODES.length; modeStart = now; }
      cand.sort(function (a, b) { return a.d - b.d; });
      drawLens(LENS_MODES[lensMode], cand.slice(0, 5), t, now, lens, base, dk);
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
    if (document.hidden || root.dataset.motion === 'off') return;
    if (timeKey() !== lastTime || (root.dataset.theme || '') !== lastTheme) { lastTime = timeKey(); lastTheme = root.dataset.theme || ''; buildRain(); }
    if (now - lastDraw < 33) return;
    lastDraw = now;
    draw(now);
  }
  window.addEventListener('portfolio-motion-change', function (e) {
    if (e.detail && e.detail.off) { ctx.clearRect(0, 0, W, H); }
    else { draw(performance.now()); }
  });

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('scroll', function () { scrollY = window.scrollY || 0; }, { passive: true });
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    var nowM = performance.now();
    if (nowM - lastMove > 2600 && lastMove) { lensMode = (lensMode + 1) % LENS_MODES.length; modeStart = nowM; }   // 停一会再动，换一种演示
    mouse.tx = e.clientX; mouse.ty = e.clientY; lastMove = nowM;
    mouse.bg = isBgEl(e.target);   // 只在空白背景上显示注意力透镜，不挡正文
    if (!mouse.active) { mouse.active = true; mouse.x = e.clientX; mouse.y = e.clientY; }
  }, { passive: true });
  document.addEventListener('pointerleave', function () { mouse.active = false; });
  window.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    ripples.push({ x: e.clientX, y: e.clientY, rad: 6, a: 0.9 });
    var tgt = e.target;
    if (isBgEl(tgt) && !(tgt.closest && tgt.closest('dialog,.amb,.game-dock'))) spawnDenoise(e.clientX, e.clientY);
  }, { passive: true });

  resize();
  raf = requestAnimationFrame(loop);
})();
