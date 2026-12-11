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

  // Reveal on scroll
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      $$('.odo', e.target).forEach(runOdo);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  $$('.reveal').forEach((el, i) => {
    // small stagger for siblings
    const sib = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    el.style.transitionDelay = `${Math.min(sib.indexOf(el), 5) * 0.08}s`;
    io.observe(el);
  });

  // About: word-by-word color reveal tied to scroll
  const about = $('[data-words]');
  if (about) {
    about.innerHTML = about.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
    const words = $$('.w', about);
    const onScroll = () => {
      const r = about.getBoundingClientRect();
      const vh = innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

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

  // Testimonials: bubbles switch the featured quote
  // NOTE: sample quotes for the demo. Replace with real testimonials.
  const T = [
    { q: '“Masum turned our scattered sales sheets into one Power BI dashboard. For the first time, every manager sees the same numbers.”', n: 'Rafiq Ahmed', r: 'Operations Lead, Retail Client' },
    { q: '“He wrote the clearest BRD we have had. Our ERP rollout finally matched how the warehouse really works.”', n: 'Sajid Hasan', r: 'Project Manager, ERP Rollout' },
    { q: '“The churn model he built showed us which customers to call first. Simple to use, and it worked.”', n: 'Tanvir Karim', r: 'Growth Lead, E-commerce' },
    { q: '“In six months I went from Excel basics to building my own SQL reports. Best instructor I have had.”', n: 'Nafis Islam', r: 'Student, NIYD Data Analytics' },
    { q: '“Patient, practical and very sharp with data. He explains the why, not just the how.”', n: 'Farhan Rahman', r: 'Data Analyst, Former Colleague' },
    { q: '“Masum took our model from a notebook to a FastAPI service in Docker. Clean, documented, easy to hand over.”', n: 'Mehedi Zaman', r: 'Engineering Lead, Startup' },
    { q: '“Great at turning a vague business question into a clear analysis. Always on time.”', n: 'Arif Hossain', r: 'Business Owner, Dhaka' },
  ];
  const tq = $('#tQuote'), tn = $('#tName'), tr = $('#tRole'), tp = $('#tPhoto');
  const bubs = $$('.bub');
  let cur = 0, timer;
  const show = i => {
    cur = i;
    bubs.forEach((b, k) => b.classList.toggle('active', k === i));
    [tq, tn.parentElement, tp].forEach(el => el.classList.add('fade'));
    setTimeout(() => {
      tq.textContent = T[i].q; tn.textContent = T[i].n; tr.textContent = T[i].r;
      const im = bubs[i].querySelector('img'); if (im) tp.src = im.src;
      [tq, tn.parentElement, tp].forEach(el => el.classList.remove('fade'));
    }, 300);
  };
  const auto = () => { clearInterval(timer); timer = setInterval(() => show((cur + 1) % T.length), 5000); };
  bubs.forEach((b, i) => {
    b.addEventListener('click', () => { show(i); auto(); });
    b.addEventListener('mouseenter', () => { show(i); auto(); });
  });
  if (bubs.length) { bubs[0].classList.add('active'); auto(); }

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

  // Active nav link while scrolling
  const navA = $$('.nav-links a');
  const secs = navA.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const nio = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      navA.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  secs.forEach(s => nio.observe(s));
})();
