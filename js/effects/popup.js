import { h } from '../util.js';

const dialog = document.querySelector('#popup');
// Emptying the dialog on close stops any playing video.
dialog.addEventListener('close', () => dialog.replaceChildren());

// The ✕, a click outside and Esc all go through leave(), so a pop-up can animate its way out.
let leave = () => dialog.close();
dialog.addEventListener('click', ev => { if (ev.target === dialog) leave(); });
dialog.addEventListener('cancel', ev => { ev.preventDefault(); leave(); });

function show(...content) {
  dialog.replaceChildren(h('button', { class: 'close', type: 'button', 'aria-label': 'Close', onclick: () => leave() }, h('i', {}), h('i', {})), ...content);
  dialog.showModal();
  dialog.tabIndex = -1;
  dialog.focus(); // otherwise the ✕ is focused on open and gets a box round it; Tab still reaches it
}

export function openVideo(project) {
  const { youtube, drive } = project.video;
  const src = youtube
    ? `https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1&rel=0`
    : `https://drive.google.com/file/d/${drive}/preview`;
  show(h('iframe', { src, title: `${project.name} demo`, allow: 'autoplay; fullscreen; encrypted-media; picture-in-picture', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' }));
}

// Grow the large picture out of the thumbnail it came from, and shrink it back on the way out.
// `radius` is the corner rounding of the thumbnail; the photo starts as a circle.
function zoom(source, large, radius) {
  source.classList.add('away');
  dialog.classList.add('zoom');

  // The large picture's transform that puts it exactly over the thumbnail.
  const atSource = () => {
    const box = source.getBoundingClientRect();
    const to = large.getBoundingClientRect();
    // The thumbnail may have padding or a different shape, so fit the picture inside it.
    const pad = parseFloat(getComputedStyle(source).paddingTop) * (box.width / source.offsetWidth || 1);
    const scale = Math.min((box.width - 2 * pad) / to.width, (box.height - 2 * pad) / to.height);
    const dx = box.x + box.width / 2 - (to.x + to.width / 2);
    const dy = box.y + box.height / 2 - (to.y + to.height / 2);
    return { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, borderRadius: radius };
  };
  const full = { transform: 'none', borderRadius: '18px' };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still) large.animate([atSource(), full], { duration: 480, easing: 'cubic-bezier(.25, .9, .3, 1)' });

  leave = async () => {
    if (dialog.classList.contains('closing')) return;
    dialog.classList.add('closing');
    if (!still) {
      const now = getComputedStyle(large);
      const start = { transform: now.transform, borderRadius: now.borderRadius }; // may still be opening
      large.getAnimations().forEach(a => a.cancel());
      await large.animate([start, atSource()], { duration: 240, easing: 'cubic-bezier(.5, 0, .6, 1)', fill: 'forwards' }).finished;
    }
    dialog.close();
  };
  dialog.addEventListener('close', () => {
    dialog.classList.remove('zoom', 'closing');
    source.classList.remove('away');
    leave = () => dialog.close();
  }, { once: true });
}

export async function openMedia(item, caption, source) {
  if (dialog.open) return;
  // The frame takes the picture's shape, so the ✕ sits on its real corner.
  const probe = new Image();
  probe.src = item.image;
  await probe.decode().catch(() => {});
  if (dialog.open) return;
  dialog.style.setProperty('--ratio', probe.naturalWidth / probe.naturalHeight || 16 / 9);
  dialog.classList.add('framed');
  dialog.addEventListener('close', () => dialog.classList.remove('framed'), { once: true });
  const media = item.video
    ? h('video', { src: item.video, poster: item.image, controls: true, autoplay: true, loop: true, playsinline: true })
    : h('img', { src: item.image, alt: item.title });
  if (item.video) media.muted = true;
  show(media, h('p', {}, caption));
  if (source) zoom(source, media, '14px');
}

// Profile photo: grows from its circle.
export async function openPhoto(button, { photo, name }) {
  if (dialog.open) return;
  const large = h('img', { src: photo, alt: name });
  await large.decode().catch(() => {}); // measure only once the picture has a size
  if (dialog.open) return;
  dialog.classList.add('photo');
  dialog.addEventListener('close', () => dialog.classList.remove('photo'), { once: true });
  show(large);
  zoom(button.querySelector('img'), large, '50%');
}
