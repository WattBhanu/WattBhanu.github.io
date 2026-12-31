import { h, json } from './util.js';
import { loadBadges } from './badge.js';
import { initTheme } from './theme.js';
import { landing } from './sections/landing.js';
import { about } from './sections/about.js';
import { projects } from './sections/projects.js';
import { skills, proficiencySwitch } from './sections/skills.js';
import { renders, objectRow } from './sections/renders.js';
import { education } from './sections/education.js';
import { contact } from './sections/contact.js';
import { reveal } from './effects/reveal.js';
import { loops } from './effects/loops.js';
import { strip } from './effects/strip.js';

const TYPES = { about, projects, skills, renders, education, contact };
const page = document.querySelector('#page');

async function start() {
  const [site, theme, intro, contacts] = await Promise.all(
    ['config/site', 'config/theme', 'content/landing', 'content/contact'].map(p => json(`${p}.json`)));
  await loadBadges();
  const shown = site.sections.filter(s => s.show);
  const loaded = await Promise.all(shown.map(s => s.type === 'projects'
    ? Promise.all(site.projects.map(async id => ({ id, ...await json(`content/projects/${id}.json`) })))
    : json(`content/${s.file}.json`)));

  document.title = site.title;
  const themeButton = initTheme(theme);
  document.querySelector('#topbar').append(...shown.map(s => h('a', { href: `#${s.id}` }, s.label)), themeButton);
  if (site.topObjects) page.append(objectRow(await json('content/renders.json')));
  page.append(landing(intro, contacts.links), ...shown.map((s, i) =>
    h('section', { id: s.id }, h('h2', { class: 'reveal' }, h('span', {}, s.label), loaded[i].rating && proficiencySwitch()), h('div', { class: s.type === 'projects' || s.type === 'renders' ? '' : 'reveal' }, TYPES[s.type](loaded[i])))));

  reveal();
  loops();
  strip(shown);
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

start().catch(err => { page.textContent = `Something went wrong loading the page. ${err.message}`; });
