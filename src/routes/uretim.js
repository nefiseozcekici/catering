const router = require('express').Router();
const { pool, query, transaction } = require('../db');
const { notFound, conflict, wrap } = require('../errors');
const S = require('../services/siparisService');
const B = require('../services/bildirim');

const SEL = `SELECT u.*, m.ad_firma, s.teslim_tarihi, s.teslim_saati, s.diyet_var, o.toplam_porsiyon
               FROM uretim_emri u
               JOIN siparis s ON s.siparis_id = u.siparis_id
               JOIN musteri m ON m.musteri_kodu = s.musteri_kodu
               JOIN v_siparis_ozet o ON o.siparis_id = u.siparis_id`;

router.get('/', wrap(async (req, res) => {
  const { durum } = req.query;
  res.json(await query(`${SEL} ${durum ? 'WHERE u.durum = ?' : ''}
     ORDER BY (u.durum = 'Paketlendi'), s.teslim_tarihi, s.teslim_saati`, durum ? [durum] : []));
}));

router.get('/:id', wrap(async (req, res) => {
  const [u] = await query(`${SEL} WHERE u.uretim_id = ?`, [req.params.id]);
  if (!u) throw notFound('Uretim emri bulunamadi');
  u.hazirlanacaklar = await query(
    `SELECT yemek_kodu, y.yemek_adi, SUM(a.porsiyon_adedi) AS porsiyon_adedi
       FROM v_siparis_yemek_acilim a JOIN yemek y USING (yemek_kodu)
      WHERE a.siparis_id = ? GROUP BY yemek_kodu, y.yemek_adi ORDER BY y.yemek_adi`, [u.siparis_id]);
  u.ihtiyac = await S.ihtiyac(pool, u.siparis_id);
  res.json(u);
}));

/* ADIM 6 - Hazirlik baslar: hammaddeler stoktan dusulur */
router.post('/:id/baslat', wrap(async (req, res) => {
  const sonuc = await transaction(async (conn) => {
    const [[u]] = await conn.query('SELECT * FROM uretim_emri WHERE uretim_id = ? FOR UPDATE', [req.params.id]);
    if (!u) throw notFound('Uretim emri bulunamadi');
    if (u.durum !== 'Planlandı') throw conflict(`Uretim emri "${u.durum}" durumunda; baslatilamaz`);
    const sip = await S.getSiparis(conn, u.siparis_id, true);
    S.durumKontrol(sip, ['Onaylandı'], 'uretimi baslatma');

    // ilgili hammaddeleri kilitle, sonra guncel stokla yeniden kontrol et
    await conn.query(
      `SELECT hammadde_kodu FROM hammadde WHERE hammadde_kodu IN
         (SELECT r.hammadde_kodu FROM v_siparis_yemek_acilim a JOIN recete r ON r.yemek_kodu = a.yemek_kodu
           WHERE a.siparis_id = ?) FOR UPDATE`, [sip.siparis_id]);
    const liste = await S.ihtiyac(conn, sip.siparis_id);
    const eksik = liste.filter((x) => x.stok_yeterli_mi === 'Eksik');
    if (eksik.length) {
      throw conflict('Stok yetersiz: ' + eksik.map((e) => `${e.hammadde_adi} (eksik ${e.eksik_miktar} ${e.birim})`).join(', '));
    }
    for (const x of liste) {
      await conn.query('UPDATE hammadde SET mevcut_miktar = mevcut_miktar - ? WHERE hammadde_kodu = ?',
        [x.gerekli_miktar, x.hammadde_kodu]);
    }
    await conn.query(`UPDATE uretim_emri SET durum = 'Hazırlanıyor', baslama_zamani = NOW() WHERE uretim_id = ?`, [u.uretim_id]);
    await conn.query(`UPDATE siparis SET durum = 'Üretimde' WHERE siparis_id = ?`, [u.siparis_id]);
    return { uretim_id: u.uretim_id, siparis_id: u.siparis_id, durum: 'Hazırlanıyor', dusulen_kalem: liste.length };
  });
  B.musteri(sonuc.siparis_id, 'hazirlaniyor');
  res.json(sonuc);
}));

/* ADIM 7 - Yemekler hazirlandi ve paketlendi */
router.post('/:id/tamamla', wrap(async (req, res) => {
  const sonuc = await transaction(async (conn) => {
    const [[u]] = await conn.query('SELECT * FROM uretim_emri WHERE uretim_id = ? FOR UPDATE', [req.params.id]);
    if (!u) throw notFound('Uretim emri bulunamadi');
    if (u.durum !== 'Hazırlanıyor') throw conflict(`Uretim emri "${u.durum}" durumunda; tamamlanamaz`);
    await conn.query(`UPDATE uretim_emri SET durum = 'Paketlendi', bitis_zamani = NOW() WHERE uretim_id = ?`, [u.uretim_id]);
    await conn.query(`UPDATE siparis SET durum = 'Hazır' WHERE siparis_id = ?`, [u.siparis_id]);
    return { uretim_id: u.uretim_id, durum: 'Paketlendi', siparis_durumu: 'Hazır' };
  });
  res.json(sonuc);
}));

module.exports = router;
