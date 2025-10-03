// main.js
// Interactivity: hamburger, scroll reveal (IntersectionObserver), staggered reveal,
// smooth scroll for in-page links, year auto-update.
// Minimal, fast, no external libs. Defer loading in HTML for speed.

(() => {
  // Utilities
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // Update year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // NAV TOGGLE (hamburger)
  const navToggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      nav.classList.toggle('open');
      if (nav.classList.contains('open')) {
        nav.style.display = 'block';
        // small slide down effect
        requestAnimationFrame(() => nav.style.opacity = '1');
      } else {
        nav.style.opacity = '0';
        setTimeout(() => nav.style.display = '', 250);
      }
    });
  }

  // Close nav on link click (useful for mobile)
  $$('#nav a').forEach(a => a.addEventListener('click', () => {
    if (nav && nav.classList.contains('open')) {
      nav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      nav.style.display = '';
    }
  }));

  // Smooth scroll for internal links
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({behavior: 'smooth', block: 'start'});
        // focus for accessibility
        setTimeout(()=>target.setAttribute('tabindex','-1') || target.focus(), 500);
      }
    });
  });

  // Scroll reveal: IntersectionObserver with staggered delays
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          // set a small delay based on DOM index for stagger
          const index = reveals.indexOf(el);
          const delay = Math.min(index * 80, 400);
          el.style.transitionDelay = delay + 'ms';
          el.style.opacity = '1';
          el.style.transform = 'translateY(0) scale(1)';
          obs.unobserve(el);
        }
      });
    }, {root: null, rootMargin: '0px 0px -8% 0px', threshold: 0.12});

    reveals.forEach(r => observer.observe(r));
  } else {
    // Fallback: reveal all
    reveals.forEach(r => {
      r.style.opacity = 1;
      r.style.transform = 'none';
    });
  }

  // Micro-bounce on load for hero title (subtle)
  window.addEventListener('load', () => {
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
      heroTitle.animate([
        { transform: 'translateY(0)' },
        { transform: 'translateY(-6px)' },
        { transform: 'translateY(0)' }
      ], { duration: 700, easing: 'cubic-bezier(.2,.9,.25,1)' });
    }
  });

  // Performance tip: lazy load heavy images progressively (already using loading="lazy")
  // Provide a lightweight "progressive enhancement" for retina devices: swap src when needed
  function adaptImages() {
    $$('img[srcset]').forEach(img => {
      // If high pixel ratio and bigger resource available, prefer the larger source
      if (window.devicePixelRatio > 1.25) {
        const srcset = img.getAttribute('srcset');
        if (srcset) {
          const parts = srcset.split(',').map(s => s.trim()).sort((a,b)=> {
            const aw = parseInt(a.split(' ').pop()) || 0;
            const bw = parseInt(b.split(' ').pop()) || 0;
            return bw - aw;
          });
          if (parts.length) {
            const best = parts[0].split(' ')[0];
            if (best && img.src !== best) {
              img.src = best;
            }
          }
        }
      }
    });
  }
  adaptImages();

  // Tiny analytics-like click event for CTA (keeps it client-side, no external)
  $$('.btn.primary').forEach(b => {
    b.addEventListener('click', () => {
      try {
        // Simple local event log (keeps UX private)
        const key = 'lp_cta_clicks';
        const val = Number(localStorage.getItem(key) || 0) + 1;
        localStorage.setItem(key, String(val));
      } catch (e) { /* silent */ }
    });
  });

})();