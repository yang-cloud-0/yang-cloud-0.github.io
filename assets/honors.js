(() => {
  /* 荣誉证书按行优先排布，重要证书在前。 */
  const grid = document.querySelector('.cert-grid');
  let last = '';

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
