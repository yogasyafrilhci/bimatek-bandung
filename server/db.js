const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { DatabaseSync } = require('node:sqlite');

const IS_VERCEL = Boolean(process.env.VERCEL);
const BUNDLED_DB_PATH = path.join(process.cwd(), 'data', 'bimatek.db');
let DB_PATH = BUNDLED_DB_PATH;

if (IS_VERCEL) {
  const tmpDb = '/tmp/bimatek.db';
  if (!fs.existsSync(tmpDb) && fs.existsSync(BUNDLED_DB_PATH)) {
    fs.copyFileSync(BUNDLED_DB_PATH, tmpDb);
  }
  DB_PATH = tmpDb;
} else {
  const DATA_DIR = path.join(process.cwd(), 'data');
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT 'Administrator BIMATEK',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT DEFAULT '',
      icon TEXT DEFAULT 'grid',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS brands (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      logo_path TEXT DEFAULT '',
      description TEXT DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      brand_id INTEGER NOT NULL,
      category_id INTEGER NOT NULL,
      image_path TEXT DEFAULT '',
      short_highlights TEXT NOT NULL DEFAULT '[]',
      specifications TEXT NOT NULL DEFAULT '[]',
      description TEXT DEFAULT '',
      is_best_seller INTEGER NOT NULL DEFAULT 0,
      is_promo INTEGER NOT NULL DEFAULT 0,
      promo_label TEXT DEFAULT '',
      is_published INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE RESTRICT,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
    );

    CREATE INDEX IF NOT EXISTS idx_products_published ON products(is_published);
    CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand_id);
    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
    CREATE INDEX IF NOT EXISTS idx_products_bestseller ON products(is_best_seller);

    CREATE TABLE IF NOT EXISTS promo_banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      subtitle TEXT DEFAULT '',
      badge_text TEXT DEFAULT 'Penawaran Spesial',
      image_path TEXT DEFAULT '',
      cta_text TEXT DEFAULT 'Hubungi BIMATEK',
      cta_link TEXT DEFAULT '/kontak',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS procurement_inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      organization_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT DEFAULT '',
      category TEXT NOT NULL,
      requirements TEXT NOT NULL,
      estimated_qty TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'baru',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedInitialData();
}

function seedInitialData() {
  // 1. Seed default single admin if none exists
  const adminCount = db.prepare('SELECT COUNT(*) as c FROM admins').get().c;
  if (adminCount === 0) {
    const email = (process.env.ADMIN_EMAIL || 'bimatek189@gmail.com').trim().toLowerCase();
    const initialPassword = process.env.ADMIN_INITIAL_PASSWORD || 'BimatekAdmin2026!';
    const hash = bcrypt.hashSync(initialPassword, 10);
    db.prepare('INSERT INTO admins (email, password_hash, name) VALUES (?, ?, ?)').run(
      email,
      hash,
      'Admin BIMATEK'
    );
  }

  // 2. Seed 10 official categories if empty
  const catCount = db.prepare('SELECT COUNT(*) as c FROM categories').get().c;
  if (catCount === 0) {
    const initialCategories = [
      { name: 'Laptop', icon: 'laptop', description: 'Laptop untuk pelajar, profesional, bisnis, dan instansi.' },
      { name: 'PC Rakitan', icon: 'cpu', description: 'PC desktop dan rakitan kustom sesuai kebutuhan kerja & studio.' },
      { name: 'CCTV', icon: 'camera', description: 'Kamera pengawas, NVR/DVR, dan solusi keamanan properti.' },
      { name: 'Projector', icon: 'projector', description: 'Proyektor presentasi ruang kelas, kantor, dan auditorium.' },
      { name: 'Monitor', icon: 'monitor', description: 'Monitor kerja, desain, dan display beresolusi tinggi.' },
      { name: 'Printer', icon: 'printer', description: 'Printer ink tank, laser, dan perangkat cetak perkantoran.' },
      { name: 'Smartphone & Tablet', icon: 'tablet', description: 'Perangkat mobile dan tablet untuk produktivitas modern.' },
      { name: 'Interactive Display', icon: 'display', description: 'Papan tulis interaktif dan layar sentuh ruang rapat & sekolah.' },
      { name: 'Accessories', icon: 'headphones', description: 'Aksesori pendukung IT, periferal, dan konektivitas.' },
      { name: 'Other IT Equipment', icon: 'server', description: 'Perangkat jaringan, UPS, dan kebutuhan IT lainnya.' }
    ];
    const insertCat = db.prepare(
      'INSERT INTO categories (name, slug, description, icon, sort_order) VALUES (?, ?, ?, ?, ?)'
    );
    initialCategories.forEach((cat, idx) => {
      insertCat.run(cat.name, slugify(cat.name), cat.description, cat.icon, idx + 1);
    });
  }

  // 3. Seed 15 official brands if empty
  const brandCount = db.prepare('SELECT COUNT(*) as c FROM brands').get().c;
  if (brandCount === 0) {
    const initialBrands = [
      'ASUS',
      'Lenovo',
      'Acer',
      'HP',
      'Axioo',
      'Advan',
      'Epson',
      'Canon',
      'Dahua',
      'Ezviz',
      'Hikvision',
      'ViewSonic',
      'InFocus',
      'BenQ',
      'Xiaomi'
    ];
    const insertBrand = db.prepare(
      'INSERT INTO brands (name, slug, description, sort_order) VALUES (?, ?, ?, ?)'
    );
    initialBrands.forEach((name, idx) => {
      insertBrand.run(
        name,
        slugify(name),
        `Katalog produk resmi ${name} yang tersedia melalui BIMATEK (PT Bintang Utama Teknologi).`,
        idx + 1
      );
    });
  }

  // 4. Seed default site settings
  const defaults = {
    company_name: 'PT Bintang Utama Teknologi',
    brand_name: 'BIMATEK',
    tagline: 'Pusat Penjualan dan Pengadaan Elektronik Laptop, CCTV, Projector Bandung',
    store_address: 'Istana BEC, Jl. Purnawarman No. 13-15, Lantai 1 Blok F09 & T21–T22, Babakan Ciamis, Kec. Sumur Bandung, Kota Bandung, Jawa Barat 40117',
    store_hours: 'Senin – Minggu, 10.00 – 20.00 WIB',
    whatsapp_display: '0898-2582-532',
    whatsapp_number: '628982582532',
    instagram_handle: '@bimatek_bandung',
    instagram_url: 'https://www.instagram.com/bimatek_bandung/',
    email: 'bimatek189@gmail.com',
    maps_url: 'https://www.google.com/maps/search/?api=1&query=Istana+BEC+Bandung',
    maps_embed_url: ''
  };
  const upsertSetting = db.prepare(
    'INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)'
  );
  Object.entries(defaults).forEach(([k, v]) => upsertSetting.run(k, v));
}

function getSettingsMap() {
  const rows = db.prepare('SELECT key, value FROM site_settings').all();
  const map = {};
  for (const row of rows) map[row.key] = row.value;
  return map;
}

module.exports = {
  db,
  initDatabase,
  slugify,
  getSettingsMap
};
