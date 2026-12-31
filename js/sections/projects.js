import { h } from '../util.js';
import { badges } from '../badge.js';
import { linkButton } from './contact.js';
import { openVideo } from '../effects/popup.js';

const list = items => h('ul', {}, items.map(i => h('li', {}, i)));
const block = (title, body) => body && [h('h4', {}, title), body];

function card(p) {
  const toggle = h('button', { type: 'button', 'aria-expanded': 'false' },
    h('img', { src: p.thumb, alt: '', loading: 'lazy' }),
    h('div', { class: 'summary' },
      h('h3', {}, p.name), h('span', {}, p.line),
      badges(p.tech)),
    h('span', { class: 'expander', 'aria-hidden': 'true' }, h('i', {}), h('i', {})));
  const more = h('div', {});
  const el = h('article', { class: 'project reveal', id: p.id }, toggle, h('div', { class: 'more' }, more));

  // Details are only built the first time the card is opened.
  const open = (on, remember = true) => {
    if (on && !more.firstChild) {
      more.append(h('div', { class: 'detail' },
        p.video && h('button', { class: 'play', type: 'button', 'aria-label': `Watch the ${p.name} demo`, onclick: () => openVideo(p) },
          h('img', { src: p.videoThumb || p.thumb, alt: '' })),
        h('div', {},
          block('Overview', h('p', {}, p.overview)),
          block('Features', p.features && list(p.features)),
          block('My part', p.mine && h('p', {}, p.mine)),
          block('Team', p.team && list(p.team)),
          p.code && h('p', { class: 'repo' }, linkButton({ icon: 'github', url: p.code }, 'Go to repo')))));
      more.offsetHeight; // let the browser lay it out before animating
    }
    el.classList.toggle('open', on);
    toggle.setAttribute('aria-expanded', String(on));
    if (remember) history.replaceState(null, '', on ? `#${p.id}` : location.pathname);
  };
  toggle.onclick = () => {
    const closing = el.classList.contains('open');
    // The mouse is still on a card that was just closed: no growing or glow until it has left once.
    el.classList.toggle('shut', closing);
    open(!closing);
  };
  el.onmouseleave = () => el.classList.remove('shut');
  if (location.hash === `#${p.id}`) open(true, false);
  return el;
}

// Each card sits on a timeline; dates come from "when" in the project's file.
export const projects = items => h('div', { class: 'history' }, items.map(p => {
  const item = card(p);
  const stop = h('div', { class: 'stop' }, h('span', { class: 'when reveal' }, p.when), item);
  // Keep the date and dot level with the middle of the card's summary, open or closed.
  const header = item.querySelector('button');
  new ResizeObserver(() => stop.style.setProperty('--mid', `${header.offsetHeight / 2 + 1}px`)).observe(header);
  return stop;
}));
