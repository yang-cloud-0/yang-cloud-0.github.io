/* 侧边栏“近期提交”时间线：读取 demo/activity.json（由 scripts/gen_activity.py 从 git log 生成） */
(function () {
  'use strict';
  var KEY_OPEN_DAYS = 3;
  var PROJECT_ORDER = [
    '多智能体研搜（二次开发）', '问数 Agent', '工单平台', 'MewCode 编码 Agent', 'termchat'
  ];
  var GAME_ORDER = ['光绳守夜人', '听雨破墨'];
  var btn, navBtn, panel, list, chips, summary, data = null, active = 'all';

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function local(iso) {
    var d = new Date(iso);
    var p = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d);
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    return { day: o.year + '-' + o.month + '-' + o.day, time: o.hour + ':' + o.minute };
  }

  function build() {
    btn = el('button', { type: 'button', class: 'act-trigger', 'aria-expanded': 'false', 'aria-controls': 'act-panel' }, 'GitHub 近期提交');
    panel = el('aside', { id: 'act-panel', class: 'act-panel', 'aria-label': 'GitHub 近期提交时间线', hidden: '' });
    panel.innerHTML =
      '<div class="act-head"><div><h2>GitHub 近期提交</h2><p class="act-sum" id="act-sum">加载中…</p></div>' +
      '<button type="button" class="x act-close" aria-label="关闭">×</button></div>' +
      '<div class="act-chips" id="act-chips" role="group" aria-label="按项目筛选"></div>' +
      '<div class="act-list" id="act-list"></div>' +
      '<p class="act-note" id="act-note"></p>';
    document.body.appendChild(btn);
    document.body.appendChild(panel);
    navBtn = document.getElementById('navActivity');
    if (navBtn) {
      navBtn.hidden = false;
      navBtn.addEventListener('click', function () { toggle(panel.hidden); });
    }
    list = panel.querySelector('#act-list');
    chips = panel.querySelector('#act-chips');
    summary = panel.querySelector('#act-sum');
    btn.addEventListener('click', function () { toggle(panel.hidden); });
    panel.querySelector('.act-close').addEventListener('click', function () { toggle(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) toggle(false); });
  }

  function toggle(open) {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.classList.toggle('on', open);
    if (navBtn) navBtn.setAttribute('aria-expanded', String(open));
    if (open) load();
  }

  /* 加载提速：① 本地缓存（localStorage）里有就立刻显示；② 页面空闲时提前下载，点开时多半已就绪；
     ③ 后台再拉一次最新数据，生成时间变了才重绘 */
  var CACHE = 'act-cache-v2', pending = null;
  function show(d) {
    if (data && data.generated === d.generated) return;
    // 本地缓存可能仍包含旧版个人主页记录。
    data = Object.assign({}, d, { items: d.items.filter(function (item) { return item.repo !== '个人主页'; }) });
    if (panel && !panel.hidden) { renderChips(); render(); }
  }
  function fetchData() {
    if (pending) return pending;
    pending = fetch('demo/activity.json?v=3', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { try { localStorage.setItem(CACHE, JSON.stringify(d)); } catch (e) {} show(d); return d; })
      .catch(function () {
        pending = null;
        if (!data) summary.textContent = '时间线加载失败，可直接查看 GitHub 主页。';
      });
    return pending;
  }
  function fromCache() {
    try { var c = localStorage.getItem(CACHE); if (c) show(JSON.parse(c)); } catch (e) {}
  }
  function load() {
    if (data) { renderChips(); render(); }
    fetchData();
  }

  function projectOrder(name) {
    var index = PROJECT_ORDER.indexOf(name);
    if (index >= 0) return index;
    var game = GAME_ORDER.indexOf(name);
    return PROJECT_ORDER.length + (game < 0 ? 0 : game + 1);
  }

  function renderChips() {
    var counts = {};
    data.items.forEach(function (i) { counts[i.repo] = (counts[i.repo] || 0) + 1; });
    var names = Object.keys(counts).sort(function (a, b) { return projectOrder(a) - projectOrder(b) || counts[b] - counts[a]; });
    chips.innerHTML = '';
    [['all', '全部项目', data.items.length]].concat(names.map(function (n) { return [n, n, counts[n]]; })).forEach(function (c) {
      var b = el('button', { type: 'button', 'aria-pressed': c[0] === active ? 'true' : 'false' }, esc(c[1]) + ' <b>' + c[2] + '</b>');
      b.addEventListener('click', function () { active = c[0]; renderChips(); render(); });
      chips.appendChild(b);
    });
  }

  function render() {
    var items = active === 'all' ? data.items : data.items.filter(function (i) { return i.repo === active; });
    var days = {}, order = [];
    items.forEach(function (i) {
      var t = local(i.date);
      if (!days[t.day]) { days[t.day] = []; order.push(t.day); }
      days[t.day].push({ it: i, time: t.time });
    });
    var repos = {}; items.forEach(function (i) { repos[i.repo] = 1; });
    summary.textContent = data.since + ' 以来 ' + items.length + ' 次提交 · ' + Object.keys(repos).length + ' 个项目 · ' + order.length + ' 个活跃日';
    list.innerHTML = '';
    order.forEach(function (day, k) {
      var group = days[day];
      var det = el('details', { class: 'act-day' });
      if (k < KEY_OPEN_DAYS) det.open = true;
      var tops = {}; group.forEach(function (g) { tops[g.it.repo] = 1; });
      det.appendChild(el('summary', {}, '<span class="act-date">' + day.slice(5) + '</span><span class="act-count">' + group.length + ' 次</span><span class="act-repos">' + esc(Object.keys(tops).join(' · ')) + '</span>'));
      var ul = el('ul', {});
      group.forEach(function (g) {
        var i = g.it;
        ul.appendChild(el('li', {},
          '<time>' + g.time + '</time>' +
          '<span class="act-repo">' + esc(i.repo) + '</span>' +
          '<a href="' + esc(i.url) + '" target="_blank" rel="noopener">' + esc(i.msg) + '</a>' +
          '<code>' + esc(i.sha) + (i.branch ? ' · ' + esc(i.branch) : '') + '</code>'));
      });
      det.appendChild(ul);
      list.appendChild(det);
    });
    panel.querySelector('#act-note').innerHTML =
      '数据更新于 ' + esc(data.generated) + '。点击提交可查代码改动，项目卡片附有评测记录。近期项目主要借助 Claude Code / Codex 实现。早期练习见 <a href="https://gitee.com/sky_gcy" target="_blank" rel="noopener">Gitee</a>。';
  }

  function init() {
    build(); fromCache();
    var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 1500); };
    if (document.readyState === 'complete') idle(fetchData); else addEventListener('load', function () { idle(fetchData); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
