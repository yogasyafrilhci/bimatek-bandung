/* ==========================================================================
   BIMATEK — Shared UI, Navigation, WhatsApp & Homepage Controller
   ========================================================================== */

(function () {
  const DEFAULT_WA = '628982582532';

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildWhatsAppUrl(message, waNumber = DEFAULT_WA) {
    const cleanNum = String(waNumber || DEFAULT_WA).replace(/[^0-9]/g, '') || DEFAULT_WA;
    return `https://wa.me/${cleanNum}?text=${encodeURIComponent(message)}`;
  }

  // Custom Blender 5.3.1 3D product illustrations (Studio WebP + Interactive GLB)
  const BLENDER_3D_ASSETS = {
    laptop: {
      img: '/assets/3d/laptop.webp',
      thumb: '/assets/3d/laptop-thumb.webp',
      glb: '/assets/3d/laptop.glb',
      alt: 'Ilustrasi 3D Laptop Modern BIMATEK'
    },
    'pc-rakitan': {
      img: '/assets/3d/custom-pc.webp',
      thumb: '/assets/3d/custom-pc-thumb.webp',
      glb: '/assets/3d/custom-pc.glb',
      alt: 'Ilustrasi 3D PC Rakitan Custom RGB BIMATEK'
    },
    cctv: {
      img: '/assets/3d/cctv.webp',
      thumb: '/assets/3d/cctv-thumb.webp',
      glb: '/assets/3d/cctv.glb',
      alt: 'Ilustrasi 3D Kamera CCTV Profesional BIMATEK'
    },
    projector: {
      img: '/assets/3d/projector.webp',
      thumb: '/assets/3d/projector-thumb.webp',
      glb: '/assets/3d/projector.glb',
      alt: 'Ilustrasi 3D Proyektor Kantor Modern BIMATEK'
    },
    printer: {
      img: '/assets/3d/printer.webp',
      thumb: '/assets/3d/printer-thumb.webp',
      glb: '/assets/3d/printer.glb',
      alt: 'Ilustrasi 3D Printer Multifungsi BIMATEK'
    },
    monitor: {
      img: '/assets/3d/monitor.webp',
      thumb: '/assets/3d/monitor-thumb.webp',
      glb: '/assets/3d/monitor.glb',
      alt: 'Ilustrasi 3D Monitor Studio Modern BIMATEK'
    },
    'smartphone-tablet': {
      img: '/assets/3d/smartphone-tablet.webp',
      thumb: '/assets/3d/smartphone-tablet-thumb.webp',
      glb: '/assets/3d/smartphone-tablet.glb',
      alt: 'Ilustrasi 3D Smartphone dan Tablet Pro BIMATEK'
    },
    'interactive-display': {
      img: '/assets/3d/interactive-display.webp',
      thumb: '/assets/3d/interactive-display-thumb.webp',
      glb: '/assets/3d/interactive-display.glb',
      alt: 'Ilustrasi 3D Interactive Display Layar Sentuh BIMATEK'
    },
    accessories: {
      img: '/assets/3d/accessories.webp',
      thumb: '/assets/3d/accessories-thumb.webp',
      glb: '/assets/3d/accessories.glb',
      alt: 'Ilustrasi 3D Aksesori Headphone dan Mouse BIMATEK'
    },
    'other-it-equipment': {
      img: '/assets/3d/other-it-equipment.webp',
      thumb: '/assets/3d/other-it-equipment-thumb.webp',
      glb: '/assets/3d/other-it-equipment.glb',
      alt: 'Ilustrasi 3D Perangkat Server dan Jaringan IT BIMATEK'
    }
  };

  function getCategoryIconSvg(iconName) {
    const icons = {
      laptop: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>',
      cpu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3"/></svg>',
      camera: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>',
      projector: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="2" y="9" width="20" height="9" rx="2"/><circle cx="15" cy="13.5" r="2.5"/><path d="M6 13.5h4"/></svg>',
      monitor: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
      printer: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
      tablet: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
      display: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="2" y="4" width="20" height="14" rx="2"/><path d="M7 21h10M9 11l2 2 4-4"/></svg>',
      headphones: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
      server: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>'
    };
    return icons[iconName] || icons.laptop;
  }

  function renderProductCard(product, waNumber = DEFAULT_WA) {
    const waMsg = `Halo BIMATEK, saya ingin menanyakan informasi harga & ketersediaan stok untuk produk: ${product.name} (${product.brand_name}).`;
    const waUrl = buildWhatsAppUrl(waMsg, waNumber);
    const highlights = (product.short_highlights || []).slice(0, 3);

    const mediaHtml = product.image_path
      ? `<img src="${escapeHtml(product.image_path)}" alt="${escapeHtml(product.name)}" width="740" height="540" loading="lazy" decoding="async" />`
      : `<div class="product-card__placeholder">
           <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
           <span>Foto produk segera tersedia</span>
         </div>`;

    const rightBadge = product.is_best_seller
      ? '<span class="badge badge--bestseller">Best Seller</span>'
      : product.is_promo
      ? `<span class="badge badge--promo">${escapeHtml(product.promo_label || 'Promo')}</span>`
      : '';

    const highlightsHtml = highlights.length
      ? `<ul class="product-card__highlights">${highlights
          .map((h) => `<li>${escapeHtml(h)}</li>`)
          .join('')}</ul>`
      : '';

    return `
      <article class="glass-card product-card">
        <a href="/produk/${encodeURIComponent(product.slug)}" class="product-card__media">
          ${mediaHtml}
          <div class="product-card__badges">
            <span class="badge badge--brand">${escapeHtml(product.brand_name)}</span>
            ${rightBadge}
          </div>
        </a>
        <div class="product-card__body">
          <div class="product-card__category">${escapeHtml(product.category_name)}</div>
          <a href="/produk/${encodeURIComponent(product.slug)}" class="product-card__title">${escapeHtml(product.name)}</a>
          ${highlightsHtml}
          <div class="product-card__actions">
            <a href="/produk/${encodeURIComponent(product.slug)}" class="btn btn--glass btn--sm">Lihat Detail</a>
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp btn--sm" aria-label="Tanya ${escapeHtml(product.name)} via WhatsApp">Tanya WA</a>
          </div>
        </div>
      </article>
    `;
  }

  function initNavigation() {
    const header = document.querySelector('.site-header');
    const toggle = document.getElementById('nav-toggle');
    const drawer = document.getElementById('mobile-drawer');

    if (header) {
      const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    if (toggle && drawer) {
      toggle.addEventListener('click', () => {
        const open = drawer.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(open));
        document.body.style.overflow = open ? 'hidden' : '';
      });
      drawer.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
          drawer.classList.remove('is-open');
          toggle.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
        });
      });
    }

    // Our Partners Marquee pause/resume accessibility toggle
    document.querySelectorAll('[data-partners-toggle]').forEach((btn) => {
      const section = btn.closest('section, div')?.parentElement || document;
      const marquee = section.querySelector('[data-partners-marquee]') || document.querySelector('[data-partners-marquee]');
      if (!marquee) return;
      btn.addEventListener('click', () => {
        const paused = marquee.classList.toggle('is-paused');
        btn.setAttribute('aria-pressed', String(paused));
        btn.textContent = paused ? 'Lanjutkan Scroll' : 'Jeda Scroll';
      });
    });

    // Modern Mega Menu keyboard & click toggle support + 3D Blender thumbnails
    document.querySelectorAll('.mega-cat-grid a.mega-item').forEach((link) => {
      const match = (link.getAttribute('href') || '').match(/[?&]category=([a-z0-9-]+)/i);
      if (!match) return;
      const asset = BLENDER_3D_ASSETS[match[1].toLowerCase()];
      if (!asset || link.querySelector('.mega-item__thumb-3d')) return;
      const textWrap = document.createElement('div');
      textWrap.className = 'mega-item__copy';
      while (link.firstChild) textWrap.appendChild(link.firstChild);
      const img = document.createElement('img');
      img.src = asset.thumb;
      img.alt = asset.alt;
      img.width = 40;
      img.height = 40;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.className = 'mega-item__thumb-3d';
      link.classList.add('mega-item--has-3d');
      link.appendChild(img);
      link.appendChild(textWrap);
    });

    document.querySelectorAll('.has-mega').forEach((item) => {
      const trigger = item.querySelector('.nav-mega-trigger');
      if (!trigger) return;
      trigger.addEventListener('click', (e) => {
        if (window.innerWidth > 860) {
          e.preventDefault();
          const isOpen = item.classList.toggle('is-open');
          trigger.setAttribute('aria-expanded', String(isOpen));
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          item.classList.remove('is-open');
          trigger.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('click', (e) => {
        if (!item.contains(e.target)) {
          item.classList.remove('is-open');
          trigger.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  async function hydrateSettings() {
    try {
      const res = await fetch('/api/public/settings');
      if (!res.ok) return;
      const { settings } = await res.json();
      if (!settings) return;

      document.querySelectorAll('[data-setting="store_address"]').forEach((el) => {
        el.textContent = settings.store_address;
      });
      document.querySelectorAll('[data-setting="store_hours"]').forEach((el) => {
        el.textContent = settings.store_hours;
      });
      document.querySelectorAll('[data-setting="maps_url"]').forEach((el) => {
        el.href = settings.maps_url || 'https://www.google.com/maps/search/?api=1&query=Istana+BEC+Bandung';
      });
      const embedContainer = document.getElementById('maps-embed-slot');
      if (embedContainer && settings.maps_embed_url) {
        embedContainer.innerHTML = `<iframe src="${escapeHtml(settings.maps_embed_url)}" width="100%" height="320" style="border:0;border-radius:12px;" allowfullscreen loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Lokasi BIMATEK Istana BEC Bandung"></iframe>`;
      }
    } catch {
      // silent fallback
    }
  }

  async function initHomePage() {
    const catGrid = document.getElementById('home-categories');
    const bestGrid = document.getElementById('home-bestsellers');
    const bestHeading = document.getElementById('home-bestsellers-heading');
    const promoSection = document.getElementById('home-promo-section');
    const promoBannersWrap = document.getElementById('home-promo-banners');
    const promoProductsWrap = document.getElementById('home-promo-products');
    const brandGrid = document.getElementById('home-brands');

    if (!catGrid) return;

    if (bestGrid && window.BimatekFX) {
      window.BimatekFX.renderSkeletons(bestGrid, 4);
    }

    try {
      const res = await fetch('/api/public/home');
      if (!res.ok) return;
      const data = await res.json();
      const waNum = data.settings?.whatsapp_number || DEFAULT_WA;

      // 1. Categories — Asymmetric Modular Bento Grid (with Custom Blender 3D Product Illustrations)
      catGrid.innerHTML = data.categories
        .map((c, idx) => {
          const spanClass =
            idx === 0
              ? 'bento-tile--hero'
              : idx === 1 || idx === 2 || idx === 5
              ? 'bento-tile--wide'
              : 'bento-tile--std';
          const asset3d = BLENDER_3D_ASSETS[c.slug];
          if (asset3d) {
            return `
              <a href="/katalog?category=${encodeURIComponent(c.slug)}" class="bento-tile ${spanClass} bento-tile--has-3d">
                <div class="bento-tile__top-3d">
                  <div class="bento-tile__copy">
                    <div class="bento-tile__title">${escapeHtml(c.name)}</div>
                    <p class="bento-tile__desc">${escapeHtml(c.description || '')}</p>
                  </div>
                  <div class="bento-tile__media-3d" data-glb="${escapeHtml(asset3d.glb)}" data-asset-key="${escapeHtml(c.slug)}">
                    <img src="${escapeHtml(asset3d.img)}" alt="${escapeHtml(asset3d.alt)}" width="640" height="640" class="bento-3d-img" loading="lazy" decoding="async" />
                    <div class="bento-3d-canvas-host" aria-hidden="true"></div>
                  </div>
                </div>
                <div class="bento-tile__meta">${c.product_count > 0 ? `${c.product_count} produk tersedia` : 'Tanyakan via WhatsApp'}</div>
              </a>`;
          }
          return `
            <a href="/katalog?category=${encodeURIComponent(c.slug)}" class="bento-tile ${spanClass}">
              <div>
                <div class="bento-tile__icon">${getCategoryIconSvg(c.icon)}</div>
                <div class="bento-tile__title" style="margin-top:16px;">${escapeHtml(c.name)}</div>
                <p class="bento-tile__desc">${escapeHtml(c.description || '')}</p>
              </div>
              <div class="bento-tile__meta">${c.product_count > 0 ? `${c.product_count} produk tersedia` : 'Tanyakan via WhatsApp'}</div>
            </a>`;
        })
        .join('');

      window.dispatchEvent(new CustomEvent('bimatek:bento-ready'));

      // 2. Best Sellers — or curated 8 newest published products if no Best Seller marked yet
      if (bestGrid) {
        let showcase = data.bestSellers || [];
        if (!showcase.length && data.totalPublished > 0) {
          const latestRes = await fetch('/api/public/products?limit=8&sort=newest');
          if (latestRes.ok) {
            const latestData = await latestRes.json();
            showcase = latestData.products || [];
            if (bestHeading) bestHeading.textContent = 'Katalog Produk Pilihan';
          }
        }

        if (showcase.length > 0) {
          bestGrid.innerHTML = showcase.map((p) => renderProductCard(p, waNum)).join('');
        } else {
          bestGrid.innerHTML = `
            <div class="empty-state" style="grid-column:1/-1;">
              <h3>Produk Unggulan Sedang Disiapkan</h3>
              <p>Katalog produk autentik BIMATEK dikelola langsung melalui Admin Dashboard. Hubungi kami via WhatsApp untuk rekomendasi perangkat terbaik hari ini.</p>
              <a href="${buildWhatsAppUrl('Halo BIMATEK, saya ingin konsultasi produk yang tersedia saat ini.', waNum)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">Tanya Rekomendasi via WhatsApp</a>
            </div>`;
        }
      }

      // 3. Promo Banners & Promo Products (with NATARU Motion Graphic upgrade)
      if (promoSection && promoBannersWrap && promoProductsWrap) {
        const hasBanners = data.banners && data.banners.length > 0;
        const hasPromoProducts = data.promoProducts && data.promoProducts.length > 0;
        if (!hasBanners && !hasPromoProducts) {
          promoSection.style.display = 'none';
        } else {
          promoSection.style.display = '';
          promoBannersWrap.innerHTML = hasBanners
            ? data.banners
                .map((b) => {
                  const isNataru = /nataru|natal|christmas|tahun baru/i.test(
                    `${b.title} ${b.badge_text} ${b.subtitle}`
                  );
                  if (isNataru && window.BimatekNataru) {
                    const waUrl =
                      b.cta_link && b.cta_link.startsWith('http')
                        ? b.cta_link
                        : buildWhatsAppUrl(
                            'Halo BIMATEK, saya ingin mengetahui informasi Promo Spesial NATARU (Natal & Tahun Baru) yang sedang berlangsung.',
                            waNum
                          );
                    return `<div style="grid-column:1/-1;">${window.BimatekNataru.renderNataruBanner(b, waUrl)}</div>`;
                  }
                  return `
                    <div class="promo-card">
                      <div>
                        <span class="badge badge--promo" style="margin-bottom:14px;">${escapeHtml(b.badge_text || 'Promo BIMATEK')}</span>
                        <h3 class="promo-card__title">${escapeHtml(b.title)}</h3>
                        <p class="promo-card__subtitle" style="margin-top:8px;">${escapeHtml(b.subtitle)}</p>
                      </div>
                      <div>
                        <a href="${escapeHtml(b.cta_link || '/kontak')}" class="btn btn--primary btn--sm">${escapeHtml(b.cta_text || 'Hubungi BIMATEK')}</a>
                      </div>
                    </div>`;
                })
                .join('')
            : '';

          if (window.BimatekNataru) {
            window.BimatekNataru.mountNataruBanners(promoBannersWrap);
          }

          promoProductsWrap.innerHTML = hasPromoProducts
            ? data.promoProducts.map((p) => renderProductCard(p, waNum)).join('')
            : '';
        }
      }

      // 4. Brands (Unified 6x4 Hairline Logo Wall)
      if (brandGrid) {
        brandGrid.innerHTML = data.brands
          .map(
            (b) => `
            <a href="/brands/${encodeURIComponent(b.slug)}" class="brand-tile">
              ${
                b.logo_path
                  ? `<img src="${escapeHtml(b.logo_path)}" alt="${escapeHtml(b.name)}" loading="lazy" />`
                  : `<span class="brand-tile__name">${escapeHtml(b.name)}</span>`
              }
              <span class="brand-tile__count">${b.product_count > 0 ? `${b.product_count} produk` : 'Lihat Brand'}</span>
            </a>`
          )
          .join('');
      }

      if (window.BimatekFX) {
        window.BimatekFX.refreshDynamicAnimations(document);
        window.BimatekFX.animateStaggerGrid(catGrid);
        if (bestGrid) window.BimatekFX.animateStaggerGrid(bestGrid);
        if (brandGrid) window.BimatekFX.animateStaggerGrid(brandGrid);
      }
    } catch (err) {
      console.error('Gagal memuat data beranda:', err);
    }
  }

  window.BimatekApp = {
    escapeHtml,
    buildWhatsAppUrl,
    renderProductCard,
    getCategoryIconSvg
  };

  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    hydrateSettings();
    initHomePage();
  });
})();
