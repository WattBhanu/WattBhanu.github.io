import { h } from '../util.js';

const PATHS = {
  email: 'M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 8L4 7.5V17h16V7.5zm0-2.4L18.8 7H5.2z',
  github: 'M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.700c-2.8.600-3.400-1.200-3.400-1.200-.5-1.200-1.100-1.500-1.100-1.500-.9-.6.100-.6.100-.6 1 .1 1.500 1 1.500 1 .9 1.500 2.300 1.100 2.900.8.100-.6.4-1.100.6-1.300-2.200-.3-4.600-1.100-4.600-5a3.900 3.900 0 0 1 1-2.700c-.1-.3-.4-1.300.1-2.700 0 0 .8-.3 2.800 1a9.400 9.400 0 0 1 5 0c1.900-1.300 2.700-1 2.700-1 .5 1.400.2 2.400.1 2.700a3.900 3.900 0 0 1 1 2.700c0 3.800-2.300 4.700-4.600 5 .4.300.7.900.7 1.900V21c0 .3.200.6.700.5A10 10 0 0 0 12 2z',
  linkedin: 'M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm2 7v8h2.700v-8zm1.300-4a1.600 1.600 0 1 0 0 3.200 1.600 1.600 0 0 0 0-3.200zM10.700 10v8h2.700v-4.200c0-2.200 2.400-2.400 2.400 0V18h2.700v-5c0-3.500-3.800-3.400-5.100-1.700V10z'
};

export function linkButton(link, text) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', PATHS[link.icon]);
  path.setAttribute('fill', 'currentColor');
  svg.append(path);
  const web = link.url.startsWith('http');
  return h('a', { class: `link ${link.icon}`, href: link.url, target: web && '_blank', rel: web && 'noopener' }, svg, text);
}

export const contact = data => [
  h('p', { class: 'muted' }, data.text),
  h('div', { class: 'links' }, data.links.map(l => linkButton(l, l.show)))
];
