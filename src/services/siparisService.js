const { transaction } = require('../db');
const { bad, notFound, conflict } = require('../errors');
const T = require('./teslimatService');

const TARIH = /^\d{4}-\d{2}-\d{2}$/;
const SAAT = /^\d{2}:\d{2}(:\d{2})?$/;

const NIHAI = ['Teslim Edildi', 'Kapatıldı', 'İptal'];

async function getSiparis(conn, id, lock = false) {
  const [rows] = await conn.query(
    `SELECT * FROM siparis WHERE siparis_id = ?${lock ? ' FOR UPDATE' : ''}`, [id]);
  if (!rows.length) throw notFound('Siparis bulunamadi');
  return rows[0];
}

/** Akis: "Hammadde ihtiyacini hesapla" + "Stok yeterli mi?" */
async function ihtiyac(conn, id) {
  const [rows] = await conn.query(
    `SELECT hammadde_kodu, hammadde_adi, birim, gerekli_miktar, mevcut_miktar, eksik_miktar, stok_yeterli_mi
       FROM v_siparis_hammadde_ihtiyac
      WHERE siparis_id = ?
      ORDER BY (stok_yeterli_mi = 'Eksik') DESC, hammadde_adi`, [id]);
  return rows;
}

const eksikVar = (liste) => liste.some((x) => x.stok_yeterli_mi === 'Eksik');

function durumKontrol(sip, izinli, islem) {
  if (!izinli.includes(sip.durum)) {
    throw conflict(`"${sip.durum}" durumundaki siparis icin "${islem}" islemi yapilamaz. ` +
      `Gecerli durumlar: ${izinli.join(', ')}`);
  }
}

/** Stokta bekleyen siparisin eksikleri giderildiyse otomatik "Onaylandı" yapar */
async function bekleyenSiparisiYenidenDegerlendir(conn, siparisId) {
  if (!siparisId) return null;
  const sip = await getSiparis(conn, siparisId, true);
  if (sip.durum !== 'Stok Bekliyor') return sip.durum;
  const liste = await ihtiyac(conn, siparisId);
  if (!eksikVar(liste)) {
    await conn.query(`UPDATE siparis SET durum = 'Onaylandı' WHERE siparis_id = ?`, [siparisId]);
    return 'Onaylandı';
  }
  return sip.durum;
}

/** Yeni siparis (Teklif). Yonetici ve musteri portali ayni kurali kullanir. */
async function olustur(b, musteriKodu, { enAzGunSonra = 0, bolgeZorunlu = false } = {}) {
  if (!musteriKodu) throw bad('musteri_kodu zorunludur');
  if (!TARIH.test(b.teslim_tarihi || '')) throw bad('Teslim tarihi geçerli değil');
  if (b.teslim_saati && !SAAT.test(b.teslim_saati)) throw bad('Teslim saati SS:DD biçiminde olmalıdır');
  if (enAzGunSonra) {
    const en_erken = new Date(Date.now() + enAzGunSonra * 864e5).toISOString().slice(0, 10);
    if (b.teslim_tarihi < en_erken) throw bad('Teslim tarihi en erken yarın olabilir');
  }
  if (!Array.isArray(b.kalemler) || !b.kalemler.length) throw bad('En az bir sipariş kalemi gerekir');

  // ayni yemek tekrar girildiyse birlestir
  const birlesik = new Map();
  for (const k of b.kalemler) {
    const adet = Number(k.porsiyon_adedi);
    if (!k.yemek_kodu || !Number.isInteger(adet) || adet <= 0) throw bad('Kalemlerde yemek kodu ve pozitif tam sayı porsiyon adedi gerekir');
    birlesik.set(k.yemek_kodu, (birlesik.get(k.yemek_kodu) || 0) + adet);
  }
  // Tekli satis yapilmaz: her kalem en az MIN_ADET porsiyon olmalidir
  for (const [kod, adet] of birlesik) {
    if (adet < T.MIN_ADET) throw bad(`Tekli satış yapılmaz: her kalem için en az ${T.MIN_ADET} porsiyon sipariş verilmelidir (${kod}: ${adet})`);
  }
  const enBuyuk = Math.max(...birlesik.values());
  const kisi = b.kisi_sayisi === undefined || b.kisi_sayisi === null || b.kisi_sayisi === '' ? (bolgeZorunlu ? NaN : enBuyuk) : Number(b.kisi_sayisi);
  if (!Number.isInteger(kisi) || kisi < T.MIN_ADET) throw bad(`Kişi sayısı en az ${T.MIN_ADET} olmalıdır`);
  if (bolgeZorunlu && (!b.il || !b.ilce)) throw bad('Teslimat için il ve ilçe seçin');

  return transaction(async (conn) => {
    const [[m]] = await conn.query('SELECT teslimat_adresi FROM musteri WHERE musteri_kodu = ?', [musteriKodu]);
    if (!m) throw notFound('Müşteri bulunamadı');
    const [yemekler] = await conn.query('SELECT yemek_kodu, satis_fiyati FROM yemek WHERE yemek_kodu IN (?)', [[...birlesik.keys()]]);
    if (yemekler.length !== birlesik.size) throw bad('Kalemlerdeki bazı yemek kodları bulunamadı');
    const fiyat = Object.fromEntries(yemekler.map((y) => [y.yemek_kodu, y.satis_fiyati]));
    // Teslimat bolgesi ve mesafeye gore ucret (50 kisiden az siparis yalnizca Izmir)
    let bolge = { il: 'İzmir', ilce: null, mesafe_km: null, ucret: 0 };
    if (b.il || b.ilce) bolge = await T.teslimatUcreti(conn, b.il, b.ilce, kisi);
    const ek = await T.ekHizmetler(conn, b.ek_hizmetler, kisi);
    const [r] = await conn.query(
      `INSERT INTO siparis (musteri_kodu, teslim_tarihi, teslim_saati, teslimat_adresi, diyet_var, durum, aciklama,
                            kisi_sayisi, il, ilce, mesafe_km, teslimat_ucreti, garson_sayisi, ek_hizmet_tutari)
       VALUES (?, ?, ?, ?, ?, 'Teklif', ?, ?, ?, ?, ?, ?, ?, ?)`,
      [musteriKodu, b.teslim_tarihi, b.teslim_saati || null,
       (b.teslimat_adresi || '').trim() || m.teslimat_adresi, b.diyet_var ? 1 : 0, (b.aciklama || '').trim() || null,
       kisi, bolge.il, bolge.ilce, bolge.mesafe_km, bolge.ucret, ek.garson, ek.toplam]);
    for (const h of ek.satirlar) {
      await conn.query('INSERT INTO siparis_ek_hizmet (siparis_id, hizmet_kodu, adet, birim_fiyat) VALUES (?, ?, ?, ?)',
        [r.insertId, h.hizmet_kodu, h.adet, h.birim_fiyat]);
    }
    for (const [kod, adet] of birlesik) {
      await conn.query('INSERT INTO siparis_kalemi (siparis_id, yemek_kodu, porsiyon_adedi, birim_fiyat) VALUES (?, ?, ?, ?)',
        [r.insertId, kod, adet, fiyat[kod]]);
    }
    return r.insertId;
  });
}

module.exports = { olustur, NIHAI, getSiparis, ihtiyac, eksikVar, durumKontrol, bekleyenSiparisiYenidenDegerlendir };
