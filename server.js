const path = require('path');
const express = require('express');
const { pool } = require('./src/db');
const { oturumOku, rolGerekli } = require('./src/auth');

const app = express();
app.use(express.json());
app.use(oturumOku);

/* ---- Herkese acik ---- */
app.use('/api/auth', require('./src/routes/auth'));
app.get('/api/saglik', async (_req, res) => {
  try { await pool.query('SELECT 1'); res.json({ durum: 'ok', veritabani: 'bagli' }); }
  catch (e) { res.status(503).json({ durum: 'hata', veritabani: e.code || e.message }); }
});

app.use('/api/acik', require('./src/routes/acik'));

/* ---- Musteri portali (rol: musteri) ---- */
app.use('/api/portal', rolGerekli('musteri'), require('./src/routes/portal'));

/* ---- Yonetim paneli (rol: admin) ---- */
app.use('/api', rolGerekli('admin'));
app.use('/api', require('./src/routes/referans'));
app.use('/api/panel', require('./src/routes/panel'));
app.use('/api/siparisler', require('./src/routes/siparisler'));
app.use('/api/menuler', require('./src/routes/menuler'));
app.use('/api/analiz', require('./src/routes/analiz'));
app.use('/api/tedarik', require('./src/routes/tedarik'));
app.use('/api/uretim', require('./src/routes/uretim'));
app.use('/api/teslimat', require('./src/routes/teslimat'));
app.use('/api/geri-bildirimler', require('./src/routes/geribildirim'));
app.use('/api/eposta-kayitlari', require('./src/routes/eposta'));

app.use('/api', (_req, res) => res.status(404).json({ hata: 'Böyle bir API yolu yok' }));

/* ---- Sayfalar: rol kontrolu sunucuda yapilir ---- */
const sayfa = (dosya) => (_req, res) => res.sendFile(path.join(__dirname, 'public', dosya));
const hedef = (rol) => (rol === 'admin' ? '/admin.html' : '/musteri.html');
app.get('/', (req, res) => (req.kullanici ? res.redirect(hedef(req.kullanici.rol)) : sayfa('anasayfa.html')(req, res)));
app.get(['/giris', '/index.html'], (req, res) => res.redirect(req.kullanici ? hedef(req.kullanici.rol) : '/#hesap'));
app.get('/admin.html', (req, res) => (req.kullanici && req.kullanici.rol === 'admin' ? sayfa('admin.html')(req, res) : res.redirect('/')));
app.get('/musteri.html', (req, res) => (req.kullanici && req.kullanici.rol === 'musteri' ? sayfa('musteri.html')(req, res) : res.redirect('/')));
app.use(express.static(path.join(__dirname, 'public'), { index: false }));

/* ---- Merkezi hata yakalayici ---- */
const BAGLANTI = ['ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST'];
app.use((err, _req, res, _next) => {
  if (err.status) return res.status(err.status).json({ hata: err.message });
  const kod = err.code || '';
  if (kod === 'ER_ROW_IS_REFERENCED_2' || kod === 'ER_ROW_IS_REFERENCED')
    return res.status(409).json({ hata: 'Bu kayıt başka kayıtlarla ilişkili olduğu için silinemez' });
  if (kod === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ hata: 'İlişkili kayıt bulunamadı (geçersiz kod)' });
  if (kod === 'ER_DUP_ENTRY') return res.status(409).json({ hata: 'Bu kayıt zaten mevcut' });
  console.error(err);
  if (BAGLANTI.includes(kod) || kod.startsWith('ER_ACCESS_DENIED') || kod === 'ER_NOT_SUPPORTED_AUTH_MODE' || kod === 'ER_BAD_DB_ERROR')
    return res.status(503).json({ hata: `Veritabanına bağlanılamadı (${kod}). MySQL'in çalıştığını ve .env içindeki DB_USER, DB_PASSWORD, DB_NAME değerlerini kontrol edin`, hata_kodu: kod });
  if (kod === 'ER_NO_SUCH_TABLE' || kod === 'ER_VIEW_INVALID' || kod === 'ER_BAD_FIELD_ERROR')
    return res.status(500).json({ hata: `Veritabanı şeması eksik veya eski (${kod}). db/catering_db.sql dosyasını yeniden içe aktarın`, hata_kodu: kod, ayrinti: err.sqlMessage });
  res.status(500).json({ hata: 'Sunucu hatası' + (kod ? ` (${kod})` : ''), hata_kodu: kod || undefined, ayrinti: err.sqlMessage || err.message });
});

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, () => console.log(`Catering sistemi çalışıyor: http://localhost:${PORT}`));
