/* 首屏流式宣言卡：展示 AI 时代稀缺能力，并联动下方 #edge 证据区 */
(function () {
  'use strict';
  var root = document.getElementById('beliefConsole');
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var ideaEl = $('idea'), subEl = $('ideaSub'), tagEl = $('ideaTag');
  var countEl = $('ideaCount'), rateEl = $('ideaRate'), linkEl = $('ideaLink');
  var prevBtn = $('previousIdea'), nextBtn = $('nextIdea'), motionBtn = $('ideaMotion');
  var dotsEl = $('ideaDots');

  var ITEMS = [
    {
      tag: '01 · 定义问题',
      line: '把模糊的问题，变成可验证的答案。',
      sub: '先写清口径、样例与验收标准，再让模型动手',
      step: 0
    },
    {
      tag: '02 · 划定边界',
      line: '知道哪些决定，不能交给模型。',
      sub: '写入幂等、并发锁与状态机交给程序和数据库兜底',
      step: 1
    },
    {
      tag: '03 · 链路排障',
      line: '沿着调用记录，找到出错的那一步。',
      sub: '对比路由、参数与前序依赖，不只盯着最终回答',
      step: 2
    },
    {
      tag: '04 · 独立验证',
      line: '用同一组问题，检验改动的得失。',
      sub: '固定题集对照回归，把回退错题留下来',
      step: 3
    },
    {
      tag: '05 · 交付担责',
      line: '让下一个人，也能复现这次故障。',
      sub: '小范围提交、离线可复现与清晰退出条件',
      step: 4
    }
  ];

  var index = 0, paused = (document.documentElement.dataset.motion === 'off'), visible = true, timer = 0;

  if (dotsEl) {
    dotsEl.replaceChildren();
    ITEMS.forEach(function (item, idx) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'belief-dot';
      dot.setAttribute('aria-label', '切换到第 ' + (idx + 1) + ' 条：' + item.tag);
      dot.addEventListener('click', function () {
        index = idx;
        render(true);
      });
      dotsEl.appendChild(dot);
    });
  }

  function syncDots() {
    if (!dotsEl) return;
    var btns = dotsEl.querySelectorAll('.belief-dot');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-current', i === index ? 'true' : 'false');
    }
  }

  function render(animate) {
    clearTimeout(timer);
    var item = ITEMS[index];
    var globalOff = document.documentElement.dataset.motion === 'off';
    var running = !paused && !globalOff && visible && !document.hidden;
    if (tagEl) tagEl.textContent = item.tag;
    if (subEl) subEl.textContent = item.sub;
    if (countEl) countEl.textContent = '0' + (index + 1) + ' / 0' + ITEMS.length;
    if (motionBtn) {
      motionBtn.textContent = paused ? '▶' : 'Ⅱ';
      motionBtn.setAttribute('aria-label', paused ? '继续流式播放' : '暂停流式播放');
      motionBtn.setAttribute('aria-pressed', String(paused));
    }
    if (linkEl) linkEl.setAttribute('aria-label', item.line + '，查看项目证据');
    syncDots();

    var chars = Array.from(item.line);
    var cursor = running && animate ? 1 : chars.length;
    var started = performance.now();
    if (rateEl) rateEl.textContent = running && animate ? '18 tok/s' : 'READY';

    function tick() {
      if (ideaEl) ideaEl.textContent = chars.slice(0, cursor).join('');
      root.classList.toggle('typing', cursor < chars.length);
      if (rateEl && cursor > 1) {
        var elapsed = Math.max(40, performance.now() - started);
        rateEl.textContent = Math.round(cursor * 1000 / elapsed) + ' tok/s';
      }
      if (!running) {
        if (rateEl && cursor === chars.length) rateEl.textContent = 'PAUSED';
        return;
      }
      if (cursor < chars.length) {
        cursor++;
        timer = setTimeout(tick, 58);
      } else {
        if (rateEl) rateEl.textContent = 'STREAMED';
        timer = setTimeout(function () {
          step(1);
        }, 4600);
      }
    }
    tick();
  }

  function step(delta) {
    index = (index + delta + ITEMS.length) % ITEMS.length;
    render(true);
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });
  if (motionBtn) {
    motionBtn.addEventListener('click', function () {
      paused = !paused;
      render(!paused);
    });
  }
  if (linkEl) {
    linkEl.addEventListener('click', function () {
      var item = ITEMS[index];
      var btn = document.querySelector('#edge-flow [data-step="' + item.step + '"]');
      if (btn) btn.click();
      var evBox = document.querySelector('#edge .edge-evidence');
      if (evBox) {
        evBox.classList.remove('spot');
        void evBox.offsetWidth;
        evBox.classList.add('spot');
      }
    });
  }

  window.addEventListener('portfolio-motion-change', function (e) {
    paused = !!(e.detail && e.detail.off);
    render(!paused);
  });
  document.addEventListener('visibilitychange', function () {
    render(false);
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting !== visible) {
        visible = entries[0].isIntersecting;
        render(false);
      }
    }, { threshold: 0.15 }).observe(root);
  }

  render(true);
})();
