const router = require('express').Router();
const { query, transaction } = require('../db');
const { bad, HttpError, wrap } = require('../errors');
const A = require('../auth');
const B = require('../services/bildirim');

/* Giris: rol sekmesi (admin / musteri) hesabin rolu ile eslesmelidir */
router.post('/giris', wrap(async (req, res) => {
  const { kullanici_adi, sifre, rol } = req.body || {};
  if (!kullanici_adi || !sifre || !['admin', 'musteri'].includes(rol)) throw bad('Kullanıcı adı, şifre ve giriş türü zorunludur');
  const anahtar = `${req.ip}|${String(kullanici_adi).toLowerCase()}`;
  A.denemeKontrol(anahtar);
  const [k] = await query('SELECT * FROM kullanici WHERE kullanici_adi = ? AND aktif = 1', [String(kullanici_adi).trim()]);
  const dogru = k && k.rol === rol && A.sifreDogru(String(sifre), k.sifre_hash);
  A.denemeKaydet(anahtar, !!dogru);
  if (!dogru) throw new HttpError(401, 'Kullanıcı adı veya şifre hatalı');
  A.cerezYaz(res, A.tokenUret(k));
  res.json({ rol: k.rol, ad: k.ad_soyad, yonlendir: k.rol === 'admin' ? '/admin.html' : '/musteri.html' });
}));

router.post('/cikis', (_req, res) => { A.cerezSil(res); res.json({ tamam: true }); });

router.get('/ben', (req, res) => {
  if (!req.kullanici) throw new HttpError(401, 'Oturum açılmamış');
  res.json(req.kullanici);
});

/* Musteri kaydi: musteri kaydi + giris hesabi birlikte olusur */
router.post('/kayit', wrap(async (req, res) => {
  const b = req.body || {};
  const t = (k) => (typeof b[k] === 'string' ? b[k].trim() : '');
  const tip = t('musteri_tipi');
  if (!['Bireysel', 'Kurumsal'].includes(tip)) throw bad('Hesap türü Bireysel veya Kurumsal olmalıdır');
  const f = { musteri_tipi: tip, telefon: t('telefon'), teslimat_adresi: '' }; // adres siparis verirken istenir
  if (tip === 'Kurumsal') {
    f.ad_firma = t('ad_firma'); f.yetkili_kisi = t('yetkili_kisi');
    if (!f.ad_firma) throw bad('Şirket adı zorunludur');
    if (!f.yetkili_kisi) throw bad('Yetkili kişi zorunludur');
  } else {
    f.ad_firma = f.yetkili_kisi = t('ad_soyad');
    if (!f.ad_firma) throw bad('Ad soyad zorunludur');
  }
  if (!f.telefon) throw bad('Telefon zorunludur');
  const eposta = String(b.eposta || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eposta)) throw bad('Geçerli bir e-posta adresi girin');
  f.eposta = eposta;
  const kadi = String(b.kullanici_adi || '').trim();
  if (!/^[A-Za-z0-9._-]{4,30}$/.test(kadi)) throw bad('Kullanıcı adı 4-30 karakter olmalı (harf, rakam, nokta, tire, alt çizgi)');
  if (String(b.sifre || '').length < 6) throw bad('Şifre en az 6 karakter olmalıdır');

  const sonuc = await transaction(async (conn) => {
    const [[var_]] = await conn.query('SELECT COUNT(*) AS n FROM kullanici WHERE kullanici_adi = ?', [kadi]);
    if (var_.n) throw new HttpError(409, 'Bu kullanıcı adı kullanılıyor');
    const [[{ n }]] = await conn.query(`SELECT COALESCE(MAX(CAST(SUBSTRING(musteri_kodu, 4) AS UNSIGNED)), 0) + 1 AS n FROM musteri`);
    const kod = 'MS-' + String(n).padStart(3, '0');
    await conn.query('INSERT INTO musteri SET musteri_kodu = ?, ?', [kod, f]);
    await conn.query(`INSERT INTO kullanici (kullanici_adi, sifre_hash, rol, ad_soyad, musteri_kodu) VALUES (?, ?, 'musteri', ?, ?)`,
      [kadi, A.sifreHash(String(b.sifre)), f.yetkili_kisi, kod]);
    return kod;
  });
  B.kayit(sonuc, kadi);
  res.status(201).json({ musteri_kodu: sonuc, kullanici_adi: kadi });
}));

module.exports = router;
