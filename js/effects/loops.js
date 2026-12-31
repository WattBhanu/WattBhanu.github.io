// Loop videos load and play only while on screen.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let watch;

export function loops(root = document) {
  if (still) return;
  watch ??= new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return target.pause();
    if (!target.src) target.src = target.dataset.src;
    target.play().catch(() => {});
  }), { threshold: .25 });
  root.querySelectorAll('video[data-src]').forEach(v => watch.observe(v));
}
