import { h } from '../util.js';
import { openMedia } from '../effects/popup.js';

// The game objects in one row, shown at the very top of the page.
export function objectRow(data) {
  return h('div', { class: 'objects', 'aria-label': 'Haunted Hospital game objects' }, data.items.filter(i => i.object).map(item =>
    h('button', { type: 'button', 'aria-label': item.title, title: item.title, onclick: ev => openMedia(item, `${item.title} - ${item.note}`, ev.currentTarget.querySelector('img')) },
      h('img', { src: item.image, alt: '' }))));
}

export function renders(data) {
  return h('div', { class: 'grid' }, data.items.map(item => {
    const caption = item.note ? `${item.title} - ${item.note}` : item.title;
    const media = item.video
      ? h('video', { poster: item.image, 'data-src': item.video, muted: true, loop: true, playsinline: true, preload: 'none' })
      : h('img', { src: item.image, alt: item.title, loading: 'lazy' });
    if (item.video) media.muted = true;
    return h('button', { type: 'button', class: `tile reveal${item.wide ? ' wide' : ''}${item.object ? ' object' : ''}`, 'aria-label': caption, onclick: ev => openMedia(item, caption, ev.currentTarget.querySelector('img, video')) },
      media, h('figcaption', {}, caption));
  }));
}
