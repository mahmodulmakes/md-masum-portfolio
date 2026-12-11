// Md Masum portfolio interactions
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // On reload, always start at the top (header) instead of restoring the old scroll position
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  document.documentElement.style.scrollBehavior = 'auto';
  scrollTo(0, 0);
  addEventListener('load', () => { scrollTo(0, 0); document.documentElement.style.scrollBehavior = ''; });

  // Live Dhaka time in the announcement bar
  const dt = document.getElementById('dhaka-time');
  if (dt) {
    const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit', hour12: true });
    const tick = () => { dt.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 1000 * 15);
  }

  document.getElementById('yr').textContent = new Date().getFullYear();

  // Mobile menu
  const burger = $('.burger');
  const links = $('.nav-links');
  burger?.addEventListener('click', () => links.classList.toggle('open'));
  $$('.nav-links a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));

  // Hero photo badge: the text changes every 5 seconds with a slide animation
  const chipText = $('.hv-chip-text');
  if (chipText) {
    const msgs = [
      '2026 Pipeline Shipped',
      'Model Deployed',
      'Dashboard Live in Power BI',
      'SQL ETL, 99% Integrity',
      'Decisions Made Faster'
    ];
    const chipChk = $('.hv-chip .chk');
    let mi = 0;
    setInterval(() => {
      mi = (mi + 1) % msgs.length;
      chipText.classList.remove('in');
      chipText.classList.add('out');
      setTimeout(() => {
        chipText.textContent = msgs[mi];
        chipText.classList.remove('out');
        void chipText.offsetWidth;
        chipText.classList.add('in');
        chipChk.classList.remove('pop');
        void chipChk.offsetWidth;
        chipChk.classList.add('pop');
      }, 350);
    }, 5000);
  }

  // Hero photo heart: always fills on click; small hearts drop down, then vanish in a puff of dust
  const heart = $('.hv-heart');
  if (heart) {
    const rnd = (a, b) => a + Math.random() * (b - a);
    const puff = (dx, dy) => {
      for (let k = 0; k < 7; k++) {
        const d = document.createElement('i');
        d.className = 'dust';
        d.style.setProperty('--px', dx + 'px');
        d.style.setProperty('--py', dy + 'px');
        d.style.setProperty('--sx', rnd(-16, 16) + 'px');
        d.style.setProperty('--sy', rnd(-12, 10) + 'px');
        d.style.setProperty('--s', rnd(2.5, 5) + 'px');
        heart.appendChild(d);
        setTimeout(() => d.remove(), 800);
      }
    };
    heart.addEventListener('click', () => {
      heart.classList.add('is-liked');
      heart.setAttribute('aria-pressed', 'true');
      heart.classList.remove('pop');
      void heart.offsetWidth;
      heart.classList.add('pop');
      for (let i = 0; i < 5; i++) {
        const p = document.createElement('i');
        p.className = 'drop';
        p.textContent = '♥';
        const dx = rnd(-26, 26), dy = rnd(72, 118);
        p.style.fontSize = rnd(11, 17) + 'px';
        p.style.setProperty('--dx', dx + 'px');
        p.style.setProperty('--dy', dy + 'px');
        p.style.setProperty('--rot', rnd(-35, 35) + 'deg');
        p.style.setProperty('--delay', i * 0.09 + 's');
        if (i % 2) p.style.color = '#fff';
        p.addEventListener('animationend', () => { puff(dx, dy); p.remove(); });
        heart.appendChild(p);
      }
    });
  }

  // Hero stat graph: replay the draw animation every 10 seconds
  const sparkEls = $$('.spark-line, .spark-area, .spark-dot');
  if (sparkEls.length) {
    setInterval(() => {
      sparkEls.forEach(el => { el.style.animation = 'none'; });
      void document.body.offsetWidth;
      sparkEls.forEach(el => { el.style.animation = ''; });
    }, 10000);
  }

  // Odometer setup: build digit columns
  $$('.odo').forEach(el => {
    const to = String(el.dataset.to);
    el.innerHTML = '';
    [...to].forEach(d => {
      const col = document.createElement('span');
      col.className = 'col';
      // a few cycles of digits so it "rolls"
      let html = '';
      for (let i = 0; i < 2; i++) for (let n = 0; n <= 9; n++) html += `<span>${n}</span>`;
      html += `<span>${d}</span>`;
      col.innerHTML = html;
      col.dataset.steps = 20;
      el.appendChild(col);
    });
  });
  const runOdo = el => $$('.col', el).forEach((c, i) => {
    c.style.transitionDelay = `${i * 0.12}s`;
    c.style.transform = `translateY(-${c.dataset.steps}em)`;
  });

  window.__runOdo = runOdo;
  const motionOn = !!window.Motion && !matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reveal on scroll (fallback when Motion is unavailable)
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      $$('.odo', e.target).forEach(runOdo);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  if (!motionOn) $$('.reveal').forEach((el, i) => {
    // small stagger for siblings
    const sib = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    el.style.transitionDelay = `${Math.min(sib.indexOf(el), 5) * 0.08}s`;
    io.observe(el);
  });

  // Sticky stack: switch visual card per text block
  const items = $$('.stack-item');
  const cards = $$('.sv-card');
  if (items.length && cards.length) {
    const setActive = idx => cards.forEach((c, i) => {
      c.classList.toggle('on', i === idx);
      c.classList.toggle('past', i < idx);
    });
    setActive(0);
    const sio = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) setActive(items.indexOf(e.target)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    items.forEach(i => sio.observe(i));
  }

  // Cal.com booking calendar (official inline embed, transparent background)
  const CAL_LINK = 'md-masum22/30min';
  const calBox = $('#cal');
  if (calBox && CAL_LINK) {
    calBox.innerHTML = '';
    (function (C, A, L) { let p = function (a, ar) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement('script')).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if (typeof namespace === 'string') { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ['initNamespace', namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, 'https://app.cal.com/embed/embed.js', 'init');
    Cal('init', { origin: 'https://cal.com' });
    Cal('inline', { elementOrSelector: '#cal', calLink: CAL_LINK, layout: 'month_view' });
    Cal('ui', { theme: 'light', hideEventTypeDetails: false, layout: 'month_view' });
  }

  // FAQ accordion
  $$('.acc-item').forEach(item => {
    $('.acc-q', item).addEventListener('click', () => {
      const open = item.classList.contains('open');
      $$('.acc-item').forEach(i => i.classList.remove('open'));
      if (!open) item.classList.add('open');
    });
  });

  // Home / logo / "Back to top" links: scroll to the very top (above the announcement bar)
  $$('a[href="#home"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    scrollTo({ top: 0, behavior: 'smooth' });
    history.replaceState(null, '', '#home');
  }));

  // Nav: nothing selected by default. A pill appears on hover and slides smoothly between links.
  const navUl = $('.nav-links'), navPill = $('.nav-pill');
  if (navUl && navPill) {
    const items = $$('li:not(.nav-pill)', navUl);
    let shown = false;
    const place = li => {
      navPill.style.width = li.offsetWidth + 'px';
      navPill.style.height = li.offsetHeight + 'px';
      navPill.style.transform = `translate(${li.offsetLeft}px, ${li.offsetTop}px)`;
    };
    const show = li => {
      if (!shown) {
        // first time: jump into place without sliding in from the corner
        navPill.style.transition = 'opacity .3s';
        place(li);
        void navPill.offsetWidth;
        navPill.style.transition = '';
      }
      place(li);
      navPill.style.opacity = 1;
      shown = true;
    };
    const hide = () => { navPill.style.opacity = 0; shown = false; };
    items.forEach(li => {
      li.addEventListener('mouseenter', () => show(li));
      li.addEventListener('focusin', () => show(li));
    });
    navUl.addEventListener('mouseleave', hide);
    navUl.addEventListener('focusout', e => { if (!navUl.contains(e.relatedTarget)) hide(); });
  }
})();
