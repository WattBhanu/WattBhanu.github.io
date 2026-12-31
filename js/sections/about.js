import { h } from '../util.js';

export const about = data => data.text.map(t => h('p', {}, t));
