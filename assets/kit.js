/*
 * OBSIDIA site kit — shared by the three demo sites.
 * i18n (EN / FR / AR with RTL), GSAP motion, cursor light, magnetic buttons,
 * WhatsApp forms. No build step: plain JavaScript.
 *
 * Each page defines window.SITE before loading this file:
 *   SITE = { wa: '2126…', dict: { en:{…}, fr:{…}, ar:{…} } }
 * Text nodes use   data-i18n="key"                 (innerHTML)
 * Attributes use   data-i18n-attr="placeholder:key; aria-label:key2"
 */
(function () {
  'use strict';
  const LANGS = ['en', 'fr', 'ar'];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';
  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- language ---------- */
  function pickLang() {
    const q = new URLSearchParams(location.search).get('lang');
    if (LANGS.includes(q)) return q;
    const s = store.get('obsidia-lang');
    if (LANGS.includes(s)) return s;
    const n = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return LANGS.includes(n) ? n : 'en';
  }

  let lang = pickLang();
  const t = (k) => (SITE.dict[lang] && SITE.dict[lang][k] != null ? SITE.dict[lang][k] : (SITE.dict.en[k] != null ? SITE.dict.en[k] : ''));

  function applyLang(l) {
    lang = l;
    root.lang = l;
    root.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const v = t(el.dataset.i18n);
      if (v !== '') el.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      el.dataset.i18nAttr.split(';').forEach((pair) => {
        const [attr, key] = pair.split(':').map((s) => s.trim());
        if (attr && key) el.setAttribute(attr, t(key));
      });
    });
    if (t('meta.title')) document.title = t('meta.title');
    const md = document.querySelector('meta[name="description"]');
    if (md && t('meta.desc')) md.setAttribute('content', t('meta.desc'));
    document.querySelectorAll('[data-lang]').forEach((b) => {
      const on = b.dataset.lang === l;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
    store.set('obsidia-lang', l);
    try {
      const u = new URL(location.href);
      u.searchParams.set('lang', l);
      history.replaceState(null, '', u);
    } catch (e) { /* some embeds block URL changes: the page still works */ }
    splitWords();
    document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
  }

  /* Word split: words only, never letters, so Arabic letters stay connected. */
  function splitWords() {
    document.querySelectorAll('[data-split]').forEach((el) => {
      const walk = (node) => {
        [...node.childNodes].forEach((n) => {
          if (n.nodeType === 3) {
            const parts = n.textContent.split(/(\s+)/);
            const frag = document.createDocumentFragment();
            parts.forEach((p) => {
              if (!p) return;
              if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
              const w = document.createElement('span');
              w.className = 'w';
              const i = document.createElement('span');
              i.className = 'wi';
              i.textContent = p;
              w.appendChild(i);
              frag.appendChild(w);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1 && n.tagName !== 'BR' && !n.classList.contains('w')) {
            walk(n);
          }
        });
      };
      walk(el);
    });
  }

  function playSplit(scope, delay) {
    if (!hasGsap || reduce) return;
    (scope || document).querySelectorAll('[data-split]').forEach((el) => {
      gsap.fromTo(el.querySelectorAll('.wi'),
        { yPercent: 115, rotate: root.dir === 'rtl' ? -4 : 4 },
        { yPercent: 0, rotate: 0, duration: 1.1, ease: 'expo.out', stagger: 0.045, delay: delay || 0 });
    });
  }

  function buildSwitcher() {
    document.querySelectorAll('.lang').forEach((wrap) => {
      wrap.querySelectorAll('[data-lang]').forEach((b) => {
        b.addEventListener('click', () => {
          if (b.dataset.lang === lang) return;
          switchLang(b.dataset.lang);
        });
      });
    });
  }

  function switchLang(l) {
    const veil = document.querySelector('.veil');
    if (!hasGsap || reduce || !veil) { applyLang(l); if (window.ScrollTrigger) ScrollTrigger.refresh(); return; }
    gsap.timeline()
      .set(veil, { display: 'block', transformOrigin: '50% 100%' })
      .fromTo(veil, { scaleY: 0 }, { scaleY: 1, duration: 0.45, ease: 'power3.in' })
      .add(() => { applyLang(l); ScrollTrigger.refresh(); })
      .set(veil, { transformOrigin: '50% 0%' })
      .to(veil, { scaleY: 0, duration: 0.55, ease: 'power3.out' })
      .add(() => playSplit(document.querySelector('.hero')), '-=0.35')
      .set(veil, { display: 'none' });
  }

  /* ---------- motion ---------- */
  function motion() {
    if (!hasGsap || reduce) {
      document.querySelectorAll('[data-reveal]').forEach((el) => (el.style.opacity = 1));
      return;
    }
    // section reveals
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%',
      once: true,
      onEnter: (els) => gsap.fromTo(els, { y: 48, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.09, overwrite: true })
    });
    // headings in sections: word rise on scroll
    document.querySelectorAll('[data-split]:not(.hero [data-split])').forEach((el) => {
      ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => {
        gsap.fromTo(el.querySelectorAll('.wi'), { yPercent: 115 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.05 });
      } });
      gsap.set(el.querySelectorAll('.wi'), { yPercent: 115 });
    });
    // image parallax: the <img> moves inside its clipped frame
    document.querySelectorAll('[data-parallax]').forEach((frame) => {
      const img = frame.querySelector('img');
      const amt = parseFloat(frame.dataset.parallax) || 12;
      gsap.fromTo(img, { yPercent: -amt }, { yPercent: amt, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // clip reveals for images
    document.querySelectorAll('[data-clip]').forEach((el) => {
      gsap.fromTo(el, { clipPath: 'inset(18% 12% 18% 12% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 35%', scrub: 0.6 } });
    });
    // scroll progress bar
    const bar = document.querySelector('.progress i');
    if (bar) gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.2 } });
  }

  function cursorLight() {
    const light = document.querySelector('.cursor-light');
    if (!light || !fine || reduce || !hasGsap) return;
    const xTo = gsap.quickTo(light, 'x', { duration: 0.6, ease: 'power3' });
    const yTo = gsap.quickTo(light, 'y', { duration: 0.6, ease: 'power3' });
    addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); light.style.opacity = 1; }, { passive: true });
    document.addEventListener('pointerleave', () => (light.style.opacity = 0));
  }

  function magnetic() {
    if (!fine || reduce || !hasGsap) return;
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.28);
        yTo((e.clientY - r.top - r.height / 2) * 0.35);
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }

  /* cards tilt toward the pointer (very small angle) */
  function tilt() {
    if (!fine || reduce || !hasGsap) return;
    document.querySelectorAll('[data-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--mx', (px + 0.5) * 100 + '%');
        el.style.setProperty('--my', (py + 0.5) * 100 + '%');
        gsap.to(el, { rotateY: px * 6, rotateX: -py * 6, duration: 0.6, ease: 'power3.out', transformPerspective: 900 });
      });
      el.addEventListener('pointerleave', () => gsap.to(el, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'power3.out' }));
    });
  }

  function nav() {
    const n = document.querySelector('.nav');
    if (n) {
      const on = () => n.classList.toggle('solid', scrollY > 40);
      on();
      addEventListener('scroll', on, { passive: true });
    }
    const burger = document.querySelector('.burger');
    const menu = document.querySelector('.menu');
    if (burger && menu) {
      burger.addEventListener('click', () => {
        const open = menu.classList.toggle('open');
        burger.setAttribute('aria-expanded', open);
        document.body.classList.toggle('menu-open', open);
      });
      menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
        menu.classList.remove('open');
        burger.setAttribute('aria-expanded', false);
        document.body.classList.remove('menu-open');
      }));
    }
  }

  /* Forms send a pre-filled WhatsApp message in the visitor's language. */
  function waForms() {
    document.querySelectorAll('form[data-wa]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        let msg = t(form.dataset.wa);
        form.querySelectorAll('[name]').forEach((f) => {
          let v = f.value;
          if (f.tagName === 'SELECT') v = f.options[f.selectedIndex].text;
          msg = msg.replace('{' + f.name + '}', v || '-');
        });
        window.open('https://wa.me/' + SITE.wa + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
      });
    });
  }

  function intro() {
    const pre = document.querySelector('.preloader');
    if (!pre) { playSplit(document.querySelector('.hero'), 0.1); return; }
    if (!hasGsap || reduce) { pre.remove(); return; }
    const tl = gsap.timeline({ onComplete: () => pre.remove() });
    tl.fromTo(pre.querySelector('.pre-line i'), { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'power2.inOut' })
      .to(pre, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '+=0.05')
      .add(() => playSplit(document.querySelector('.hero')), '-=0.55')
      .from('.hero [data-hero]', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }, '-=0.35');
  }

  window.KIT = { t, get lang() { return lang; }, playSplit };

  applyLang(lang);
  buildSwitcher();
  nav();
  waForms();
  document.querySelectorAll('img').forEach((img) => img.addEventListener('error', () => (img.style.opacity = 0)));
  const start = () => { motion(); cursorLight(); magnetic(); tilt(); intro(); };
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
