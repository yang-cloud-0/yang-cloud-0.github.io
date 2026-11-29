(() => {
  /* 荣誉证书按行优先排布，论文示意图用独立网格保持图形和文字的比例。 */
  const grid = document.querySelector('.cert-grid');
  const papers = document.querySelector('#papers');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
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
    const card = document.createElement('article');
    card.className = 'paper-card';
    card.innerHTML = '<header><h4></h4><span></span></header><canvas width="360" height="230" aria-hidden="true"></canvas><p></p><footer></footer>';
    card.querySelector('h4').textContent = info.name;
    card.querySelector('header span').textContent = info.venue;
    card.querySelector('p').textContent = info.gist;
    card.dataset.paper = i;
    const footer = card.querySelector('footer');
    if (info.source) {
      const link = document.createElement('a');
      link.href = info.source;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = info.title;
      footer.appendChild(link);
    } else {
      footer.textContent = info.title;
    }
    return card;
  };

  /* 每帧只画出现在视口附近的论文卡；整个栏目不在视口时停掉动画 */
  const near = el => { const r = el.getBoundingClientRect(); return r.bottom > -80 && r.top < innerHeight + 80; };
  const paint = (now) => {
    raf = 0;
    if (document.hidden || !near(papers)) return;
    let visible = false;
    const dpr = Math.min(2, devicePixelRatio || 1);
    papers.querySelectorAll('.paper-card canvas').forEach(cv => {
      const bounds = cv.getBoundingClientRect();
      if (!bounds.width || bounds.bottom < -80 || bounds.top > innerHeight + 80) return;
      visible = true;
      const w = Math.round(bounds.width * dpr), h = Math.round(bounds.height * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const c = cv.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, w, h);
      const scale = Math.min(w / 360, h / 230);
      c.setTransform(scale, 0, 0, scale, (w - 360 * scale) / 2, (h - 230 * scale) / 2);
      window.PaperViz.render(c, Number(cv.closest('.paper-card').dataset.paper), reduceMotion.matches ? 0 : now / 1000 * 0.55);
    });
    if (visible && !reduceMotion.matches) raf = requestAnimationFrame(paint);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(paint); };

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
  };

  const cards = grid ? [...grid.querySelectorAll('.cert')] : [];   // 原始顺序（重要的在前）
  if (grid) {
    layout(true);
    addEventListener('load', () => layout(true));
    addEventListener('resize', () => { clearTimeout(layout.t); layout.t = setTimeout(() => layout(false), 150); });
  }
  if (papers && window.PaperViz) {
    const queue = order();
    document.querySelector('#paper-featured').append(...queue.slice(0, 4).map(paperCard));
    document.querySelector('#paper-more').append(...queue.slice(4).map(paperCard));
    papers.hidden = false;
    papers.querySelector('details').addEventListener('toggle', kick);
    reduceMotion.addEventListener('change', kick);
    addEventListener('resize', kick);
    document.addEventListener('visibilitychange', kick);
    addEventListener('scroll', kick, { passive: true });
    new MutationObserver(() => kick()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    kick();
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
