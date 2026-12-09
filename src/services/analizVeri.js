/* Satis analizi (BI) veri katmani.
 *
 * Dashboard tek bir "satis satiri" modeliyle calisir; satirin kaynagi gercek veritabani da olabilir, demo da.
 * Boylece ileride baska bir kaynak (ornegin muhasebe sistemi) eklemek icin sadece satir uretmek yeterlidir:
 *
 *   { siparis_id, tarih 'YYYY-MM-DD', musteri_kodu, musteri, siparis_turu, kategori, urun, adet, gelir, maliyet, gider }
 *
 * gelir = adet x birim fiyat, maliyet = hammadde maliyeti, gider = operasyon gideri payi (personel, nakliye, enerji...).
 */
const { query } = require('../db');

const TAMAMLANAN = ['Teslim Edildi', 'Kapatıldı'];
const OTOMATIK_ESIK = 30;            // gercek tamamlanmis siparis sayisi bunun altindaysa varsayilan kaynak demo olur
const GERCEK_GIDER_ORANI = 0.12;     // veritabaninda operasyon gideri tutulmadigi icin gercek veride gelirin %12'si tahmini gider sayilir

const ORGANIZASYON = ['Düğün ve Organizasyon', 'Özel Gün ve Davet', 'Kokteyl ve Atıştırmalık', 'VIP ve Özel Catering', 'Açık Büfe'];
const KURUMSAL_TIPLER = ['Kurumsal', 'Kurumsal (Şantiye)', 'Okul', 'Hastane', 'Huzurevi', 'Otel'];

const baslik = (t) => String(t || '').toLocaleLowerCase('tr').replace(/(^|[\s(\/-])(\S)/g, (_m, a, b) => a + b.toLocaleUpperCase('tr'));
const kategoriAdi = (t) => String(t || '').replace(/ Menüleri$/, '');
const yuvarla = (n) => Math.round(n * 100) / 100;

/** Siparis turu: Organizasyon > Tabldot > Kurumsal > Bireysel */
function siparisTuru(musteriTipi, kategoriler) {
  if (kategoriler.some((k) => ORGANIZASYON.includes(k))) return 'Organizasyon';
  if (kategoriler.some((k) => k === 'Günlük Tabldot' || k === 'TABLDOT' || k === 'Tabldot')) return 'Tabldot';
  if (KURUMSAL_TIPLER.includes(musteriTipi)) return 'Kurumsal';
  return 'Bireysel';
}

async function gercekSatirlar() {
  const ham = await query(
    `SELECT s.siparis_id, s.teslim_tarihi AS tarih, m.musteri_kodu, m.ad_firma AS musteri, m.musteri_tipi,
            mk.kategori_adi AS menu_kat, y.grubu, y.yemek_adi AS urun, sk.porsiyon_adedi AS adet,
            sk.porsiyon_adedi * sk.birim_fiyat AS gelir, sk.porsiyon_adedi * COALESCE(vm.birim_maliyet, 0) AS maliyet
       FROM siparis s
       JOIN musteri m ON m.musteri_kodu = s.musteri_kodu
       JOIN siparis_kalemi sk ON sk.siparis_id = s.siparis_id
       JOIN yemek y ON y.yemek_kodu = sk.yemek_kodu
       LEFT JOIN aylik_menu am ON am.yemek_kodu = y.yemek_kodu
       LEFT JOIN menu_kategori mk ON mk.kategori_id = am.kategori_id
       LEFT JOIN v_yemek_maliyet vm ON vm.yemek_kodu = y.yemek_kodu
      WHERE s.durum IN (?) ORDER BY s.teslim_tarihi, s.siparis_id`, [TAMAMLANAN]);
  const kategoriOf = (r) => (r.menu_kat ? kategoriAdi(r.menu_kat) : baslik(r.grubu));
  const kats = new Map();
  for (const r of ham) {
    if (!kats.has(r.siparis_id)) kats.set(r.siparis_id, new Set());
    kats.get(r.siparis_id).add(kategoriOf(r));
  }
  return ham.map((r) => {
    const kat = kategoriOf(r);
    return {
      siparis_id: r.siparis_id, tarih: String(r.tarih).slice(0, 10), musteri_kodu: r.musteri_kodu, musteri: r.musteri,
      siparis_turu: siparisTuru(r.musteri_tipi, [...kats.get(r.siparis_id)]),
      kategori: kat,
      urun: baslik(r.urun), adet: Number(r.adet), gelir: yuvarla(r.gelir), maliyet: yuvarla(r.maliyet),
      gider: yuvarla(r.gelir * GERCEK_GIDER_ORANI),
    };
  });
}

/* --------------------------------- DEMO VERI -------------------------------- */
function rng(tohum) {            // mulberry32: ayni tohum her zaman ayni diziyi uretir
  let a = tohum >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const DEMO_MUSTERILER = [
  ['Örnek Tekstil A.Ş.', 'Kurumsal', 1.6], ['Demo Otomotiv Yan Sanayi', 'Kurumsal', 1.5], ['Örnek Lojistik Ltd.', 'Kurumsal', 1.1],
  ['Demo Elektronik San. A.Ş.', 'Kurumsal', 1.3], ['Örnek İnşaat (Şantiye)', 'Kurumsal (Şantiye)', 1.2], ['Demo Gıda Üretim A.Ş.', 'Kurumsal', 1],
  ['Örnek Koleji', 'Okul', 1.2], ['Demo Fen Lisesi', 'Okul', .9], ['Örnek Üniversitesi Yurdu', 'Okul', 1], ['Demo Özel Hastanesi', 'Hastane', 1.1],
  ['Örnek Huzurevi', 'Huzurevi', .8], ['Demo Termal Otel', 'Otel', 1], ['Örnek Resort Otel', 'Otel', .9], ['Demo Organizasyon Ajansı', 'Kurumsal', .9],
  ['Örnek Bankası Genel Müdürlük', 'Kurumsal', 1.2], ['Demo Belediyesi', 'Kurumsal', .8], ['Örnek Medya Grubu', 'Kurumsal', .6]
];
// Mevsimsellik: dugun sezonu (Mayis-Eylul) ve okul donemi (Eylul-Haziran) etkisi
const MEVSIM = [.82, .88, 1, 1.05, 1.22, 1.28, 1.12, .9, 1.2, 1.18, 1.05, .98];
const YEDEK_KATALOG = [
  ['Günlük Tabldot', 'Tabldot - Klasik', 190], ['Günlük Tabldot', 'Tabldot - Ekonomik', 150], ['Kurumsal ve Personel Yemekleri', 'Personel Menüsü - Standart', 230],
  ['Kurumsal ve Personel Yemekleri', 'Toplantı Öğle Yemeği', 320], ['Düğün ve Organizasyon', 'Düğün Yemeği - Klasik', 520], ['Düğün ve Organizasyon', 'Düğün Yemeği - Premium', 780],
  ['Özel Gün ve Davet', 'Davet Menüsü', 450], ['Vejetaryen', 'Vejetaryen Menü', 260], ['Diyet ve Fit', 'Fit Menü', 300], ['Açık Büfe', 'Açık Büfe - Standart', 380],
  ['Kokteyl ve Atıştırmalık', 'Kokteyl Menüsü', 350], ['Kahvaltı ve Brunch', 'Serpme Kahvaltı', 280], ['VIP ve Özel Catering', 'VIP Akşam Menüsü', 950],
].map(([kategori, urun, fiyat]) => ({ kategori, urun, fiyat }));

async function katalog() {
  try {
    const l = await query(
      `SELECT k.kategori_adi AS kategori, a.menu_adi AS urun, y.satis_fiyati AS fiyat
         FROM aylik_menu a JOIN menu_kategori k ON k.kategori_id = a.kategori_id JOIN yemek y ON y.yemek_kodu = a.yemek_kodu WHERE y.satis_fiyati > 0`);
    if (l.length >= 6) return l.map((x) => ({ kategori: kategoriAdi(x.kategori), urun: x.urun, fiyat: Number(x.fiyat) }));
  } catch (e) { /* tablo yoksa yedek katalog */ }
  return YEDEK_KATALOG;
}

// Kategorinin hangi musteri tipleri tarafindan hangi agirlikla alindigi
const KATEGORI_TIP = {
  'Günlük Tabldot': { w: 6, tip: ['Kurumsal', 'Kurumsal (Şantiye)', 'Okul'], adet: [150, 650] },
  'Kurumsal ve Personel Yemekleri': { w: 6, tip: ['Kurumsal', 'Kurumsal (Şantiye)', 'Hastane'], adet: [120, 520] },
  'Düğün ve Organizasyon': { w: 1.0, tip: ['Bireysel', 'Otel', 'Kurumsal'], adet: [80, 380] },
  'Özel Gün ve Davet': { w: .8, tip: ['Bireysel', 'Kurumsal'], adet: [20, 120] },
  'Vejetaryen': { w: 1, tip: ['Kurumsal', 'Okul', 'Bireysel'], adet: [15, 90] },
  'Diyet ve Fit': { w: 1.2, tip: ['Hastane', 'Huzurevi', 'Bireysel', 'Kurumsal'], adet: [15, 100] },
  'Açık Büfe': { w: .8, tip: ['Otel', 'Kurumsal', 'Bireysel'], adet: [50, 250] },
  'Kokteyl ve Atıştırmalık': { w: .7, tip: ['Kurumsal', 'Bireysel', 'Otel'], adet: [30, 160] },
  'Kahvaltı ve Brunch': { w: 1.5, tip: ['Otel', 'Kurumsal', 'Bireysel', 'Okul'], adet: [20, 140] },
  'VIP ve Özel Catering': { w: .6, tip: ['Kurumsal', 'Bireysel', 'Otel'], adet: [12, 70] },
};

async function demoSatirlar(bugun = new Date()) {
  const kat = await katalog();
  const r = rng(20260101);
  const agirlik = (k) => (KATEGORI_TIP[k] || { w: 1 }).w;
  const secAgirlikli = (liste, w) => { let t = liste.reduce((a, x) => a + w(x), 0) * r(); for (const x of liste) { t -= w(x); if (t <= 0) return x; } return liste[liste.length - 1]; };
  const maliyetOrani = new Map(kat.map((m) => [m.urun, 0.36 + r() * 0.14]));
  const bas = new Date(bugun.getFullYear(), bugun.getMonth() - 23, 1);
  const satirlar = []; let sid = 900000;
  const bireysel = Array.from({ length: 40 }, (_, i) => [`Demo Müşteri ${i + 1}`, 'Bireysel', 0.15 + r() * 0.35]);
  // ilk: musterinin portfoye girdigi ay (ilk 6 kurumsal musteri bastan var, digerleri zamanla eklenir -> "yeni musteri" olusur)
  const musteriOgrenme = [...DEMO_MUSTERILER, ...bireysel].map((m, i) => ({ kod: 'DEMO-' + String(i + 1).padStart(2, '0'), ad: m[0], tip: m[1], w: m[2], ilk: i < 6 ? 0 : Math.floor(r() * 23) }));

  for (let i = 0; i < 24; i++) {
    const ayBas = new Date(bas.getFullYear(), bas.getMonth() + i, 1);
    const gunSayisi = new Date(ayBas.getFullYear(), ayBas.getMonth() + 1, 0).getDate();
    const sonGun = (ayBas.getFullYear() === bugun.getFullYear() && ayBas.getMonth() === bugun.getMonth()) ? bugun.getDate() : gunSayisi;
    const buyume = 1 + i * 0.018;                                   // ~%1,8 aylik organik buyume
    const n = Math.round((20 * MEVSIM[ayBas.getMonth()] * buyume + r() * 4) * (sonGun / gunSayisi));
    const aktif = musteriOgrenme.filter((m) => m.ilk <= i);     // musteri portfoyu zamanla buyur: yeni musteriler olusur
    for (let k = 0; k < n; k++) {
      const m = secAgirlikli(aktif, (x) => x.w);
      const uygun = kat.filter((x) => (KATEGORI_TIP[x.kategori]?.tip || []).includes(m.tip));
      const havuz = uygun.length ? uygun : kat;
      const ilk = secAgirlikli(havuz, (x) => agirlik(x.kategori));
      const kalemler = [ilk];
      if (r() < 0.35) kalemler.push(secAgirlikli(havuz.filter((x) => x !== ilk) , (x) => agirlik(x.kategori)) || ilk);
      const gun = 1 + Math.floor(r() * sonGun);
      const tarih = `${ayBas.getFullYear()}-${String(ayBas.getMonth() + 1).padStart(2, '0')}-${String(gun).padStart(2, '0')}`;
      const kategoriler = kalemler.map((x) => x.kategori);
      const tur = siparisTuru(m.tip, kategoriler);
      sid++;
      for (const x of kalemler) {
        const [a0, a1] = (KATEGORI_TIP[x.kategori] || { adet: [20, 120] }).adet;
        const adet = Math.max(10, Math.round((a0 + r() * (a1 - a0)) / 5) * 5);
        const gelir = adet * x.fiyat;
        satirlar.push({
          siparis_id: sid, tarih, musteri_kodu: m.kod, musteri: m.ad, siparis_turu: tur, kategori: x.kategori, urun: x.urun, adet,
          gelir: yuvarla(gelir), maliyet: yuvarla(gelir * maliyetOrani.get(x.urun)), gider: yuvarla(gelir * (0.18 + r() * 0.08)),
        });
      }
    }
  }
  return satirlar.sort((a, b) => a.tarih.localeCompare(b.tarih) || a.siparis_id - b.siparis_id);
}

/** kaynak: 'otomatik' | 'demo' | 'gercek' */
async function veri(kaynak = 'otomatik') {
  const gercek = await gercekSatirlar();
  const gercekSiparis = new Set(gercek.map((x) => x.siparis_id)).size;
  const demoMu = kaynak === 'demo' || (kaynak !== 'gercek' && gercekSiparis < OTOMATIK_ESIK);
  return {
    kaynak: demoMu ? 'demo' : 'gercek',
    demo: demoMu,
    gercek_siparis_sayisi: gercekSiparis,
    otomatik_esik: OTOMATIK_ESIK,
    gider_tahmini: !demoMu,
    uretim: new Date().toISOString(),
    satirlar: demoMu ? await demoSatirlar() : gercek,
  };
}

module.exports = { veri, gercekSatirlar, demoSatirlar, siparisTuru, OTOMATIK_ESIK, GERCEK_GIDER_ORANI };
