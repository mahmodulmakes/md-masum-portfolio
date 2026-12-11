/* fx-services: scroll-linked choreography for #services (sticky stack).
   Left text scrolls naturally; the sticky visual column cross-fades its cards
   from one scrubbed timeline. Desktop only (>=901px), Motion + no reduced-motion. */
(() => {
  const M = window.Motion;
  const root = document.documentElement;
  const section = document.getElementById('services');
  if (!M || !M.scroll || !M.animate || !section) return;
  const texts = section.querySelector('.stack-texts');
  const visuals = section.querySelector('.stack-visuals');
  const items = [...section.querySelectorAll('.stack-item')];
  const cards = [...section.querySelectorAll('.sv-card')];
  if (!texts || !visuals || !items.length || cards.length < 2) return;

  const mqDesk = matchMedia('(min-width:901px)');
  const mqRM = matchMedia('(prefers-reduced-motion: reduce)');
  const N = cards.length;
  const W = 0.06;                 // half-width of each hand-over window
  const PROPS = ['opacity', 'transform', 'filter', 'will-change'];
  let cleanups = [];
  let progEl = null;
  let active = false;

  const clamp = v => Math.min(1, Math.max(0, v));
  const pad = n => String(n).padStart(2, '0');
  const progressOf = (p) => (typeof p === 'number' ? p : (p && p.y ? p.y.progress : 0));

  function build() {
    root.classList.add('sfx-services');
    active = true;

    // One offset for every card: entrance (texts top: viewport bottom -> centre)
    // followed by the main range (texts top centre -> texts bottom centre).
    // e = share of that range taken by the entrance; P maps main progress p -> q.
    const H = innerHeight;
    const T = Math.max(1, texts.offsetHeight);
    const e = (H / 2) / (H / 2 + T);
    const P = p => e + p * (1 - e);
    const offset = ['start end', 'end center'];

    cards.forEach((card, i) => {
      const inAt = i / N;            // hand-over into this card
      const outAt = (i + 1) / N;     // hand-over out of this card
      const times = [], op = [], y = [], sc = [], bl = [];
      const push = (t, o, yy, s, b) => { times.push(t); op.push(o); y.push(yy); sc.push(s); bl.push(b); };

      if (i === 0) {
        push(0, 0, 0, 0.94, 0);          // own entrance
        push(e, 1, 0, 1, 0);
      } else {
        push(0, 0, 60, 0.94, 0);
        push(P(inAt - W), 0, 60, 0.94, 0);
        push(P(inAt + W), 1, 0, 1, 0);
      }
      if (i < N - 1) {
        push(P(outAt - W), 1, 0, 1, 0);
        push(P(outAt + W), 0, -40, 0.92, 6);
      }
      if (times[times.length - 1] < 1) {
        const k = op.length - 1;
        push(1, op[k], y[k], sc[k], bl[k]);
      }

      const anim = M.animate(card, {
        opacity: op,
        y,
        scale: sc,
        filter: bl.map(b => `blur(${b}px)`)
      }, { times, ease: 'linear', duration: 1 });
      const stop = M.scroll(anim, { target: texts, offset });
      cleanups.push(() => { stop && stop(); anim.stop && anim.stop(); });
    });

    // Left text: gentle dim at the viewport edges.
    items.forEach(item => {
      const anim = M.animate(item, {
        opacity: [0.25, 1, 1, 0.25],
        y: [30, 0, 0, -30]
      }, { times: [0, 0.32, 0.68, 1], ease: 'linear', duration: 1 });
      const stop = M.scroll(anim, { target: item, offset: ['start end', 'end start'] });
      cleanups.push(() => { stop && stop(); anim.stop && anim.stop(); });
    });
  }

  function teardown() {
    cleanups.forEach(fn => { try { fn(); } catch (_) {} });
    cleanups = [];
    [...cards, ...items].forEach(el => PROPS.forEach(p => el.style.removeProperty(p)));
    if (progEl) { progEl.remove(); progEl = null; }
    root.classList.remove('sfx-services');
    active = false;
  }

  const shouldRun = () => mqDesk.matches && !mqRM.matches;
  function evaluate() {
    if (active) teardown();
    if (shouldRun()) build();
  }

  // Rebuild on resize (times depend on viewport/texts height), debounced.
  let rt;
  let lastW = innerWidth, lastH = innerHeight;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (!active) return;
      if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 2) return;
      lastW = innerWidth; lastH = innerHeight;
      evaluate();
    }, 150);
  });
  const onMq = () => evaluate();
  [mqDesk, mqRM].forEach(mq => mq.addEventListener ? mq.addEventListener('change', onMq) : mq.addListener(onMq));

  evaluate();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (active) evaluate();        // texts height may change once fonts land
      window.dispatchEvent(new Event('resize'));
    });
  }
})();
