/* Yonetici: aylik menu yonetimi (menu ekle, duzenle, yemek sec, aktif/pasif, sil) */
const router = require('express').Router();
const { query, transaction } = require('../db');
const { bad, notFound, conflict, wrap } = require('../errors');
const M = require('../services/menuService');

const DONEM = /^\d{4}-(0[1-9]|1[0-2])$/;
const trUpper = (t) => String(t).trim().toLocaleUpperCase('tr');

router.get('/', wrap(async (_req, res) => {
  res.json({ kategoriler: await M.kategoriler(), menuler: await M.liste({ hepsi: true }) });
}));

/** govdeyi dogrular, temiz nesne dondurur */
async function dogrula(conn, b) {
  const ad = String(b.menu_adi || '').trim();
  if (ad.length < 3 || ad.length > 100) throw bad('Menü adı 3-100 karakter olmalıdır');
  const kategori_id = Number(b.kategori_id);
  const [[k]] = await conn.query('SELECT kategori_id FROM menu_kategori WHERE kategori_id = ?', [kategori_id]);
  if (!k) throw bad('Geçerli bir menü kategorisi seçin');
  const fiyat = Number(b.fiyat);
  if (!(fiyat > 0)) throw bad('Kişi başı fiyat sıfırdan büyük olmalıdır');
  const donem = b.donem ? String(b.donem) : null;
  if (donem && !DONEM.test(donem)) throw bad('Dönem YYYY-AA biçiminde olmalıdır');
  const aciklama = String(b.aciklama || '').trim().slice(0, 500) || null;
  const yemekler = [...new Set((Array.isArray(b.yemekler) ? b.yemekler : []).map(String))];
  if (!yemekler.length) throw bad('Menüye en az bir yemek ekleyin');
  const [rows] = await conn.query("SELECT yemek_kodu FROM yemek WHERE yemek_kodu IN (?) AND grubu <> 'AYLIK MENÜ'", [yemekler]);
  if (rows.length !== yemekler.length) throw bad('Seçilen yemeklerden biri bulunamadı veya başka bir menüdür');
  return { ad, kategori_id, fiyat, donem, aciklama, yemekler, aktif: b.aktif === false || b.aktif === 0 || b.aktif === '0' ? 0 : 1 };
}

async function iceriginiYaz(conn, kod, yemekler) {
  await conn.query('DELETE FROM menu_icerik WHERE menu_kodu = ?', [kod]);
  for (const y of yemekler) await conn.query('INSERT INTO menu_icerik (menu_kodu, yemek_kodu, porsiyon_adedi) VALUES (?, ?, 1)', [kod, y]);
  // tum yemekler vejetaryense menu de vejetaryen sayilir
  await conn.query(
    `UPDATE yemek m SET m.vejetaryen = NOT EXISTS (SELECT 1 FROM menu_icerik mi JOIN yemek y ON y.yemek_kodu = mi.yemek_kodu
        WHERE mi.menu_kodu = m.yemek_kodu AND y.vejetaryen = 0) WHERE m.yemek_kodu = ?`, [kod]);
}

const adCakismasi = (e) => (e.code === 'ER_DUP_ENTRY' ? conflict('Bu adla başka bir menü veya yemek zaten var') : e);

router.post('/', wrap(async (req, res) => {
  try {
    const id = await transaction(async (conn) => {
      const o = await dogrula(conn, req.body || {});
      const [[son]] = await conn.query("SELECT COALESCE(MAX(CAST(SUBSTRING(yemek_kodu, 4) AS UNSIGNED)), 0) AS n FROM yemek WHERE yemek_kodu LIKE 'AM-%'");
      const kod = `AM-${String(son.n + 1).padStart(3, '0')}`;
      await conn.query(`INSERT INTO yemek (yemek_kodu, yemek_adi, grubu, birim, satis_fiyati) VALUES (?, ?, 'AYLIK MENÜ', 'PORSİYON', ?)`, [kod, trUpper(o.ad), o.fiyat]);
      const [r] = await conn.query(
        'INSERT INTO aylik_menu (kategori_id, yemek_kodu, menu_adi, aciklama, donem, min_kisi, aktif) VALUES (?, ?, ?, ?, ?, 10, ?)',
        [o.kategori_id, kod, o.ad, o.aciklama, o.donem, o.aktif]);
      await iceriginiYaz(conn, kod, o.yemekler);
      return r.insertId;
    });
    res.status(201).json({ menu_id: id });
  } catch (e) { throw adCakismasi(e); }
}));

router.put('/:id', wrap(async (req, res) => {
  try {
    await transaction(async (conn) => {
      const [[m]] = await conn.query('SELECT yemek_kodu FROM aylik_menu WHERE menu_id = ? FOR UPDATE', [req.params.id]);
      if (!m) throw notFound('Menü bulunamadı');
      const o = await dogrula(conn, req.body || {});
      await conn.query('UPDATE yemek SET yemek_adi = ?, satis_fiyati = ? WHERE yemek_kodu = ?', [trUpper(o.ad), o.fiyat, m.yemek_kodu]);
      await conn.query('UPDATE aylik_menu SET kategori_id = ?, menu_adi = ?, aciklama = ?, donem = ?, aktif = ? WHERE menu_id = ?',
        [o.kategori_id, o.ad, o.aciklama, o.donem, o.aktif, req.params.id]);
      await iceriginiYaz(conn, m.yemek_kodu, o.yemekler);
    });
    res.json({ menu_id: Number(req.params.id) });
  } catch (e) { throw adCakismasi(e); }
}));

router.patch('/:id/aktif', wrap(async (req, res) => {
  const aktif = req.body && req.body.aktif ? 1 : 0;
  const r = await query('UPDATE aylik_menu SET aktif = ? WHERE menu_id = ?', [aktif, req.params.id]);
  if (!r.affectedRows) throw notFound('Menü bulunamadı');
  res.json({ menu_id: Number(req.params.id), aktif: !!aktif });
}));

router.delete('/:id', wrap(async (req, res) => {
  await transaction(async (conn) => {
    const [[m]] = await conn.query('SELECT yemek_kodu FROM aylik_menu WHERE menu_id = ? FOR UPDATE', [req.params.id]);
    if (!m) throw notFound('Menü bulunamadı');
    const [[k]] = await conn.query('SELECT COUNT(*) AS n FROM siparis_kalemi WHERE yemek_kodu = ?', [m.yemek_kodu]);
    if (k.n) throw conflict('Bu menü siparişlerde kullanıldığı için silinemez. Bunun yerine pasif yapabilirsiniz');
    await conn.query('DELETE FROM yemek WHERE yemek_kodu = ?', [m.yemek_kodu]);
  });
  res.json({ silindi: true });
}));

module.exports = router;
