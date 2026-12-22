/* ==========================================================================
   BIMATEK — Procurement Inquiry Form Controller
   ========================================================================== */

(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('procurement-form');
    const alertBox = document.getElementById('procurement-alert');
    const submitBtn = document.getElementById('procurement-submit');
    if (!form) return;

    // Pre-fill product requirement if linked from a Product Detail page
    const params = new URLSearchParams(window.location.search);
    const presetProduct = params.get('produk');
    if (presetProduct) {
      const reqEl = document.getElementById('requirements');
      if (reqEl && !reqEl.value) {
        reqEl.value = `Permintaan penawaran untuk produk: ${presetProduct}\n`;
      }
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      alertBox.className = 'alert';
      alertBox.innerHTML = '';

      const payload = {
        customer_name: form.customer_name.value.trim(),
        organization_name: form.organization_name.value.trim(),
        phone: form.phone.value.trim(),
        email: form.email.value.trim(),
        category: form.category.value.trim(),
        estimated_qty: form.estimated_qty.value.trim(),
        requirements: form.requirements.value.trim(),
        notes: form.notes.value.trim()
      };

      const requiredFields = [
        { val: payload.customer_name, el: form.customer_name },
        { val: payload.organization_name, el: form.organization_name },
        { val: payload.phone, el: form.phone },
        { val: payload.category, el: form.category },
        { val: payload.requirements, el: form.requirements }
      ];
      const firstMissing = requiredFields.find((f) => !f.val);
      if (firstMissing) {
        alertBox.className = 'alert alert--error is-visible';
        alertBox.textContent =
          'Mohon lengkapi semua kolom wajib bertanda (*) sebelum mengirim permintaan.';
        if (firstMissing.el && typeof firstMissing.el.focus === 'function') {
          firstMissing.el.focus();
        }
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Mengirim…';

      try {
        const res = await fetch('/api/public/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || 'Gagal mengirim permintaan pengadaan.');
        }

        alertBox.className = 'alert alert--success is-visible';
        alertBox.innerHTML = `
          <strong>Permintaan Berhasil Dicatat!</strong> ${window.BimatekApp.escapeHtml(data.message)}
          <div style="margin-top:12px;">
            <a href="${window.BimatekApp.escapeHtml(data.whatsapp_url)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp btn--sm">Lanjutkan Ringkasan ke WhatsApp BIMATEK</a>
          </div>
        `;
        form.reset();
      } catch (err) {
        alertBox.className = 'alert alert--error is-visible';
        alertBox.textContent = err.message;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Kirim Permintaan Pengadaan';
      }
    });
  });
})();
