/* AI 能力区：流式输出、流程节点、关键词跑马灯；另含实机录屏播放、数字滚动与滚动显现 */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var ITEMS = [
    { tag: '拆需求', text: '先定义问题再动手。问数 Agent 的问题是“模型直接写 SQL 会选错表、写错取值、算错口径”，于是拆成召回、裁剪、生成、校验、执行几步，分 22 次提交，每次只做一件事。工单平台同样拆成 T1–T16 共 16 个可验收任务，32 个测试用例全部通过。', link: '#projects', cta: '看工单平台', go: '#cards [data-demo="ticket"]', demo: '' },
    { tag: '讲清楚给 AI', text: 'Claude Code 和 Codex 是我的主力开发方式。动手前先写清验收标准和边界，并把长期规则写进仓库的 CLAUDE.md：事务边界、不吞异常、一次只改一个接口并说明怎么验证、并发改动必须附测试。AI 负责快速出第一版，规则负责让它不越界。', link: '#games', cta: '看 AI 协作做的游戏', go: '#lightrope', demo: '' },
    { tag: '审读产出', text: 'AI 写的代码我要能讲清每一步。比如编码 Agent 的流式响应里，一个工具调用会被拆成很多 arguments 碎片，要按 index 分组拼回完整调用才能执行；问数 Agent 里被只读防护拦下的 SQL 直接拒绝，不交给模型去“修”，否则提示注入可以诱导它反复试探。', link: '#projects', cta: '回放工具调用', go: '#cards [data-demo="mewcode"]', demo: 'mewcode' },
    { tag: '测试与评测', text: '结论靠数据，不靠“看起来能跑”。问数 Agent 自建 40 道评测题，按结果集严格判分，正确 31 题（77.5%），9 道错题逐题归类错因；纠错回边一次没被触发，就如实写明，不说成“纠错提升了正确率”。编码 Agent 用脚本化假模型离线测试真实主循环。', link: '#projects', cta: '在浏览器里重跑评测', go: '#cards [data-demo="nl2sql"]', demo: 'nl2sql' },
    { tag: '交付上线', text: '从页面、接口、数据库一路做到 Docker Compose + Nginx 部署。光绳守夜人已在 TapTap 上线测试，听雨破墨可以在网页直接试玩；每个仓库都有 README 和启动说明，换人接手不用再问一遍。', link: '#games', cta: '去试玩', go: '#tingyu', demo: '' },
    { tag: '扎实学习', text: '天天用 Claude Code，就想弄清它内部怎么转：不用框架，手写了 MewCode 的 ReAct 工具循环，再用 termchat 把 OpenAI 和 Anthropic 两种流式响应统一成 3 类事件。陌生技术先让 AI 带着跑通最小版本，再自己读源码、写测试确认真的懂了，不求快，求每一步都验证过。你正在看的这段文字，也是按 token 流式输出的。', link: '#projects', cta: '回放工具调用', go: '#cards [data-demo="mewcode"]', demo: 'mewcode' }
  ];

  var box = $('#edge-stream'), tpsEl = $('#edge-tps'), tokEl = $('#edge-tok'), nextBtn = $('#edge-next');
  var flow = $$('#edge-flow button');
  var idx = 0, timer = 0, run = 0, auto = true;

  function tokens(s) {
    var out = [], i = 0;
    while (i < s.length) {
      var m = s.slice(i).match(/^[A-Za-z0-9@.+]+/);
      var n = m ? m[0].length : 1 + Math.floor(Math.random() * 2);
      out.push(s.slice(i, i + n));
      i += n;
    }
    return out;
  }

  function mark(i) {
    flow.forEach(function (b, k) {
      b.classList.toggle('on', k === i);
      b.classList.toggle('done', i < 5 && k < i);
      b.setAttribute('aria-pressed', k === i ? 'true' : 'false');
    });
  }

  /* 点链接直接滚到对应的那张卡片并高亮；演示类链接落地后自动打开演示 */
  function spotlight(sel, demo) {
    var el = document.querySelector(sel);
    if (!el) return;
    var card = el.closest('.card, .stream-card') || el;
    if (!card.offsetParent) { var all = document.querySelector('.filters button'); if (all) all.click(); }
    setTimeout(function () {
      card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      card.classList.remove('spot'); void card.offsetWidth; card.classList.add('spot');
      setTimeout(function () { card.classList.remove('spot'); }, 2600);
      if (demo) setTimeout(function () { var b = card.querySelector('[data-demo="' + demo + '"]'); if (b) b.click(); }, reduce ? 200 : 1100);
    }, 60);
  }
  function play(i) {
    if (!box) return;
    idx = (i + ITEMS.length) % ITEMS.length;
    var my = ++run, it = ITEMS[idx];
    clearTimeout(timer);
    mark(idx);
    box.innerHTML = '';
    var head = document.createElement('p');
    head.className = 'edge-line';
    head.innerHTML = '<span class="edge-prompt">› ability[' + idx + ']</span> <b class="edge-tag">' + it.tag + '</b>';
    var body = document.createElement('p');
    body.className = 'edge-text';
    var caret = document.createElement('span');
    caret.className = 'edge-caret';
    box.appendChild(head);
    box.appendChild(body);
    body.appendChild(caret);
    var tk = tokens(it.text), n = 0, t0 = performance.now();
    function finish() {
      if (my !== run) return;
      var a = document.createElement('a');
      a.className = 'edge-cta';
      a.href = it.link;
      a.textContent = it.cta + ' →';
      a.addEventListener('click', function (e) { if (it.go) { e.preventDefault(); spotlight(it.go, it.demo); } });
      box.appendChild(a);
      if (tokEl) tokEl.textContent = tk.length + ' tokens';
      if (auto) timer = setTimeout(function () { play(idx + 1); }, 4200);
    }
    if (reduce) { body.insertBefore(document.createTextNode(it.text), caret); finish(); return; }
    (function step() {
      if (my !== run) return;
      if (n >= tk.length) { finish(); return; }
      var span = document.createElement('span');
      span.className = 'tk';
      span.textContent = tk[n++];
      body.insertBefore(span, caret);
      var dt = (performance.now() - t0) / 1000;
      if (tokEl) tokEl.textContent = n + ' tokens';
      if (tpsEl && dt > 0.2) tpsEl.textContent = Math.round(n / dt) + ' tok/s';
      var d = /[，。；：]/.test(tk[n - 1]) ? 150 : 22 + Math.random() * 40;
      timer = setTimeout(step, d);
    })();
  }

  flow.forEach(function (b) {
    b.addEventListener('click', function () { auto = false; play(+b.dataset.step); });
  });
  if (nextBtn) nextBtn.addEventListener('click', function () { auto = true; play(idx + 1); });

  var sec = $('#edge'), started = false;
  if (sec && hasIO) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && !started) { started = true; play(0); } });
    }, { threshold: 0.2 }).observe(sec);
  } else play(0);

  /* 关键词跑马灯 */
  var tick = $('#edge-ticker');
  if (tick) {
    var WORDS = ['定义问题', '需求拆解', '把任务讲清楚', 'CLAUDE.md', '验收标准', '错因分析', '判断力', '扎实学习', 'Claude Code', 'Codex', '代码审读', '并发一致性', '幂等', '乐观锁', 'SQL 评测', '回归测试', 'ReAct 工具循环', '流式事件', 'RAG', 'NL2SQL', 'Docker Compose', 'Nginx', 'TapTap 上线', 'README 交接'];
    var html = WORDS.map(function (w, i) { return '<span class="c' + (i % 6) + '">' + w + '</span>'; }).join('');
    tick.innerHTML = html + html;
  }

  /* 实机录屏：进入视口自动静音播放，按钮切换播放 / 暂停 */
  var v = $('#lr-video'), pb = $('#lr-play');
  if (v) {
    var playV = function () {
      v.preload = 'auto';
      var p = v.play();
      if (p && p.then) p.then(function () { if (pb) pb.classList.add('hide'); }).catch(function () {});
    };
    var pauseV = function () { v.pause(); if (pb) pb.classList.toggle('hide', false); };
    if (pb) pb.addEventListener('click', function () { if (v.paused) playV(); else pauseV(); });
    v.addEventListener('click', function () { if (!v.paused) pauseV(); });
    if (!reduce && hasIO) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) playV(); else if (!v.paused) pauseV(); });
      }, { threshold: 0.4 }).observe(v);
    }
  }

  /* 截图条：竖向滚轮转成横向滚动 */
  $$('.shots.strip').forEach(function (s) {
    s.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      var max = s.scrollWidth - s.clientWidth;
      if (max <= 0) return;
      if ((e.deltaY > 0 && s.scrollLeft < max - 1) || (e.deltaY < 0 && s.scrollLeft > 0)) {
        e.preventDefault();
        s.scrollLeft += e.deltaY;
      }
    }, { passive: false });
  });

  /* 统计数字滚动 */
  if (!reduce && hasIO) {
    var countOb = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        countOb.unobserve(e.target);
        var end = parseInt(e.target.textContent, 10);
        if (!end) return;
        var t0 = performance.now();
        (function f(now) {
          var k = Math.min(1, (now - t0) / 900);
          e.target.textContent = String(Math.round(end * (1 - Math.pow(1 - k, 3))));
          if (k < 1) requestAnimationFrame(f);
        })(t0);
      });
    }, { threshold: 0.6 });
    $$('.stats dd').forEach(function (d) { countOb.observe(d); });
  }

  /* 滚动显现 */
  if (!reduce && hasIO) {
    var els = $$('main section .section-head, .edge-head, .edge-grid, .practice-card, .project-card, .game, .edu, .skill, .stat, .contact-box');
    els.forEach(function (el) { el.classList.add('rv'); });
    var ob = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ob.unobserve(e.target); } });
    }, { threshold: 0.06, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { ob.observe(el); });
    setTimeout(function () { els.forEach(function (el) { el.classList.add('in'); }); }, 5000);
  }
})();
