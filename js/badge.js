import { h, json } from './util.js';

// Two-part tags drawn by shields.io, with colours and logos from content/badges.json.
let styles = {};
export const loadBadges = async () => { styles = await json('content/badges.json'); };

const part = text => encodeURIComponent(text.replaceAll('-', '--').replaceAll('_', '__'));

export function badges(names) {
  return h('ul', { class: 'badges' }, names.map(name => {
    const s = styles[name];
    if (!s) return h('li', { class: 'plain' }, name);
    // The left part holds only the logo; "show" overrides the wording on the right.
    const message = s.show || name;
    // The grey left part only exists when there is a logo to put in it.
    const query = new URLSearchParams(s.logo ? { labelColor: '555555', logo: s.logo, logoColor: 'white' } : {});
    const src = `https://img.shields.io/badge/-${part(message)}-${s.color}?${query}`;
    return h('li', {}, h('img', { src, alt: message, height: '26' }));
  }));
}
