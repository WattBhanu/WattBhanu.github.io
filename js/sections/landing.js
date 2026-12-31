import { h } from '../util.js';
import { openPhoto } from '../effects/popup.js';
import { linkButton } from './contact.js';

export function landing(data, links) {
  return h('section', { class: 'landing', id: 'top' },
    h('div', {},
      h('h1', {}, data.name),
      h('p', { class: 'muted' }, data.line),
      h('div', { class: 'links' }, links.map(l => linkButton(l, l.label)))),
    h('button', { class: 'avatar', type: 'button', 'aria-label': `View photo of ${data.name}`, onclick: ev => openPhoto(ev.currentTarget, data) },
      h('img', { src: data.photo, alt: data.name })));
}
