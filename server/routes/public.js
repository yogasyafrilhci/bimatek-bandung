const express = require('express');
const { db, getSettingsMap } = require('../db');

const router = express.Router();

function formatProduct(row) {
  let highlights = [];
  let specs = [];
  try {
    highlights = JSON.parse(row.short_highlights || '[]');
  } catch {
    highlights = [];
  }
  try {
    specs = JSON.parse(row.specifications || '[]');
  } catch {
    specs = [];
  }
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    brand_id: row.brand_id,
    brand_name: row.brand_name,
    brand_slug: row.brand_slug,
    category_id: row.category_id,
    category_name: row.category_name,
    category_slug: row.category_slug,
    image_path: row.image_path || '',
    short_highlights: Array.isArray(highlights) ? highlights : [],
    specifications: Array.isArray(specs) ? specs : [],
    description: row.description || '',
    is_best_seller: Boolean(row.is_best_seller),
    is_promo: Boolean(row.is_promo),
    promo_label: row.promo_label || '',
    created_at: row.created_at
  };
}

router.get('/settings', (req, res) => {
  res.json({ settings: getSettingsMap() });
});

router.get('/categories', (req, res) => {
  const categories = db
    .prepare(
      `SELECT c.*,
        (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_published = 1) AS product_count
       FROM categories c
       WHERE c.is_active = 1
       ORDER BY c.sort_order ASC, c.name ASC`
    )
    .all();
  res.json({ categories });
});

router.get('/brands', (req, res) => {
  const brands = db
    .prepare(
      `SELECT b.*,
        (SELECT COUNT(*) FROM products p WHERE p.brand_id = b.id AND p.is_published = 1) AS product_count
       FROM brands b
       WHERE b.is_active = 1
       ORDER BY b.sort_order ASC, b.name ASC`
    )
    .all();
  res.json({ brands });
});

router.get('/brands/:slug', (req, res) => {
  const brand = db
    .prepare('SELECT * FROM brands WHERE slug = ? AND is_active = 1')
    .get(req.params.slug);
  if (!brand) {
    return res.status(404).json({ error: 'Brand tidak ditemukan.' });
  }
  res.json({ brand });
});

router.get('/home', (req, res) => {
  const categories = db
    .prepare(
      `SELECT c.*,
        (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_published = 1) AS product_count
       FROM categories c
       WHERE c.is_active = 1
       ORDER BY c.sort_order ASC, c.name ASC`
    )
    .all();

  const brands = db
    .prepare(
      `SELECT b.*,
        (SELECT COUNT(*) FROM products p WHERE p.brand_id = b.id AND p.is_published = 1) AS product_count
       FROM brands b
       WHERE b.is_active = 1
       ORDER BY b.sort_order ASC, b.name ASC`
    )
    .all();

  const bestSellers = db
    .prepare(
      `SELECT p.*, b.name AS brand_name, b.slug AS brand_slug,
              c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN brands b ON b.id = p.brand_id
       JOIN categories c ON c.id = p.category_id
       WHERE p.is_published = 1 AND p.is_best_seller = 1
       ORDER BY p.updated_at DESC, p.id DESC
       LIMIT 8`
    )
    .all()
    .map(formatProduct);

  const promoProducts = db
    .prepare(
      `SELECT p.*, b.name AS brand_name, b.slug AS brand_slug,
              c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN brands b ON b.id = p.brand_id
       JOIN categories c ON c.id = p.category_id
       WHERE p.is_published = 1 AND p.is_promo = 1
       ORDER BY p.updated_at DESC, p.id DESC
       LIMIT 4`
    )
    .all()
    .map(formatProduct);

  const banners = db
    .prepare(
      'SELECT * FROM promo_banners WHERE is_active = 1 ORDER BY sort_order ASC, id DESC LIMIT 4'
    )
    .all();

  const totalPublished = db
    .prepare('SELECT COUNT(*) AS c FROM products WHERE is_published = 1')
    .get().c;

  res.json({
    categories,
    brands,
    bestSellers,
    promoProducts,
    banners,
    totalPublished,
    settings: getSettingsMap()
  });
});

router.get('/products', (req, res) => {
  const search = String(req.query.search || '').trim();
  const category = String(req.query.category || '').trim();
  const brand = String(req.query.brand || '').trim();
  const bestSeller = req.query.best_seller === '1';
  const promo = req.query.promo === '1';
  const sort = String(req.query.sort || 'newest');
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(48, Math.max(1, parseInt(req.query.limit, 10) || 12));
  const offset = (page - 1) * limit;

  const where = ['p.is_published = 1'];
  const params = [];

  if (search) {
    where.push(
      '(lower(p.name) LIKE ? OR lower(b.name) LIKE ? OR lower(c.name) LIKE ? OR lower(p.specifications) LIKE ?)'
    );
    const pattern = `%${search.toLowerCase()}%`;
    params.push(pattern, pattern, pattern, pattern);
  }
  if (category) {
    where.push('c.slug = ?');
    params.push(category);
  }
  if (brand) {
    where.push('b.slug = ?');
    params.push(brand);
  }
  if (bestSeller) {
    where.push('p.is_best_seller = 1');
  }
  if (promo) {
    where.push('p.is_promo = 1');
  }

  let orderBy = 'p.is_best_seller DESC, p.created_at DESC, p.id DESC';
  if (sort === 'name_asc') orderBy = 'p.name ASC';
  else if (sort === 'name_desc') orderBy = 'p.name DESC';
  else if (sort === 'bestseller') orderBy = 'p.is_best_seller DESC, p.updated_at DESC';

  const whereSql = `WHERE ${where.join(' AND ')}`;

  const total = db
    .prepare(
      `SELECT COUNT(*) AS c
       FROM products p
       JOIN brands b ON b.id = p.brand_id
       JOIN categories c ON c.id = p.category_id
       ${whereSql}`
    )
    .get(...params).c;

  const rows = db
    .prepare(
      `SELECT p.*, b.name AS brand_name, b.slug AS brand_slug,
              c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN brands b ON b.id = p.brand_id
       JOIN categories c ON c.id = p.category_id
       ${whereSql}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  res.json({
    products: rows.map(formatProduct),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit))
    }
  });
});

router.get('/products/:slug', (req, res) => {
  const row = db
    .prepare(
      `SELECT p.*, b.name AS brand_name, b.slug AS brand_slug,
              c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN brands b ON b.id = p.brand_id
       JOIN categories c ON c.id = p.category_id
       WHERE p.slug = ? AND p.is_published = 1`
    )
    .get(req.params.slug);

  if (!row) {
    return res.status(404).json({ error: 'Produk tidak ditemukan.' });
  }

  const related = db
    .prepare(
      `SELECT p.*, b.name AS brand_name, b.slug AS brand_slug,
              c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN brands b ON b.id = p.brand_id
       JOIN categories c ON c.id = p.category_id
       WHERE p.is_published = 1 AND p.id != ? AND (p.category_id = ? OR p.brand_id = ?)
       ORDER BY (p.category_id = ?) DESC, p.is_best_seller DESC, p.id DESC
       LIMIT 4`
    )
    .all(row.id, row.category_id, row.brand_id, row.category_id)
    .map(formatProduct);

  res.json({
    product: formatProduct(row),
    related
  });
});

router.post('/inquiries', (req, res) => {
  const customer_name = String(req.body.customer_name || '').trim();
  const organization_name = String(req.body.organization_name || '').trim();
  const phone = String(req.body.phone || '').trim();
  const email = String(req.body.email || '').trim();
  const category = String(req.body.category || '').trim();
  const requirements = String(req.body.requirements || '').trim();
  const estimated_qty = String(req.body.estimated_qty || '').trim();
  const notes = String(req.body.notes || '').trim();

  if (!customer_name || !organization_name || !phone || !category || !requirements) {
    return res.status(400).json({
      error: 'Mohon lengkapi Nama, Instansi/Perusahaan, Nomor Kontak, Kategori, dan Kebutuhan Produk.'
    });
  }

  const result = db
    .prepare(
      `INSERT INTO procurement_inquiries
       (customer_name, organization_name, phone, email, category, requirements, estimated_qty, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(customer_name, organization_name, phone, email, category, requirements, estimated_qty, notes);

  const settings = getSettingsMap();
  const waNum = settings.whatsapp_number || '628982582532';
  const waText = [
    'Halo Tim Pengadaan BIMATEK,',
    `Saya ${customer_name} dari ${organization_name}.`,
    `Kategori Pengadaan: ${category}`,
    `Kebutuhan: ${requirements}`,
    estimated_qty ? `Estimasi Jumlah: ${estimated_qty}` : '',
    notes ? `Catatan: ${notes}` : '',
    `Kontak: ${phone}${email ? ` | ${email}` : ''}`
  ]
    .filter(Boolean)
    .join('\n');

  res.status(201).json({
    ok: true,
    id: Number(result.lastInsertRowid),
    message: 'Permintaan pengadaan Anda telah tercatat. Tim BIMATEK akan segera menghubungi Anda.',
    whatsapp_url: `https://wa.me/${waNum}?text=${encodeURIComponent(waText)}`
  });
});

module.exports = router;
