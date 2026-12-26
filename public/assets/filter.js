(() => {
  const bar = document.querySelector('[data-filter-bar]');
  if (!bar) return;

  const buttons = [...bar.querySelectorAll('[data-filter]')];
  const items = [...document.querySelectorAll('[data-topics]')];
  const groups = [...document.querySelectorAll('[data-filter-group]')];
  const counter = bar.querySelector('[data-filter-count]');
  const unit = bar.dataset.filterUnit || 'items';

  function apply(topic) {
    let visible = 0;
    for (const item of items) {
      const topics = (item.dataset.topics || '').split(/\s+/).filter(Boolean);
      const show = topic === 'all' || topics.includes(topic);
      item.hidden = !show;
      if (show) visible += 1;
    }
    for (const group of groups) {
      const hasVisible = [...group.querySelectorAll('[data-topics]')].some(el => !el.hidden);
      group.hidden = !hasVisible;
    }
    for (const btn of buttons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.filter === topic));
    }
    if (counter) {
      counter.textContent = `Showing ${visible} of ${items.length} ${unit}`;
    }
  }

  for (const btn of buttons) {
    btn.addEventListener('click', () => apply(btn.dataset.filter));
  }
  bar.hidden = false;
  apply('all');
})();
