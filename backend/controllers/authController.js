const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// In-memory store for Phase 2 only. Phase 8 replaces this with the PostgreSQL Users table.
const users = new Map();
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

function validate({ email, password }) {
  if (typeof email !== 'string' || !EMAIL.test(email.trim())) return 'Enter a valid email address.';
  if (typeof password !== 'string' || password.length < 10 || password.length > 128) return 'Password must be 10 to 128 characters.';
  return null;
}
const sign = (u) => jwt.sign({ sub: u.id, email: u.email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '2h' });

exports.register = async (req, res, next) => {
  try {
    const problem = validate(req.body || {});
    if (problem) return res.status(400).json({ error: problem });
    const email = req.body.email.trim().toLowerCase();
    if (users.has(email)) return res.status(409).json({ error: 'An account with this email already exists.' });
    const user = { id: crypto.randomUUID(), email, hash: await bcrypt.hash(req.body.password, 12) };
    users.set(email, user);
    res.status(201).json({ token: sign(user), user: { id: user.id, email } });
  } catch (e) { next(e); }
};

exports.login = async (req, res, next) => {
  try {
    const problem = validate(req.body || {});
    if (problem) return res.status(400).json({ error: problem });
    const user = users.get(req.body.email.trim().toLowerCase());
    const ok = user && await bcrypt.compare(req.body.password, user.hash);
    if (!ok) return res.status(401).json({ error: 'Email or password is incorrect.' });
    res.json({ token: sign(user), user: { id: user.id, email: user.email } });
  } catch (e) { next(e); }
};
