// Shared behaviour: theme switch, menu, blur reveals, counters, stacking
// cards, screenshot marquee, "coming soon" and copy toasts.
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Theme switch (pages that support both themes carry a button).
  document.querySelectorAll('[data-theme-toggle]').forEach((b) => b.addEventListener('click', () => {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('rj-theme', root.dataset.theme); } catch (e) { /* storage blocked: the switch still works for this visit */ }
  }));

  // Toast
  const toast = document.createElement('div');
  toast.className = 'toast'; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite');
  document.body.append(toast);
  let tTimer;
  const say = (msg) => { toast.textContent = msg; toast.classList.add('show'); clearTimeout(tTimer); tTimer = setTimeout(() => toast.classList.remove('show'), 2600); };
  document.querySelectorAll('[data-soon]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); say(a.dataset.soon); }));
  document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => {
    const text = b.dataset.copy;
    const fallback = () => { const el = document.getElementById(b.getAttribute('aria-controls')); if (el) { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } say('Email selected. Copy it with Cmd+C or Ctrl+C.'); };
    try { navigator.clipboard.writeText(text).then(() => say('Email copied'), fallback); } catch (e) { fallback(); }
  }));

  // Menu
  const menu = document.getElementById('menu');
  const openers = document.querySelectorAll('[data-menu-open]');
  const setMenu = (open) => {
    if (!menu) return;
    menu.classList.toggle('open', open);
    openers.forEach((o) => o.setAttribute('aria-expanded', String(open)));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) menu.querySelector('[data-menu-close]')?.focus();
  };
  openers.forEach((o) => o.addEventListener('click', () => setMenu(true)));
  menu?.querySelectorAll('[data-menu-close], a').forEach((el) => el.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // Marquee: duplicate the track once so the loop is seamless.
  document.querySelectorAll('.marquee-track').forEach((t) => {
    [...t.children].forEach((c) => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); t.append(k); });
  });

  // Split headings into words for the word-by-word blur reveal.
  const split = (el) => {
    let i = 0;
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.append(' '); return; }
          const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = p; frag.append(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
    walk(el);
  };

  // Counters
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const count = (el) => {
    const end = Number(el.dataset.count); const t0 = performance.now(); const dur = 1400;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = fmt(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };

  if (!reduce && 'IntersectionObserver' in window) {
    document.querySelectorAll('[data-words]').forEach(split);
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target; io.unobserve(el);
      if (el.dataset.count) { count(el); return; }
      el.classList.remove('is-waiting'); el.classList.add('is-in');
    }), { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('[data-words], [data-reveal], [data-count]').forEach((el) => {
      const below = el.getBoundingClientRect().top > innerHeight * 0.92;
      if (el.dataset.count) { if (below) { el.textContent = '0'; io.observe(el); } else count(el); return; }
      if (below) { el.classList.add('is-waiting'); io.observe(el); } else el.classList.add('is-in');
    });
  }

  // Stacking cards: each card shrinks and dims as the next one slides over it.
  const cards = [...document.querySelectorAll('.stack-card')];
  cards.forEach((c, i) => c.style.setProperty('--n', i));
  const head = document.querySelector('.head');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    head?.classList.toggle('scrolled', scrollY > 40);
    if (reduce) return;
    cards.forEach((c, i) => {
      const next = cards[i + 1]; if (!next) return;
      const gap = next.getBoundingClientRect().top - c.getBoundingClientRect().top;
      const p = Math.max(0, Math.min(1, 1 - gap / c.offsetHeight));
      c.style.setProperty('--p', p.toFixed(3));
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
})();
