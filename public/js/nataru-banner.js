/* ==========================================================================
   BIMATEK — NATARU (Natal & Tahun Baru) Motion Graphic Banner Engine
   Snowfall • Golden Bokeh • Aurora Light Ribbons • Minimalist Geometric Tree
   ========================================================================== */

(function () {
  const reducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initCountdown(root) {
    const daysEl = root.querySelector('[data-cd="days"]');
    const hoursEl = root.querySelector('[data-cd="hours"]');
    const minsEl = root.querySelector('[data-cd="mins"]');
    const secsEl = root.querySelector('[data-cd="secs"]');
    if (!daysEl) return;

    const targetYear = new Date().getFullYear() + 1;
    const targetTime = new Date(`${targetYear}-01-01T00:00:00+07:00`).getTime();

    const tick = () => {
      const diff = Math.max(0, targetTime - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      daysEl.textContent = String(d).padStart(2, '0');
      hoursEl.textContent = String(h).padStart(2, '0');
      minsEl.textContent = String(m).padStart(2, '0');
      secsEl.textContent = String(s).padStart(2, '0');
    };
    tick();
    setInterval(tick, 1000);
  }

  function initCanvasMotion(bannerEl) {
    const canvas = bannerEl.querySelector('.nataru-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = bannerEl.clientWidth;
      h = bannerEl.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Snowflakes + Golden Sparkles + Warm Festive Bokeh
    const flakeCount = window.innerWidth < 640 ? 45 : 85;
    const flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * (w || 1200),
      y: Math.random() * (h || 420),
      r: 1 + Math.random() * 2.8,
      vy: 0.35 + Math.random() * 0.9,
      vx: (Math.random() - 0.5) * 0.45,
      sway: Math.random() * Math.PI * 2,
      kind: Math.random() < 0.28 ? 'gold' : Math.random() < 0.42 ? 'ruby' : 'snow',
      alpha: 0.3 + Math.random() * 0.65
    }));

    const bokeh = Array.from({ length: 12 }, (_, i) => ({
      x: Math.random() * (w || 1200),
      y: Math.random() * (h || 420),
      r: 22 + Math.random() * 52,
      phase: i * 0.9,
      color: i % 3 === 0 ? 'rgba(245, 158, 11, 0.11)' : i % 3 === 1 ? 'rgba(225, 29, 72, 0.10)' : 'rgba(139, 92, 246, 0.13)'
    }));

    let mouseX = 0;
    let mouseY = 0;
    bannerEl.addEventListener(
      'pointermove',
      (e) => {
        const rect = bannerEl.getBoundingClientRect();
        mouseX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
        mouseY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      },
      { passive: true }
    );

    let visible = true;
    let paused = reducedMotion;
    const toggleBtn = bannerEl.querySelector('.nataru-motion-toggle');
    if (toggleBtn) {
      if (paused) {
        toggleBtn.setAttribute('aria-pressed', 'true');
        toggleBtn.textContent = 'Putar Efek';
      }
      toggleBtn.addEventListener('click', () => {
        paused = !paused;
        toggleBtn.setAttribute('aria-pressed', String(paused));
        toggleBtn.textContent = paused ? 'Putar Efek' : 'Jeda Efek';
      });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.02 }
      ).observe(bannerEl);
    }

    function drawGeometricTree(t) {
      if (w < 720) return;
      const cx = w * 0.83 + mouseX * 12;
      const baseY = h * 0.86;
      const treeH = Math.min(h * 0.72, 290);
      const topY = baseY - treeH;

      ctx.save();
      // Soft festive glow behind tree
      const glow = ctx.createRadialGradient(cx, topY + treeH * 0.45, 8, cx, topY + treeH * 0.45, treeH * 0.72);
      glow.addColorStop(0, 'rgba(245, 158, 11, 0.20)');
      glow.addColorStop(0.5, 'rgba(124, 58, 237, 0.12)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, topY + treeH * 0.45, treeH * 0.72, 0, Math.PI * 2);
      ctx.fill();

      // 3 layered geometric smoked-gold/emerald tiers
      const tiers = [
        { y1: topY, y2: topY + treeH * 0.42, halfW: treeH * 0.24 },
        { y1: topY + treeH * 0.24, y2: topY + treeH * 0.7, halfW: treeH * 0.34 },
        { y1: topY + treeH * 0.5, y2: baseY, halfW: treeH * 0.44 }
      ];

      tiers.forEach((tier, idx) => {
        ctx.beginPath();
        ctx.moveTo(cx, tier.y1);
        ctx.lineTo(cx + tier.halfW, tier.y2);
        ctx.lineTo(cx - tier.halfW, tier.y2);
        ctx.closePath();

        const grad = ctx.createLinearGradient(cx, tier.y1, cx, tier.y2);
        grad.addColorStop(0, 'rgba(16, 185, 129, 0.16)');
        grad.addColorStop(1, 'rgba(15, 23, 42, 0.48)');
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.strokeStyle = idx === 0 ? 'rgba(251, 191, 36, 0.55)' : 'rgba(167, 139, 250, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });

      // Spiraling golden light garland
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const p = i / 48;
        const y = topY + 12 + p * (treeH - 18);
        const spread = p * treeH * 0.39;
        const x = cx + Math.sin(p * Math.PI * 5 + t * 1.4) * spread;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.48)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Twinkling ornament dots
      for (let i = 0; i < 14; i++) {
        const p = (i + 1) / 15;
        const y = topY + 18 + p * (treeH - 26);
        const spread = p * treeH * 0.35;
        const x = cx + Math.sin(i * 2.1 + t * 0.5) * spread;
        const pulse = 0.55 + 0.45 * Math.sin(t * 3 + i * 1.3);
        ctx.beginPath();
        ctx.arc(x, y, 2.5 + pulse * 1.6, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0
          ? `rgba(251, 191, 36, ${pulse})`
          : i % 3 === 1
          ? `rgba(244, 63, 94, ${pulse})`
          : `rgba(196, 181, 253, ${pulse})`;
        ctx.fill();
      }

      // Top 4-point glowing star
      const starPulse = 1 + 0.16 * Math.sin(t * 2.8);
      const sr = 11 * starPulse;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? sr : sr * 0.34;
        const sx = cx + Math.cos(angle) * rad;
        const sy = topY - 4 + Math.sin(angle) * rad;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fillStyle = '#fde68a';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.restore();
    }

    function drawAurora(t) {
      ctx.save();
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        const baseY = h * (0.28 + i * 0.32);
        for (let x = 0; x <= w; x += 24) {
          const y =
            baseY +
            Math.sin(x * 0.0045 + t * (0.7 + i * 0.25) + i * 2) * 26 +
            Math.cos(x * 0.009 - t * 0.5) * 12;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = i === 0 ? 'rgba(251, 191, 36, 0.16)' : 'rgba(225, 29, 72, 0.16)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }

    let startTime = performance.now();
    function frame(now) {
      if (!reducedMotion) requestAnimationFrame(frame);
      if (!visible) return;
      const t = (now - startTime) * 0.001;

      ctx.clearRect(0, 0, w, h);

      // Soft drifting festive bokeh
      for (const b of bokeh) {
        const bx = b.x + Math.sin(t * 0.4 + b.phase) * 18 + mouseX * 10;
        const by = b.y + Math.cos(t * 0.35 + b.phase) * 14 + mouseY * 8;
        ctx.beginPath();
        ctx.arc(bx, by, b.r, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.fill();
      }

      if (paused) return;
      drawAurora(t);
      drawGeometricTree(t);

      // Snowflakes & golden sparkles
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(t * 1.2 + f.sway) * 0.35 + mouseX * 0.25;
        if (f.y > h + 8) {
          f.y = -8;
          f.x = Math.random() * w;
        }
        if (f.x < -8) f.x = w + 8;
        if (f.x > w + 8) f.x = -8;

        const twinkle = f.kind === 'gold' ? 0.55 + 0.45 * Math.sin(t * 4 + f.sway) : 1;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        if (f.kind === 'gold') {
          ctx.fillStyle = `rgba(253, 224, 71, ${(f.alpha * twinkle).toFixed(2)})`;
        } else if (f.kind === 'ruby') {
          ctx.fillStyle = `rgba(251, 113, 133, ${(f.alpha * 0.7).toFixed(2)})`;
        } else {
          ctx.fillStyle = `rgba(248, 250, 252, ${(f.alpha * 0.85).toFixed(2)})`;
        }
        ctx.fill();
      }
    }

    frame(startTime);
  }

  function renderNataruBanner(banner, waUrl) {
    const esc = window.BimatekApp.escapeHtml;
    return `
      <div class="nataru-banner" data-nataru-banner="1">
        <canvas class="nataru-canvas" aria-hidden="true"></canvas>
        <button type="button" class="nataru-motion-toggle" aria-label="Jeda atau putar animasi latar NATARU" aria-pressed="false">Jeda Efek</button>
        <div class="nataru-banner__content">
          <div>
            <div class="nataru-badge">
              <span class="nataru-badge__star">&#10022;</span>
              ${esc(banner.badge_text || 'Promo Spesial NATARU 2026 / 2027')}
            </div>
            <h2 class="nataru-title">${esc(banner.title)}</h2>
            <p class="nataru-subtitle">${esc(banner.subtitle)}</p>

            <div class="nataru-countdown" aria-label="Hitung mundur Tahun Baru">
              <div class="nataru-cd-box"><strong data-cd="days">00</strong><span>Hari</span></div>
              <div class="nataru-cd-box"><strong data-cd="hours">00</strong><span>Jam</span></div>
              <div class="nataru-cd-box"><strong data-cd="mins">00</strong><span>Menit</span></div>
              <div class="nataru-cd-box"><strong data-cd="secs">00</strong><span>Detik</span></div>
            </div>

            <div class="nataru-actions">
              <a href="${esc(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--nataru btn--lg">
                ${esc(banner.cta_text || 'Tanya Promo NATARU via WhatsApp')}
              </a>
              <a href="/katalog" class="btn btn--glass btn--lg">Jelajahi Katalog Laptop</a>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function mountNataruBanners(root = document) {
    root.querySelectorAll('[data-nataru-banner="1"]').forEach((el) => {
      if (el.dataset.mounted === '1') return;
      el.dataset.mounted = '1';
      initCountdown(el);
      initCanvasMotion(el);
    });
  }

  window.BimatekNataru = {
    renderNataruBanner,
    mountNataruBanners
  };
})();
