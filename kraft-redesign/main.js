/* Kraft Events: homepage interactions (no dependencies) */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const body = document.body;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Intro curtain ---------- */
  const ready = () => {
    body.classList.add('is-ready');
    body.classList.remove('is-loading');
    setTimeout(() => $('.curtain')?.remove(), 1600);
  };
  /* ---------- Photos fade in as they arrive instead of popping in ---------- */
  $$('img[loading="lazy"]').forEach((img) => {
    if (img.complete && img.naturalWidth) return;
    img.classList.add('fade-in');
    const done = () => img.classList.add('is-loaded');
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  });

  const firstHero = $('.hero__slide img');
  const minShow = reduceMotion ? 0 : 1300;
  const start = performance.now();
  const go = () => setTimeout(ready, Math.max(0, minShow - (performance.now() - start)));
  if (firstHero.complete) go(); else { firstHero.addEventListener('load', go, { once: true }); firstHero.addEventListener('error', go, { once: true }); }
  setTimeout(ready, 3500); // never block the page

  /* ---------- Hero slideshow ---------- */
  const hero = $('.hero');
  const slides = $$('.hero__slide');
  const bars = $$('.hero__bar');
  const count = $('.hero__count');
  const capText = $('.hero__caption-text');
  const SLIDE_MS = 7000;
  hero.style.setProperty('--slide-ms', SLIDE_MS + 'ms');
  let current = 0, timer = null, paused = false, remaining = SLIDE_MS, startedAt = 0;

  const loadSlide = (i) => {
    const img = $('img', slides[i]);
    if (img && img.dataset.src) {
      // set sizes and srcset before src so the browser picks the right width first time
      if (img.dataset.sizes) img.sizes = img.dataset.sizes;
      if (img.dataset.srcset) img.srcset = img.dataset.srcset;
      img.src = img.dataset.src;
      delete img.dataset.src; delete img.dataset.srcset; delete img.dataset.sizes;
    }
  };

  const show = (i) => {
    loadSlide(i); loadSlide((i + 1) % slides.length);
    slides[current].classList.remove('is-active');
    current = i;
    slides[current].classList.add('is-active');
    bars.forEach((b, k) => {
      b.classList.remove('is-active');
      b.classList.toggle('is-done', k < current);
      b.setAttribute('aria-selected', k === current ? 'true' : 'false');
    });
    void bars[current].offsetWidth; // restart the bar animation
    bars[current].classList.add('is-active');
    count.textContent = String(current + 1).padStart(2, '0');
    capText.classList.add('is-swapping');
    setTimeout(() => { capText.innerHTML = slides[current].dataset.caption; capText.classList.remove('is-swapping'); }, 350);
    schedule(SLIDE_MS);
  };

  const schedule = (ms) => {
    clearTimeout(timer);
    remaining = ms; startedAt = performance.now();
    if (!paused) timer = setTimeout(() => show((current + 1) % slides.length), ms);
  };
  const pause = () => {
    if (paused) return; paused = true; hero.classList.add('is-paused');
    clearTimeout(timer); remaining -= performance.now() - startedAt;
  };
  const resume = () => {
    if (!paused) return; paused = false; hero.classList.remove('is-paused');
    schedule(Math.max(400, remaining));
  };

  bars.forEach((b, i) => b.addEventListener('click', () => { if (i !== current) show(i); }));
  const nav = $('.hero__nav');
  nav.addEventListener('mouseenter', pause); nav.addEventListener('mouseleave', resume);
  nav.addEventListener('focusin', pause); nav.addEventListener('focusout', resume);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : resume()));
  // pause when hero is off-screen
  new IntersectionObserver(([e]) => (e.isIntersecting ? resume() : pause()), { threshold: 0.05 }).observe(hero);
  // swipe on touch
  let touchX = null;
  hero.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX; touchX = null;
    if (Math.abs(dx) > 50) show((current + (dx < 0 ? 1 : -1) + slides.length) % slides.length);
  });
  loadSlide(1);
  if (reduceMotion) { paused = true; hero.classList.add('is-paused'); }
  bars[0].classList.add('is-active');
  schedule(SLIDE_MS);

  /* ---------- Header: solid after hero, hide on scroll down ---------- */
  const header = $('#header');
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    const past = y > hero.offsetHeight - 120;
    header.classList.toggle('is-solid', past);
    header.classList.toggle('is-hidden', past && y > lastY + 4 && !body.classList.contains('menu-open'));
    if (y < lastY - 4) header.classList.remove('is-hidden');
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menu ---------- */
  const menuBtn = $('#menuBtn');
  const menu = $('#menu');
  const setMenu = (open) => {
    body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
    $('.menu-btn__label').textContent = open ? 'Close' : 'Menu';
    if (open) setTimeout(() => $('.menu__list a', menu)?.focus({ preventScroll: true }), 400);
  };
  menuBtn.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  $('.header__enquire').addEventListener('click', () => setMenu(false));

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal]').forEach((el) => io.observe(el));

  /* ---------- Expanding service panels ---------- */
  const panels = $$('.panel');
  const isDesktop = () => window.matchMedia('(min-width: 821px)').matches;
  const openPanel = (p) => panels.forEach((x) => x.classList.toggle('is-open', x === p));
  panels.forEach((p) => {
    p.addEventListener('mouseenter', () => isDesktop() && openPanel(p));
    p.addEventListener('focus', () => isDesktop() && openPanel(p));
    // touch tablets: first tap opens, second tap follows the link
    p.addEventListener('click', (e) => {
      if (isDesktop() && !p.classList.contains('is-open')) { e.preventDefault(); openPanel(p); }
    });
  });

  /* ---------- How we work: full-screen chapters on scroll ---------- */
  const jSteps = $$('.journey__step');
  const jFrames = $$('.journey__frame');
  const jLinks = $$('.journey__rail a');
  let jActive = -1;
  const setChapter = (i) => {
    if (i === jActive) return;
    jActive = i;
    jSteps.forEach((st, k) => st.classList.toggle('is-current', k === i));
    jFrames.forEach((f, k) => f.classList.toggle('is-active', k === i));
    jLinks.forEach((l, k) => {
      l.classList.toggle('is-active', k === i);
      l.setAttribute('aria-current', k === i ? 'step' : 'false');
    });
  };
  if (jSteps.length) {
    // The current step is whichever one covers the middle of the screen,
    // worked out from scroll position so fast scrolls and jumps never skip one
    let jTick = false;
    const updateChapter = () => {
      jTick = false;
      const mid = window.innerHeight / 2;
      let idx = 0;
      jSteps.forEach((st, k) => { if (st.getBoundingClientRect().top <= mid) idx = k; });
      setChapter(idx);
    };
    window.addEventListener('scroll', () => { if (!jTick) { jTick = true; requestAnimationFrame(updateChapter); } }, { passive: true });
    window.addEventListener('resize', updateChapter);
    updateChapter();
    // Load all four photographs once the section is near, so crossfades are instant
    new IntersectionObserver(([e], obs) => {
      if (e.isIntersecting) { jFrames.forEach((f) => { $('img', f).loading = 'eager'; }); obs.disconnect(); }
    }, { rootMargin: '800px 0px' }).observe($('.journey'));
  }

  /* ---------- Parallax + reading progress (one rAF loop) ---------- */
  const para = $$('[data-parallax]');
  const timeline = $('[data-timeline]');
  const bar = $('.progress span');
  let ticking = false;
  const frame = () => {
    ticking = false;
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? (window.scrollY / max).toFixed(4) : 0})`;
    if (!reduceMotion) {
      para.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const p = (r.top + r.height / 2 - vh / 2) / (vh + r.height);
        el.style.transform = `translate3d(0, ${(p * -14).toFixed(2)}%, 0)`;
      });
    }
    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.75 - r.top) / r.height));
      timeline.style.setProperty('--progress', p.toFixed(3));
    }
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  frame();

  /* ---------- Portfolio filter ---------- */
  const tiles = $$('.tile');
  $$('.filter').forEach((btn) => btn.addEventListener('click', () => {
    $$('.filter').forEach((b) => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-pressed', String(b === btn)); });
    const f = btn.dataset.filter;
    tiles.forEach((t) => {
      const show = f === 'all' || t.dataset.cat === f;
      t.classList.toggle('is-hidden', !show);
      t.classList.remove('is-entering');
      if (show) { void t.offsetWidth; t.classList.add('is-entering'); }
    });
  }));

  /* ---------- Lightbox ---------- */
  const lb = $('#lightbox');
  const lbImg = $('img', lb);
  const lbCap = $('figcaption', lb);
  let lbIndex = 0, lastFocus = null;
  const visibleTiles = () => tiles.filter((t) => !t.classList.contains('is-hidden'));
  const renderLb = () => {
    const t = visibleTiles()[lbIndex]; const img = $('img', t);
    // the viewer is full screen, so use the largest width in the srcset
    const largest = (img.getAttribute('srcset') || '').split(',').pop().trim().split(' ')[0];
    lbImg.src = largest || img.currentSrc || img.src; lbImg.alt = img.alt; lbCap.textContent = $('figcaption', t).textContent;
  };
  const openLb = (t) => {
    lastFocus = document.activeElement;
    lbIndex = visibleTiles().indexOf(t); renderLb();
    lb.hidden = false; body.classList.add('lb-open');
    requestAnimationFrame(() => lb.classList.add('is-open'));
    $('.lightbox__close', lb).focus();
  };
  const closeLb = () => {
    lb.classList.remove('is-open'); body.classList.remove('lb-open');
    setTimeout(() => { lb.hidden = true; }, 400);
    lastFocus?.focus();
  };
  const stepLb = (d) => { const n = visibleTiles().length; lbIndex = (lbIndex + d + n) % n; renderLb(); };
  tiles.forEach((t) => {
    t.tabIndex = 0; t.setAttribute('role', 'button');
    t.setAttribute('aria-label', `View larger: ${$('figcaption', t).textContent}`);
    t.addEventListener('click', () => openLb(t));
    t.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(t); } });
  });
  $('.lightbox__close', lb).addEventListener('click', closeLb);
  $('.lightbox__prev', lb).addEventListener('click', () => stepLb(-1));
  $('.lightbox__next', lb).addEventListener('click', () => stepLb(1));
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });

  document.addEventListener('keydown', (e) => {
    if (!lb.hidden) {
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') stepLb(-1);
      if (e.key === 'ArrowRight') stepLb(1);
      return;
    }
    if (e.key === 'Escape' && body.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); }
  });

  /* ---------- Enquiry form (concept: validates and confirms, nothing is sent) ---------- */
  const form = $('#enquiryForm');
  const note = $('.form__note', form);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    $$('[required]', form).forEach((input) => {
      const valid = input.value.trim() !== '' && (input.type !== 'email' || /^\S+@\S+\.\S+$/.test(input.value));
      input.closest('.field').classList.toggle('is-invalid', !valid);
      if (!valid && ok) { input.focus(); ok = false; }
    });
    if (!ok) { note.textContent = 'Please add your name, email and a few words about your event.'; return; }
    const name = form.name.value.trim().split(' ')[0];
    note.textContent = `Thank you, ${name}. Jennifer or Madeline will be in touch personally.`;
    form.reset();
  });
  $$('input, textarea', form).forEach((i) => i.addEventListener('input', () => i.closest('.field')?.classList.remove('is-invalid')));

  $('#year').textContent = new Date().getFullYear();
})();
