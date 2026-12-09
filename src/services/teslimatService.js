/* Teslimat bolgesi, mesafeye gore ucret, garson sayisi ve ek hizmet hesaplari (tek yerde, sunucuda) */
const { bad } = require('../errors');

const MIN_ADET = 10;          // en az porsiyon / kisi (tekli satis yapilmaz)
const IL_ICI_ESIK = 50;       // bu kisi sayisinin altinda yalnizca Izmir'e teslimat
const KISI_BASINA_GARSON = 20;

const garsonSayisi = (kisi) => Math.max(1, Math.ceil(Number(kisi) / KISI_BASINA_GARSON));

async function bolgeler(q) {
  const [rows] = await q.query('SELECT il, ilce, mesafe_km FROM teslimat_bolgesi ORDER BY (il = \'İzmir\') DESC, il, ilce');
  return rows;
}
async function kademeler(q) {
  const [rows] = await q.query('SELECT km_baslangic, km_bitis, ucret FROM teslimat_ucret_kademe ORDER BY km_baslangic');
  return rows;
}

/** il + ilce -> { mesafe_km, ucret } ; kisi sayisi 50'nin altindaysa Izmir disi reddedilir */
async function teslimatUcreti(q, il, ilce, kisi) {
  const [[b]] = await q.query('SELECT il, ilce, mesafe_km FROM teslimat_bolgesi WHERE il = ? AND ilce = ?', [il, ilce]);
  if (!b) throw bad('Teslimat için geçerli bir il ve ilçe seçin (İzmir ve çevre illeri)');
  if (kisi < IL_ICI_ESIK && b.il !== 'İzmir') {
    throw bad(`${IL_ICI_ESIK} kişiden az siparişlerde teslimat yalnızca İzmir il sınırları içindedir`);
  }
  const [[k]] = await q.query(
    'SELECT ucret FROM teslimat_ucret_kademe WHERE ? > km_baslangic AND ? <= km_bitis ORDER BY km_baslangic LIMIT 1', [b.mesafe_km, b.mesafe_km]);
  if (!k) throw bad('Bu mesafe için teslimat ücreti tanımlı değil');
  return { il: b.il, ilce: b.ilce, mesafe_km: b.mesafe_km, ucret: k.ucret };
}

/** Secilen ek hizmet kodlari -> satirlar + garson sayisi + toplam */
async function ekHizmetler(q, kodlar, kisi) {
  const liste = [...new Set((kodlar || []).map(String))];
  if (!liste.length) return { satirlar: [], garson: 0, toplam: 0 };
  const [rows] = await q.query('SELECT * FROM ek_hizmet WHERE hizmet_kodu IN (?) AND aktif = 1', [liste]);
  if (rows.length !== liste.length) throw bad('Seçilen ek hizmetlerden biri geçerli değil');
  const garson = garsonSayisi(kisi);
  const satirlar = rows.map((h) => {
    const adet = h.hesap_tipi === 'Garson' ? garson : h.hesap_tipi === 'Kişi' ? kisi : 1;
    return { hizmet_kodu: h.hizmet_kodu, hizmet_adi: h.hizmet_adi, hesap_tipi: h.hesap_tipi, adet, birim_fiyat: h.birim_fiyat, tutar: adet * h.birim_fiyat };
  });
  return { satirlar, garson: satirlar.some((s) => s.hesap_tipi === 'Garson') ? garson : 0, toplam: satirlar.reduce((a, s) => a + s.tutar, 0) };
}

module.exports = { MIN_ADET, IL_ICI_ESIK, KISI_BASINA_GARSON, garsonSayisi, bolgeler, kademeler, teslimatUcreti, ekHizmetler };
