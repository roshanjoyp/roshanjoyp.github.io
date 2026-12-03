// Home page pointer motion. Runs only for a fine pointer (mouse, trackpad)
// and never with reduced motion: touch screens keep the static layout.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return;

  // Spotlight: a soft glow that follows the pointer inside a card.
  document.querySelectorAll('[data-spot]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--sx', `${e.clientX - r.left}px`);
      el.style.setProperty('--sy', `${e.clientY - r.top}px`);
    });
  });

  // Tilt: the card leans toward the pointer, a few degrees at most.
  document.querySelectorAll('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--rx', (((e.clientX - r.left) / r.width - 0.5) * 6).toFixed(2));
      el.style.setProperty('--ry', ((0.5 - (e.clientY - r.top) / r.height) * 6).toFixed(2));
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', 0); el.style.setProperty('--ry', 0); });
  });

  // Magnet: buttons drift a little toward the pointer.
  document.querySelectorAll('[data-magnet]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mgx', `${((e.clientX - r.left) / r.width - 0.5) * 10}px`);
      el.style.setProperty('--mgy', `${((e.clientY - r.top) / r.height - 0.5) * 8}px`);
    });
    el.addEventListener('pointerleave', () => { el.style.removeProperty('--mgx'); el.style.removeProperty('--mgy'); });
  });

  // Contact panel: its brightest glow follows the pointer.
  const panel = document.getElementById('contact-panel');
  if (panel) {
    panel.style.transition = '--cx .8s ease-out, --cy .8s ease-out';
    panel.addEventListener('pointermove', (e) => {
      const r = panel.getBoundingClientRect();
      panel.style.setProperty('--cx', `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`);
      panel.style.setProperty('--cy', `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`);
    });
    panel.addEventListener('pointerleave', () => { panel.style.setProperty('--cx', '10%'); panel.style.setProperty('--cy', '0%'); });
  }

  // Footer wordmark: letters near the pointer get heavier and lift.
  const mark = document.querySelector('[data-wave]');
  if (mark) {
    const letters = [...mark.textContent].map((ch) => {
      const s = document.createElement('span');
      s.textContent = ch === ' ' ? ' ' : ch;
      return s;
    });
    mark.replaceChildren(...letters);
    let raf = 0;
    const foot = mark.closest('footer') || mark;
    foot.addEventListener('pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        letters.forEach((s) => {
          const r = s.getBoundingClientRect();
          const d = Math.abs(e.clientX - (r.left + r.width / 2)) / (r.width * 3.5);
          const k = Math.max(0, 1 - d);
          s.style.setProperty('--wt', Math.round(800 + 100 * k));
          s.style.setProperty('--wy', `${(-k * 0.08).toFixed(3)}em`);
        });
      });
    });
    foot.addEventListener('pointerleave', () => letters.forEach((s) => { s.style.removeProperty('--wt'); s.style.removeProperty('--wy'); }));
  }
})();
