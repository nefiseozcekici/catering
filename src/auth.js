const crypto = require('crypto');
const { HttpError } = require('./errors');

// Oturum imzalama anahtari. .env icinde SESSION_SECRET tanimlanmazsa her acilista rastgele uretilir
// (sunucu yeniden baslayinca herkes cikis yapmis olur).
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const COOKIE = 'oturum';
const SURE_SN = 8 * 60 * 60;

/* ------------------------------ Sifre ------------------------------ */
function sifreHash(sifre) {
  const salt = crypto.randomBytes(16);
  const h = crypto.scryptSync(sifre, salt, 64);
  return `scrypt$${salt.toString('hex')}$${h.toString('hex')}`;
}
function sifreDogru(sifre, kayit) {
  const [alg, salt, hash] = String(kayit || '').split('$');
  if (alg !== 'scrypt' || !salt || !hash) return false;
  const h = crypto.scryptSync(sifre, Buffer.from(salt, 'hex'), 64);
  const b = Buffer.from(hash, 'hex');
  return h.length === b.length && crypto.timingSafeEqual(h, b);
}

/* --------------------------- Imzali oturum --------------------------- */
const imza = (data) => crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
function tokenUret(kullanici) {
  const payload = Buffer.from(JSON.stringify({
    id: kullanici.kullanici_id, rol: kullanici.rol, ad: kullanici.ad_soyad,
    mk: kullanici.musteri_kodu || null, exp: Math.floor(Date.now() / 1000) + SURE_SN,
  })).toString('base64url');
  return `${payload}.${imza(payload)}`;
}
function tokenCoz(token) {
  const [payload, sig] = String(token || '').split('.');
  if (!payload || !sig) return null;
  const beklenen = imza(payload);
  if (sig.length !== beklenen.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(beklenen))) return null;
  try {
    const p = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return p.exp > Date.now() / 1000 ? p : null;
  } catch { return null; }
}
function cerezOku(req, ad) {
  for (const parca of String(req.headers.cookie || '').split(';')) {
    const i = parca.indexOf('=');
    if (i > 0 && parca.slice(0, i).trim() === ad) return decodeURIComponent(parca.slice(i + 1).trim());
  }
  return null;
}
const cerezYaz = (res, token) => res.setHeader('Set-Cookie', `${COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SURE_SN}`);
const cerezSil = (res) => res.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);

/* ---------------------------- Ara katmanlar ---------------------------- */
function oturumOku(req, _res, next) {
  const p = tokenCoz(cerezOku(req, COOKIE));
  req.kullanici = p ? { id: p.id, rol: p.rol, ad: p.ad, musteri_kodu: p.mk } : null;
  next();
}
const rolGerekli = (rol) => (req, _res, next) => {
  if (!req.kullanici) return next(new HttpError(401, 'Oturum açmanız gerekiyor'));
  if (req.kullanici.rol !== rol) return next(new HttpError(403, 'Bu işlem için yetkiniz yok'));
  next();
};

/* Kaba kuvvet korumasi: ayni IP + kullanici adi icin 10 basarisiz deneme / 15 dk */
const denemeler = new Map();
function denemeKontrol(anahtar) {
  const k = denemeler.get(anahtar);
  if (k && k.sayi >= 10 && Date.now() - k.ilk < 15 * 60e3) throw new HttpError(429, 'Çok fazla başarısız deneme. Lütfen 15 dakika sonra tekrar deneyin');
}
function denemeKaydet(anahtar, basarili) {
  if (basarili) return denemeler.delete(anahtar);
  const k = denemeler.get(anahtar);
  if (!k || Date.now() - k.ilk > 15 * 60e3) denemeler.set(anahtar, { sayi: 1, ilk: Date.now() });
  else k.sayi++;
}

/* E-postadaki geri bildirim baglantisi icin imzali anahtar (giris gerektirmez) */
const TOKEN_SECRET = process.env.SESSION_SECRET || crypto.createHash('sha256').update(`${process.env.DB_PASSWORD || ''}|${process.env.SMTP_PASS || ''}|firuz`).digest('hex');
const gbImza = (id) => crypto.createHmac('sha256', TOKEN_SECRET).update('gb:' + id).digest('base64url').slice(0, 24);
const gbToken = (id) => `${id}.${gbImza(id)}`;
function gbTokenCoz(t) {
  const [id, sig] = String(t || '').split('.');
  if (!/^\d{1,9}$/.test(id || '') || !sig) return null;
  const b = gbImza(id);
  return sig.length === b.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(b)) ? Number(id) : null;
}

module.exports = { gbToken, gbTokenCoz, sifreHash, sifreDogru, tokenUret, cerezYaz, cerezSil, oturumOku, rolGerekli, denemeKontrol, denemeKaydet };
