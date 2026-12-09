const router = require('express').Router();
const { pool, query, transaction } = require('../db');
const { bad, notFound, conflict, wrap } = require('../errors');
const S = require('../services/siparisService');
const B = require('../services/bildirim');

/* Liste */
router.get('/', wrap(async (req, res) => {
  const { durum, musteri, q } = req.query;
  const where = [], p = [];
  if (durum) { where.push('o.durum = ?'); p.push(durum); }
  if (musteri) { where.push('s.musteri_kodu = ?'); p.push(musteri); }
  if (q) { where.push('(o.ad_firma LIKE ? OR s.siparis_id = ?)'); p.push(`%${q}%`, Number(q) || 0); }
  res.json(await query(
    `SELECT o.*, s.musteri_kodu, s.diyet_var
       FROM v_siparis_ozet o JOIN siparis s ON s.siparis_id = o.siparis_id
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY o.teslim_tarihi DESC, o.siparis_id DESC`, p));
}));

/* ADIM 1 - Siparis alinir (Teklif) */
router.post('/', wrap(async (req, res) => {
  const id = await S.olustur(req.body || {}, (req.body || {}).musteri_kodu);
  B.musteri(id, 'alindi');
  res.status(201).json({ siparis_id: id, durum: 'Teklif' });
}));

/* Detay: surecin tum adimlarini tek yanitta toplar */
router.get('/:id', wrap(async (req, res) => {
  const id = Number(req.params.id);
  const [s] = await query(
    `SELECT s.*, m.ad_firma, m.musteri_tipi, m.yetkili_kisi, m.telefon
       FROM siparis s JOIN musteri m ON m.musteri_kodu = s.musteri_kodu WHERE s.siparis_id = ?`, [id]);
  if (!s) throw notFound('Siparis bulunamadi');
  const [ozet] = await query('SELECT toplam_porsiyon, toplam_tutar, toplam_maliyet FROM v_siparis_ozet WHERE siparis_id = ?', [id]);
  const kalemler = await query(
    `SELECT k.kalem_id, k.yemek_kodu, y.yemek_adi, y.grubu, k.porsiyon_adedi, k.birim_fiyat,
            ROUND(k.porsiyon_adedi * k.birim_fiyat, 2) AS tutar
       FROM siparis_kalemi k JOIN yemek y ON y.yemek_kodu = k.yemek_kodu
      WHERE k.siparis_id = ? ORDER BY y.grubu, y.yemek_adi`, [id]);
  const ek_hizmetler = await query(
    `SELECT e.hizmet_kodu, h.hizmet_adi, e.adet, e.birim_fiyat, ROUND(e.adet * e.birim_fiyat, 2) AS tutar
       FROM siparis_ek_hizmet e JOIN ek_hizmet h ON h.hizmet_kodu = e.hizmet_kodu WHERE e.siparis_id = ? ORDER BY e.hizmet_kodu`, [id]);
  const tedarik = await query(
    `SELECT t.*, td.tedarikci_adi, h.hammadde_adi, h.birim
       FROM tedarik_siparisi t
       JOIN tedarikci td ON td.tedarikci_kodu = t.tedarikci_kodu
       JOIN hammadde h ON h.hammadde_kodu = t.hammadde_kodu
      WHERE t.siparis_id = ? ORDER BY t.tedarik_id`, [id]);
  const [uretim] = await query('SELECT * FROM uretim_emri WHERE siparis_id = ?', [id]);
  const [teslimat] = await query('SELECT * FROM teslimat WHERE siparis_id = ? ORDER BY teslimat_id DESC LIMIT 1', [id]);
  if (teslimat) {
    teslimat.sorunlar = await query('SELECT * FROM teslimat_sorun WHERE teslimat_id = ? ORDER BY sorun_id', [teslimat.teslimat_id]);
  }
  const [gb] = await query('SELECT * FROM geri_bildirim WHERE siparis_id = ?', [id]);
  res.json({ ...s, ...ozet, geri_bildirim: gb || null, kalemler, ek_hizmetler, ihtiyac: await S.ihtiyac(pool, id), tedarik, uretim: uretim || null, teslimat: teslimat || null });
}));

router.get('/:id/ihtiyac', wrap(async (req, res) => {
  const [s] = await query('SELECT siparis_id FROM siparis WHERE siparis_id = ?', [req.params.id]);
  if (!s) throw notFound('Siparis bulunamadi');
  const liste = await S.ihtiyac(pool, req.params.id);
  res.json({ stok_yeterli: !S.eksikVar(liste), kalemler: liste });
}));

/* ADIM 2-3 - Siparis onaylanir, hammadde ihtiyaci hesaplanir, stok kontrol edilir */
router.post('/:id/onayla', wrap(async (req, res) => {
  const sonuc = await transaction(async (conn) => {
    const sip = await S.getSiparis(conn, req.params.id, true);
    S.durumKontrol(sip, ['Teklif'], 'onaylama');
    const liste = await S.ihtiyac(conn, sip.siparis_id);
    const durum = S.eksikVar(liste) ? 'Stok Bekliyor' : 'Onaylandı';
    await conn.query('UPDATE siparis SET durum = ? WHERE siparis_id = ?', [durum, sip.siparis_id]);
    return { siparis_id: sip.siparis_id, durum, stok_yeterli: durum === 'Onaylandı',
             eksikler: liste.filter((x) => x.stok_yeterli_mi === 'Eksik') };
  });
  B.musteri(sonuc.siparis_id, 'onaylandi');
  res.json(sonuc);
}));

/* Stok durumunu tekrar kontrol et (mal kabul veya sayim sonrasi) */
router.post('/:id/stok-kontrol', wrap(async (req, res) => {
  const sonuc = await transaction(async (conn) => {
    const sip = await S.getSiparis(conn, req.params.id, true);
    S.durumKontrol(sip, ['Stok Bekliyor'], 'stok kontrolu');
    const durum = await S.bekleyenSiparisiYenidenDegerlendir(conn, sip.siparis_id);
    return { siparis_id: sip.siparis_id, durum };
  });
  res.json(sonuc);
}));

/* ADIM 4 - Eksik hammaddeler icin tedarikcilere siparis ver */
router.post('/:id/tedarik-olustur', wrap(async (req, res) => {
  const sonuc = await transaction(async (conn) => {
    const sip = await S.getSiparis(conn, req.params.id, true);
    S.durumKontrol(sip, ['Stok Bekliyor'], 'tedarik siparisi');
    const eksikler = (await S.ihtiyac(conn, sip.siparis_id)).filter((x) => x.stok_yeterli_mi === 'Eksik');
    if (!eksikler.length) throw conflict('Eksik hammadde yok; stok kontrolu yapin');

    const [acik] = await conn.query(
      `SELECT hammadde_kodu FROM tedarik_siparisi WHERE siparis_id = ? AND durum = 'Verildi'`, [sip.siparis_id]);
    const acikSet = new Set(acik.map((a) => a.hammadde_kodu));
    const [h] = await conn.query('SELECT hammadde_kodu, tedarikci_kodu FROM hammadde WHERE hammadde_kodu IN (?)',
      [eksikler.map((e) => e.hammadde_kodu)]);
    const tmap = Object.fromEntries(h.map((x) => [x.hammadde_kodu, x.tedarikci_kodu]));

    const olusan = [];
    for (const e of eksikler) {
      if (acikSet.has(e.hammadde_kodu)) continue;
      if (!tmap[e.hammadde_kodu]) throw bad(`${e.hammadde_adi} icin tedarikci tanimli degil`);
      const miktar = Math.ceil(e.eksik_miktar * 1.1 * 10) / 10; // %10 emniyet payi
      const [r] = await conn.query(
        `INSERT INTO tedarik_siparisi (tedarikci_kodu, hammadde_kodu, siparis_id, miktar, tarih, durum)
         VALUES (?, ?, ?, ?, CURDATE(), 'Verildi')`, [tmap[e.hammadde_kodu], e.hammadde_kodu, sip.siparis_id, miktar]);
      olusan.push({ tedarik_id: r.insertId, hammadde_kodu: e.hammadde_kodu, hammadde_adi: e.hammadde_adi, miktar });
    }
    return { siparis_id: sip.siparis_id, olusturulan: olusan,
             atlanan: eksikler.length - olusan.length };
  });
  res.status(201).json(sonuc);
}));

/* ADIM 5 - Mutfak is dagitimi: uretim emri olusturulur (diyet menusu siparisten alinir) */
router.post('/:id/uretim-emri', wrap(async (req, res) => {
  const sonuc = await transaction(async (conn) => {
    const sip = await S.getSiparis(conn, req.params.id, true);
    S.durumKontrol(sip, ['Onaylandı'], 'uretim emri');
    const [var_] = await conn.query('SELECT uretim_id FROM uretim_emri WHERE siparis_id = ?', [sip.siparis_id]);
    if (var_.length) throw conflict('Bu siparis icin uretim emri zaten var');
    const [r] = await conn.query(
      `INSERT INTO uretim_emri (siparis_id, diyet_ayri, durum) VALUES (?, ?, 'Planlandı')`, [sip.siparis_id, sip.diyet_var ? 1 : 0]);
    return { uretim_id: r.insertId, siparis_id: sip.siparis_id, durum: 'Planlandı' };
  });
  res.status(201).json(sonuc);
}));

/* ADIM 8 - Sevkiyati planla */
router.post('/:id/teslimat-plani', wrap(async (req, res) => {
  const b = req.body || {};
  const sonuc = await transaction(async (conn) => {
    const sip = await S.getSiparis(conn, req.params.id, true);
    S.durumKontrol(sip, ['Hazır'], 'sevkiyat planlama');
    if (!b.planlanan_zaman) throw bad('planlanan_zaman zorunludur (YYYY-AA-GG SS:DD)');
    const [var_] = await conn.query('SELECT teslimat_id FROM teslimat WHERE siparis_id = ?', [sip.siparis_id]);
    if (var_.length) throw conflict('Bu siparis icin sevkiyat zaten planlanmis');
    const [r] = await conn.query(
      `INSERT INTO teslimat (siparis_id, planlanan_zaman, durum) VALUES (?, ?, 'Planlandı')`,
      [sip.siparis_id, String(b.planlanan_zaman).replace('T', ' ')]);
    return { teslimat_id: r.insertId, siparis_id: sip.siparis_id, durum: 'Planlandı' };
  });
  res.status(201).json(sonuc);
}));

/* Iptal */
router.post('/:id/iptal', wrap(async (req, res) => {
  await transaction(async (conn) => {
    const sip = await S.getSiparis(conn, req.params.id, true);
    S.durumKontrol(sip, ['Teklif', 'Onaylandı', 'Stok Bekliyor'], 'iptal');
    await conn.query(`UPDATE siparis SET durum = 'İptal' WHERE siparis_id = ?`, [sip.siparis_id]);
    await conn.query(`UPDATE tedarik_siparisi SET durum = 'İptal' WHERE siparis_id = ? AND durum = 'Verildi'`, [sip.siparis_id]);
  });
  B.musteri(Number(req.params.id), 'iptal');
  res.json({ siparis_id: Number(req.params.id), durum: 'İptal' });
}));

module.exports = router;
