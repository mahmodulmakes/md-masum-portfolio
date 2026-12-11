// About: words of .about-text light up (dim -> ink) with scroll.
// Large screens: #about is pinned (sticky container inside a tall section) until the text is fully lit.
// Small/short screens: no pinning, same lighting mapped to the paragraph's own scroll range.
(() => {
  const section = document.getElementById('about');
  const para = section && section.querySelector('.about-text');
  if (!para) return;
  const root = document.documentElement;
  const original = para.innerHTML;
  const DIM = 0.18, K = 3, SPEED = 1.15;
  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const pinMQ = matchMedia('(min-width:901px) and (min-height:700px)');

  let words = [];
  let stop = null;

  // Wrap each word in span.aw, keeping whitespace text nodes and inline children
  const split = () => {
    const out = [];
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
            const s = document.createElement('span');
            s.className = 'aw'; s.textContent = t;
            frag.appendChild(s); out.push(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(para);
    return out;
  };

  const teardown = () => {
    if (stop) { stop(); stop = null; }
    root.classList.remove('sfx-about');
    if (words.length) { para.innerHTML = original; words = []; }
    para.style.opacity = '';
  };

  const paint = p => {
    const N = words.length;
    const v = p * SPEED * (N + K);
    for (let i = 0; i < N; i++) {
      const t = Math.min(Math.max((v - i) / K, 0), 1);
      words[i].style.opacity = (DIM + (1 - DIM) * t).toFixed(3);
    }
  };

  const setup = () => {
    teardown();
    const M = window.Motion;
    if (!M || !M.scroll || reduceMQ.matches) { para.style.opacity = '1'; return; }
    const pinned = pinMQ.matches;
    if (pinned) root.classList.add('sfx-about');
    words = split();
    paint(0);
    stop = M.scroll(paint, pinned
      ? { target: section, offset: ['start 60%', 'end end'] }
      : { target: para, offset: ['start 85%', 'end 45%'] });
  };

  setup();
  const onChange = () => { setup(); requestAnimationFrame(() => window.dispatchEvent(new Event('resize'))); };
  pinMQ.addEventListener('change', onChange);
  reduceMQ.addEventListener('change', onChange);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => window.dispatchEvent(new Event('resize')));
})();
