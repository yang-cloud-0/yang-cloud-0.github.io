(() => {
  const dlg = document.querySelector('.cert-view');
  if (!dlg || !dlg.showModal) return;
  const img = dlg.querySelector('img'), cap = dlg.querySelector('p');
  document.querySelectorAll('.cert').forEach(c => c.addEventListener('click', () => {
    img.src = c.dataset.src;
    img.alt = c.querySelector('b').textContent;
    cap.textContent = c.querySelector('b').textContent + ' · ' + c.querySelector('em').textContent;
    dlg.showModal();
  }));
  dlg.querySelector('.cert-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();
