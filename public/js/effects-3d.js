/* ==========================================================================
   BIMATEK — 10-System Motion & Interaction Engine
   1. Loading Animation   2. Page Transition     3. Fade In
   4. Slide Up            5. Reveal Animation    6. Scroll-triggered Animation
   7. Hover Animation     8. Magnetic Button     9. Image Parallax
   10. Stagger Animation
   ========================================================================== */

(function () {
  const reducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  // 0. Scroll Progress Bar (Thin Bimatek purple bar at top of viewport)
  function initScrollProgressBar() {
    if (document.getElementById('scroll-progress-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'scroll-progress-bar';
    bar.className = 'scroll-progress-bar';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    let ticking = false;
    const update = () => {
      ticking = false;
      const doc = document.documentElement;
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  // 1. Loading Animation (Fast luxury preloader dismiss)
  function initPreloader() {
    const loader = document.getElementById('site-loader');
    if (!loader) return;
    if (reducedMotion) {
      loader.classList.add('is-done');
      return;
    }
    const dismiss = () => {
      setTimeout(() => loader.classList.add('is-done'), 260);
    };
    if (document.readyState === 'complete') dismiss();
    else window.addEventListener('load', dismiss, { once: true });
    // Safety fallback so loader never blocks
    setTimeout(() => loader.classList.add('is-done'), 1400);
  }

  // 2. Page Transition (Smooth curtain fade between internal pages)
  function initPageTransitions() {
    if (reducedMotion) return;
    let curtain = document.getElementById('page-transition');
    if (!curtain) {
      curtain = document.createElement('div');
      curtain.id = 'page-transition';
      curtain.className = 'page-transition';
      document.body.appendChild(curtain);
    }

    // Ensure clean state when returning via browser back/forward (bfcache)
    window.addEventListener('pageshow', () => {
      curtain.classList.remove('is-active');
    });

    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link) return;
      if (link.target === '_blank' || link.hasAttribute('download')) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const href = link.getAttribute('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return;
      }

      let dest;
      try {
        dest = new URL(href, window.location.origin);
      } catch {
        return;
      }
      if (dest.origin !== window.location.origin) return;
      if (dest.pathname === window.location.pathname && dest.search === window.location.search) {
        return;
      }

      e.preventDefault();
      curtain.classList.add('is-active');
      setTimeout(() => {
        window.location.href = dest.href;
      }, 280);
    });
  }

  // 7. Hover Animation (Cursor spotlight on glass surfaces)
  function attachGlassInteractions(root = document) {
    if (reducedMotion || !isFinePointer) return;
    root.querySelectorAll('.glass-card').forEach((card) => {
      if (card.dataset.hoverBound === '1') return;
      card.dataset.hoverBound = '1';
      card.addEventListener(
        'pointermove',
        (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mouse-x', `${(e.clientX - rect.left).toFixed(1)}px`);
          card.style.setProperty('--mouse-y', `${(e.clientY - rect.top).toFixed(1)}px`);
        },
        { passive: true }
      );
    });
  }

  // 8. Magnetic Button (Smooth cursor-following pull on primary/glass/nataru buttons)
  function attachMagneticButtons(root = document) {
    if (reducedMotion || !isFinePointer) return;
    root.querySelectorAll('.btn--primary, .btn--nataru, .btn--glass').forEach((btn) => {
      if (btn.dataset.magneticBound === '1') return;
      btn.dataset.magneticBound = '1';

      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
        const clampedX = Math.max(-10, Math.min(10, dx));
        const clampedY = Math.max(-7, Math.min(7, dy));
        btn.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0)`;
      });

      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // 10. Scroll-triggered Apple/Editorial Stagger helper for dynamic grids (Bento, Products, Brands)
  function animateStaggerGrid(container) {
    if (reducedMotion || !container || typeof window.gsap === 'undefined') return;
    const items = Array.from(container.children).filter((el) => !el.classList.contains('skeleton-card'));
    if (!items.length) return;

    const gsap = window.gsap;
    const rect = container.getBoundingClientRect();
    const alreadyInView = rect.top < window.innerHeight * 0.92;

    if (alreadyInView || !window.ScrollTrigger) {
      gsap.fromTo(
        items,
        { opacity: 0, y: 28, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.68,
          stagger: 0.055,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        }
      );
      return;
    }

    gsap.set(items, { opacity: 0, y: 32, scale: 0.975 });
    window.ScrollTrigger.batch(items, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.72,
          stagger: 0.065,
          ease: 'power3.out',
          overwrite: true,
          clearProps: 'transform,opacity'
        });
      }
    });
    window.ScrollTrigger.refresh();
  }

  // 3. Fade In, 4. Slide Up, 5. Reveal Animation, 6. Scroll-triggered, 9. Image Parallax, 10. Stagger
  function initGsapAnimations() {
    if (reducedMotion || typeof window.gsap === 'undefined') return;
    const gsap = window.gsap;

    if (window.ScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    // 3 & 4: Fade In + Slide Up on Hero & Page Hero
    const heroItems = document.querySelectorAll('.hero-animate, .page-hero .breadcrumb, .page-hero .eyebrow, .page-hero h1, .page-hero .section-subtitle');
    if (heroItems.length) {
      gsap.from(heroItems, {
        opacity: 0,
        y: 30,
        duration: 0.82,
        stagger: 0.085,
        delay: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });
    }

    if (!window.ScrollTrigger) return;

    // 6: Apple Editorial Scroll-triggered Fade In + Slide Up on section headers & partner headers
    document.querySelectorAll('.reveal-section .section-header, .partners-header-row').forEach((header) => {
      const children = header.querySelectorAll('.eyebrow, .section-title, .section-subtitle, .btn');
      const targets = children.length ? children : [header];
      gsap.from(targets, {
        opacity: 0,
        y: 28,
        duration: 0.72,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: header, start: 'top 88%', once: true }
      });
    });

    // 5: Editorial Reveal on Store Photo, Procurement Bento, and Partners Marquee
    document.querySelectorAll('.store-photo, .procurement-main-card, .partners-marquee').forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 34, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.82,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        }
      );
    });

    // 9: Image Parallax (smooth vertical depth scrub on store photos)
    document.querySelectorAll('.store-photo img, .parallax-img').forEach((img) => {
      gsap.fromTo(
        img,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: img.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    });

    // 10: Static Stagger Animation (Feature pillars, Procurement mini cards, Contact & Store cards)
    document.querySelectorAll('.features-grid, .procurement-side-grid, .store-grid').forEach((grid) => {
      if (!grid.children.length) return;
      gsap.from(grid.children, {
        opacity: 0,
        y: 30,
        scale: 0.98,
        duration: 0.68,
        stagger: 0.085,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: grid, start: 'top 88%', once: true }
      });
    });
  }

  function renderSkeletons(container, count = 4) {
    if (!container) return;
    container.innerHTML = Array.from({ length: count }, () => '<div class="skeleton-card"></div>').join('');
  }

  function refreshDynamicAnimations(root = document) {
    attachGlassInteractions(root);
    attachMagneticButtons(root);
  }

  window.BimatekFX = {
    attachGlassInteractions,
    attachMagneticButtons,
    animateStaggerGrid,
    renderSkeletons,
    refreshDynamicAnimations,
    initGsapAnimations
  };

  document.addEventListener('DOMContentLoaded', () => {
    initScrollProgressBar();
    initPreloader();
    initPageTransitions();
    attachGlassInteractions(document);
    attachMagneticButtons(document);
    initGsapAnimations();
  });
})();
