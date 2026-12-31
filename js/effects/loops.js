// Loop videos load and play only while on screen.
export function loops() {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) return;
  const watch = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return target.pause();
    if (!target.src) target.src = target.dataset.src;
    target.play().catch(() => {});
  }), { threshold: .25 });
  document.querySelectorAll('video[data-src]').forEach(v => watch.observe(v));
}
