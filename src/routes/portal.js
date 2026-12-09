/* Musteri portali API'si: yalnizca giris yapmis musterinin KENDI verilerine erisir. */
const router = require('express').Router();
const { query, transaction } = require('../db');
const { bad, notFound, conflict, wrap } = require('../errors');
const A = require('../auth');
const S = require('../services/siparisService');
const B = require('../services/bildirim');
const { kategori } = require('../services/kategori');

const mk = (req) => req.kullanici.musteri_kodu;

router.get('/ben', wrap(async (req, res) => {
  const [m] = await query(
    `SELECT m.*, k.kullanici_adi, k.olusturma AS uyelik_tarihi
       FROM musteri m LEFT JOIN kullanici k ON k.musteri_kodu = m.musteri_kodu WHERE m.musteri_kodu = ?`, [mk(req)]);
  if (!m) throw notFound('Müşteri kaydı bulunamadı');
  res.json(m);
}));

/* Hesap ayarlari: iletisim ve kimlik bilgileri. Kullanici adi ve musteri kodu degistirilemez. */
router.put('/ben', wrap(async (req, res) => {
  const b = req.body || {};
  const t = (k) => (typeof b[k] === 'string' ? b[k].trim() : '');
  const [m] = await query('SELECT * FROM musteri WHERE musteri_kodu = ?', [mk(req)]);
  if (!m) throw notFound('Müşteri kaydı bulunamadı');
  const f = {};
  const eposta = t('eposta');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eposta)) throw bad('Geçerli bir e-posta adresi girin');
  f.eposta = eposta;
  const telefon = t('telefon');
  if (telefon.replace(/\D/g, '').length < 10 || !/^[0-9 +()-]{10,20}$/.test(telefon)) throw bad('Geçerli bir telefon numarası girin (örn. 0532 123 45 67)');
  f.telefon = telefon;
  const yetkili = t('yetkili_kisi');
  if (yetkili.length < 2) throw bad(m.musteri_tipi === 'Bireysel' ? 'Ad soyad zorunludur' : 'Yetkili kişi zorunludur');
  f.yetkili_kisi = yetkili;
  if (m.musteri_tipi === 'Bireysel') f.ad_firma = yetkili;           // bireysel hesapta ad ve kayit adi aynidir
  else { const af = t('ad_firma'); if (af.length < 2) throw bad('Şirket adı zorunludur'); f.ad_firma = af; }
  const adres = t('teslimat_adresi');
  if (adres.length > 255) throw bad('Adres en fazla 255 karakter olabilir');
  f.teslimat_adresi = adres;
  await transaction(async (conn) => {
    await conn.query('UPDATE musteri SET ? WHERE musteri_kodu = ?', [f, mk(req)]);
    await conn.query('UPDATE kullanici SET ad_soyad = ? WHERE musteri_kodu = ?', [f.yetkili_kisi, mk(req)]);
  });
  const [k] = await query('SELECT * FROM kullanici WHERE musteri_kodu = ?', [mk(req)]);
  if (k) A.cerezYaz(res, A.tokenUret(k));                           // oturumdaki ad guncel kalsin
  const [yeni] = await query('SELECT m.*, k.kullanici_adi FROM musteri m LEFT JOIN kullanici k ON k.musteri_kodu = m.musteri_kodu WHERE m.musteri_kodu = ?', [mk(req)]);
  res.json(yeni);
}));

router.post('/sifre', wrap(async (req, res) => {
  const { mevcut, yeni } = req.body || {};
  const [k] = await query('SELECT * FROM kullanici WHERE musteri_kodu = ? AND aktif = 1', [mk(req)]);
  if (!k) throw notFound('Hesap bulunamadı');
  const anahtar = `${req.ip}|sifre|${k.kullanici_adi}`;
  A.denemeKontrol(anahtar);
  const dogru = A.sifreDogru(String(mevcut || ''), k.sifre_hash);
  A.denemeKaydet(anahtar, dogru);
  if (!dogru) throw bad('Mevcut şifre hatalı');
  if (String(yeni || '').length < 6) throw bad('Yeni şifre en az 6 karakter olmalıdır');
  if (String(yeni) === String(mevcut)) throw bad('Yeni şifre mevcut şifreden farklı olmalıdır');
  await query('UPDATE kullanici SET sifre_hash = ? WHERE kullanici_id = ?', [A.sifreHash(String(yeni)), k.kullanici_id]);
  res.json({ tamam: true });
}));

/* Menu: maliyet bilgisi musteriye gosterilmez */
router.get('/menu', wrap(async (_req, res) => {
  res.json(await query(
    `SELECT y.yemek_kodu, y.yemek_adi, y.grubu, y.turu, y.satis_fiyati, y.vejetaryen,
            (SELECT GROUP_CONCAT(yk.yemek_adi ORDER BY yk.yemek_adi SEPARATOR ', ')
               FROM menu_icerik mi JOIN yemek yk ON yk.yemek_kodu = mi.yemek_kodu
              WHERE mi.menu_kodu = y.yemek_kodu) AS icerik
       FROM yemek y WHERE y.satis_fiyati > 0 AND y.grubu <> 'AYLIK MENÜ' ORDER BY y.grubu, y.yemek_adi`)
    .then((l) => l.map((y) => ({ ...y, kategori: kategori(y) }))));
}));

router.post('/siparisler', wrap(async (req, res) => {
  const b = req.body || {};
  const detay = String(b.adres_detay || '').trim();
  if (detay.length < 5) throw bad('Açık adresi yazın (mahalle, sokak, bina ve kapı no)');
  if (!b.il || !b.ilce) throw bad('Teslimat için il ve ilçe seçin');
  const adres = `${detay}, ${b.ilce} / ${b.il}`;
  const id = await S.olustur({ ...b, teslimat_adresi: adres }, mk(req), { enAzGunSonra: 1, bolgeZorunlu: true });
  // Kayit sirasinda adres alinmadigi icin ilk siparisteki adres musteri kaydina da islenir
  await query(`UPDATE musteri SET teslimat_adresi = ? WHERE musteri_kodu = ? AND (teslimat_adresi IS NULL OR teslimat_adresi = '')`, [adres, mk(req)]);
  B.yonetici(id, 'yeni');
  B.musteri(id, 'alindi');
  res.status(201).json({ siparis_id: id, durum: 'Teklif' });
}));

router.get('/siparisler', wrap(async (req, res) => {
  res.json(await query(
    `SELECT s.siparis_id, s.siparis_tarihi, s.teslim_tarihi, s.teslim_saati, s.durum,
            o.toplam_porsiyon, o.toplam_tutar, (g.geri_bildirim_id IS NOT NULL) AS geri_bildirim_var
       FROM siparis s
       JOIN v_siparis_ozet o ON o.siparis_id = s.siparis_id
       LEFT JOIN geri_bildirim g ON g.siparis_id = s.siparis_id
      WHERE s.musteri_kodu = ? ORDER BY s.siparis_id DESC`, [mk(req)]));
}));

async function kendiSiparisi(req, id) {
  const [s] = await query(
    `SELECT s.siparis_id, s.siparis_tarihi, s.teslim_tarihi, s.teslim_saati, s.teslimat_adresi, s.diyet_var, s.durum, s.aciklama,
            s.kisi_sayisi, s.il, s.ilce, s.mesafe_km, s.teslimat_ucreti, s.garson_sayisi, s.ek_hizmet_tutari
       FROM siparis s WHERE s.siparis_id = ? AND s.musteri_kodu = ?`, [id, mk(req)]);
  if (!s) throw notFound('Sipariş bulunamadı');
  return s;
}

router.get('/siparisler/:id', wrap(async (req, res) => {
  const s = await kendiSiparisi(req, req.params.id);
  s.kalemler = await query(
    `SELECT y.yemek_adi, k.porsiyon_adedi, k.birim_fiyat, ROUND(k.porsiyon_adedi * k.birim_fiyat, 2) AS tutar
       FROM siparis_kalemi k JOIN yemek y ON y.yemek_kodu = k.yemek_kodu
      WHERE k.siparis_id = ? ORDER BY y.yemek_adi`, [s.siparis_id]);
  s.toplam_tutar = s.kalemler.reduce((a, k) => a + k.tutar, 0);
  s.toplam_porsiyon = s.kalemler.reduce((a, k) => a + k.porsiyon_adedi, 0);
  s.ek_hizmetler = await query(
    `SELECT e.hizmet_kodu, h.hizmet_adi, e.adet, e.birim_fiyat, ROUND(e.adet * e.birim_fiyat, 2) AS tutar
       FROM siparis_ek_hizmet e JOIN ek_hizmet h ON h.hizmet_kodu = e.hizmet_kodu WHERE e.siparis_id = ? ORDER BY e.hizmet_kodu`, [s.siparis_id]);
  s.genel_toplam = s.toplam_tutar + (s.teslimat_ucreti || 0) + (s.ek_hizmet_tutari || 0);
  const [t] = await query('SELECT durum, planlanan_zaman, teslim_zamani FROM teslimat WHERE siparis_id = ? ORDER BY teslimat_id DESC LIMIT 1', [s.siparis_id]);
  s.teslimat = t || null;
  const [g] = await query('SELECT * FROM geri_bildirim WHERE siparis_id = ?', [s.siparis_id]);
  s.geri_bildirim = g || null;
  res.json(s);
}));

/* Yalnizca onaylanmamis (Teklif) siparis musteri tarafindan iptal edilebilir */
router.post('/siparisler/:id/iptal', wrap(async (req, res) => {
  await transaction(async (conn) => {
    const [[s]] = await conn.query('SELECT * FROM siparis WHERE siparis_id = ? AND musteri_kodu = ? FOR UPDATE', [req.params.id, mk(req)]);
    if (!s) throw notFound('Sipariş bulunamadı');
    if (s.durum !== 'Teklif') throw conflict('Onaylanmış sipariş portaldan iptal edilemez. Lütfen bizimle iletişime geçin');
    await conn.query(`UPDATE siparis SET durum = 'İptal' WHERE siparis_id = ?`, [s.siparis_id]);
  });
  B.musteri(Number(req.params.id), 'iptal');
  B.yonetici(Number(req.params.id), 'iptal');
  res.json({ durum: 'İptal' });
}));

/* Siparis sonrasi geri bildirim: teslim edilmis siparis icin bir kez */
router.post('/siparisler/:id/geri-bildirim', wrap(async (req, res) => {
  const b = req.body || {};
  const puan = (v, ad) => { const n = Number(v); if (!Number.isInteger(n) || n < 1 || n > 5) throw bad(`${ad} 1 ile 5 arasında olmalıdır`); return n; };
  const lezzet = puan(b.lezzet_puani, 'Lezzet puanı'), teslimat = puan(b.teslimat_puani, 'Teslimat puanı'), hizmet = puan(b.hizmet_puani, 'Hizmet puanı');
  const yorum = String(b.yorum || '').trim();
  if (yorum.length > 1000) throw bad('Yorum en fazla 1000 karakter olabilir');
  const s = await kendiSiparisi(req, req.params.id);
  if (!['Teslim Edildi', 'Kapatıldı'].includes(s.durum)) throw conflict('Geri bildirim yalnızca teslim edilen siparişler için verilebilir');
  const var_ = await query('SELECT geri_bildirim_id FROM geri_bildirim WHERE siparis_id = ?', [s.siparis_id]);
  if (var_.length) throw conflict('Bu sipariş için zaten geri bildirim verdiniz');
  await query(
    `INSERT INTO geri_bildirim (siparis_id, musteri_kodu, lezzet_puani, teslimat_puani, hizmet_puani, yorum) VALUES (?, ?, ?, ?, ?, ?)`,
    [s.siparis_id, mk(req), lezzet, teslimat, hizmet, yorum || null]);
  res.status(201).json({ tamam: true });
}));

router.get('/geri-bildirimler', wrap(async (req, res) => {
  res.json(await query(
    `SELECT g.*, s.teslim_tarihi FROM geri_bildirim g JOIN siparis s ON s.siparis_id = g.siparis_id
      WHERE g.musteri_kodu = ? ORDER BY g.olusturma DESC`, [mk(req)]));
}));

module.exports = router;
