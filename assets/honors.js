(() => {
  /* 荣誉证书栏：按行优先的瀑布流（前几张最重要的固定在第一行），
     各列底部的空白用“经典/前沿论文核心思想”示意图卡片补齐（图形来自 bg.js 的 PaperViz） */
  const grid = document.querySelector('.cert-grid');
  const PREFER = ['ReAct', 'RAG', 'Transformer', 'LoRA', 'CLIP', 'ViT', 'MoE', 'GPT-3', 'BERT', 'ResNet', 'DDPM', 'GAN'];
  let raf = 0, last = '';

  const order = () => {
    const P = window.PaperViz; if (!P) return [];
    const names = Array.from({ length: P.count }, (_, i) => P.info(i).name);
    const first = PREFER.map(n => names.indexOf(n)).filter(i => i >= 0);
    return first.concat(names.map((_, i) => i).filter(i => !first.includes(i)));
  };

  const paperCard = (i) => {
    const info = window.PaperViz.info(i);
    const d = document.createElement('div');
    d.className = 'cert paper-card';
    d.innerHTML = '<span class="cert-tag">论文速览</span><canvas></canvas><b></b><small></small><em></em>';
    d.querySelector('b').textContent = info.name + ' · ' + info.title;
    d.querySelector('small').textContent = '核心：' + info.gist;
    d.querySelector('em').textContent = info.venue + ' · 按论文核心思想自绘的示意图';
    d._paper = i;
    return d;
  };

  /* cur：卡片当前高度；want：希望卡片占的总高度（多出来的给画布） */
  const sizeCanvas = (card, cur, want) => {
    const cv = card.querySelector('canvas'), w = cv.clientWidth || 200;
    const base = Math.round(w * 230 / 360);
    const textH = cur - cv.getBoundingClientRect().height;
    const h = Math.max(Math.round(base * 0.6), Math.round(want - textH));
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.style.height = h + 'px'; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const sc = Math.min(w / 360, h / 230);
    card._scale = sc * dpr; card._dx = (w - 360 * sc) / 2 * dpr; card._dy = (h - 230 * sc) / 2 * dpr;
  };

  /* 每帧只画出现在视口附近的论文卡；整个栏目不在视口时停掉动画 */
  const near = el => { const r = el.getBoundingClientRect(); return r.bottom > -80 && r.top < innerHeight + 80; };
  const paint = (now) => {
    raf = 0;
    if (!grid || document.hidden || !near(grid)) return;
    grid.querySelectorAll('.paper-card').forEach(card => {
      if (!near(card) || !card._scale) return;
      const cv = card.querySelector('canvas'), c = cv.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
      c.setTransform(card._scale, 0, 0, card._scale, card._dx, card._dy);
      window.PaperViz.render(c, card._paper, now / 1000 * 0.55);
    });
    raf = requestAnimationFrame(paint);
  };
  const kick = () => { if (!raf && window.PaperViz) raf = requestAnimationFrame(paint); };

  const layout = (force) => {
    if (!grid) return;
    const w = grid.clientWidth, gap = w < 540 ? 10 : 14;
    const n = w < 540 ? 2 : Math.max(1, Math.min(4, Math.floor((w + gap) / (220 + gap))));
    const key = n + ':' + w;
    if (!force && key === last) return; last = key;
    grid.classList.add('js-mason');
    grid.querySelectorAll('.cert-col').forEach(c => c.remove());
    const cols = Array.from({ length: n }, () => { const d = document.createElement('div'); d.className = 'cert-col'; grid.appendChild(d); return d; });
    const hOf = c => c.getBoundingClientRect().height;
    cards.forEach((c, k) => {
      const j = k < n ? k : cols.map(hOf).reduce((m, h, i, a) => h < a[m] ? i : m, 0);
      cols[j].appendChild(c);
    });
    if (!window.PaperViz || n < 2) return;
    /* 补空白：每列底部都补论文卡片，并把卡片高度拉到各列刚好齐平 */
    const queue = order(); let q = 0;
    const probe = paperCard(queue[0]); cols[0].appendChild(probe);
    sizeCanvas(probe, probe.getBoundingClientRect().height, 0);          // 画布取最小高度
    const minH = probe.getBoundingClientRect().height + gap;             // 一张论文卡的最小占位（含间距）
    probe.remove();
    const T = Math.max(...cols.map(hOf)) + minH;
    cols.forEach(col => {
      const left = T - hOf(col);
      const k = Math.max(1, Math.min(3, Math.floor(left / (minH * 1.9))));
      for (let m = 0; m < k && q < queue.length; m++) {
        const card = paperCard(queue[q++]);
        col.appendChild(card);
        const rest = T - hOf(col) + card.getBoundingClientRect().height + gap; // 本卡及之后可用的高度
        sizeCanvas(card, card.getBoundingClientRect().height, rest / (k - m) - gap);
      }
      const lastCard = col.querySelector('.paper-card:last-child');
      if (lastCard) {
        const d = T - hOf(col), r = lastCard.getBoundingClientRect().height;
        if (Math.abs(d) > 1) sizeCanvas(lastCard, r, r + d);
      }
    });
    kick();
  };

  const cards = grid ? [...grid.querySelectorAll('.cert')] : [];   // 原始顺序（重要的在前）
  if (grid) {
    layout(true);
    addEventListener('load', () => layout(true));
    addEventListener('resize', () => { clearTimeout(layout.t); layout.t = setTimeout(() => layout(false), 150); });
    document.addEventListener('visibilitychange', kick);
    addEventListener('scroll', kick, { passive: true });
    new MutationObserver(() => kick()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  const dlg = document.querySelector('.cert-view');
  if (!dlg || !dlg.showModal) return;
  const img = dlg.querySelector('img'), cap = dlg.querySelector('p');
  document.querySelectorAll('button.cert').forEach(c => c.addEventListener('click', () => {
    img.src = c.dataset.src;
    img.alt = c.querySelector('b').textContent;
    cap.textContent = c.querySelector('b').textContent + ' · ' + c.querySelector('em').textContent;
    dlg.showModal();
  }));
  dlg.querySelector('.cert-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();
