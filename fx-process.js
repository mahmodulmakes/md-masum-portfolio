// "How I work": scroll-pinned progress. While #process is pinned, a bar fills from step 01 to 05
// and the steps light up one by one, then the section releases. Desktop + tall screens only.
(() => {
  const M = window.Motion;
  const sec = document.getElementById('process');
  if (!M || !sec) return;
  const steps = sec.querySelector('.steps');
  const items = [...sec.querySelectorAll('.step')];
  const cta = sec.querySelector('.proc-cta');
  if (!steps || items.length < 2) return;

  const root = document.documentElement;
  const mqSize = matchMedia('(min-width:901px) and (min-height:700px)');
  const mqMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const revealEls = [...items, cta].filter(Boolean);
  const hadReveal = revealEls.filter(el => el.classList.contains('reveal'));
  const clamp = v => Math.min(1, Math.max(0, v));

  let on = false, stop = null, fill = null, last = -2;

  const measure = () => {
    if (!on || !fill) return;
    const icos = items.map(s => s.querySelector('.ico'));
    if (!icos[0] || !icos[icos.length - 1]) return;
    const box = steps.getBoundingClientRect();
    const a = icos[0].getBoundingClientRect(), b = icos[icos.length - 1].getBoundingClientRect();
    const l = a.left + a.width / 2 - box.left;
    const r = box.right - (b.left + b.width / 2);
    steps.style.setProperty('--sf-l', l + 'px');
    steps.style.setProperty('--sf-r', r + 'px');
    steps.style.setProperty('--sf-top', (a.top + a.height / 2 - box.top) + 'px');
  };

  const update = p => {
    const t = clamp((p - 0.06) / 0.82);
    fill.style.transform = `scaleX(${t})`;
    const active = Math.floor(t * (items.length - 1) + 0.001);
    if (active === last) return;
    last = active;
    items.forEach((s, i) => {
      s.classList.toggle('is-on', i <= active);
      s.classList.toggle('is-current', i === active);
    });
    if (cta) cta.classList.toggle('is-on', active >= items.length - 1);
  };

  const enable = () => {
    if (on) return;
    on = true;
    // Take these out of motion-fx's generic reveals: this module drives them instead.
    revealEls.forEach(el => {
      el.classList.remove('reveal', 'in');
      el.style.opacity = el.style.transform = el.style.transitionDelay = '';
    });
    root.classList.add('sfx-process');
    fill = document.createElement('span');
    fill.className = 'steps-fill';
    fill.setAttribute('aria-hidden', 'true');
    steps.appendChild(fill);
    last = -2;
    measure();
    stop = M.scroll(update, { target: sec, offset: ['start start', 'end end'] });
  };

  const disable = () => {
    if (!on) return;
    on = false;
    if (stop) { stop(); stop = null; }
    if (fill) { fill.remove(); fill = null; }
    root.classList.remove('sfx-process');
    ['--sf-l', '--sf-r', '--sf-top'].forEach(k => steps.style.removeProperty(k));
    items.forEach(s => s.classList.remove('is-on', 'is-current'));
    if (cta) cta.classList.remove('is-on');
    // Back to the plain layout: show everything (revealed state)
    hadReveal.forEach(el => el.classList.add('reveal', 'in'));
  };

  const evaluate = () => (mqSize.matches && !mqMotion.matches ? enable() : disable());
  const onChange = () => { evaluate(); measure(); };
  mqSize.addEventListener ? mqSize.addEventListener('change', onChange) : mqSize.addListener(onChange);
  mqMotion.addEventListener ? mqMotion.addEventListener('change', onChange) : mqMotion.addListener(onChange);
  addEventListener('resize', measure);
  addEventListener('load', measure);

  evaluate();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { measure(); window.dispatchEvent(new Event('resize')); });
  }
})();
