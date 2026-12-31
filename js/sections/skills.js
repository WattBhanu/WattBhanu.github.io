import { h } from '../util.js';
import { badges } from '../badge.js';
import { web } from './web.js';

// The switch at the right of the heading parts every tag to show its level.
export function proficiencySwitch() {
  return h('button', { class: 'levels-switch', type: 'button', role: 'switch', 'aria-checked': 'false',
    onclick: ({ currentTarget: button }) => {
      const on = button.getAttribute('aria-checked') !== 'true';
      button.setAttribute('aria-checked', String(on));
      button.closest('section').classList.toggle('rated', on);
    } }, 'Proficiency', h('i', {}));
}

export const skills = data => data.nodes ? web(data) : data.groups.map(g => h('div', { class: 'group' },
  g.name && h('h3', {}, g.name),
  g.items && badges(g.items, data.rating && data),
  g.levels && h('dl', { class: 'levels' }, g.levels.map(l => h('div', {}, h('dt', {}, l.name), h('dd', {}, badges(l.items, data.rating && data)))))));
