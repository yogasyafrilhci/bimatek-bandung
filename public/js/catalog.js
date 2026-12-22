/* ==========================================================================
   BIMATEK — Catalog & Brand Page Controller (with Quick Category Pills)
   ========================================================================== */

(function () {
  const isBrandPage = window.location.pathname.startsWith('/brands/');
  const fixedBrandSlug = isBrandPage
    ? decodeURIComponent(window.location.pathname.replace(/^\/brands\//, '').replace(/\/$/, ''))
    : '';

  const state = {
    search: '',
    category: '',
    brand: fixedBrandSlug,
    best_seller: false,
    sort: 'newest',
    page: 1
  };

  let searchTimer = null;

  function syncQuickPills() {
    document.querySelectorAll('#quick-category-pills .quick-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cat === state.category);
    });
  }

  async function initFilters() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('search')) state.search = params.get('search');
    if (params.get('category')) state.category = params.get('category');
    if (!isBrandPage && params.get('brand')) state.brand = params.get('brand');
    if (params.get('best_seller') === '1') state.best_seller = true;
    if (params.get('sort')) state.sort = params.get('sort');
    const urlPage = parseInt(params.get('page') || '1', 10);
    if (Number.isFinite(urlPage) && urlPage > 1) state.page = urlPage;

    const [catRes, brandRes] = await Promise.all([
      fetch('/api/public/categories'),
      fetch('/api/public/brands')
    ]);
    const catData = await catRes.json();
    const brandData = await brandRes.json();

    const catSelect = document.getElementById('filter-category');
    if (catSelect) {
      catData.categories.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c.slug;
        opt.textContent = `${c.name}${c.product_count ? ` (${c.product_count})` : ''}`;
        catSelect.appendChild(opt);
      });
      catSelect.value = state.category;
    }

    // Quick Category Pills for 1-click filtering
    const pillsWrap = document.getElementById('quick-category-pills');
    if (pillsWrap) {
      const esc = window.BimatekApp.escapeHtml;
      pillsWrap.innerHTML =
        `<button type="button" class="quick-pill ${state.category === '' ? 'active' : ''}" data-cat="">Semua Kategori</button>` +
        catData.categories
          .map(
            (c) =>
              `<button type="button" class="quick-pill ${state.category === c.slug ? 'active' : ''}" data-cat="${esc(c.slug)}">${esc(c.name)}${c.product_count ? ` (${c.product_count})` : ''}</button>`
          )
          .join('');

      pillsWrap.addEventListener('click', (e) => {
        const btn = e.target.closest('.quick-pill');
        if (!btn) return;
        state.category = btn.dataset.cat;
        state.page = 1;
        if (catSelect) catSelect.value = state.category;
        syncQuickPills();
        loadProducts();
      });
    }

    const brandSelect = document.getElementById('filter-brand');
    if (brandSelect) {
      brandData.brands.forEach((b) => {
        const opt = document.createElement('option');
        opt.value = b.slug;
        opt.textContent = `${b.name}${b.product_count ? ` (${b.product_count})` : ''}`;
        brandSelect.appendChild(opt);
      });
      brandSelect.value = state.brand;
    }

    if (isBrandPage) {
      const bRes = await fetch(`/api/public/brands/${encodeURIComponent(fixedBrandSlug)}`);
      const titleEl = document.getElementById('brand-title');
      const descEl = document.getElementById('brand-desc');
      const crumbEl = document.getElementById('brand-crumb');
      const logoWrap = document.getElementById('brand-logo-wrap');
      if (bRes.ok) {
        const { brand } = await bRes.json();
        document.title = `Produk ${brand.name} — BIMATEK Bandung`;
        if (titleEl) titleEl.textContent = `Katalog Produk ${brand.name}`;
        if (crumbEl) crumbEl.textContent = brand.name;
        if (descEl) descEl.textContent = brand.description || `Pilihan produk resmi ${brand.name} di BIMATEK.`;
        if (logoWrap && brand.logo_path) {
          logoWrap.style.display = 'block';
          logoWrap.innerHTML = `<img src="${window.BimatekApp.escapeHtml(brand.logo_path)}" alt="${window.BimatekApp.escapeHtml(brand.name)}" style="height:40px;object-fit:contain;" />`;
        }
      } else {
        if (titleEl) titleEl.textContent = 'Brand Tidak Ditemukan';
      }
    }

    const searchInput = document.getElementById('filter-search');
    const sortSelect = document.getElementById('filter-sort');
    const bestCheck = document.getElementById('filter-bestseller');

    if (searchInput) searchInput.value = state.search;
    if (sortSelect) sortSelect.value = state.sort;
    if (bestCheck) bestCheck.checked = state.best_seller;
  }

  async function loadProducts() {
    const grid = document.getElementById('catalog-grid');
    const countEl = document.getElementById('catalog-count');
    const pagEl = document.getElementById('catalog-pagination');
    if (!grid) return;

    if (window.BimatekFX) {
      window.BimatekFX.renderSkeletons(grid, 8);
    }

    const qs = new URLSearchParams();
    if (state.search) qs.set('search', state.search);
    if (state.category) qs.set('category', state.category);
    if (state.brand) qs.set('brand', state.brand);
    if (state.best_seller) qs.set('best_seller', '1');
    qs.set('sort', state.sort);
    qs.set('page', String(state.page));
    qs.set('limit', '12');

    // Sync filter & pagination state to browser URL for shareable/refreshable state
    const urlQs = new URLSearchParams();
    if (state.search) urlQs.set('search', state.search);
    if (state.category) urlQs.set('category', state.category);
    if (!isBrandPage && state.brand) urlQs.set('brand', state.brand);
    if (state.best_seller) urlQs.set('best_seller', '1');
    if (state.sort && state.sort !== 'newest') urlQs.set('sort', state.sort);
    if (state.page > 1) urlQs.set('page', String(state.page));
    const nextUrl = urlQs.toString()
      ? `${window.location.pathname}?${urlQs.toString()}`
      : window.location.pathname;
    if (window.location.pathname + window.location.search !== nextUrl) {
      window.history.replaceState(null, '', nextUrl);
    }

    const res = await fetch(`/api/public/products?${qs.toString()}`);
    const data = await res.json();

    if (countEl) {
      countEl.textContent = `Menampilkan ${data.products.length} dari ${data.pagination.total} produk`;
    }

    if (!data.products.length) {
      const waMsg = `Halo BIMATEK, saya sedang mencari produk${state.brand ? ` brand ${state.brand}` : ''}${state.category ? ` kategori ${state.category}` : ''}${state.search ? ` (${state.search})` : ''}. Apakah tersedia?`;
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <h3>Belum Ada Produk yang Ditampilkan</h3>
          <p>Produk untuk filter ini belum dipublikasikan atau sedang dalam proses pembaruan katalog. Anda dapat langsung menanyakan ketersediaan tipe yang dicari ke tim BIMATEK via WhatsApp.</p>
          <a href="${window.BimatekApp.buildWhatsAppUrl(waMsg)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">Tanya Produk via WhatsApp</a>
        </div>`;
      if (pagEl) pagEl.innerHTML = '';
      return;
    }

    grid.innerHTML = data.products.map((p) => window.BimatekApp.renderProductCard(p)).join('');

    if (pagEl) {
      const { page, totalPages } = data.pagination;
      if (totalPages <= 1) {
        pagEl.innerHTML = '';
      } else {
        let html = `<button type="button" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Sebelumnya</button>`;
        for (let i = 1; i <= totalPages; i++) {
          if (i === 1 || i === totalPages || Math.abs(i - page) <= 2) {
            html += `<button type="button" data-page="${i}" class="${i === page ? 'active' : ''}">${i}</button>`;
          }
        }
        html += `<button type="button" data-page="${page + 1}" ${page >= totalPages ? 'disabled' : ''}>Berikutnya</button>`;
        pagEl.innerHTML = html;
        pagEl.querySelectorAll('button[data-page]').forEach((btn) => {
          btn.addEventListener('click', () => {
            state.page = parseInt(btn.dataset.page, 10);
            loadProducts();
            const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
          });
        });
      }
    }

    if (window.BimatekFX) {
      window.BimatekFX.refreshDynamicAnimations(grid);
      window.BimatekFX.animateStaggerGrid(grid);
    }
  }

  function bindEvents() {
    const searchInput = document.getElementById('filter-search');
    const catSelect = document.getElementById('filter-category');
    const brandSelect = document.getElementById('filter-brand');
    const sortSelect = document.getElementById('filter-sort');
    const bestCheck = document.getElementById('filter-bestseller');
    const resetBtn = document.getElementById('filter-reset');

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
          state.search = searchInput.value.trim();
          state.page = 1;
          loadProducts();
        }, 250);
      });
    }
    if (catSelect) {
      catSelect.addEventListener('change', () => {
        state.category = catSelect.value;
        state.page = 1;
        syncQuickPills();
        loadProducts();
      });
    }
    if (brandSelect) {
      brandSelect.addEventListener('change', () => {
        state.brand = brandSelect.value;
        state.page = 1;
        loadProducts();
      });
    }
    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        state.sort = sortSelect.value;
        state.page = 1;
        loadProducts();
      });
    }
    if (bestCheck) {
      bestCheck.addEventListener('change', () => {
        state.best_seller = bestCheck.checked;
        state.page = 1;
        loadProducts();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.search = '';
        state.category = '';
        if (!isBrandPage) state.brand = '';
        state.best_seller = false;
        state.sort = 'newest';
        state.page = 1;
        if (searchInput) searchInput.value = '';
        if (catSelect) catSelect.value = '';
        if (brandSelect) brandSelect.value = '';
        if (sortSelect) sortSelect.value = 'newest';
        if (bestCheck) bestCheck.checked = false;
        syncQuickPills();
        loadProducts();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    await initFilters();
    bindEvents();
    await loadProducts();
  });
})();
