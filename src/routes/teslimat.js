const router = require('express').Router();
const { query, transaction } = require('../db');
const { bad, notFound, conflict, wrap } = require('../errors');
const B = require('../services/bildirim');

const SEL = `SELECT t.*, m.ad_firma, s.teslimat_adresi, s.teslim_saati, s.durum AS siparis_durumu,
                    (SELECT COUNT(*) FROM teslimat_sorun x WHERE x.teslimat_id = t.teslimat_id AND x.cozuldu = 0) AS acik_sorun
               FROM teslimat t
               JOIN siparis s ON s.siparis_id = t.siparis_id
               JOIN musteri m ON m.musteri_kodu = s.musteri_kodu`;

router.get('/', wrap(async (req, res) => {
  const { durum } = req.query;
  res.json(await query(`${SEL} ${durum ? 'WHERE t.durum = ?' : ''}
     ORDER BY FIELD(t.durum, 'Sorunlu', 'Yolda', 'Planlandı', 'Teslim Edildi'), t.planlanan_zaman DESC`, durum ? [durum] : []));
}));

router.get('/:id', wrap(async (req, res) => {
  const [t] = await query(`${SEL} WHERE t.teslimat_id = ?`, [req.params.id]);
  if (!t) throw notFound('Teslimat bulunamadi');
  t.sorunlar = await query('SELECT * FROM teslimat_sorun WHERE teslimat_id = ? ORDER BY sorun_id', [t.teslimat_id]);
  res.json(t);
}));

async function kilitle(conn, id) {
  const [[t]] = await conn.query('SELECT * FROM teslimat WHERE teslimat_id = ? FOR UPDATE', [id]);
  if (!t) throw notFound('Teslimat bulunamadi');
  return t;
}

/* ADIM 9 - Arac yola cikar */
router.post('/:id/yola-cik', wrap(async (req, res) => {
  const sonuc = await transaction(async (conn) => {
    const t = await kilitle(conn, req.params.id);
    if (t.durum !== 'Planlandı') throw conflict(`Teslimat "${t.durum}" durumunda; yola cikilamaz`);
    await conn.query(`UPDATE teslimat SET durum = 'Yolda' WHERE teslimat_id = ?`, [t.teslimat_id]);
    await conn.query(`UPDATE siparis SET durum = 'Sevkiyatta' WHERE siparis_id = ?`, [t.siparis_id]);
    return { teslimat_id: t.teslimat_id, siparis_id: t.siparis_id, durum: 'Yolda', siparis_durumu: 'Sevkiyatta' };
  });
  B.musteri(sonuc.siparis_id, 'yolda');
  res.json(sonuc);
}));

/* ADIM 10-11 - Musteriye teslim et; "Teslimat eksiksiz mi?" karari */
router.post('/:id/teslim-et', wrap(async (req, res) => {
  const b = req.body || {};
  const eksiksiz = b.eksiksiz === true || b.eksiksiz === 'true' || b.eksiksiz === 1;
  const sonuc = await transaction(async (conn) => {
    const t = await kilitle(conn, req.params.id);
    if (t.durum !== 'Yolda') throw conflict(`Teslimat "${t.durum}" durumunda; teslim edilemez`);
    if (eksiksiz) {
      if (!b.teslim_alan || !String(b.teslim_alan).trim()) throw bad('teslim_alan zorunludur');
      await conn.query(
        `UPDATE teslimat SET durum = 'Teslim Edildi', teslim_alan = ?, teslim_zamani = NOW() WHERE teslimat_id = ?`,
        [String(b.teslim_alan).trim(), t.teslimat_id]);
      await conn.query(`UPDATE siparis SET durum = 'Teslim Edildi' WHERE siparis_id = ?`, [t.siparis_id]);
      return { teslimat_id: t.teslimat_id, siparis_id: t.siparis_id, durum: 'Teslim Edildi', siparis_durumu: 'Teslim Edildi' };
    }
    // Hayir dali: sorun kaydi acilir
    if (!b.sorun_aciklama || !String(b.sorun_aciklama).trim()) throw bad('Eksik teslimat icin sorun_aciklama zorunludur');
    await conn.query(`UPDATE teslimat SET durum = 'Sorunlu' WHERE teslimat_id = ?`, [t.teslimat_id]);
    const [r] = await conn.query(
      'INSERT INTO teslimat_sorun (teslimat_id, sorun_aciklama) VALUES (?, ?)',
      [t.teslimat_id, String(b.sorun_aciklama).trim()]);
    return { teslimat_id: t.teslimat_id, durum: 'Sorunlu', sorun_id: r.insertId };
  });
  if (sonuc.siparis_durumu === 'Teslim Edildi') B.musteri(sonuc.siparis_id, 'teslim');
  res.json(sonuc);
}));

/* ADIM 12 - Sorun cozulur, teslimat tekrar yola cikar */
router.post('/sorun/:sorunId/coz', wrap(async (req, res) => {
  const b = req.body || {};
  if (!b.cozum_aciklama || !String(b.cozum_aciklama).trim()) throw bad('cozum_aciklama zorunludur');
  const sonuc = await transaction(async (conn) => {
    const [[s]] = await conn.query('SELECT * FROM teslimat_sorun WHERE sorun_id = ? FOR UPDATE', [req.params.sorunId]);
    if (!s) throw notFound('Sorun kaydi bulunamadi');
    if (s.cozuldu) throw conflict('Sorun zaten cozulmus');
    await conn.query('UPDATE teslimat_sorun SET cozum_aciklama = ?, cozuldu = 1 WHERE sorun_id = ?',
      [String(b.cozum_aciklama).trim(), s.sorun_id]);
    const [[{ acik }]] = await conn.query(
      'SELECT COUNT(*) AS acik FROM teslimat_sorun WHERE teslimat_id = ? AND cozuldu = 0', [s.teslimat_id]);
    let durum = null;
    if (acik === 0) {
      await conn.query(`UPDATE teslimat SET durum = 'Yolda' WHERE teslimat_id = ? AND durum = 'Sorunlu'`, [s.teslimat_id]);
      durum = 'Yolda';
    }
    return { sorun_id: s.sorun_id, cozuldu: true, teslimat_durumu: durum || 'Sorunlu' };
  });
  res.json(sonuc);
}));

/* ADIM 13-14 - Teslim onayi alinir ve siparis kapatilir */
router.post('/:id/onay', wrap(async (req, res) => {
  const b = req.body || {};
  const sonuc = await transaction(async (conn) => {
    const t = await kilitle(conn, req.params.id);
    if (t.durum !== 'Teslim Edildi') throw conflict('Onay icin teslimatin "Teslim Edildi" durumunda olmasi gerekir');
    if (t.teslim_onayi) throw conflict('Teslim onayi zaten alinmis');
    const alan = (b.teslim_alan && String(b.teslim_alan).trim()) || t.teslim_alan;
    if (!alan) throw bad('teslim_alan zorunludur');
    await conn.query('UPDATE teslimat SET teslim_onayi = 1, teslim_alan = ? WHERE teslimat_id = ?', [alan, t.teslimat_id]);
    await conn.query(`UPDATE siparis SET durum = 'Kapatıldı' WHERE siparis_id = ?`, [t.siparis_id]);
    return { teslimat_id: t.teslimat_id, teslim_onayi: true, siparis_durumu: 'Kapatıldı' };
  });
  res.json(sonuc);
}));

module.exports = router;
