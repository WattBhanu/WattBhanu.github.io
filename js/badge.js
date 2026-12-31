import { h, json } from './util.js';

// Two-part tags drawn by shields.io, with colours and logos from content/badges.json.
let styles = {};
export const loadBadges = async () => { styles = await json('content/badges.json'); };

const part = text => encodeURIComponent(text.replaceAll('-', '--').replaceAll('_', '__'));

// With a scale ({ rating, outOf }) each tag is built in halves that can part to show the level.
export function badges(names, scale) {
  return h('ul', { class: 'badges' }, names.map(name => {
    const s = styles[name];
    if (!s) return h('li', { class: 'plain' }, name);
    const level = scale?.rating[name];
    // The left part holds only the logo; "show" overrides the wording on the right.
    const message = s.show || name;
    // The grey left part only exists when there is a logo to put in it.
    const query = new URLSearchParams(s.logo ? { labelColor: '555555', logo: s.logo, logoColor: 'white' } : {});
    const src = `https://img.shields.io/badge/-${part(message)}-${s.color}?${query}`;
    const picture = alt => h('img', { src, alt, height: '26' });
    if (!level) return h('li', {}, picture(message));
    // With a logo, the two halves are the two parts of the picture; without one, a dot of the same colour leads.
    return h('li', { class: `split${s.logo ? '' : ' nologo'}`, style: `--c: #${s.color}`, title: `${message}: ${level} / ${scale.outOf}` },
      h('span', { class: 'cap', 'aria-hidden': 'true' }, s.logo && picture('')),
      h('span', { class: 'meter', role: 'img', 'aria-label': `${level} out of ${scale.outOf}` },
        Array.from({ length: scale.outOf }, (_, i) => h('i', { class: i < level && 'on', style: `--i: ${i}` }))),
      h('span', { class: 'face' }, picture(message)));
  }));
}
