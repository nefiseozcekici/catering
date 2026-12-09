/* Giris gerektirmeyen, imzali baglantiyla calisan uc noktalar (e-postadaki geri bildirim formu) */
const router = require('express').Router();
const { query } = require('../db');
const { bad, notFound, conflict, wrap } = require('../errors');
const A = require('../auth');

async function siparisBul(token) {
  const id = A.gbTokenCoz(token);
  if (!id) throw notFound('Bağlantı geçersiz');
  const [s] = await query(
    `SELECT s.siparis_id, s.musteri_kodu, s.durum, s.teslim_tarihi, m.ad_firma, m.yetkili_kisi,
            (SELECT COUNT(*) FROM geri_bildirim g WHERE g.siparis_id = s.siparis_id) AS verildi
       FROM siparis s JOIN musteri m ON m.musteri_kodu = s.musteri_kodu WHERE s.siparis_id = ?`, [id]);
  if (!s) throw notFound('Sipariş bulunamadı');
  return s;
}

router.get('/geri-bildirim/:token', wrap(async (req, res) => {
  const s = await siparisBul(req.params.token);
  res.json({ siparis_id: s.siparis_id, ad_firma: s.ad_firma, yetkili_kisi: s.yetkili_kisi, teslim_tarihi: s.teslim_tarihi,
    teslim_edildi: ['Teslim Edildi', 'Kapatıldı'].includes(s.durum), verildi: !!s.verildi });
}));

router.post('/geri-bildirim/:token', wrap(async (req, res) => {
  const s = await siparisBul(req.params.token);
  const b = req.body || {};
  const puan = (v, ad) => { const n = Number(v); if (!Number.isInteger(n) || n < 1 || n > 5) throw bad(`${ad} 1 ile 5 arasında olmalıdır`); return n; };
  const l = puan(b.lezzet_puani, 'Lezzet puanı'), t = puan(b.teslimat_puani, 'Teslimat puanı'), h = puan(b.hizmet_puani, 'Hizmet puanı');
  const yorum = String(b.yorum || '').trim();
  if (yorum.length > 1000) throw bad('Yorum en fazla 1000 karakter olabilir');
  if (!['Teslim Edildi', 'Kapatıldı'].includes(s.durum)) throw conflict('Geri bildirim yalnızca teslim edilen siparişler için verilebilir');
  if (s.verildi) throw conflict('Bu sipariş için geri bildirim zaten alındı');
  await query('INSERT INTO geri_bildirim (siparis_id, musteri_kodu, lezzet_puani, teslimat_puani, hizmet_puani, yorum) VALUES (?, ?, ?, ?, ?, ?)',
    [s.siparis_id, s.musteri_kodu, l, t, h, yorum || null]);
  res.status(201).json({ tamam: true });
}));

/* ---- Herkese acik katalog: aylik menuler, teslimat bolgeleri, ek hizmetler ---- */
const M = require('../services/menuService');
const T = require('../services/teslimatService');
const { pool } = require('../db');

router.get('/menuler', wrap(async (_req, res) => {
  res.json({ kategoriler: await M.kategoriler(), menuler: await M.liste() });
}));

router.get('/teslimat', wrap(async (_req, res) => {
  res.json({
    bolgeler: await T.bolgeler(pool), kademeler: await T.kademeler(pool),
    kurallar: { min_adet: T.MIN_ADET, il_ici_esik: T.IL_ICI_ESIK, kisi_basina_garson: T.KISI_BASINA_GARSON },
  });
}));

router.get('/ek-hizmetler', wrap(async (_req, res) => {
  const [rows] = await pool.query('SELECT hizmet_kodu, hizmet_adi, aciklama, hesap_tipi, birim_fiyat FROM ek_hizmet WHERE aktif = 1 ORDER BY hizmet_kodu');
  res.json(rows);
}));

module.exports = router;
