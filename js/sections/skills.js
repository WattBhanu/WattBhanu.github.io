import { h } from '../util.js';
import { badges } from '../badge.js';

export const skills = data => data.groups.map(g => h('div', { class: 'group' },
  g.name && h('h3', {}, g.name),
  g.items && badges(g.items),
  g.levels && h('dl', { class: 'levels' }, g.levels.map(l => h('div', {}, h('dt', {}, l.name), h('dd', {}, badges(l.items)))))));
