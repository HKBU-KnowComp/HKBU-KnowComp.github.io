(() => {
  const whale = document.querySelector('.whale');
  const card = document.querySelector('.spotlight');
  const project = card?.querySelector('h3 a');
  if (!project) return;

  const openProject = () => location.assign(project.href);
  whale.hidden = false;
  whale.setAttribute('aria-label', `Follow the whale to ${project.textContent}`);
  whale.addEventListener('click', async () => {
    if (whale.hasAttribute('aria-busy')) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return openProject();

    const dancer = document.importNode(document.querySelector('#dance').content, true).firstElementChild;
    const strip = dancer.querySelector('img');
    const heading = card.previousElementSibling;
    const controller = new AbortController();
    const { signal } = controller;
    let frame;
    function stop() {
      controller.abort();
      cancelAnimationFrame(frame);
      dancer.remove();
      whale.classList.remove('playing');
      whale.removeAttribute('aria-busy');
      heading.classList.remove('make-room');
    }
    whale.setAttribute('aria-busy', 'true');
    window.addEventListener('pagehide', stop, { signal });
    window.addEventListener('keydown', e => { if (e.key === 'Escape') stop(); }, { signal });
    window.addEventListener('wheel', stop, { signal, passive: true });
    window.addEventListener('touchmove', stop, { signal, passive: true });
    try {
      await strip.decode();
    } catch {
      if (!signal.aborted) openProject();
      return stop();
    }
    if (signal.aborted) return;

    document.body.append(dancer);
    whale.classList.add('playing');
    const tail = whale.getBoundingClientRect();
    const { width, height } = dancer.getBoundingClientRect();
    const left = heading.querySelector('h2').getBoundingClientRect().right;
    const right = heading.querySelector('a').getBoundingClientRect().left;
    const crowded = right - left < width + 6;
    heading.classList.toggle('make-room', crowded);
    const seat = (left + (crowded ? card.getBoundingClientRect().right : right)) / 2;
    const startX = tail.left + tail.width / 2;
    const startY = Math.min(tail.bottom, innerHeight) - 12;
    const cardY = card.getBoundingClientRect().top + scrollY;
    const targetY = Math.min(cardY, Math.max(height + 52, (innerHeight - card.offsetHeight) / 2));
    // Let the tail dip below the footer before the page scrolls away.
    const scrollTimer = setTimeout(() => {
      window.scrollTo({ top: cardY - targetY, behavior: 'smooth' });
    }, 380);
    signal.addEventListener('abort', () => clearTimeout(scrollTimer));

    // The first 20 cells are dance steps, followed by leap, squash and wink.
    const start = performance.now();
    function dance(now) {
      const ms = Math.max(0, now - start);
      const travel = Math.min(ms / 2460, 1);
      const step = Math.min(ms / 2100, 1);
      const jump = Math.sin(Math.PI * Math.max(0, Math.min((ms - 2100) / 360, 1)));
      const hop = Math.abs(Math.sin(step * Math.PI * 5));
      const scale = Math.min(1, .18 + ms / 340);
      const x = startX + (seat - startX) * travel - width / 2;
      const y = startY + (targetY - startY) * travel
        - height * .8 - hop * 22 - jump * 48;
      const cell = ms < 2100 ? Math.floor(ms / 105) : ms < 2460 ? 20 : ms < 2640 ? 21 : 22;
      strip.style.transform = `translateX(${-cell * width}px)`;
      dancer.style.transform = `translate(${x}px,${y}px) scale(${scale}) rotate(${Math.sin(step * Math.PI * 5) * 6}deg)`;
      if (ms < 3320) frame = requestAnimationFrame(dance);
      else openProject();
    }
    dance(start);
  });
})();
