const express = require('express');
const bcrypt = require('bcryptjs');
const { db } = require('../db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Simple in-memory login attempt limiter
const loginAttempts = new Map();
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now - entry.firstAttempt > WINDOW_MS) {
    loginAttempts.set(ip, { count: 1, firstAttempt: now });
    return true;
  }
  entry.count += 1;
  return entry.count <= MAX_ATTEMPTS;
}

router.post('/login', (req, res) => {
  const ip = req.ip || 'local';
  if (!checkRateLimit(ip)) {
    return res.status(429).json({
      error: 'Terlalu banyak percobaan login. Silakan coba lagi dalam 15 menit.'
    });
  }

  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!email || !password) {
    return res.status(400).json({ error: 'Email dan password wajib diisi.' });
  }

  const admin = db.prepare('SELECT * FROM admins WHERE lower(email) = ?').get(email);
  if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
    return res.status(401).json({ error: 'Email atau password tidak sesuai.' });
  }

  loginAttempts.delete(ip);
  req.session.adminId = admin.id;
  req.session.adminEmail = admin.email;
  req.session.adminName = admin.name;

  return res.json({
    ok: true,
    admin: { id: admin.id, email: admin.email, name: admin.name }
  });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('bimatek.sid');
    res.json({ ok: true });
  });
});

router.get('/me', (req, res) => {
  if (!req.session || !req.session.adminId) {
    return res.status(401).json({ authenticated: false });
  }
  return res.json({
    authenticated: true,
    admin: {
      id: req.session.adminId,
      email: req.session.adminEmail,
      name: req.session.adminName
    }
  });
});

router.put('/password', requireAdmin, (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');

  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'Password baru minimal 8 karakter.' });
  }

  const admin = db.prepare('SELECT * FROM admins WHERE id = ?').get(req.session.adminId);
  if (!admin || !bcrypt.compareSync(currentPassword, admin.password_hash)) {
    return res.status(400).json({ error: 'Password saat ini tidak sesuai.' });
  }

  const nextHash = bcrypt.hashSync(newPassword, 10);
  db.prepare("UPDATE admins SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
    nextHash,
    admin.id
  );

  return res.json({ ok: true, message: 'Password berhasil diperbarui.' });
});

module.exports = router;
