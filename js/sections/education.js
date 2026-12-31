import { h } from '../util.js';

const details = e => [h('h3', {}, e.title), e.place && h('p', { class: 'muted' }, e.place)];

// Each stage of education is a point on the timeline, with its achievements branching off it.
export const education = data => h('ol', { class: 'timeline' }, data.timeline.map(e => h('li', { class: 'reveal' },
  h('span', { class: 'when' }, e.when),
  h('div', {},
    details(e),
    e.achievements && h('ul', { class: 'branch' }, e.achievements.map(a => h('li', {}, details(a)))),
    e.skills && h('div', { class: 'gained' },
      h('span', {}, 'Skills gained'),
      h('ul', { class: 'chips' }, e.skills.map(s => h('li', {}, s))))))));
