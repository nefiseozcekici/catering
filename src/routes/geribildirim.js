/* Yonetici tarafi: geri bildirimleri goruntule ve yanitla */
const router = require('express').Router();
const { query } = require('../db');
const { bad, notFound, wrap } = require('../errors');

router.get('/', wrap(async (req, res) => {
  const { cevapsiz } = req.query;
  const liste = await query(
    `SELECT g.*, m.ad_firma, m.musteri_tipi, s.teslim_tarihi,
            ROUND((g.lezzet_puani + g.teslimat_puani + g.hizmet_puani) / 3, 1) AS ortalama
       FROM geri_bildirim g
       JOIN musteri m ON m.musteri_kodu = g.musteri_kodu
       JOIN siparis s ON s.siparis_id = g.siparis_id
      ${cevapsiz === '1' ? 'WHERE g.yanit IS NULL' : ''}
      ORDER BY g.olusturma DESC`);
  const [ozet] = await query(
    `SELECT COUNT(*) AS adet, ROUND(AVG(lezzet_puani), 2) AS lezzet, ROUND(AVG(teslimat_puani), 2) AS teslimat,
            ROUND(AVG(hizmet_puani), 2) AS hizmet, ROUND(AVG((lezzet_puani + teslimat_puani + hizmet_puani) / 3), 2) AS genel,
            COALESCE(SUM(yanit IS NULL), 0) AS cevapsiz FROM geri_bildirim`);
  res.json({ ozet, liste });
}));

router.post('/:id/yanit', wrap(async (req, res) => {
  const yanit = String((req.body || {}).yanit || '').trim();
  if (!yanit) throw bad('Yanıt metni zorunludur');
  if (yanit.length > 1000) throw bad('Yanıt en fazla 1000 karakter olabilir');
  const r = await query('UPDATE geri_bildirim SET yanit = ?, yanit_tarihi = NOW() WHERE geri_bildirim_id = ?', [yanit, req.params.id]);
  if (!r.affectedRows) throw notFound('Geri bildirim bulunamadı');
  res.json({ tamam: true });
}));

module.exports = router;
