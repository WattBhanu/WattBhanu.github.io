import { h } from '../util.js';
import { openMedia } from '../effects/popup.js';
import { loops } from '../effects/loops.js';

// The game objects in one row, shown at the very top of the page.
export function objectRow(data) {
  return h('div', { class: 'objects', 'aria-label': 'Haunted Hospital game objects' }, data.items.filter(i => i.object).map(item =>
    h('button', { type: 'button', 'aria-label': item.title, title: item.title, onclick: ev => openMedia(item, `${item.title} - ${item.note}`, ev.currentTarget.querySelector('img')) },
      h('img', { src: item.image, alt: '' }))));
}

const captionOf = item => item.note ? `${item.title} - ${item.note}` : item.title;

function picture(item, attrs = {}) {
  if (!item.video) return h('img', { src: item.image, alt: item.title, loading: 'lazy' });
  const video = h('video', { poster: item.image, muted: true, loop: true, playsinline: true, preload: 'none', ...attrs });
  video.muted = true;
  return video;
}

const tile = item => h('button', { type: 'button', class: `tile${item.wide ? ' wide' : ''}${item.object ? ' object' : ''}`, 'aria-label': captionOf(item), onclick: ev => openMedia(item, captionOf(item), ev.currentTarget.querySelector('img, video')) },
  picture(item, { 'data-src': item.video }), h('figcaption', {}, captionOf(item)));

// The whole section is one card: small still previews, opening into the large pictures.
export function renders(data) {
  const peek = h('span', { class: 'peek' }, data.items.map(item =>
    h('span', { class: item.object ? 'object' : '' }, picture(item))));
  const toggle = h('button', { type: 'button', 'aria-expanded': 'false' },
    h('span', { class: 'head' },
      h('span', { class: 'summary' }, h('h3', {}, 'Models, renders and animations'), h('span', {}, 'Game objects, animations and renders')),
      h('span', { class: 'expander', 'aria-hidden': 'true' }, h('i', {}), h('i', {}))),
    h('span', { class: 'fold' }, h('span', {}, peek)));
  const more = h('div', {});
  const card = h('article', { class: 'project gallery reveal' }, toggle, h('div', { class: 'more' }, more));

  // Preview videos stay still until the mouse is over the card.
  const clips = [...peek.querySelectorAll('video')];
  const sources = data.items.filter(i => i.video).map(i => i.video);
  const stop = () => clips.forEach(v => { if (v.src) { v.pause(); v.removeAttribute('src'); v.load(); } });
  card.onmouseenter = () => {
    if (card.classList.contains('open') || card.classList.contains('shut') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    clips.forEach((v, i) => { v.src = sources[i]; v.play().catch(() => {}); });
  };
  card.onmouseleave = () => { card.classList.remove('shut'); stop(); };

  toggle.onclick = () => {
    const open = !card.classList.contains('open');
    stop();
    if (open && !more.firstChild) {
      more.append(h('div', { class: 'grid' }, data.items.map(tile)));
      loops(more);
      more.offsetHeight; // let the browser lay it out before animating
    }
    card.classList.toggle('open', open);
    card.classList.toggle('shut', !open); // no growing until the mouse has left once
    toggle.setAttribute('aria-expanded', String(open));
  };
  return card;
}
