import { h } from '../util.js';

// Side strip that bulges around the pointer, shown once the top bar is gone.
export function strip(items) {
  const nav = document.querySelector('#strip');
  const links = items.map(s => h('a', { href: `#${s.id}`, 'aria-label': s.label }, h('span', {}, s.label), h('i', {})));
  nav.append(...links);

  const bulge = y => links.forEach(a => {
    const box = a.getBoundingClientRect();
    const near = Math.max(0, 1 - Math.abs(y - (box.top + box.height / 2)) / 95);
    a.style.setProperty('--bulge', near.toFixed(2));
  });
  const flat = () => links.forEach(a => a.style.removeProperty('--bulge'));
  const nearest = y => links.reduce((best, a) => {
    const d = el => Math.abs(y - (el.getBoundingClientRect().top + a.offsetHeight / 2));
    return d(a) < d(best) ? a : best;
  });
  // At the bottom of the page several sections share the screen, so remember which one was picked.
  let picked = null;
  const pick = href => { const i = items.findIndex(s => `#${s.id}` === href); picked = i < 0 ? null : i; };
  const jump = a => {
    pick(a.getAttribute('href'));
    document.querySelector(a.getAttribute('href')).scrollIntoView();
    update();
  };

  let dragging = false;
  nav.addEventListener('pointermove', ev => { bulge(ev.clientY); if (dragging) jump(nearest(ev.clientY)); });
  nav.addEventListener('pointerleave', () => { if (!dragging) flat(); });
  nav.addEventListener('pointerdown', ev => {
    if (ev.pointerType === 'mouse') return;
    dragging = true; nav.setPointerCapture(ev.pointerId); bulge(ev.clientY);
  });
  const end = () => { dragging = false; flat(); };
  nav.addEventListener('pointerup', end);
  nav.addEventListener('pointercancel', end);
  nav.addEventListener('click', ev => {
    const a = ev.target.closest('a');
    if (!a) return;
    ev.preventDefault();
    jump(a);
  });

  let shown = -1;
  const pop = i => {
    links.forEach(a => a.classList.remove('pop'));
    links[i].offsetWidth; // restart the animation
    links[i].classList.add('pop');
  };
  nav.addEventListener('pointerenter', () => links.forEach(a => a.classList.remove('pop')));

  const update = () => {
    nav.classList.toggle('visible', document.querySelector('#topbar').getBoundingClientRect().bottom < 0);
    const atEnd = innerHeight + scrollY >= document.body.scrollHeight - 4;
    let current = 0;
    items.forEach((s, i) => { if (document.getElementById(s.id).getBoundingClientRect().top < Math.min(innerHeight * .4, 160)) current = i; });
    if (atEnd) current = picked ?? links.length - 1;
    links.forEach((a, i) => a.classList.toggle('active', i === current));
    if (!nav.classList.contains('visible')) shown = -1;
    else if (current !== shown) { shown = current; pop(current); }
  };
  // Links in the top bar count as picking a section too.
  document.querySelector('#topbar').addEventListener('click', ev => {
    const a = ev.target.closest('a');
    if (a) { pick(a.getAttribute('href')); setTimeout(update, 700); }
  });
  ['wheel', 'keydown', 'touchstart'].forEach(type => addEventListener(type, ev => {
    if (!nav.contains(ev.target)) picked = null;
  }, { passive: true }));
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}
