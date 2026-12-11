// Smooth animation layer powered by Motion (motion.dev). Falls back to the plain CSS/IO reveals in script.js
// when Motion fails to load or the visitor prefers reduced motion.
(() => {
  const M = window.Motion;
  if (!M || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { animate, inView, scroll, stagger } = M;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EASE = [0.22, 1, 0.36, 1];
  document.documentElement.classList.add('mo');

  // Split text into words for a masked slide-up (keeps <br> and spacing)
  const splitWords = el => {
    const out = [];
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
            const w = document.createElement('span'); w.className = 'mw';
            const i = document.createElement('span'); i.className = 'mwi'; i.textContent = t;
            w.appendChild(i); frag.appendChild(w); out.push(i);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
    return out;
  };

  // Run odometer counters inside an element (runner is exposed by script.js)
  const odo = el => { if (window.__runOdo) $$('.odo', el).forEach(window.__runOdo); };

  // ---------- Hero entrance ----------
  const heroReveal = $$('.hero .reveal');
  const title = $('.hero-title');
  if (title) {
    title.style.opacity = 1; title.classList.add('in');
    const words = splitWords(title);
    animate(words, { y: ['110%', '0%'] }, { duration: 1, delay: stagger(0.07, { startDelay: 0.25 }), ease: EASE });
  }
  heroReveal.filter(e => e !== title).forEach((el, i) => {
    const photo = el.classList.contains('hv-photo');
    animate(el, photo ? { opacity: [0, 1], y: [40, 0], scale: [0.94, 1] } : { opacity: [0, 1], y: [24, 0] },
      { duration: 1, delay: 0.3 + i * 0.1, ease: EASE })
      .then(() => { el.classList.add('in'); el.style.opacity = el.style.transform = ''; odo(el); });
  });
  animate('.nav', { opacity: [0, 1], y: [-16, 0] }, { duration: 0.9, delay: 0.1, ease: EASE });
  animate('.topbar', { opacity: [0, 1] }, { duration: 0.8 });

  // ---------- Headings and About text: word-by-word reveal ----------
  $$('.section h2').forEach(h => {
    const w = splitWords(h);
    animate(w, { y: '110%' }, { duration: 0 });
    inView(h, () => {
      animate(w, { y: ['110%', '0%'] }, { duration: 0.9, delay: stagger(0.045), ease: EASE });
    }, { amount: 0.4 });
  });

  // ---------- Scroll reveals ----------
  $$('.reveal').filter(e => !heroReveal.includes(e)).forEach(el => {
    const sib = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    const d = Math.min(sib.indexOf(el), 5) * 0.09;
    inView(el, () => {
      animate(el, { opacity: [0, 1], y: [34, 0], scale: [0.98, 1] }, { duration: 0.9, delay: d, ease: EASE })
        .then(() => { el.classList.add('in'); el.style.opacity = el.style.transform = ''; });
      setTimeout(() => odo(el), d * 1000);
    }, { amount: 0.15 });
  });

  // ---------- Scroll progress bar ----------
  const bar = document.createElement('div');
  bar.className = 'mo-progress';
  document.body.appendChild(bar);
  scroll(animate(bar, { scaleX: [0, 1] }, { ease: 'linear' }));

  // ---------- Parallax ----------
  const hero = $('.hero');
  const heroImg = $('.hv-photo img');
  const span = { target: hero, offset: ['start start', 'end start'] };
  if (hero && heroImg) scroll(animate(heroImg, { y: [0, 50], scale: [1.04, 1.12] }, { ease: 'linear' }), span);
  const heroBg = $('.hero-bg');
  if (hero && heroBg) scroll(animate(heroBg, { y: [0, 120] }, { ease: 'linear' }), span);

  // ---------- Hover: lift cards, magnetic buttons ----------
  const lift = { type: 'spring', stiffness: 260, damping: 22 };
  $$('.work-card, .sk-card, .t-card, .t-stat, .stats .stat, .acc-item, .hv-card-white, .hv-card-dark').forEach(c => {
    c.addEventListener('mouseenter', () => animate(c, { y: -6 }, lift));
    c.addEventListener('mouseleave', () => animate(c, { y: 0 }, lift));
  });
  if (matchMedia('(hover:hover)').matches) {
    $$('.btn').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        animate(b, { x: (e.clientX - r.left - r.width / 2) * 0.12, y: (e.clientY - r.top - r.height / 2) * 0.2 }, { duration: 0.3, ease: 'easeOut' });
      });
      b.addEventListener('mouseleave', () => animate(b, { x: 0, y: 0 }, { type: 'spring', stiffness: 300, damping: 15 }));
    });
  }
})();
