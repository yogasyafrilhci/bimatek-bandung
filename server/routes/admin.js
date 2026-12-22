const express = require('express');
const XLSX = require('xlsx');
const { db, slugify, getSettingsMap } = require('../db');
const { requireAdmin } = require('../middleware/auth');
const {
  imageUpload,
  excelUpload,
  saveOptimizedImage,
  removeUploadedFile
} = require('../middleware/upload');

const router = express.Router();
router.use(requireAdmin);

function uniqueSlug(table, baseSlug, ignoreId = null) {
  let candidate = baseSlug || `${table}-${Date.now()}`;
  let counter = 1;
  while (true) {
    const row = ignoreId
      ? db.prepare(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`).get(candidate, ignoreId)
      : db.prepare(`SELECT id FROM ${table} WHERE slug = ?`).get(candidate);
    if (!row) return candidate;
    counter += 1;
    candidate = `${baseSlug}-${counter}`;
  }
}

function parseJsonArray(val) {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string' && val.trim()) {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

// =========================================================================
// Dashboard Stats
// =========================================================================
router.get('/stats', (req, res) => {
  const totalProducts = db.prepare('SELECT COUNT(*) AS c FROM products').get().c;
  const publishedProducts = db.prepare('SELECT COUNT(*) AS c FROM products WHERE is_published = 1').get().c;
  const bestSellers = db.prepare('SELECT COUNT(*) AS c FROM products WHERE is_best_seller = 1').get().c;
  const totalBrands = db.prepare('SELECT COUNT(*) AS c FROM brands').get().c;
  const totalCategories = db.prepare('SELECT COUNT(*) AS c FROM categories').get().c;
  const newInquiries = db.prepare("SELECT COUNT(*) AS c FROM procurement_inquiries WHERE status = 'baru'").get().c;
  const totalInquiries = db.prepare('SELECT COUNT(*) AS c FROM procurement_inquiries').get().c;

  res.json({
    totalProducts,
    publishedProducts,
    draftProducts: totalProducts - publishedProducts,
    bestSellers,
    totalBrands,
    totalCategories,
    newInquiries,
    totalInquiries
  });
});

// =========================================================================
// Products CRUD & Excel Import
// =========================================================================
router.get('/products', (req, res) => {
  const search = String(req.query.search || '').trim().toLowerCase();
  const status = String(req.query.status || 'all');
  const where = [];
  const params = [];

  if (search) {
    where.push('(lower(p.name) LIKE ? OR lower(b.name) LIKE ? OR lower(c.name) LIKE ?)');
    const pattern = `%${search}%`;
    params.push(pattern, pattern, pattern);
  }
  if (status === 'published') where.push('p.is_published = 1');
  else if (status === 'draft') where.push('p.is_published = 0');
  else if (status === 'bestseller') where.push('p.is_best_seller = 1');

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const rows = db
    .prepare(
      `SELECT p.*, b.name AS brand_name, c.name AS category_name
       FROM products p
       JOIN brands b ON b.id = p.brand_id
       JOIN categories c ON c.id = p.category_id
       ${whereSql}
       ORDER BY p.updated_at DESC, p.id DESC`
    )
    .all(...params);

  res.json({
    products: rows.map((r) => ({
      ...r,
      short_highlights: parseJsonArray(r.short_highlights),
      specifications: parseJsonArray(r.specifications),
      is_best_seller: Boolean(r.is_best_seller),
      is_promo: Boolean(r.is_promo),
      is_published: Boolean(r.is_published)
    }))
  });
});

router.post('/products', imageUpload.single('image'), async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const brand_id = parseInt(req.body.brand_id, 10);
    const category_id = parseInt(req.body.category_id, 10);
    const description = String(req.body.description || '').trim();
    const promo_label = String(req.body.promo_label || '').trim();
    const is_best_seller = req.body.is_best_seller === 'true' || req.body.is_best_seller === '1' ? 1 : 0;
    const is_promo = req.body.is_promo === 'true' || req.body.is_promo === '1' ? 1 : 0;
    const is_published = req.body.is_published === 'true' || req.body.is_published === '1' ? 1 : 0;

    if (!name || !brand_id || !category_id) {
      return res.status(400).json({ error: 'Nama produk, brand, dan kategori wajib diisi.' });
    }

    const short_highlights = parseJsonArray(req.body.short_highlights).filter(Boolean).slice(0, 4);
    const specifications = parseJsonArray(req.body.specifications).filter(
      (s) => s && String(s.key || '').trim() && String(s.value || '').trim()
    );

    let image_path = '';
    if (req.file) {
      image_path = await saveOptimizedImage(req.file.buffer, 'prod', 1200);
    }

    const slug = uniqueSlug('products', slugify(name));
    const result = db
      .prepare(
        `INSERT INTO products
         (name, slug, brand_id, category_id, image_path, short_highlights, specifications, description, is_best_seller, is_promo, promo_label, is_published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        name,
        slug,
        brand_id,
        category_id,
        image_path,
        JSON.stringify(short_highlights),
        JSON.stringify(specifications),
        description,
        is_best_seller,
        is_promo,
        promo_label,
        is_published
      );

    res.status(201).json({ ok: true, id: Number(result.lastInsertRowid), slug });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Gagal menambah produk.' });
  }
});

router.put('/products/:id', imageUpload.single('image'), async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Produk tidak ditemukan.' });

    const name = String(req.body.name || existing.name).trim();
    const brand_id = parseInt(req.body.brand_id, 10) || existing.brand_id;
    const category_id = parseInt(req.body.category_id, 10) || existing.category_id;
    const description = String(req.body.description ?? existing.description).trim();
    const promo_label = String(req.body.promo_label ?? existing.promo_label).trim();
    const is_best_seller = req.body.is_best_seller === 'true' || req.body.is_best_seller === '1' ? 1 : 0;
    const is_promo = req.body.is_promo === 'true' || req.body.is_promo === '1' ? 1 : 0;
    const is_published = req.body.is_published === 'true' || req.body.is_published === '1' ? 1 : 0;

    const short_highlights = parseJsonArray(req.body.short_highlights).filter(Boolean).slice(0, 4);
    const specifications = parseJsonArray(req.body.specifications).filter(
      (s) => s && String(s.key || '').trim() && String(s.value || '').trim()
    );

    let image_path = existing.image_path;
    if (req.body.remove_image === 'true' && existing.image_path) {
      removeUploadedFile(existing.image_path);
      image_path = '';
    }
    if (req.file) {
      const nextPath = await saveOptimizedImage(req.file.buffer, 'prod', 1200);
      if (existing.image_path) removeUploadedFile(existing.image_path);
      image_path = nextPath;
    }

    const slug = name !== existing.name ? uniqueSlug('products', slugify(name), id) : existing.slug;
    db.prepare(
      `UPDATE products
       SET name = ?, slug = ?, brand_id = ?, category_id = ?, image_path = ?,
           short_highlights = ?, specifications = ?, description = ?,
           is_best_seller = ?, is_promo = ?, promo_label = ?, is_published = ?,
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      name,
      slug,
      brand_id,
      category_id,
      image_path,
      JSON.stringify(short_highlights),
      JSON.stringify(specifications),
      description,
      is_best_seller,
      is_promo,
      promo_label,
      is_published,
      id
    );

    res.json({ ok: true, id, slug });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Gagal memperbarui produk.' });
  }
});

router.patch('/products/publish-all', (req, res) => {
  const result = db
    .prepare("UPDATE products SET is_published = 1, updated_at = datetime('now') WHERE is_published = 0")
    .run();
  res.json({ ok: true, updated: result.changes });
});

router.patch('/products/:id/toggle', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const field = String(req.body.field || '');
  const allowed = new Set(['is_published', 'is_best_seller', 'is_promo']);
  if (!allowed.has(field)) {
    return res.status(400).json({ error: 'Field toggle tidak valid.' });
  }
  const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Produk tidak ditemukan.' });

  const value = req.body.value ? 1 : 0;
  db.prepare(`UPDATE products SET ${field} = ?, updated_at = datetime('now') WHERE id = ?`).run(
    value,
    id
  );
  res.json({ ok: true });
});

router.delete('/products/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const existing = db.prepare('SELECT image_path FROM products WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Produk tidak ditemukan.' });

  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  if (existing.image_path) removeUploadedFile(existing.image_path);
  res.json({ ok: true });
});

// Download Excel Template
router.get('/products/import-template', (req, res) => {
  const sampleRows = [
    {
      'Nama Produk': 'Contoh: ASUS Vivobook 14 A1404',
      Brand: 'ASUS',
      Kategori: 'Laptop',
      'Highlight 1': 'Intel Core i5 Gen 13',
      'Highlight 2': 'RAM 8GB / SSD 512GB',
      'Highlight 3': 'Layar 14" FHD Anti-Glare',
      Spesifikasi: 'Prosesor: Intel Core i5-1335U | RAM: 8GB DDR4 | Storage: 512GB NVMe SSD | Garansi: Resmi 2 Tahun',
      Deskripsi: 'Ganti baris contoh ini dengan data produk asli BIMATEK, lalu unggah foto produk di Admin Dashboard.',
      'Best Seller': 'Tidak',
      Published: 'Tidak'
    }
  ];
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(sampleRows);
  XLSX.utils.book_append_sheet(wb, ws, 'Katalog_BIMATEK');
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

  res.setHeader('Content-Disposition', 'attachment; filename="template-katalog-bimatek.xlsx"');
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.send(buf);
});

// Import Excel / CSV
router.post('/products/import', excelUpload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'File Excel atau CSV belum dipilih.' });
    }

    const wb = XLSX.read(req.file.buffer, { type: 'buffer' });
    const firstSheet = wb.SheetNames[0];
    if (!firstSheet) {
      return res.status(400).json({ error: 'File Excel tidak memiliki sheet yang valid.' });
    }

    const rows = XLSX.utils.sheet_to_json(wb.Sheets[firstSheet], { defval: '' });
    if (!rows.length) {
      return res.status(400).json({ error: 'File Excel kosong.' });
    }

    const brands = db.prepare('SELECT id, name, slug FROM brands').all();
    const categories = db.prepare('SELECT id, name, slug FROM categories').all();

    const findBrand = (val) => {
      const cleanName = String(val || '').trim();
      if (!cleanName) return null;
      const target = cleanName.toLowerCase();
      let found = brands.find((b) => b.name.toLowerCase() === target || b.slug === slugify(target));
      if (!found) {
        const newSlug = uniqueSlug('brands', slugify(cleanName));
        const resInsert = db
          .prepare('INSERT INTO brands (name, slug, description) VALUES (?, ?, ?)')
          .run(
            cleanName,
            newSlug,
            `Katalog produk resmi ${cleanName} yang tersedia melalui BIMATEK (PT Bintang Utama Teknologi).`
          );
        found = { id: Number(resInsert.lastInsertRowid), name: cleanName, slug: newSlug };
        brands.push(found);
      }
      return found;
    };
    const findCategory = (val) => {
      const target = String(val || '').trim().toLowerCase();
      return categories.find((c) => c.name.toLowerCase() === target || c.slug === slugify(target));
    };

    const parseYes = (v) => ['ya', 'yes', 'true', '1', 'aktif'].includes(String(v || '').trim().toLowerCase());

    const insertStmt = db.prepare(
      `INSERT INTO products
       (name, slug, brand_id, category_id, image_path, short_highlights, specifications, description, is_best_seller, is_promo, promo_label, is_published)
       VALUES (?, ?, ?, ?, '', ?, ?, ?, ?, 0, '', ?)`
    );

    let imported = 0;
    const skipped = [];

    rows.forEach((raw, index) => {
      const getCol = (...keys) => {
        for (const k of keys) {
          for (const rk of Object.keys(raw)) {
            if (rk.trim().toLowerCase() === k.toLowerCase()) {
              return String(raw[rk] ?? '').trim();
            }
          }
        }
        return '';
      };

      const name = getCol('Nama Produk', 'Name', 'Product', 'Produk');
      const brandVal = getCol('Brand', 'Merk', 'Merek');
      const catVal = getCol('Kategori', 'Category');

      if (!name || name.toLowerCase().startsWith('contoh:')) {
        skipped.push({ row: index + 2, reason: 'Baris kosong atau baris contoh.' });
        return;
      }

      const brand = findBrand(brandVal);
      const category = findCategory(catVal);
      if (!brand || !category) {
        skipped.push({
          row: index + 2,
          reason: `Brand (${brandVal || '-'}) atau Kategori (${catVal || '-'}) tidak ditemukan.`
        });
        return;
      }

      const highlights = [
        getCol('Highlight 1', 'Ringkasan 1'),
        getCol('Highlight 2', 'Ringkasan 2'),
        getCol('Highlight 3', 'Ringkasan 3')
      ].filter(Boolean);

      const specRaw = getCol('Spesifikasi', 'Specifications', 'Specs');
      const specs = specRaw
        .split('|')
        .map((part) => {
          const idx = part.indexOf(':');
          if (idx === -1) return null;
          const key = part.slice(0, idx).trim();
          const value = part.slice(idx + 1).trim();
          return key && value ? { key, value } : null;
        })
        .filter(Boolean);

      const description = getCol('Deskripsi', 'Description');
      const isBestSeller = parseYes(getCol('Best Seller', 'Unggulan')) ? 1 : 0;
      const isPublished = parseYes(getCol('Published', 'Tayang')) ? 1 : 0;

      const slug = uniqueSlug('products', slugify(name));
      insertStmt.run(
        name,
        slug,
        brand.id,
        category.id,
        JSON.stringify(highlights),
        JSON.stringify(specs),
        description,
        isBestSeller,
        isPublished
      );
      imported += 1;
    });

    res.json({
      ok: true,
      imported,
      skippedCount: skipped.length,
      skipped: skipped.slice(0, 20)
    });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Gagal memproses file Excel.' });
  }
});

// =========================================================================
// Brands CRUD
// =========================================================================
router.get('/brands', (req, res) => {
  const brands = db
    .prepare(
      `SELECT b.*, (SELECT COUNT(*) FROM products p WHERE p.brand_id = b.id) AS product_count
       FROM brands b ORDER BY b.sort_order ASC, b.name ASC`
    )
    .all();
  res.json({ brands });
});

router.post('/brands', imageUpload.single('logo'), async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const description = String(req.body.description || '').trim();
    if (!name) return res.status(400).json({ error: 'Nama brand wajib diisi.' });

    let logo_path = '';
    if (req.file) {
      logo_path = await saveOptimizedImage(req.file.buffer, 'brand', 400);
    }

    const slug = uniqueSlug('brands', slugify(name));
    const result = db
      .prepare('INSERT INTO brands (name, slug, logo_path, description) VALUES (?, ?, ?, ?)')
      .run(name, slug, logo_path, description);

    res.status(201).json({ ok: true, id: Number(result.lastInsertRowid), slug });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Gagal menambah brand.' });
  }
});

router.put('/brands/:id', imageUpload.single('logo'), async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const existing = db.prepare('SELECT * FROM brands WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Brand tidak ditemukan.' });

    const name = String(req.body.name || existing.name).trim();
    const description = String(req.body.description ?? existing.description).trim();

    let logo_path = existing.logo_path;
    if (req.file) {
      const nextLogo = await saveOptimizedImage(req.file.buffer, 'brand', 400);
      if (existing.logo_path) removeUploadedFile(existing.logo_path);
      logo_path = nextLogo;
    }

    const slug = name !== existing.name ? uniqueSlug('brands', slugify(name), id) : existing.slug;
    db.prepare('UPDATE brands SET name = ?, slug = ?, logo_path = ?, description = ? WHERE id = ?').run(
      name,
      slug,
      logo_path,
      description,
      id
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Gagal memperbarui brand.' });
  }
});

router.delete('/brands/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const used = db.prepare('SELECT COUNT(*) AS c FROM products WHERE brand_id = ?').get(id).c;
  if (used > 0) {
    return res.status(400).json({
      error: `Brand masih digunakan oleh ${used} produk. Pindahkan atau hapus produk terkait terlebih dahulu.`
    });
  }
  const existing = db.prepare('SELECT logo_path FROM brands WHERE id = ?').get(id);
  db.prepare('DELETE FROM brands WHERE id = ?').run(id);
  if (existing && existing.logo_path) removeUploadedFile(existing.logo_path);
  res.json({ ok: true });
});

// =========================================================================
// Categories CRUD
// =========================================================================
router.get('/categories', (req, res) => {
  const categories = db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS product_count
       FROM categories c ORDER BY c.sort_order ASC, c.name ASC`
    )
    .all();
  res.json({ categories });
});

router.post('/categories', (req, res) => {
  const name = String(req.body.name || '').trim();
  const description = String(req.body.description || '').trim();
  if (!name) return res.status(400).json({ error: 'Nama kategori wajib diisi.' });

  const slug = uniqueSlug('categories', slugify(name));
  const result = db
    .prepare('INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)')
    .run(name, slug, description);
  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid), slug });
});

router.put('/categories/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Kategori tidak ditemukan.' });

  const name = String(req.body.name || existing.name).trim();
  const description = String(req.body.description ?? existing.description).trim();
  const slug = name !== existing.name ? uniqueSlug('categories', slugify(name), id) : existing.slug;
  db.prepare('UPDATE categories SET name = ?, slug = ?, description = ? WHERE id = ?').run(
    name,
    slug,
    description,
    id
  );
  res.json({ ok: true });
});

router.delete('/categories/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const used = db.prepare('SELECT COUNT(*) AS c FROM products WHERE category_id = ?').get(id).c;
  if (used > 0) {
    return res.status(400).json({
      error: `Kategori masih digunakan oleh ${used} produk. Pindahkan atau hapus produk terkait terlebih dahulu.`
    });
  }
  db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  res.json({ ok: true });
});

// =========================================================================
// Promo Banners CRUD
// =========================================================================
router.get('/banners', (req, res) => {
  const banners = db.prepare('SELECT * FROM promo_banners ORDER BY sort_order ASC, id DESC').all();
  res.json({ banners });
});

router.post('/banners', (req, res) => {
  const title = String(req.body.title || '').trim();
  const subtitle = String(req.body.subtitle || '').trim();
  const badge_text = String(req.body.badge_text || 'Promo BIMATEK').trim();
  const cta_text = String(req.body.cta_text || 'Tanya via WhatsApp').trim();
  const cta_link = String(req.body.cta_link || '/kontak').trim();
  const is_active = req.body.is_active === false ? 0 : 1;

  if (!title) return res.status(400).json({ error: 'Judul banner promo wajib diisi.' });
  const result = db
    .prepare(
      'INSERT INTO promo_banners (title, subtitle, badge_text, cta_text, cta_link, is_active) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(title, subtitle, badge_text, cta_text, cta_link, is_active);

  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
});

router.delete('/banners/:id', (req, res) => {
  db.prepare('DELETE FROM promo_banners WHERE id = ?').run(parseInt(req.params.id, 10));
  res.json({ ok: true });
});

// =========================================================================
// Procurement Inquiries
// =========================================================================
router.get('/inquiries', (req, res) => {
  const inquiries = db
    .prepare('SELECT * FROM procurement_inquiries ORDER BY created_at DESC, id DESC')
    .all();
  res.json({ inquiries });
});

router.patch('/inquiries/:id/status', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const status = String(req.body.status || '').trim();
  if (!['baru', 'dihubungi', 'diproses', 'selesai'].includes(status)) {
    return res.status(400).json({ error: 'Status inquiry tidak valid.' });
  }
  db.prepare(
    "UPDATE procurement_inquiries SET status = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(status, id);
  res.json({ ok: true });
});

router.delete('/inquiries/:id', (req, res) => {
  db.prepare('DELETE FROM procurement_inquiries WHERE id = ?').run(parseInt(req.params.id, 10));
  res.json({ ok: true });
});

// =========================================================================
// Site Settings (Address, Hours, Google Maps, etc.)
// =========================================================================
router.get('/settings', (req, res) => {
  res.json({ settings: getSettingsMap() });
});

router.put('/settings', (req, res) => {
  const allowedKeys = [
    'store_address',
    'store_hours',
    'whatsapp_display',
    'whatsapp_number',
    'instagram_handle',
    'instagram_url',
    'email',
    'maps_url',
    'maps_embed_url'
  ];
  const stmt = db.prepare(
    "INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')"
  );
  for (const key of allowedKeys) {
    if (req.body[key] !== undefined) {
      stmt.run(key, String(req.body[key]).trim());
    }
  }
  res.json({ ok: true, settings: getSettingsMap() });
});

module.exports = router;
