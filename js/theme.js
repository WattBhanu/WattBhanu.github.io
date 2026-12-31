import { h } from './util.js';

// Sun that turns into a moon: the rays fold away while a "bite" slides across the disc.
const ICON = `<svg viewBox="0 0 24 24" aria-hidden="true">
  <mask id="bite"><rect width="24" height="24" fill="#fff"/><circle class="bite" cx="25" cy="0" r="7.5" fill="#000"/></mask>
  <g mask="url(#bite)"><circle class="disc" cx="12" cy="12" r="5" fill="currentColor"/></g>
  <path class="rays" d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>
</svg>`;

// Applies colours from config/theme.json and returns the light/dark switch.
export function initTheme(theme) {
  const root = document.documentElement;
  root.style.setProperty('--font', theme.font);
  root.style.setProperty('--radius', theme.radius);
  root.style.setProperty('--width', theme.width);
  const button = h('button', { id: 'theme', type: 'button' });
  const label = h('span', {});
  button.innerHTML = ICON;
  button.append(label);
  const apply = mode => {
    root.dataset.theme = mode;
    root.style.colorScheme = mode;
    for (const [k, v] of Object.entries(theme[mode])) root.style.setProperty(`--${k}`, v);
    label.textContent = mode === 'dark' ? 'Light' : 'Dark';
    button.setAttribute('aria-label', `Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`);
  };
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch { /* storage blocked */ }
  apply(theme[saved] ? saved : theme.default);
  button.onclick = () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    // The mouse is still on the button: hold back the hover colour until it has left once.
    button.classList.add('clicked');
    apply(next);
    try { localStorage.setItem('theme', next); } catch { /* storage blocked */ }
  };
  button.onmouseleave = () => button.classList.remove('clicked');
  return button;
}
