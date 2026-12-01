/* AI 能力区：流式输出、流程节点、关键词跑马灯；另含实机录屏播放、数字滚动与滚动显现 */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var items = [
    {
      title: '先说清什么结果算对',
      text: '“订单量”需要明确时间范围、统计对象和状态。问数项目把用户问题、标准 SQL 和结果集放在一起，用同一份样例数据比对。',
      proof: '历史 40 题有 4 道错在漏指标过滤条件。真实模型 A/B 仍有这 4 题，诊断复现了模型筛选丢掉指标。',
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
      action: '比较真实派单', demo: 'deepsearch'
    },
    {
      title: '用对照实验证明改变了什么',
      text: '问数固定代码、40 道题和真实模型，只切换指标口径检查。两组都答对 31 题，原来漏条件的 4 题仍然答错。',
      proof: '#28 被误套 GMV 条件后无法执行。#23 的 SQL 口径变窄，样例上仍返回 60。逐题对照能看见正确率掩盖的变化。',
      action: '查看逐题评测与条件',
      href: 'https://github.com/yang-cloud-0/nl2sql-shop-agent/tree/aac0398c3e316d2b03f5029a576311962adf3185/eval/records/2026-12-01-metric-ab'
    },
    {
      title: '把变更和验收放在一起',
      text: '近期提交集中在实现、评测归档和展示更新。面试沟通可从一个失败样例、一处修改、一次复测讲起。',
      proof: 'RAGFlow 会话清理 PR 集中处理 HTTP 错误、流关闭和临时会话回收，附上正常和中断两种场景的验证。',
      action: '查看上游变更与验证',
      href: 'https://github.com/didilili/deepsearch-agents/pull/5'
    }
  ];

  var evidence = $('#edge-stream'), flow = $$('#edge-flow button');
  function node(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = text;
    return el;
  }
  function showCase(index) {
    var item = items[index];
    flow.forEach(function (b, i) {
      b.classList.toggle('on', i === index);
      b.setAttribute('aria-pressed', String(i === index));
    });
    var content = node('div', 'edge-case', '');
    var action = node(item.href ? 'a' : 'button', 'edge-cta', item.action + ' →');
    if (item.href) {
      action.href = item.href; action.target = '_blank'; action.rel = 'noopener';
    } else {
      action.type = 'button'; action.dataset.demo = item.demo;
    }
    content.append(node('h3', null, item.title), node('p', null, item.text), node('p', 'edge-proof', item.proof), action);
    evidence.replaceChildren(content);
  }
  if (evidence) {
    flow.forEach(function (b) { b.addEventListener('click', function () { showCase(+b.dataset.step); }); });
    showCase(0);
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
