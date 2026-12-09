const router = require('express').Router();
const { query } = require('../db');
const { bad, notFound, wrap } = require('../errors');

/* ---------------------------- MUSTERILER ---------------------------- */
router.get('/musteriler', wrap(async (req, res) => {
  const { q, tip } = req.query;
  const where = [], p = [];
  if (q) { where.push('(m.ad_firma LIKE ? OR m.yetkili_kisi LIKE ? OR m.musteri_kodu LIKE ?)'); p.push(`%${q}%`, `%${q}%`, `%${q}%`); }
  if (tip) { where.push('m.musteri_tipi = ?'); p.push(tip); }
  res.json(await query(
    `SELECT m.*, COUNT(s.siparis_id) AS siparis_sayisi
       FROM musteri m LEFT JOIN siparis s ON s.musteri_kodu = m.musteri_kodu
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      GROUP BY m.musteri_kodu ORDER BY m.musteri_kodu`, p));
}));

router.get('/musteriler/:kod', wrap(async (req, res) => {
  const [m] = await query('SELECT * FROM musteri WHERE musteri_kodu = ?', [req.params.kod]);
  if (!m) throw notFound('Musteri bulunamadi');
  m.siparisler = await query(
    'SELECT * FROM v_siparis_ozet WHERE ad_firma = ? ORDER BY teslim_tarihi DESC', [m.ad_firma]);
  res.json(m);
}));

function musteriAlanlari(b) {
  const f = {};
  for (const k of ['ad_firma', 'musteri_tipi', 'yetkili_kisi', 'telefon', 'teslimat_adresi']) {
    f[k] = typeof b[k] === 'string' ? b[k].trim() : '';
    if (!f[k]) throw bad(`"${k}" alani zorunludur`);
  }
  f.eposta = typeof b.eposta === 'string' ? b.eposta.trim() : '';
  if (f.eposta && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.eposta)) throw bad('Geçerli bir e-posta adresi girin');
  f.eposta = f.eposta || null;
  return f;
}

router.post('/musteriler', wrap(async (req, res) => {
  const f = musteriAlanlari(req.body);
  const [{ n }] = await query(
    `SELECT COALESCE(MAX(CAST(SUBSTRING(musteri_kodu, 4) AS UNSIGNED)), 0) + 1 AS n FROM musteri`);
  const kod = 'MS-' + String(n).padStart(3, '0');
  await query('INSERT INTO musteri SET musteri_kodu = ?, ?', [kod, f]);
  res.status(201).json({ musteri_kodu: kod, ...f });
}));

router.put('/musteriler/:kod', wrap(async (req, res) => {
  const f = musteriAlanlari(req.body);
  const r = await query('UPDATE musteri SET ? WHERE musteri_kodu = ?', [f, req.params.kod]);
  if (!r.affectedRows) throw notFound('Musteri bulunamadi');
  res.json({ musteri_kodu: req.params.kod, ...f });
}));

router.delete('/musteriler/:kod', wrap(async (req, res) => {
  const r = await query('DELETE FROM musteri WHERE musteri_kodu = ?', [req.params.kod]);
  if (!r.affectedRows) throw notFound('Musteri bulunamadi');
  res.json({ silindi: true });
}));

/* ------------------------------ YEMEKLER ---------------------------- */
router.get('/yemek-gruplari', wrap(async (_req, res) => {
  res.json(await query('SELECT grubu, COUNT(*) AS adet FROM yemek GROUP BY grubu ORDER BY grubu'));
}));

router.get('/yemekler', wrap(async (req, res) => {
  const { q, grup, vejetaryen } = req.query;
  const where = [], p = [];
  if (q) { where.push('(yemek_adi LIKE ? OR yemek_kodu LIKE ?)'); p.push(`%${q}%`, `%${q}%`); }
  if (grup) { where.push('grubu = ?'); p.push(grup); }
  if (vejetaryen === '1') where.push('vejetaryen = 1');
  res.json(await query(
    `SELECT * FROM v_yemek_maliyet ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY grubu, yemek_adi`, p));
}));

router.get('/yemekler/:kod', wrap(async (req, res) => {
  const [y] = await query('SELECT * FROM v_yemek_maliyet WHERE yemek_kodu = ?', [req.params.kod]);
  if (!y) throw notFound('Yemek bulunamadi');
  y.recete = await query(
    `SELECT h.hammadde_kodu, h.hammadde_adi, h.birim, r.miktar, h.alis_fiyati,
            ROUND(r.miktar * h.alis_fiyati, 4) AS satir_maliyet
       FROM recete r JOIN hammadde h ON h.hammadde_kodu = r.hammadde_kodu
      WHERE r.yemek_kodu = ? ORDER BY satir_maliyet DESC`, [req.params.kod]);
  y.menu_icerik = await query(
    `SELECT yk.yemek_kodu, yk.yemek_adi, mi.porsiyon_adedi
       FROM menu_icerik mi JOIN yemek yk ON yk.yemek_kodu = mi.yemek_kodu
      WHERE mi.menu_kodu = ?`, [req.params.kod]);
  res.json(y);
}));

router.patch('/yemekler/:kod', wrap(async (req, res) => {
  const fiyat = Number(req.body.satis_fiyati);
  if (!(fiyat >= 0)) throw bad('Gecerli bir satis_fiyati giriniz');
  const r = await query('UPDATE yemek SET satis_fiyati = ? WHERE yemek_kodu = ?', [fiyat, req.params.kod]);
  if (!r.affectedRows) throw notFound('Yemek bulunamadi');
  res.json({ yemek_kodu: req.params.kod, satis_fiyati: fiyat });
}));

/* ---------------------- HAMMADDE VE TEDARIKCI ----------------------- */
router.get('/hammadde-gruplari', wrap(async (_req, res) => {
  res.json(await query('SELECT grubu, COUNT(*) AS adet FROM hammadde GROUP BY grubu ORDER BY grubu'));
}));

router.get('/hammaddeler', wrap(async (req, res) => {
  const { q, grup, kritik } = req.query;
  const where = [], p = [];
  if (q) { where.push('(hammadde_adi LIKE ? OR hammadde_kodu LIKE ?)'); p.push(`%${q}%`, `%${q}%`); }
  if (grup) { where.push('grubu = ?'); p.push(grup); }
  if (kritik === '1') where.push(`stok_durumu = 'KRİTİK'`);
  res.json(await query(
    `SELECT v.*, h.alis_fiyati
       FROM v_hammadde_stok_durum v JOIN hammadde h ON h.hammadde_kodu = v.hammadde_kodu
      ${where.length ? 'WHERE ' + where.map((w) => w.replace(/\b(hammadde_adi|hammadde_kodu|grubu)\b/g, 'v.$1')).join(' AND ') : ''}
      ORDER BY (v.stok_durumu = 'KRİTİK') DESC, v.grubu, v.hammadde_adi`, p));
}));

router.patch('/hammaddeler/:kod', wrap(async (req, res) => {
  const f = {};
  for (const k of ['mevcut_miktar', 'alis_fiyati', 'asgari_stok']) {
    if (req.body[k] !== undefined) {
      const v = Number(req.body[k]);
      if (!(v >= 0)) throw bad(`"${k}" negatif olamaz`);
      f[k] = v;
    }
  }
  if (!Object.keys(f).length) throw bad('Guncellenecek alan yok');
  const r = await query('UPDATE hammadde SET ? WHERE hammadde_kodu = ?', [f, req.params.kod]);
  if (!r.affectedRows) throw notFound('Hammadde bulunamadi');
  res.json({ hammadde_kodu: req.params.kod, ...f });
}));

router.get('/tedarikciler', wrap(async (_req, res) => {
  res.json(await query(
    `SELECT t.*, COUNT(h.hammadde_kodu) AS hammadde_sayisi
       FROM tedarikci t LEFT JOIN hammadde h ON h.tedarikci_kodu = t.tedarikci_kodu
      GROUP BY t.tedarikci_kodu ORDER BY t.tedarikci_kodu`));
}));

module.exports = router;
