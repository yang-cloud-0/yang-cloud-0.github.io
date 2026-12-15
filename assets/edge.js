/* AI 协作案例、实机录屏和滚动显现 */
(function () {
  'use strict';
  var hasIO = 'IntersectionObserver' in window;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function isOff() { return document.documentElement.dataset.motion === 'off'; }

  var items = [
    {
      title: '先说清什么结果算对',
      text: '“订单量”需要明确时间范围、统计对象和状态。问数项目把用户问题、标准 SQL 和结果集放在一起，用同一份样例数据比对。',
      proof: '历史 40 题有 4 道漏已支付条件。修复指标筛选后，四题首次生成的 SQL 都符合口径。',
      action: '在样例库对照执行', demo: 'nl2sql'
    },
    {
      title: '把一致性交给程序和数据库',
      text: '大模型只提供分派建议。工单写入使用请求 ID 去重和数据库约束，抢单还要校验当前状态与版本。',
      proof: '历史回归中，10 线程提交同一请求只入库 1 条，4 个坐席抢单只有 1 人成功。',
      action: '回放并发验证', demo: 'ticket'
    },
    {
      title: '先看任务传了什么参数',
      text: '两个任务可能指向同一个助手。重复问厂家与规格是一类问题，拿到公告批次号后回查库存则需要下一次派单。',
      proof: '26 题对照里追加派单 7 → 4，覆盖保持 26/26。回放可切换到依赖续查，查看批次号如何传入。',
      action: '比较真实派单', href: '#route-lab'
    },
    {
      title: '用对照实验证明改变了什么',
      text: '多轮问数里，“苹果的呢”应替换品牌并保留手机品类。比对召回与筛选记录，定位到品类值没被召回、字段随后又被剪掉。',
      proof: '修复后独立题集从 18/20 到 20/20。原 40 题本轮 39/40，新增错误是退款率输出单位。',
      action: '查看逐题评测与条件',
      href: 'https://github.com/yang-cloud-0/nl2sql-shop-agent/tree/dceb045c1b031b83b772143bc18626b349fb66da/eval/records/2026-12-02-product-scope'
    },
    {
      title: '把变更和验收放在一起',
      text: '深度研搜的取消接口会等待后台退出。旧写法等待到期会二次取消任务，可能打断清理。修复限制 HTTP 等待时间，并让后台清理继续。',
      proof: '用 FastAPI ASGI 接口回归超时、重复取消和立即结束等场景，3 项测试通过。',
      action: '查看上游变更与验证',
      href: 'https://github.com/didilili/deepsearch-agents/pull/7'
    }
  ];

  var evidence = $('#edge-stream'), flow = $$('#edge-flow button');
  var streamTimer, selected = 0;
  function node(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = text;
    return el;
  }
  function showCase(index) {
    clearInterval(streamTimer);
    var rate = $('#edge-rate');
    rate.textContent = '—';
    selected = index;
    var item = items[index];
    flow.forEach(function (b, i) {
      b.classList.toggle('on', i === index);
      b.setAttribute('aria-pressed', String(i === index));
    });
    var content = node('div', 'edge-case', '');
    var action = node(item.href ? 'a' : 'button', 'edge-cta', item.action + ' →');
    if (item.href) {
      action.href = item.href;
      if (!item.href.startsWith('#')) { action.target = '_blank'; action.rel = 'noopener'; }
    } else {
      action.type = 'button'; action.dataset.demo = item.demo;
    }
    var paragraph = node('p', 'edge-stream-text', '');
    var source = node('span', 'edge-stream-source', item.text);
    paragraph.append(source);
    content.append(node('h3', null, item.title), paragraph, node('p', 'edge-proof', item.proof), action);
    evidence.replaceChildren(content);
    if (!isOff() && evidence.getBoundingClientRect().top < innerHeight) {
      var output = node('span', 'edge-stream-output', '');
      output.setAttribute('aria-hidden', 'true');
      paragraph.append(output);
      paragraph.classList.add('typing');
      // 回放以英文词或单个字符为显示单位，计速仅反映浏览器播放。
      var tokens = item.text.match(/[A-Za-z0-9_]+|[\s\S]/gu) || [];
      var cursor = 0, started = performance.now(), lastUpdate = started;
      streamTimer = setInterval(function () {
        cursor = Math.min(tokens.length, cursor + 1);
        output.textContent = tokens.slice(0, cursor).join('');
        var now = performance.now();
        if (now - lastUpdate >= 200 || cursor === tokens.length) {
          rate.textContent = String(Math.round(cursor * 1000 / (now - started)));
          lastUpdate = now;
        }
        if (cursor === tokens.length) {
          clearInterval(streamTimer);
          paragraph.classList.remove('typing');
          output.remove();
        }
      }, 35);
    }
  }
  if (evidence) {
    flow.forEach(function (b) { b.addEventListener('click', function () { showCase(+b.dataset.step); }); });
    showCase(0);
    if (!isOff() && hasIO && evidence.getBoundingClientRect().top >= innerHeight) {
      var firstView = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { firstView.disconnect(); showCase(selected); }
      });
      firstView.observe(evidence);
    }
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
    if (!isOff() && hasIO) {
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

  /* 滚动显现 */
  if (!isOff() && hasIO) {
    var els = $$('main section .section-head, .edge-head, .edge-grid, .practice-card, .project-card, .game, .edu, .skill, .contact-box');
    els.forEach(function (el) { el.classList.add('rv'); });
    var ob = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ob.unobserve(e.target); } });
    }, { threshold: 0.06, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { ob.observe(el); });
    setTimeout(function () { els.forEach(function (el) { el.classList.add('in'); }); }, 5000);
  }
})();
