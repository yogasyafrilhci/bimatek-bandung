require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const { initDatabase } = require('./db');
const authRoutes = require('./routes/auth');
const publicRoutes = require('./routes/public');
const adminRoutes = require('./routes/admin');

initDatabase();

const app = express();
app.set('trust proxy', 1);
const PORT = parseInt(process.env.PORT, 10) || 3000;
const HOST = '0.0.0.0';
const PUBLIC_DIR = path.join(process.cwd(), 'public');

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'", 'https://cdn.jsdelivr.net'],
        frameSrc: ["'self'", 'https://www.google.com', 'https://maps.google.com']
      }
    }
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

app.use(
  session({
    name: 'bimatek.sid',
    secret: process.env.SESSION_SECRET || 'bimatek-local-dev-secret-2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 12 // 12 jam
    }
  })
);

// Health check endpoint for Render.com
app.get('/healthz', (req, res) => res.status(200).json({ status: 'ok', service: 'bimatek' }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);

// Protected Admin Page Route
app.get('/admin/login', (req, res) => {
  if (req.session && req.session.adminId) {
    return res.redirect('/admin');
  }
  res.sendFile(path.join(PUBLIC_DIR, 'admin', 'login.html'));
});

app.get(['/admin', '/admin/'], (req, res) => {
  if (!req.session || !req.session.adminId) {
    return res.redirect('/admin/login');
  }
  res.sendFile(path.join(PUBLIC_DIR, 'admin', 'index.html'));
});

// Clean Public Page Routes
app.get('/', (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'index.html')));
app.get('/katalog', (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'katalog.html')));
app.get('/brands/:slug', (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'brand.html')));
app.get('/produk/:slug', (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'produk.html')));
app.get('/pengadaan', (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'pengadaan.html')));
app.get('/tentang', (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'tentang.html')));
app.get('/kontak', (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'kontak.html')));

// Static assets (prevent direct access to /admin/index.html without session)
app.use('/admin/index.html', (req, res, next) => {
  if (!req.session || !req.session.adminId) {
    return res.redirect('/admin/login');
  }
  next();
});
app.use(express.static(PUBLIC_DIR));

// Upload & general error handler
app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({ error: err.message || 'Terjadi kesalahan pada permintaan.' });
  }
  next();
});

app.use((req, res) => {
  res.status(404).sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

if (require.main === module) {
  app.listen(PORT, HOST, () => {
    console.log(`BIMATEK server berjalan di http://localhost:${PORT}`);
    console.log(`Admin Dashboard: http://localhost:${PORT}/admin/login`);
  });
}

module.exports = app;
