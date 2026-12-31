import { h } from '../util.js';

const svg = tag => document.createElementNS('http://www.w3.org/2000/svg', tag);

// A middle point with a line to each skill; the skills float and their lines follow.
export function web(data) {
  const lines = svg('svg');
  lines.setAttribute('aria-hidden', 'true');
  const centre = h('p', { class: 'hub' }, data.centre);
  const nodes = data.nodes.map(name => h('li', {}, name));
  const paths = nodes.map(() => lines.appendChild(svg('path')));
  const el = h('div', { class: 'web' }, lines, centre, h('ul', {}, nodes));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Positions come from the stylesheet; offsetLeft/Top is the middle of each box.
  const draw = (time = 0) => {
    nodes.forEach((node, i) => {
      const dx = still ? 0 : Math.cos(time / 1700 + i * 2.1) * 5;
      const dy = still ? 0 : Math.sin(time / 1300 + i * 1.7) * 7;
      node.style.translate = `${dx}px ${dy}px`;
      const x = node.offsetLeft + dx, y = node.offsetTop + dy;
      const cx = centre.offsetLeft, cy = centre.offsetTop, mid = (cx + x) / 2;
      paths[i].setAttribute('d', `M ${cx} ${cy} C ${mid} ${cy}, ${mid} ${y}, ${x} ${y}`);
    });
  };

  new ResizeObserver(() => draw()).observe(el);
  if (!still) {
    let frame;
    const tick = time => { draw(time); frame = requestAnimationFrame(tick); };
    // Only move while on screen.
    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    }).observe(el);
  }
  return el;
}
