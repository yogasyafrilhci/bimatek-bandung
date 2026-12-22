/* ==========================================================================
   BIMATEK — Admin Dashboard Controller
   ========================================================================== */

(function () {
  const esc = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  let cachedProducts = [];
  let cachedBrands = [];
  let cachedCategories = [];

  const tabTitles = {
    products: 'Manajemen Produk',
    brands: 'Manajemen Brand',
    categories: 'Manajemen Kategori',
    banners: 'Banner Promo Beranda',
    inquiries: 'Inquiry Pengadaan Masuk',
    settings: 'Pengaturan Toko & Akun'
  };

  async function api(url, opts = {}) {
    const res = await fetch(url, opts);
    if (res.status === 401) {
      window.location.href = '/admin/login';
      throw new Error('Sesi berakhir.');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Terjadi kesalahan.');
    return data;
  }

  function openModal(id) {
    document.getElementById(id)?.classList.add('is-open');
  }
  function closeModal(id) {
    document.getElementById(id)?.classList.remove('is-open');
  }

  function showAlert(elId, type, msg) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.className = `alert alert--${type} is-visible`;
    el.innerHTML = msg;
  }

  async function loadStats() {
    const s = await api('/api/admin/stats');
    document.getElementById('stat-total').textContent = s.totalProducts;
    document.getElementById('stat-published').textContent = s.publishedProducts;
    document.getElementById('stat-bestseller').textContent = s.bestSellers;
    document.getElementById('stat-inquiries').textContent = s.newInquiries;

    const badge = document.getElementById('nav-inquiry-badge');
    if (badge) {
      badge.textContent = s.newInquiries;
      badge.style.display = s.newInquiries > 0 ? 'inline-block' : 'none';
    }
  }

  async function loadBrandsAndCategories() {
    const [bData, cData] = await Promise.all([
      api('/api/admin/brands'),
      api('/api/admin/categories')
    ]);
    cachedBrands = bData.brands;
    cachedCategories = cData.categories;

    // Populate Product Modal selects
    const bSel = document.getElementById('prod-brand');
    const cSel = document.getElementById('prod-category');
    bSel.innerHTML = cachedBrands.map((b) => `<option value="${b.id}">${esc(b.name)}</option>`).join('');
    cSel.innerHTML = cachedCategories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');

    // Render Brands table
    document.getElementById('admin-brands-tbody').innerHTML = cachedBrands
      .map(
        (b) => `
      <tr>
        <td>${b.logo_path ? `<img src="${esc(b.logo_path)}" class="thumb-sm" style="object-fit:contain;padding:4px;" />` : '<span class="pill pill--gray">Teks</span>'}</td>
        <td><strong>${esc(b.name)}</strong></td>
        <td style="color:var(--text-muted);">/brands/${esc(b.slug)}</td>
        <td>${b.product_count}</td>
        <td>
          <button type="button" class="btn btn--glass btn--sm" data-edit-brand="${b.id}">Edit</button>
          <button type="button" class="btn btn--glass btn--sm" style="color:#fca5a5;" data-del-brand="${b.id}">Hapus</button>
        </td>
      </tr>`
      )
      .join('');

    // Render Categories table
    document.getElementById('admin-cats-tbody').innerHTML = cachedCategories
      .map(
        (c) => `
      <tr>
        <td><strong>${esc(c.name)}</strong></td>
        <td style="color:var(--text-muted);">${esc(c.slug)}</td>
        <td>${c.product_count}</td>
        <td>
          <button type="button" class="btn btn--glass btn--sm" data-edit-cat="${c.id}">Edit</button>
          <button type="button" class="btn btn--glass btn--sm" style="color:#fca5a5;" data-del-cat="${c.id}">Hapus</button>
        </td>
      </tr>`
      )
      .join('');
  }

  async function loadProducts() {
    const q = document.getElementById('admin-prod-search').value.trim();
    const st = document.getElementById('admin-prod-status').value;
    const qs = new URLSearchParams();
    if (q) qs.set('search', q);
    if (st && st !== 'all') qs.set('status', st);

    const { products } = await api(`/api/admin/products?${qs.toString()}`);
    cachedProducts = products;

    const tbody = document.getElementById('admin-products-tbody');
    if (!products.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:36px;color:var(--text-muted);">Belum ada produk. Klik <strong>+ Tambah Produk</strong> atau <strong>Import Excel / CSV</strong> untuk mulai mengisi katalog.</td></tr>`;
      return;
    }

    tbody.innerHTML = products
      .map(
        (p) => `
      <tr>
        <td>${
          p.image_path
            ? `<img src="${esc(p.image_path)}" class="thumb-sm" alt="${esc(p.name)}" />`
            : `<span class="pill pill--yellow">Belum ada foto</span>`
        }</td>
        <td>
          <strong>${esc(p.name)}</strong>
          ${p.is_promo ? `<div><span class="pill pill--purple" style="margin-top:4px;">${esc(p.promo_label || 'Promo')}</span></div>` : ''}
        </td>
        <td>${esc(p.brand_name)}</td>
        <td>${esc(p.category_name)}</td>
        <td>
          <button type="button" class="pill ${p.is_best_seller ? 'pill--purple' : 'pill--gray'}" data-toggle-prod="${p.id}" data-field="is_best_seller" data-next="${p.is_best_seller ? 0 : 1}">
            ${p.is_best_seller ? 'Best Seller' : 'Biasa'}
          </button>
        </td>
        <td>
          <button type="button" class="pill ${p.is_published ? 'pill--green' : 'pill--yellow'}" data-toggle-prod="${p.id}" data-field="is_published" data-next="${p.is_published ? 0 : 1}">
            ${p.is_published ? 'Tayang' : 'Draft'}
          </button>
        </td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn--glass btn--sm" data-edit-prod="${p.id}">Edit</button>
            <button type="button" class="btn btn--glass btn--sm" style="color:#fca5a5;" data-del-prod="${p.id}">Hapus</button>
          </div>
        </td>
      </tr>`
      )
      .join('');
  }

  async function loadBanners() {
    const { banners } = await api('/api/admin/banners');
    const tbody = document.getElementById('admin-banners-tbody');
    if (!banners.length) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:24px;">Belum ada banner promo aktif.</td></tr>`;
      return;
    }
    tbody.innerHTML = banners
      .map(
        (b) => `
      <tr>
        <td><span class="pill pill--purple">${esc(b.badge_text)}</span></td>
        <td><strong>${esc(b.title)}</strong><div style="font-size:0.8rem;color:var(--text-muted);">${esc(b.subtitle)}</div></td>
        <td>${esc(b.cta_link)}</td>
        <td><button type="button" class="btn btn--glass btn--sm" style="color:#fca5a5;" data-del-banner="${b.id}">Hapus</button></td>
      </tr>`
      )
      .join('');
  }

  async function loadInquiries() {
    const { inquiries } = await api('/api/admin/inquiries');
    const tbody = document.getElementById('admin-inquiries-tbody');
    if (!inquiries.length) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:32px;">Belum ada permintaan pengadaan masuk.</td></tr>`;
      return;
    }

    tbody.innerHTML = inquiries
      .map((inq) => {
        const cleanPhone = String(inq.phone || '').replace(/[^0-9]/g, '').replace(/^0/, '62');
        const waReply = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
          `Halo ${inq.customer_name} (${inq.organization_name}), kami dari tim pengadaan BIMATEK menindaklanjuti permintaan Anda terkait ${inq.category}.`
        )}`;
        return `
        <tr>
          <td style="white-space:nowrap;font-size:0.8rem;color:var(--text-muted);">${esc(inq.created_at)}</td>
          <td>
            <strong>${esc(inq.customer_name)}</strong>
            <div style="font-size:0.82rem;color:var(--accent-purple-light);">${esc(inq.organization_name)}</div>
            <div style="font-size:0.8rem;color:var(--text-muted);">${esc(inq.phone)}${inq.email ? ` • ${esc(inq.email)}` : ''}</div>
          </td>
          <td>
            <span class="pill pill--gray" style="margin-bottom:6px;">${esc(inq.category)}</span>
            <div style="font-size:0.84rem;color:var(--text-silver);white-space:pre-line;">${esc(inq.requirements)}</div>
            ${inq.estimated_qty ? `<div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;">Estimasi: ${esc(inq.estimated_qty)}</div>` : ''}
            ${inq.notes ? `<div style="font-size:0.78rem;color:var(--text-muted);">Catatan: ${esc(inq.notes)}</div>` : ''}
          </td>
          <td>
            <select class="select" style="padding:7px 10px;font-size:0.82rem;" data-inq-status="${inq.id}">
              <option value="baru" ${inq.status === 'baru' ? 'selected' : ''}>Baru</option>
              <option value="dihubungi" ${inq.status === 'dihubungi' ? 'selected' : ''}>Dihubungi</option>
              <option value="diproses" ${inq.status === 'diproses' ? 'selected' : ''}>Diproses</option>
              <option value="selesai" ${inq.status === 'selesai' ? 'selected' : ''}>Selesai</option>
            </select>
          </td>
          <td>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <a href="${waReply}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp btn--sm">WA Klien</a>
              <button type="button" class="btn btn--glass btn--sm" style="color:#fca5a5;" data-del-inq="${inq.id}">Hapus</button>
            </div>
          </td>
        </tr>`;
      })
      .join('');
  }

  async function loadSettings() {
    const { settings } = await api('/api/admin/settings');
    const form = document.getElementById('settings-form');
    if (!form) return;
    form.store_address.value = settings.store_address || '';
    form.store_hours.value = settings.store_hours || '';
    form.maps_url.value = settings.maps_url || '';
    form.maps_embed_url.value = settings.maps_embed_url || '';
  }

  // Dynamic Spec Rows Helper
  function addSpecRow(key = '', value = '') {
    const wrap = document.getElementById('spec-rows-wrap');
    const row = document.createElement('div');
    row.className = 'spec-row';
    row.innerHTML = `
      <input type="text" class="input spec-key" placeholder="Label (misal: Prosesor)" value="${esc(key)}" />
      <input type="text" class="input spec-val" placeholder="Nilai (misal: Intel Core i5-1335U)" value="${esc(value)}" />
      <button type="button" class="btn btn--glass btn--sm" style="color:#fca5a5;">&times;</button>
    `;
    row.querySelector('button').addEventListener('click', () => row.remove());
    wrap.appendChild(row);
  }

  function resetProductModal(product = null) {
    document.getElementById('product-form-alert').className = 'alert';
    document.getElementById('prod-id').value = product ? product.id : '';
    document.getElementById('product-modal-title').textContent = product
      ? 'Edit Produk'
      : 'Tambah Produk Baru';
    document.getElementById('prod-name').value = product ? product.name : '';
    if (product) {
      document.getElementById('prod-brand').value = String(product.brand_id);
      document.getElementById('prod-category').value = String(product.category_id);
    }
    document.getElementById('prod-desc').value = product ? product.description || '' : '';
    document.getElementById('prod-published').checked = product ? product.is_published : true;
    document.getElementById('prod-bestseller').checked = product ? product.is_best_seller : false;
    document.getElementById('prod-promo').checked = product ? product.is_promo : false;
    document.getElementById('prod-promo-label').value = product ? product.promo_label || '' : '';
    document.getElementById('promo-label-wrap').style.display =
      product && product.is_promo ? 'block' : 'none';

    const hl = product ? product.short_highlights || [] : [];
    document.getElementById('prod-hl-1').value = hl[0] || '';
    document.getElementById('prod-hl-2').value = hl[1] || '';
    document.getElementById('prod-hl-3').value = hl[2] || '';

    document.getElementById('prod-image').value = '';
    document.getElementById('prod-remove-image').checked = false;
    const preview = document.getElementById('prod-preview');
    const dzText = document.getElementById('prod-dropzone-text');
    if (product && product.image_path) {
      preview.src = product.image_path;
      preview.style.display = 'block';
      dzText.textContent = 'Klik atau seret gambar baru untuk mengganti foto saat ini';
    } else {
      preview.style.display = 'none';
      dzText.textContent = 'Klik di sini atau seret foto produk ke area ini';
    }

    const wrap = document.getElementById('spec-rows-wrap');
    wrap.innerHTML = '';
    const specs = product && product.specifications && product.specifications.length
      ? product.specifications
      : [
          { key: 'Prosesor / Tipe', value: '' },
          { key: 'Garansi', value: 'Resmi' }
        ];
    specs.forEach((s) => addSpecRow(s.key, s.value));
    openModal('product-modal');
  }

  function bindAllEvents() {
    // Tabs
    document.querySelectorAll('.admin-nav button[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        document.querySelectorAll('.admin-nav button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.admin-panel').forEach((p) => p.classList.remove('is-active'));
        document.getElementById(`tab-${tab}`)?.classList.add('is-active');
        document.getElementById('admin-page-title').textContent = tabTitles[tab] || 'Admin Dashboard';
      });
    });

    // Modal close buttons
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', async () => {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/admin/login';
    });

    // Product search & filter
    let timer;
    document.getElementById('admin-prod-search').addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(loadProducts, 250);
    });
    document.getElementById('admin-prod-status').addEventListener('change', loadProducts);

    // Open modals
    document.getElementById('btn-open-product-modal').addEventListener('click', () => resetProductModal(null));
    document.getElementById('btn-publish-all')?.addEventListener('click', async () => {
      if (!confirm('Tayangkan semua produk yang masih berstatus Draft ke website publik?')) return;
      const res = await api('/api/admin/products/publish-all', { method: 'PATCH' });
      alert(`Berhasil menayangkan ${res.updated} produk.`);
      await Promise.all([loadProducts(), loadStats()]);
    });
    document.getElementById('btn-open-import').addEventListener('click', () => {
      document.getElementById('import-alert').className = 'alert';
      document.getElementById('import-form').reset();
      openModal('import-modal');
    });

    // Promo checkbox toggle
    document.getElementById('prod-promo').addEventListener('change', (e) => {
      document.getElementById('promo-label-wrap').style.display = e.target.checked ? 'block' : 'none';
    });

    // Spec row add
    document.getElementById('btn-add-spec-row').addEventListener('click', () => addSpecRow());

    // Image Dropzone
    const dz = document.getElementById('prod-dropzone');
    const fileInput = document.getElementById('prod-image');
    const preview = document.getElementById('prod-preview');
    dz.addEventListener('click', () => fileInput.click());
    dz.addEventListener('dragover', (e) => {
      e.preventDefault();
      dz.classList.add('is-dragover');
    });
    dz.addEventListener('dragleave', () => dz.classList.remove('is-dragover'));
    dz.addEventListener('drop', (e) => {
      e.preventDefault();
      dz.classList.remove('is-dragover');
      if (e.dataTransfer.files[0]) {
        fileInput.files = e.dataTransfer.files;
        fileInput.dispatchEvent(new Event('change'));
      }
    });
    fileInput.addEventListener('change', () => {
      const f = fileInput.files[0];
      if (!f) return;
      preview.src = URL.createObjectURL(f);
      preview.style.display = 'block';
      document.getElementById('prod-dropzone-text').textContent = f.name;
    });

    // Product Form Submit
    document.getElementById('product-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const saveBtn = document.getElementById('prod-save-btn');
      saveBtn.disabled = true;
      saveBtn.textContent = 'Menyimpan…';

      try {
        const id = document.getElementById('prod-id').value;
        const fd = new FormData();
        fd.append('name', document.getElementById('prod-name').value.trim());
        fd.append('brand_id', document.getElementById('prod-brand').value);
        fd.append('category_id', document.getElementById('prod-category').value);
        fd.append('description', document.getElementById('prod-desc').value.trim());
        fd.append('is_published', String(document.getElementById('prod-published').checked));
        fd.append('is_best_seller', String(document.getElementById('prod-bestseller').checked));
        fd.append('is_promo', String(document.getElementById('prod-promo').checked));
        fd.append('promo_label', document.getElementById('prod-promo-label').value.trim());
        fd.append('remove_image', String(document.getElementById('prod-remove-image').checked));

        const highlights = [
          document.getElementById('prod-hl-1').value.trim(),
          document.getElementById('prod-hl-2').value.trim(),
          document.getElementById('prod-hl-3').value.trim()
        ].filter(Boolean);
        fd.append('short_highlights', JSON.stringify(highlights));

        const specs = [];
        document.querySelectorAll('#spec-rows-wrap .spec-row').forEach((row) => {
          const key = row.querySelector('.spec-key').value.trim();
          const value = row.querySelector('.spec-val').value.trim();
          if (key && value) specs.push({ key, value });
        });
        fd.append('specifications', JSON.stringify(specs));

        if (fileInput.files[0]) {
          fd.append('image', fileInput.files[0]);
        }

        await api(id ? `/api/admin/products/${id}` : '/api/admin/products', {
          method: id ? 'PUT' : 'POST',
          body: fd
        });

        closeModal('product-modal');
        await Promise.all([loadProducts(), loadStats(), loadBrandsAndCategories()]);
      } catch (err) {
        showAlert('product-form-alert', 'error', esc(err.message));
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Simpan Produk';
      }
    });

    // Product Table Delegated Clicks
    document.getElementById('admin-products-tbody').addEventListener('click', async (e) => {
      const editBtn = e.target.closest('[data-edit-prod]');
      const delBtn = e.target.closest('[data-del-prod]');
      const toggleBtn = e.target.closest('[data-toggle-prod]');

      if (editBtn) {
        const p = cachedProducts.find((item) => item.id === Number(editBtn.dataset.editProd));
        if (p) resetProductModal(p);
      } else if (delBtn) {
        if (!confirm('Hapus produk ini secara permanen?')) return;
        await api(`/api/admin/products/${delBtn.dataset.delProd}`, { method: 'DELETE' });
        await Promise.all([loadProducts(), loadStats(), loadBrandsAndCategories()]);
      } else if (toggleBtn) {
        await api(`/api/admin/products/${toggleBtn.dataset.toggleProd}/toggle`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            field: toggleBtn.dataset.field,
            value: toggleBtn.dataset.next === '1'
          })
        });
        await Promise.all([loadProducts(), loadStats()]);
      }
    });

    // Excel Import Submit
    document.getElementById('import-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('import-btn');
      const file = document.getElementById('import-file').files[0];
      if (!file) return;

      btn.disabled = true;
      btn.textContent = 'Memproses…';
      try {
        const fd = new FormData();
        fd.append('file', file);
        const res = await api('/api/admin/products/import', { method: 'POST', body: fd });
        showAlert(
          'import-alert',
          'success',
          `Berhasil mengimpor <strong>${res.imported}</strong> produk${res.skippedCount ? ` (${res.skippedCount} baris dilewati)` : ''}.`
        );
        await Promise.all([loadProducts(), loadStats(), loadBrandsAndCategories()]);
      } catch (err) {
        showAlert('import-alert', 'error', esc(err.message));
      } finally {
        btn.disabled = false;
        btn.textContent = 'Mulai Import';
      }
    });

    // Brand CRUD
    document.getElementById('btn-add-brand').addEventListener('click', () => {
      document.getElementById('brand-id').value = '';
      document.getElementById('brand-modal-title').textContent = 'Tambah Brand Baru';
      document.getElementById('brand-form').reset();
      document.getElementById('brand-alert').className = 'alert';
      openModal('brand-modal');
    });

    document.getElementById('brand-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const id = document.getElementById('brand-id').value;
        const fd = new FormData();
        fd.append('name', document.getElementById('brand-name').value.trim());
        fd.append('description', document.getElementById('brand-desc').value.trim());
        const logoFile = document.getElementById('brand-logo').files[0];
        if (logoFile) fd.append('logo', logoFile);

        await api(id ? `/api/admin/brands/${id}` : '/api/admin/brands', {
          method: id ? 'PUT' : 'POST',
          body: fd
        });
        closeModal('brand-modal');
        await loadBrandsAndCategories();
      } catch (err) {
        showAlert('brand-alert', 'error', esc(err.message));
      }
    });

    document.getElementById('admin-brands-tbody').addEventListener('click', async (e) => {
      const editBtn = e.target.closest('[data-edit-brand]');
      const delBtn = e.target.closest('[data-del-brand]');
      if (editBtn) {
        const b = cachedBrands.find((item) => item.id === Number(editBtn.dataset.editBrand));
        if (!b) return;
        document.getElementById('brand-id').value = b.id;
        document.getElementById('brand-modal-title').textContent = 'Edit Brand';
        document.getElementById('brand-name').value = b.name;
        document.getElementById('brand-desc').value = b.description || '';
        document.getElementById('brand-logo').value = '';
        document.getElementById('brand-alert').className = 'alert';
        openModal('brand-modal');
      } else if (delBtn) {
        if (!confirm('Hapus brand ini?')) return;
        try {
          await api(`/api/admin/brands/${delBtn.dataset.delBrand}`, { method: 'DELETE' });
          await loadBrandsAndCategories();
        } catch (err) {
          alert(err.message);
        }
      }
    });

    // Category CRUD
    document.getElementById('btn-add-cat').addEventListener('click', async () => {
      const name = prompt('Nama kategori baru:');
      if (!name || !name.trim()) return;
      await api('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() })
      });
      await loadBrandsAndCategories();
    });

    document.getElementById('admin-cats-tbody').addEventListener('click', async (e) => {
      const editBtn = e.target.closest('[data-edit-cat]');
      const delBtn = e.target.closest('[data-del-cat]');
      if (editBtn) {
        const c = cachedCategories.find((item) => item.id === Number(editBtn.dataset.editCat));
        const nextName = prompt('Ubah nama kategori:', c?.name || '');
        if (!nextName || !nextName.trim()) return;
        await api(`/api/admin/categories/${c.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: nextName.trim() })
        });
        await loadBrandsAndCategories();
      } else if (delBtn) {
        if (!confirm('Hapus kategori ini?')) return;
        try {
          await api(`/api/admin/categories/${delBtn.dataset.delCat}`, { method: 'DELETE' });
          await loadBrandsAndCategories();
        } catch (err) {
          alert(err.message);
        }
      }
    });

    // Promo Banners
    document.getElementById('banner-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      await api('/api/admin/banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: f.title.value.trim(),
          subtitle: f.subtitle.value.trim(),
          badge_text: f.badge_text.value.trim(),
          cta_text: f.cta_text.value.trim(),
          cta_link: f.cta_link.value.trim()
        })
      });
      f.reset();
      await loadBanners();
    });

    document.getElementById('admin-banners-tbody').addEventListener('click', async (e) => {
      const delBtn = e.target.closest('[data-del-banner]');
      if (!delBtn) return;
      await api(`/api/admin/banners/${delBtn.dataset.delBanner}`, { method: 'DELETE' });
      await loadBanners();
    });

    // Inquiries
    document.getElementById('admin-inquiries-tbody').addEventListener('change', async (e) => {
      const sel = e.target.closest('[data-inq-status]');
      if (!sel) return;
      await api(`/api/admin/inquiries/${sel.dataset.inqStatus}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: sel.value })
      });
      await loadStats();
    });

    document.getElementById('admin-inquiries-tbody').addEventListener('click', async (e) => {
      const delBtn = e.target.closest('[data-del-inq]');
      if (!delBtn) return;
      if (!confirm('Hapus data inquiry ini?')) return;
      await api(`/api/admin/inquiries/${delBtn.dataset.delInq}`, { method: 'DELETE' });
      await Promise.all([loadInquiries(), loadStats()]);
    });

    // Settings & Password
    document.getElementById('settings-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      await api('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          store_address: f.store_address.value.trim(),
          store_hours: f.store_hours.value.trim(),
          maps_url: f.maps_url.value.trim(),
          maps_embed_url: f.maps_embed_url.value.trim()
        })
      });
      showAlert('settings-alert', 'success', 'Pengaturan toko berhasil disimpan.');
    });

    document.getElementById('password-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      try {
        const res = await api('/api/auth/password', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            currentPassword: f.currentPassword.value,
            newPassword: f.newPassword.value
          })
        });
        showAlert('password-alert', 'success', esc(res.message));
        f.reset();
      } catch (err) {
        showAlert('password-alert', 'error', esc(err.message));
      }
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    try {
      const me = await api('/api/auth/me');
      document.getElementById('admin-welcome').textContent = `Login sebagai ${me.admin.email} • PT Bintang Utama Teknologi`;
      bindAllEvents();
      await Promise.all([
        loadStats(),
        loadBrandsAndCategories(),
        loadProducts(),
        loadBanners(),
        loadInquiries(),
        loadSettings()
      ]);
    } catch {
      // redirected to login
    }
  });
})();
