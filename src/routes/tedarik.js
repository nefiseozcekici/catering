const router = require('express').Router();
const { query, transaction } = require('../db');
const { bad, notFound, conflict, wrap } = require('../errors');
const S = require('../services/siparisService');

router.get('/', wrap(async (req, res) => {
  const { durum } = req.query;
  res.json(await query(
    `SELECT t.*, td.tedarikci_adi, h.hammadde_adi, h.birim
       FROM tedarik_siparisi t
       JOIN tedarikci td ON td.tedarikci_kodu = t.tedarikci_kodu
       JOIN hammadde h ON h.hammadde_kodu = t.hammadde_kodu
      ${durum ? 'WHERE t.durum = ?' : ''}
      ORDER BY (t.durum = 'Verildi') DESC, t.tarih DESC, t.tedarik_id DESC`, durum ? [durum] : []));
}));

/* Siparise bagli olmayan serbest tedarik siparisi */
router.post('/', wrap(async (req, res) => {
  const b = req.body || {};
  const miktar = Number(b.miktar);
  if (!b.hammadde_kodu || !(miktar > 0)) throw bad('hammadde_kodu ve pozitif miktar zorunludur');
  const [h] = await query('SELECT tedarikci_kodu FROM hammadde WHERE hammadde_kodu = ?', [b.hammadde_kodu]);
  if (!h) throw notFound('Hammadde bulunamadi');
  const tk = b.tedarikci_kodu || h.tedarikci_kodu;
  if (!tk) throw bad('Tedarikci belirtilmedi');
  const r = await query(
    `INSERT INTO tedarik_siparisi (tedarikci_kodu, hammadde_kodu, siparis_id, miktar, tarih, durum)
     VALUES (?, ?, ?, ?, CURDATE(), 'Verildi')`, [tk, b.hammadde_kodu, b.siparis_id || null, miktar]);
  res.status(201).json({ tedarik_id: r.insertId });
}));

/* ADIM 4b - Mal kabul: stok artar, bekleyen siparis yeniden degerlendirilir */
router.post('/:id/teslim-al', wrap(async (req, res) => {
  const sonuc = await transaction(async (conn) => {
    const [[t]] = await conn.query('SELECT * FROM tedarik_siparisi WHERE tedarik_id = ? FOR UPDATE', [req.params.id]);
    if (!t) throw notFound('Tedarik siparisi bulunamadi');
    if (t.durum !== 'Verildi') throw conflict(`Siparis "${t.durum}" durumunda; mal kabul yapilamaz`);
    await conn.query(`UPDATE tedarik_siparisi SET durum = 'Teslim Alındı', teslim_alma_tarihi = CURDATE() WHERE tedarik_id = ?`, [t.tedarik_id]);
    await conn.query('UPDATE hammadde SET mevcut_miktar = mevcut_miktar + ? WHERE hammadde_kodu = ?', [t.miktar, t.hammadde_kodu]);
    const yeniDurum = await S.bekleyenSiparisiYenidenDegerlendir(conn, t.siparis_id);
    return { tedarik_id: t.tedarik_id, durum: 'Teslim Alındı', siparis_durumu: yeniDurum };
  });
  res.json(sonuc);
}));

router.post('/:id/iptal', wrap(async (req, res) => {
  const r = await query(`UPDATE tedarik_siparisi SET durum = 'İptal' WHERE tedarik_id = ? AND durum = 'Verildi'`, [req.params.id]);
  if (!r.affectedRows) throw conflict('Yalnizca "Verildi" durumundaki siparis iptal edilebilir');
  res.json({ tedarik_id: Number(req.params.id), durum: 'İptal' });
}));

module.exports = router;
