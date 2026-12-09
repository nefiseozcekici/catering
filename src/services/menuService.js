/* Aylik menuler: kategori, yemekler ve malzemeler (recete) bilgisini birlestirir */
const { query } = require('../db');
const { kategori: yemekKategori } = require('./kategori');

const BIRIM = { KG: ['g', 1000], LT: ['ml', 1000] };
function miktarYaz(miktar, birim) {
  const b = BIRIM[String(birim).toUpperCase()];
  if (b) { const v = Math.round(miktar * b[1] * 10) / 10; return `${String(v).replace('.', ',')} ${b[0]}`; }
  const v = Math.round(miktar * 100) / 100; return `${String(v).replace('.', ',')} ${String(birim).toLocaleLowerCase('tr')}`;
}
const ROL = { 'Çorbalar': 1, 'Et Yemekleri': 2, 'Tavuk ve Balık': 2, 'Sebze ve Baklagil': 3, 'Pilav': 4, 'Makarna': 4, 'Salata ve Mezeler': 5,
  'Börek ve Hamur İşi': 6, 'Kahvaltı': 0, 'Tatlılar': 7, 'Meyve ve Komposto': 8, 'İçecek ve Diğer': 9, 'Tabldot Menüler': 9 };
const ROL_AD = { 0: 'Kahvaltılık', 1: 'Çorba', 2: 'Ana yemek', 3: 'Ana yemek', 4: 'Pilav / makarna', 5: 'Salata ve mezeler', 6: 'Börek, ekmek ve hamur işi', 7: 'Tatlı', 8: 'Meyve ve komposto', 9: 'İçecek ve diğer' };

/** hepsi=true ise pasif ve donemi gecmis menuler de gelir (yonetici) */
async function liste({ hepsi = false, kategoriId = null } = {}) {
  const kosul = [], p = [];
  if (!hepsi) kosul.push("m.aktif = 1 AND (m.donem IS NULL OR m.donem = DATE_FORMAT(CURDATE(), '%Y-%m'))");
  if (kategoriId) { kosul.push('m.kategori_id = ?'); p.push(kategoriId); }
  const menuler = await query(
    `SELECT m.menu_id, m.kategori_id, k.kategori_adi, m.yemek_kodu, m.menu_adi, m.aciklama, m.donem, m.min_kisi, m.aktif,
            y.satis_fiyati AS fiyat, y.vejetaryen
       FROM aylik_menu m JOIN menu_kategori k ON k.kategori_id = m.kategori_id JOIN yemek y ON y.yemek_kodu = m.yemek_kodu
      ${kosul.length ? 'WHERE ' + kosul.join(' AND ') : ''} ORDER BY m.kategori_id, m.menu_id`, p);
  if (!menuler.length) return [];
  const kodlar = menuler.map((m) => m.yemek_kodu);
  const yem = await query(
    `SELECT mi.menu_kodu, y.yemek_kodu, y.yemek_adi, y.grubu, y.vejetaryen
       FROM menu_icerik mi JOIN yemek y ON y.yemek_kodu = mi.yemek_kodu WHERE mi.menu_kodu IN (?) ORDER BY y.yemek_adi`, [kodlar]);
  const mal = yem.length ? await query(
    `SELECT r.yemek_kodu, h.hammadde_adi, h.birim, r.miktar FROM recete r JOIN hammadde h ON h.hammadde_kodu = r.hammadde_kodu
      WHERE r.yemek_kodu IN (?) ORDER BY r.miktar DESC`, [[...new Set(yem.map((y) => y.yemek_kodu))]]) : [];
  const malBy = {};
  for (const r of mal) (malBy[r.yemek_kodu] ||= []).push({ ad: r.hammadde_adi, miktar: miktarYaz(r.miktar, r.birim) });
  const yemBy = {};
  for (const y of yem) {
    const kat = yemekKategori(y); const rol = ROL[kat] ?? 9;
    (yemBy[y.menu_kodu] ||= []).push({ yemek_kodu: y.yemek_kodu, ad: y.yemek_adi, vejetaryen: !!y.vejetaryen, rol, rol_adi: ROL_AD[rol], malzemeler: malBy[y.yemek_kodu] || [] });
  }
  return menuler.map((m) => ({ ...m, vejetaryen: !!m.vejetaryen, aktif: !!m.aktif,
    yemekler: (yemBy[m.yemek_kodu] || []).sort((a, b) => a.rol - b.rol || a.ad.localeCompare(b.ad, 'tr')) }));
}

const kategoriler = () => query('SELECT kategori_id, kategori_adi, aciklama FROM menu_kategori ORDER BY kategori_id');

module.exports = { liste, kategoriler, miktarYaz };
