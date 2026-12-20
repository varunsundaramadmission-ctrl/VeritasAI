const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const analyze = require('../controllers/analyzeController');
const auth = require('../controllers/authController');

router.get('/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString(), model: analyze.modelStatus() }));

router.post('/analyze/image', upload.single('image'), analyze.analyzeImage);

router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);

// Persistence arrives in Phase 8 (PostgreSQL); report generation in Phase 7.
router.get('/history', requireAuth, (req, res) => res.json({ items: [] }));
router.get('/reports', requireAuth, (req, res) => res.json({ items: [] }));
router.post('/reports/generate', requireAuth, (req, res) =>
  res.status(501).json({ error: 'PDF report generation is not implemented yet (Phase 7).' }));

module.exports = router;
