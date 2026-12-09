const router = require('express').Router();
const { query } = require('../db');
const { wrap } = require('../errors');
const { ayarli } = require('../services/mail');

router.get('/', wrap(async (req, res) => {
  const liste = await query(
    `SELECT e.*, s.siparis_id AS sip FROM eposta_kaydi e LEFT JOIN siparis s ON s.siparis_id = e.siparis_id
      ORDER BY e.eposta_id DESC LIMIT 200`);
  const ozet = await query('SELECT durum, COUNT(*) AS adet FROM eposta_kaydi GROUP BY durum');
  res.json({
    smtp_ayarli: ayarli(), yonetici_eposta: !!(process.env.ADMIN_EMAIL || '').trim(),
    test_alicisi: (process.env.MAIL_TEST_TO || '').trim() || null, ozet, liste,
  });
}));

module.exports = router;
