/* ==========================================================================
   BIMATEK — Product Detail Page Controller
   ========================================================================== */

(function () {
  async function loadDetail() {
    const root = document.getElementById('product-detail-root');
    const crumb = document.getElementById('detail-breadcrumb');
    const relatedSec = document.getElementById('related-section');
    const relatedGrid = document.getElementById('related-grid');
    if (!root) return;

    const slug = decodeURIComponent(
      window.location.pathname.replace(/^\/produk\//, '').replace(/\/$/, '')
    );

    try {
      const res = await fetch(`/api/public/products/${encodeURIComponent(slug)}`);
      if (!res.ok) {
        root.innerHTML = `
          <div class="empty-state">
            <h3>Produk Tidak Ditemukan</h3>
            <p>Produk yang Anda cari mungkin belum dipublikasikan atau sudah dipindahkan. Silakan kembali ke katalog atau hubungi BIMATEK via WhatsApp.</p>
            <a href="/katalog" class="btn btn--primary">Kembali ke Katalog</a>
          </div>`;
        return;
      }

      const { product, related } = await res.json();
      const esc = window.BimatekApp.escapeHtml;
      document.title = `${product.name} (${product.brand_name}) — BIMATEK Bandung`;

      if (crumb) {
        crumb.innerHTML = `
          <a href="/">Beranda</a>
          <span>/</span>
          <a href="/katalog">Katalog</a>
          <span>/</span>
          <a href="/brands/${encodeURIComponent(product.brand_slug)}">${esc(product.brand_name)}</a>
          <span>/</span>
          <span>${esc(product.name)}</span>
        `;
      }

      const waMsg = `Halo BIMATEK, saya tertarik dengan produk *${product.name}* (${product.brand_name} - ${product.category_name}). Mohon informasi harga terbaru dan ketersediaan stoknya.`;
      const waUrl = window.BimatekApp.buildWhatsAppUrl(waMsg);

      const mediaHtml = product.image_path
        ? `<img src="${esc(product.image_path)}" alt="${esc(product.name)}" />`
        : `<div class="product-card__placeholder">
             <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
             <span>Foto produk autentik segera tersedia</span>
           </div>`;

      const highlightsHtml =
        product.short_highlights && product.short_highlights.length
          ? `<ul class="product-card__highlights" style="margin:18px 0 24px;font-size:0.95rem;color:var(--ink-secondary);">
              ${product.short_highlights.map((h) => `<li style="white-space:normal;">${esc(h)}</li>`).join('')}
            </ul>`
          : '';

      const specsHtml =
        product.specifications && product.specifications.length
          ? `<div style="margin-top:32px;">
              <h2 style="font-size:1.2rem;margin-bottom:8px;">Spesifikasi Teknis</h2>
              <table class="spec-table">
                <tbody>
                  ${product.specifications
                    .map(
                      (s) => `<tr><th>${esc(s.key)}</th><td>${esc(s.value)}</td></tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>`
          : `<div style="margin-top:28px;padding:18px;border-radius:12px;border:1px solid var(--border-light);color:var(--ink-muted);font-size:0.9rem;">
              Detail spesifikasi lengkap dapat ditanyakan langsung kepada tim konsultan BIMATEK melalui WhatsApp.
            </div>`;

      const descHtml = product.description
        ? `<div style="margin-top:28px;">
            <h2 style="font-size:1.2rem;margin-bottom:10px;">Deskripsi Produk</h2>
            <p style="color:var(--ink-secondary);white-space:pre-line;">${esc(product.description)}</p>
          </div>`
        : '';

      root.innerHTML = `
        <div class="detail-grid">
          <div class="detail-media">${mediaHtml}</div>
          <div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
              <a href="/brands/${encodeURIComponent(product.brand_slug)}" class="badge badge--brand">${esc(product.brand_name)}</a>
              <a href="/katalog?category=${encodeURIComponent(product.category_slug)}" class="badge badge--brand">${esc(product.category_name)}</a>
              ${product.is_best_seller ? '<span class="badge badge--bestseller">Best Seller</span>' : ''}
              ${product.is_promo ? `<span class="badge badge--promo">${esc(product.promo_label || 'Promo')}</span>` : ''}
            </div>

            <h1 class="section-title" style="font-size:clamp(1.65rem,3vw,2.45rem);">${esc(product.name)}</h1>
            ${highlightsHtml}

            <div class="glass-card" style="padding:22px;margin:24px 0;">
              <div style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:14px;">
                Harga terkini & ketersediaan stok dapat langsung ditanyakan kepada tim sales BIMATEK (retail maupun pengadaan instansi).
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:12px;">
                <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--lg" style="flex:1;">Tanya Harga & Stok via WhatsApp</a>
                <a href="/pengadaan?produk=${encodeURIComponent(product.name)}" class="btn btn--glass btn--lg">Minta Penawaran Pengadaan</a>
              </div>
            </div>

            ${descHtml}
            ${specsHtml}
          </div>
        </div>
      `;

      if (window.BimatekFX) {
        window.BimatekFX.refreshDynamicAnimations(root);
      }

      if (related && related.length && relatedSec && relatedGrid) {
        relatedSec.style.display = 'block';
        relatedGrid.innerHTML = related.map((p) => window.BimatekApp.renderProductCard(p)).join('');
        if (window.BimatekFX) {
          window.BimatekFX.refreshDynamicAnimations(relatedGrid);
          window.BimatekFX.animateStaggerGrid(relatedGrid);
        }
      }
    } catch (err) {
      console.error(err);
      root.innerHTML = '<div class="empty-state"><h3>Terjadi kesalahan saat memuat produk.</h3></div>';
    }
  }

  document.addEventListener('DOMContentLoaded', loadDetail);
})();
