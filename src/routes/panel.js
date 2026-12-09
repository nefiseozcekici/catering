const router = require('express').Router();
const { query } = require('../db');
const { wrap } = require('../errors');

const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const TAMAMLANAN = `durum IN ('Teslim Edildi','Kapatıldı')`;

router.get('/', wrap(async (_req, res) => {
  const durumlar = await query('SELECT durum, COUNT(*) AS adet FROM siparis GROUP BY durum');
  const [kritik] = await query(`SELECT COUNT(*) AS adet FROM v_hammadde_stok_durum WHERE stok_durumu = 'KRİTİK'`);
  const kritikListe = await query(
    `SELECT hammadde_adi, grubu, mevcut_miktar, asgari_stok, birim, tedarikci_adi
       FROM v_hammadde_stok_durum WHERE stok_durumu = 'KRİTİK'
      ORDER BY (mevcut_miktar / NULLIF(asgari_stok, 0)), hammadde_adi LIMIT 8`);
  const [acikTedarik] = await query(`SELECT COUNT(*) AS adet FROM tedarik_siparisi WHERE durum = 'Verildi'`);
  const [acikSorun] = await query('SELECT COUNT(*) AS adet FROM teslimat_sorun WHERE cozuldu = 0');
  const [gb] = await query(`SELECT COUNT(*) AS adet, ROUND(AVG((lezzet_puani + teslimat_puani + hizmet_puani) / 3), 2) AS ortalama, COALESCE(SUM(yanit IS NULL), 0) AS cevapsiz FROM geri_bildirim`);
  const yaklasan = await query(
    `SELECT siparis_id, ad_firma, teslim_tarihi, teslim_saati, toplam_porsiyon, durum FROM v_siparis_ozet
      WHERE durum NOT IN ('Kapatıldı','İptal','Teslim Edildi') ORDER BY teslim_tarihi, teslim_saati LIMIT 8`);
  const tipDagilim = await query(
    `SELECT musteri_tipi, COUNT(*) AS siparis_sayisi FROM v_siparis_ozet WHERE durum <> 'İptal'
      GROUP BY musteri_tipi ORDER BY siparis_sayisi DESC`);

  // Aylik / yillik kar (tamamlanan siparisler: satis tutari eksi hammadde maliyeti)
  const aylikHam = await query(
    `SELECT DATE_FORMAT(teslim_tarihi, '%Y-%m') AS ay, ROUND(SUM(toplam_tutar - toplam_maliyet), 2) AS kar
       FROM v_siparis_ozet WHERE ${TAMAMLANAN} GROUP BY ay`);
  const harita = Object.fromEntries(aylikHam.map((x) => [x.ay, Number(x.kar)]));
  const simdi = new Date(); const aylik = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(simdi.getFullYear(), simdi.getMonth() - i, 1);
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    aylik.push({ ay: k, etiket: AYLAR[d.getMonth()] + (d.getMonth() === 0 || i === 11 ? ` ${String(d.getFullYear()).slice(2)}` : ''), kar: harita[k] || 0 });
  }
  const yillik = await query(
    `SELECT YEAR(teslim_tarihi) AS yil, ROUND(SUM(toplam_tutar - toplam_maliyet), 2) AS kar
       FROM v_siparis_ozet WHERE ${TAMAMLANAN} GROUP BY yil ORDER BY yil`);
  const buAy = harita[`${simdi.getFullYear()}-${String(simdi.getMonth() + 1).padStart(2, '0')}`] || 0;
  const buYil = Number((yillik.find((y) => y.yil === simdi.getFullYear()) || {}).kar || 0);

  res.json({
    durumlar, kritik_stok: kritik.adet, kritik_liste: kritikListe, acik_tedarik: acikTedarik.adet, acik_sorun: acikSorun.adet,
    geri_bildirim: gb, yaklasan, tipDagilim, aylik, yillik, bu_ay_kar: buAy, bu_yil_kar: buYil,
  });
}));

module.exports = router;
